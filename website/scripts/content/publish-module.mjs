import {
  createPublicationPlan,
  fingerprint,
  matchesPublishedPlan,
  publicationSnapshotSchema,
  verifyPublicationManifest,
} from "./publication-plan.ts";

const hash = /^[a-f0-9]{64}$/u;

function existingModulePlan({
  current,
  manifest,
  questions,
  sourceRevision,
  target,
  moduleId,
}) {
  const module = current.manifest.modules.find(({ id }) => id === moduleId);
  if (module?.status !== "published")
    throw new Error("PUBLICATION_EXISTING_MODULE_REQUIRED");

  const priorLessons = new Map(
    current.manifest.lessons.map((lesson) => [lesson.id, lesson]),
  );
  const nextLessons = new Map(
    manifest.lessons.map((lesson) => [lesson.id, lesson]),
  );
  const publishedHere = (lessonId) => {
    const lesson = priorLessons.get(lessonId);
    return lesson?.moduleId === moduleId && lesson.status === "published";
  };
  const oldQuestions = new Map(
    current.questions.map((question) => [question.id, question]),
  );
  const authored = new Map(
    questions.map((question) => [question.id, question]),
  );
  if (authored.size !== questions.length)
    throw new Error("PUBLICATION_DUPLICATE_QUESTION");
  if (
    current.questions.some(
      ({ id, status }) => status !== "draft" && !authored.has(id),
    )
  )
    throw new Error("PUBLICATION_MISSING_BANK_ROW");

  const scoped = [];
  for (const question of questions) {
    const previous = oldQuestions.get(question.id);
    if (
      question.status === "draft" &&
      (!previous || previous.status === "draft")
    )
      continue;
    if (previous && fingerprint(previous) === fingerprint(question)) continue;
    if (
      previous?.status !== "published" ||
      question.status !== "published" ||
      previous.lessonId !== question.lessonId ||
      !publishedHere(question.lessonId) ||
      question.version <= previous.version
    )
      throw new Error("PUBLICATION_UNSUPPORTED_BANK_UPDATE");
    scoped.push({ question, reviewedPresentation: false });
  }
  const plan = createPublicationPlan({
    current,
    manifest,
    sourceRevision,
    target,
    initialize: false,
    questions: scoped,
  });
  for (const { family, action, id } of plan.review.rows) {
    if (family === "question" && action === "UPDATE") continue;
    if (family !== "lesson" || action !== "UPDATE" || !publishedHere(id))
      throw new Error("PUBLICATION_UNSUPPORTED_REGISTRY_UPDATE");
    const prior = priorLessons.get(id);
    const next = nextLessons.get(id);
    if (
      next.version <= prior.version ||
      fingerprint({ ...next, version: prior.version }) !== fingerprint(prior)
    )
      throw new Error("PUBLICATION_UNSUPPORTED_LESSON_UPDATE");
  }
  return { plan, moduleId };
}

function modulePlan({ current, manifest, questions, sourceRevision, target }) {
  if (!current.state) throw new Error("PUBLICATION_ACTIVE_REGISTRY_REQUIRED");
  const priorModules = new Set(current.manifest.modules.map(({ id }) => id));
  const additions = manifest.modules.filter(({ id }) => !priorModules.has(id));
  if (
    additions.length > 1 ||
    additions.some(({ status }) => status !== "published")
  )
    throw new Error("PUBLICATION_ONE_NEW_MODULE_REQUIRED");
  const module = additions[0];
  const lessons = new Set(
    manifest.lessons
      .filter(({ moduleId }) => moduleId === module?.id)
      .map(({ id }) => id),
  );
  // Select the bank-only lane only after proving an identical registry.
  // Mixed changes and a drifted registry must never fall back to bank import.
  const registryOnly = !module
    ? createPublicationPlan({
        current,
        manifest,
        sourceRevision,
        target,
        initialize: false,
        questions: [],
      })
    : null;
  const bankOnly =
    registryOnly?.review.kind === "CODE_ONLY" &&
    registryOnly.review.rows.length === 0;
  const oldQuestions = new Map(
    current.questions.map((item) => [item.id, item]),
  );
  const scoped = [];
  for (const question of questions) {
    const previous = oldQuestions.get(question.id);
    if (question.status === "draft") {
      if (previous && previous.status !== "draft")
        throw new Error("PUBLICATION_QUESTION_DRAFT_ROLLBACK");
      continue;
    }
    if (lessons.has(question.lessonId)) {
      if (question.status !== "published" || previous)
        throw new Error("PUBLICATION_PARTIAL_OR_UNEXPECTED_MODULE");
      scoped.push(question);
    } else if (!previous || fingerprint(previous) !== fingerprint(question)) {
      throw new Error(
        bankOnly
          ? "PUBLICATION_BANK_ONLY_REQUIRED"
          : "PUBLICATION_UNRELATED_BANK_DRIFT",
      );
    }
  }
  if (
    module &&
    (!lessons.size ||
      manifest.lessons.some(
        ({ id, status }) => lessons.has(id) && status !== "published",
      ) ||
      [...lessons].some(
        (id) => !scoped.some(({ lessonId }) => lessonId === id),
      ))
  )
    throw new Error("PUBLICATION_INCOMPLETE_MODULE");
  const plan = createPublicationPlan({
    current,
    manifest,
    sourceRevision,
    target,
    initialize: false,
    questions: scoped.map((question) => ({
      question,
      reviewedPresentation: false,
    })),
  });
  if (!module) {
    if (plan.review.kind !== "CODE_ONLY" || plan.review.rows.length)
      throw new Error("PUBLICATION_UNRELATED_REGISTRY_DRIFT");
    return { plan, moduleId: null };
  }
  const domains = new Set(current.manifest.domains.map(({ id }) => id));
  const assessments = new Set(
    manifest.assessments
      .filter(
        ({ lessonId, moduleId }) =>
          lessons.has(lessonId) || moduleId === module.id,
      )
      .map(
        ({ purpose, lessonId, moduleId }) =>
          purpose + ":" + (lessonId ?? moduleId),
      ),
  );
  const practices = new Set(
    manifest.practices
      .filter(({ moduleId }) => moduleId === module.id)
      .map(({ id }) => id),
  );
  const ids = new Set(scoped.map(({ id }) => id));
  const allowed = {
    domain: new Set(!domains.has(module.domainId) ? [module.domainId] : []),
    module: new Set([module.id]),
    lesson: lessons,
    assessment: assessments,
    practice: practices,
    question: ids,
  };
  if (
    plan.review.kind !== "COORDINATED" ||
    plan.review.rows.some(
      ({ family, action, id }) =>
        action !== "INSERT" || !allowed[family].has(id),
    ) ||
    plan.review.rows.length !==
      Object.values(allowed).reduce((sum, set) => sum + set.size, 0)
  )
    throw new Error("PUBLICATION_UNRELATED_OR_INCOMPLETE_DELTA");
  return { plan, moduleId: module.id };
}

