const REVIEW_STAGES = ["CP-03", "CP-04", "CP-05", "CP-06", "CP-08", "CP-09"];
const SHA = /^[a-f0-9]{40}$/u;
const NONEMPTY = (value) => typeof value === "string" && value.trim() !== "";

function evidenceLink(value, restricted) {
  if (!NONEMPTY(value)) return false;
  // Only addresses, never network requests. Reviewers verify actual access
  // and substance; a syntactically valid link is not a review or receipt.
  try {
    const url = new URL(value);
    const path = url.pathname.match(
      /^\/dnk22\/([a-z0-9._-]+)\/actions\/runs\/\d+\/artifacts\/\d+\/?$/u,
    );
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      url.hostname === "github.com" &&
      path &&
      (restricted ? path[1] !== "tester-roadmap" : path[1] === "tester-roadmap")
    );
  } catch {
    return false;
  }
}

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
  ref,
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
  let candidateBound = false;
  if (SHA.test(receipt.candidate ?? "") && receipt.product === fingerprint) {
    try {
      candidateBound =
        reader.commit(receipt.candidate) === receipt.candidate &&
        reader.product(receipt.candidate) === fingerprint &&
        reader.isAncestor(receipt.candidate, ref);
    } catch {
      // A missing/unreachable revision cannot establish provenance.
    }
  }
  reject(
    candidateBound,
    "CP-QG07/08: recorded candidate is not a verified ancestor with the same product tree.",
  );
  reject(
    evidenceLink(receipt.artifact, restricted) &&
      (!restricted || receipt.visibility === "restricted"),
    restricted
      ? "CP-QG08: Draft requires a separately authorized private evidence channel; public CI artifacts are not allowed."
      : "CP-QG08: missing Website CI evidence artifact URL.",
  );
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
