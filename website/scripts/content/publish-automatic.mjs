import { manifestDigest } from "../../src/features/content/manifest/canonicalManifest.ts";
import {
  createPublicationPlan,
  fingerprint,
  publicationSnapshotSchema,
  verifyPublicationManifest,
} from "./publication-plan.ts";
import { publishModule } from "./publish-module.mjs";
import { importQuestionBank } from "./question-bank-import.mjs";

const same = (a, b) => fingerprint(a) === fingerprint(b);
function eligibleBank(questions) {
  const items = new Map(
    questions
      .filter(({ status }) => status !== "draft")
      .map((question) => [question.id, question]),
  );
  if (new Set(questions.map(({ id }) => id)).size !== questions.length)
    throw new Error("PUBLICATION_DUPLICATE_QUESTION");
  return items;
}
const sameBank = (a, b) =>
  a.size === b.size &&
  [...a].every(([id, item]) => b.has(id) && same(item, b.get(id)));

export function classifyAutomaticPublication({
  current,
  previous,
  manifest,
  questions,
  sourceRevision,
  target,
}) {
  const next = verifyPublicationManifest(manifest);
  const before = verifyPublicationManifest(previous.manifest);
  const digest = manifestDigest(current.manifest);
  if (!current.state || current.state.contentDigest !== digest)
    throw new Error("PUBLICATION_INVALID_ACTIVE_REGISTRY");
  const currentBank = eligibleBank(current.questions);
  const beforeBank = eligibleBank(previous.questions);
  const nextBank = eligibleBank(questions);
  if (
    [...beforeBank.keys(), ...currentBank.keys()].some(
      (id) => !nextBank.has(id),
    )
  )
    throw new Error("PUBLICATION_MISSING_BANK_ROW");
  const input = {
    current,
    manifest: next,
    sourceRevision,
    target,
    initialize: false,
  };
  if (digest === next.contentDigest && sameBank(currentBank, nextBank))
    return {
      lane: "no-change",
      plan: createPublicationPlan({ ...input, questions: [] }),
    };
  if (digest !== before.contentDigest || !sameBank(currentBank, beforeBank))
    throw new Error("PUBLICATION_ACCUMULATED_TARGET_DRIFT");
  const plan = createPublicationPlan({
    ...input,
    questions: [...nextBank.values()]
      .filter((q) => !currentBank.has(q.id) || !same(q, currentBank.get(q.id)))
      .map((question) => ({ question, reviewedPresentation: false })),
  });
  const rows = plan.review.rows.filter(({ family }) => family !== "question");
  if (rows.length === 0 && plan.review.kind === "BANK_ONLY")
    return { lane: "bank", plan };
  const addedModules = rows.filter(
    ({ family, action }) => family === "module" && action === "INSERT",
  );
  if (
    addedModules.length === 1 &&
    rows.every(({ action }) => action === "INSERT")
  )
    return { lane: "module", plan };
  if (
    rows.length &&
    rows.every(
      ({ family, action }) => family === "lesson" && action === "UPDATE",
    )
  ) {
    const oldLessons = new Map(
      current.manifest.lessons.map((lesson) => [lesson.id, lesson]),
    );
    const modules = new Set(rows.map(({ id }) => oldLessons.get(id)?.moduleId));
    if (
      modules.size === 1 &&
      !modules.has(undefined) &&
      rows.every(({ id }) => oldLessons.get(id).status === "published")
    )
      return { lane: "existing-module", moduleId: [...modules][0], plan };
  }
  throw new Error("PUBLICATION_UNSUPPORTED_AUTOMATIC_DELTA");
}

// Both passes classify afresh from the exact inputs and actual target. The
// existing lane validates its full plan, locked apply and state receipt.
export async function publishAutomatically({
  previous,
  manifest,
  questions,
  parents,
  sourceRevision,
  target,
  dryRun,
  expectedPlan,
  query,
  verifySource,
}) {
  if (
    target !== "dev" &&
    !/^local:[1-9]\d{0,4}\/[a-z][a-z0-9_]{0,62}$/u.test(target ?? "")
  )
    throw new Error("PUBLICATION_AUTOMATIC_DEV_ONLY");
  if (
    typeof dryRun !== "boolean" ||
    (dryRun
      ? expectedPlan !== undefined
      : !/^[a-f0-9]{64}$/u.test(expectedPlan ?? ""))
  )
    throw new Error("PUBLICATION_AUTOMATIC_PLAN_REQUIRED");
  const parsed = publicationSnapshotSchema.safeParse(await query("snapshot"));
  if (!parsed.success) throw new Error("PUBLICATION_INVALID_SNAPSHOT");
  const current = parsed.data;
  const { lane, moduleId, plan } = classifyAutomaticPublication({
    current,
    previous,
    manifest,
    questions,
    sourceRevision,
    target,
  });
  if (lane === "no-change" && !dryRun)
    throw new Error("PUBLICATION_STALE_PLAN");
  const publish = lane === "bank" ? importQuestionBank : publishModule;
  let firstSnapshot = true;
  const result = await publish({
    manifest,
    questions,
    parents,
    sourceRevision,
    target,
    dryRun,
    expectedPlan,
    ...(moduleId === undefined ? {} : { existingModuleId: moduleId }),
    async query(operation, delegated) {
      if (operation === "snapshot" && firstSnapshot) {
        firstSnapshot = false;
        return current;
      }
      if (
        operation !== "snapshot" &&
        (!same(delegated.review.rows, plan.review.rows) ||
          !same(delegated.review.after, plan.review.after) ||
          delegated.review.beforeFingerprint !==
            plan.review.beforeFingerprint ||
          delegated.review.desiredFingerprint !==
            plan.review.desiredFingerprint ||
          delegated.review.target !== target ||
          delegated.review.sourceRevision !== sourceRevision)
      )
        throw new Error("PUBLICATION_AUTOMATIC_SCOPE_MISMATCH");
      return query(operation, delegated);
    },
    verifySource,
  });
  return { lane, ...result, beforeContentDigest: current.state.contentDigest };
}
