import { artifactIdentity } from "./artifact.mjs";

const REVIEW_STAGES = ["CP-03", "CP-04", "CP-05", "CP-06", "CP-08", "CP-09"];
const SHA = /^[a-f0-9]{40}$/u;
const NONEMPTY = (value) => typeof value === "string" && value.trim() !== "";

export function readReceipts(records) {
  const result = new Map();
  for (const { path, text } of records) {
    for (const [, raw] of text.matchAll(
      /^`{3}lesson-quality[ \t]*\r?\n([\s\S]*?)^\s*`{3}[ \t]*$/gmu,
    )) {
      let receipt;
      try {
        receipt = JSON.parse(raw);
      } catch (error) {
        throw new Error(
          `${path}: invalid lesson-quality evidence JSON: ${error.message}`,
        );
      }
      if (!receipt || !NONEMPTY(receipt.unit) || result.has(receipt.unit))
        throw new Error(
          `${path}: missing or duplicate lesson-quality evidence identity ${receipt?.unit ?? ""}.`,
        );
      result.set(receipt.unit, { ...receipt, path });
    }
  }
  return result;
}

export function checkReceipt(
  unit,
  fingerprint,
  render,
  receipt,
  reader,
  _ref,
  { restricted = false } = {},
) {
  if (!receipt)
    return [
      "CP-QG07/08: missing bound independent review evidence in the active task record.",
    ];
  const issues = [];
  const reject = (condition, message) => {
    if (!condition) issues.push(message);
  };
  reject(
    receipt.mode === unit.mode &&
      receipt.source === unit.lesson.digest &&
      receipt.summary === (unit.summary?.digest ?? null),
    "CP-QG07/08: review source or Summary binding is stale or mis-scoped.",
  );
  // Exact independently verified CI source-head/product/render binding is
  // mandatory in evaluateUnit even after an equivalent squash merge makes a
  // PR head unreachable. If the object is available, cross-check it as well.
  let candidateBound =
    SHA.test(receipt.candidate ?? "") && receipt.product === fingerprint;
  if (candidateBound) {
    let known;
    try {
      known = reader.commit(receipt.candidate);
    } catch {
      /* CI artifact supplies the immutable association. */
    }
    if (known)
      candidateBound =
        known === receipt.candidate && reader.product(known) === fingerprint;
  }
  reject(
    candidateBound,
    "CP-QG07/08: recorded review source or exact product tree binding differs.",
  );
  reject(
    artifactIdentity(receipt.artifact),
    "CP-QG08: missing Website CI machine evidence artifact URL.",
  );
  if (restricted) {
    const access = receipt.privateReview;
    reject(
      receipt.visibility === "restricted" &&
        access?.result === "PASS" &&
        access.reviewer === receipt.reviews?.["CP-09"]?.reviewer &&
        /^[A-Za-z0-9._-]+$/u.test(access.reference ?? ""),
      "CP-QG08: missing independently verified restricted MP evidence reference and access; do not publish Draft files.",
    );
  }
  const shown = Object.fromEntries(
    render.map(({ route, sha256 }) => [route, sha256]),
  );
  const bound = receipt.rendered;
  reject(
    bound &&
      Object.keys(bound).length === render.length &&
      Object.entries(shown).every(([route, digest]) => bound[route] === digest),
    "CP-QG08: review render binding is missing, stale or does not cover exact locale routes.",
  );

  const authors = new Set(
    Array.isArray(receipt.producers) ? receipt.producers.filter(NONEMPTY) : [],
  );
  const stages =
    unit.mode === "summary" ? ["CP-04", "CP-08", "CP-09"] : REVIEW_STAGES;
  reject(authors.size > 0, "CP-QG07: missing producer attribution.");
  for (const stage of stages) {
    const review = receipt.reviews?.[stage];
    reject(
      review?.result === "PASS" &&
        NONEMPTY(review.reviewer) &&
        !authors.has(review.reviewer) &&
        NONEMPTY(review.observation) &&
        !/^(?:pass|ok|n\/a|todo)$/iu.test(review.observation.trim()),
      `CP-QG07/08: ${stage} is missing, non-PASS, author-only or has no actual observation.`,
    );
  }
  if (unit.summary) {
    reject(
      receipt.pdf?.result === "PASS" &&
        NONEMPTY(receipt.pdf.observation) &&
        Number.isInteger(receipt.pdf.pages) &&
        receipt.pdf.pages > 0,
      "CP-QG08: missing actual inspected PDF page evidence.",
    );
  }
  const diagnostics = new Set(
    render.flatMap(({ diagnostics }) => diagnostics.map(({ id }) => id)),
  );
  for (const diagnostic of diagnostics) {
    const closure = receipt.density?.[diagnostic];
    reject(
      closure?.result === "PASS" &&
        NONEMPTY(closure.reviewer) &&
        !authors.has(closure.reviewer) &&
        NONEMPTY(closure.observation) &&
        NONEMPTY(closure.rationale),
      `CP-QG05: missing independent density closure for ${diagnostic}; restructure or record exact observation and rationale.`,
    );
  }
  reject(
    Object.keys(receipt.density ?? {}).every((id) => diagnostics.has(id)),
    "CP-QG05: density closure refers to a stale or unrelated diagnostic.",
  );
  return issues;
}