// Only the existing private publication contract is called; no alternate SQL or
// direct row updates. A fresh dry-run and reviewed fingerprint are mandatory.
export async function publishModule({
  manifest: input,
  questions,
  sourceRevision,
  target,
  dryRun,
  expectedPlan,
  existingModuleId,
  query,
  verifySource,
}) {
  if (
    typeof dryRun !== "boolean" ||
    (dryRun ? expectedPlan !== undefined : !hash.test(expectedPlan ?? ""))
  )
    throw new Error("Use --dry-run or --expected-plan SHA256.");
  const manifest = verifyPublicationManifest(input);
  const snapshot = async () => {
    const parsed = publicationSnapshotSchema.safeParse(await query("snapshot"));
    if (!parsed.success) throw new Error("PUBLICATION_INVALID_SNAPSHOT");
    return parsed.data;
  };
  const current = await snapshot();
  const inputPlan = {
    current,
    manifest,
    questions,
    sourceRevision,
    target,
  };
  const { plan, moduleId } =
    existingModuleId === undefined
      ? modulePlan(inputPlan)
      : existingModulePlan({ ...inputPlan, moduleId: existingModuleId });
  const planFingerprint = fingerprint(plan.review);
  if (expectedPlan !== undefined && expectedPlan !== planFingerprint)
    throw new Error("PUBLICATION_STALE_PLAN");
  const validation = await query("dryRun", plan);
  const boundedBytes = (value) =>
    Number.isSafeInteger(value) && value >= 1024 && value <= 2_097_152;
  if (
    validation?.checkedQuestions !== plan.effective.questions.length ||
    validation.publishedLessons !==
      plan.effective.manifest.lessons.filter(
        ({ status }) => status === "published",
      ).length ||
    validation.publishedModules !==
      plan.effective.manifest.modules.filter(
        ({ status }) => status === "published",
      ).length ||
    !boundedBytes(validation.maxLessonBytes) ||
    !boundedBytes(validation.maxModuleBytes)
  )
    throw new Error("PUBLICATION_DRY_RUN_MISMATCH");
  if ((await snapshot()).fingerprint !== current.fingerprint)
    throw new Error("PUBLICATION_STALE_PLAN");
  await verifySource();
  const counts = {
    domain: 0,
    module: 0,
    lesson: 0,
    assessment: 0,
    practice: 0,
    question: 0,
  };
  for (const { family, action } of plan.review.rows)
    if (action === "INSERT") counts[family]++;
  const updated =
    existingModuleId === undefined
      ? {}
      : {
          updated: {
            lessons: plan.review.rows
              .filter(({ family }) => family === "lesson")
              .map(({ id }) => id),
            questions: plan.review.rows
              .filter(({ family }) => family === "question")
              .map(({ id }) => id),
          },
          beforeContentDigest: current.state.contentDigest,
        };
  const details = {
    target,
    sourceRevision,
    moduleId,
    inserted: counts,
    ...updated,
    beforeRevision: current.state.questionBankRevision,
    plannedRevision: plan.review.after.questionBankRevision,
    contentDigest: plan.review.after.contentDigest,
    planFingerprint,
  };
  if (!plan.review.rows.length) return { status: "NO_CHANGE", ...details };
  if (dryRun) return { status: "DRY_RUN", ...details };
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
  };
}
