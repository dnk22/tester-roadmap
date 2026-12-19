import { createHash } from "node:crypto";
import {
  createPublicationPlan,
  matchesPublishedPlan,
  publicationSnapshotSchema,
} from "./publication-plan.ts";

function summarize(plan, authoredCount) {
  const counts = { inserted: 0, updated: 0, archived: 0, unchanged: 0 };
  for (const { action } of plan.review.rows) {
    if (action === "ARCHIVE") counts.archived += 1;
    else if (action === "INSERT") counts.inserted += 1;
    else counts.updated += 1;
  }
  counts.unchanged = authoredCount - plan.review.rows.length;
  return counts;
}

export async function importQuestionBank({
  questions: authored,
  parents,
  sourceRevision,
  target,
  dryRun,
  expectedPlan,
  query,
  verifySource,
}) {
  const snapshot = async () => {
    const parsed = publicationSnapshotSchema.safeParse(await query("snapshot"));
    if (!parsed.success) throw new Error("Invalid publication snapshot.");
    return parsed.data;
  };
  // Eligibility comes from validated source status, never from which target
  // rows happen to exist. Omitting a draft must not mask an identity rollback.
  const questions = authored.filter(({ status }) => status !== "draft");
  const draftIds = new Set(
    authored.filter(({ status }) => status === "draft").map(({ id }) => id),
  );
  const current = await snapshot();
  for (const { id, status } of current.questions) {
    if (status !== "draft" && draftIds.has(id))
      throw new Error("Known question rows cannot return to draft: " + id);
  }
  const domains = new Map(
    current.manifest.domains.map((domain) => [domain.id, domain]),
  );
  const lessons = new Map(
    current.manifest.lessons.map((lesson) => [lesson.id, lesson]),
  );
  const modules = new Map(
    current.manifest.modules.map((module) => [module.id, module]),
  );
  for (const { lessonId, status } of questions) {
    const lesson = lessons.get(lessonId);
    if (!lesson) {
      throw new Error(
        "Question Bank lesson is absent from the target registry: " + lessonId,
      );
    }
    const module = modules.get(lesson.moduleId);
    const domain = module && domains.get(module.domainId);
    const parent = parents.get(lessonId);
    if (
      !parent ||
      parent.moduleId !== lesson.moduleId ||
      parent.domainId !== module?.domainId ||
      !domain
    )
      throw new Error(
        "Question Bank lesson has a different parent in the target registry: " +
          lessonId,
      );
    if (
      [lesson, module, domain].some(
        (row) =>
          row.status === "draft" ||
          (status === "published" && row.status !== "published"),
      )
    ) {
      throw new Error(
        "Question Bank lesson has invalid target publication ancestry: " +
          lessonId,
      );
    }
  }

  const plan = createPublicationPlan({
    current,
    sourceRevision,
    target,
    initialize: false,
    questions: questions.map((question) => ({
      question,
      reviewedPresentation: false,
    })),
  });
  if (!["BANK_ONLY", "CODE_ONLY"].includes(plan.review.kind))
    throw new Error("Question import cannot change the content registry.");

  const planFingerprint = createHash("sha256")
    .update(JSON.stringify(plan.review))
    .digest("hex");
  if (expectedPlan !== undefined && planFingerprint !== expectedPlan)
    throw new Error("PUBLICATION_STALE_PLAN");
  await query("dryRun", plan);
  const changed = plan.review.rows.length > 0;
  const expectedRevision = plan.review.after.questionBankRevision;
  const details = {
    sourceRevision,
    target,
    ...summarize(plan, questions.length),
    beforeRevision: current.state.questionBankRevision,
    contentDigest: current.state.contentDigest,
    planFingerprint,
  };

  if (!changed || dryRun) {
    const afterDryRun = await snapshot();
    if (afterDryRun.fingerprint !== current.fingerprint)
      throw new Error("PUBLICATION_STALE_PLAN");
    return {
      status: changed ? "DRY_RUN" : "NO_CHANGE",
      ...details,
      revision: current.state.questionBankRevision,
      ...(changed ? { plannedRevision: expectedRevision } : {}),
    };
  }

  await verifySource();
  const receipt = await query("apply", plan);
  if (
    !["PUBLISHED", "UNCHANGED"].includes(receipt?.status) ||
    !matchesPublishedPlan(await snapshot(), plan.review)
  )
    throw new Error(
      "Publication state not verified; inspect the target before retrying.",
    );

  return {
    status: receipt.status === "PUBLISHED" ? "APPLIED" : "NO_CHANGE",
    ...details,
    revision: expectedRevision,
  };
}
