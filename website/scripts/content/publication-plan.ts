import { createHash } from "node:crypto";
import { z } from "astro/zod";
import {
  bankRevisionSchema,
  contentExpectationSchema,
} from "../../src/features/data-core/contentExpectationV2.ts";
import {
  assessmentScope,
  compareCodeUnits,
  manifestDigest,
  sortedManifest,
} from "../../src/features/content/manifest/canonicalManifest.ts";
import { verifyContentManifest } from "../../src/features/content/manifest/contentManifest.ts";
import {
  semanticManifestSchema,
  sourceRevisionSchema,
  type ContentManifest,
  type SemanticManifest,
} from "../../src/features/content/manifest/contentManifestSchema.ts";
import { referenceSchema } from "../../src/features/content/referenceSchema.ts";
import { createPracticeEngineRegistry } from "../../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../../src/features/practice/registry/representativePracticeEngines.ts";
import {
  questionPoolSchema,
  quizQuestionOptionSchema,
  quizQuestionTextSchema,
} from "../../src/features/quiz/core/quizSchemas.ts";

const authorQuestion = questionPoolSchema.element;
const english = z.strictObject({
  translatedFromVersion: z.number().int().positive().max(2147483647),
  content: quizQuestionTextSchema,
  options: z.array(quizQuestionOptionSchema).min(2),
  explanation: quizQuestionTextSchema,
  references: z.array(referenceSchema),
});
export const bankPublicationQuestionSchema = authorQuestion
  .safeExtend({
    translations: z.strictObject({ en: english }).nullable(),
  })
  .refine((q) => {
    const en = q.translations?.en;
    if (!en) return true;
    if (
      en.translatedFromVersion > q.version ||
      new Set(en.options.map(({ id }) => id)).size !== en.options.length
    )
      return false;
    return (
      en.translatedFromVersion !== q.version ||
      (en.options.length === q.options.length &&
        q.options.every(({ id }) => en.options.some((o) => o.id === id)))
    );
  });
export type PublicationQuestion = z.infer<typeof bankPublicationQuestionSchema>;

export const bankChangeSetSchema = z
  .array(
    z.strictObject({
      question: bankPublicationQuestionSchema,
      reviewedPresentation: z.boolean().default(false),
    }),
  )
  .max(500)
  .refine(
    (items) => new Set(items.map((v) => v.question.id)).size === items.length,
  );
const publicationStateSchema = contentExpectationSchema.extend({
  questionBankRevision: bankRevisionSchema,
  sourceRevision: sourceRevisionSchema,
});
export const publicationSnapshotSchema = z.strictObject({
  fingerprint: z.string().regex(/^[a-f0-9]{64}$/u),
  state: publicationStateSchema.nullable(),
  manifest: semanticManifestSchema,
  questions: z.array(bankPublicationQuestionSchema),
});
type Snapshot = z.infer<typeof publicationSnapshotSchema>;

const engines = createPracticeEngineRegistry<unknown>(
  representativePracticeEngines,
);
export function verifyPublicationManifest(input: unknown) {
  const manifest = verifyContentManifest(input);
  for (const definition of manifest.practices) {
    const engine = engines.resolve(
      definition.componentKey,
      definition.engineVersion,
    );
    const parsed = engine?.configSchema.safeParse(definition.config);
    if (
      !engine ||
      definition.assessmentMethod !== engine.assessmentMethod ||
      !parsed?.success ||
      fingerprint(parsed.data) !== fingerprint(definition.config)
    )
      throw new Error(
        "Invalid canonical practice engine/config: " + definition.id,
      );
  }
  return manifest;
}

export function fingerprint(input: unknown) {
  const canonical = JSON.stringify(input, (_key, value: unknown) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(
          Object.entries(value).sort(([a], [b]) => compareCodeUnits(a, b)),
        )
      : value,
  );
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

const hashSchema = z.string().regex(/^[a-f0-9]{64}$/u);
const actionSchema = z.strictObject({
  family: z.enum([
    "domain",
    "module",
    "lesson",
    "assessment",
    "practice",
    "question",
  ]),
  id: z.string().min(1).max(144),
  action: z.enum(["INSERT", "UPDATE", "ARCHIVE"]),
  before: hashSchema.nullable(),
  after: hashSchema,
});
export const publicationReviewSchema = z.strictObject({
  target: z.string().min(1).max(128),
  sourceRevision: sourceRevisionSchema,
  beforeFingerprint: hashSchema,
  expected: publicationStateSchema.nullable(),
  after: publicationStateSchema,
  desiredFingerprint: hashSchema,
  requestedFingerprint: hashSchema,
  kind: z.enum([
    "CODE_ONLY",
    "BANK_ONLY",
    "CONTENT_ONLY",
    "COORDINATED",
    "INITIALIZE",
  ]),
  rows: z.array(actionSchema),
  affectedScopes: z.strictObject({
    lessons: z.number().int().nonnegative(),
    modules: z.number().int().nonnegative(),
  }),
});
type Row = { id: string; version?: number };
type Action = z.infer<typeof actionSchema>;
const same = (a: unknown, b: unknown) => fingerprint(a) === fingerprint(b);

function comparisons<T extends Row>(
  family: Action["family"],
  current: readonly T[],
  desired: readonly T[],
  requireAll: boolean,
) {
  const old = new Map(current.map((row) => [row.id, row]));
  if (new Set(desired.map((row) => row.id)).size !== desired.length)
    throw new Error("Duplicate " + family + " identity.");
  if (
    requireAll &&
    current.some((row) => !desired.some((next) => next.id === row.id))
  )
    throw new Error(
      "Explicit archive required for disappearing " + family + " rows.",
    );
  const changes: Action[] = [];
  for (const item of desired) {
    const prev = old.get(item.id);
    if (!prev) {
      changes.push({
        family,
        id: item.id,
        action: "INSERT",
        before: null,
        after: fingerprint(item),
      });
      continue;
    }
    if (
      typeof prev.version === "number" &&
      typeof item.version === "number" &&
      prev.version > item.version
    )
      throw new Error("Decreasing " + family + " version: " + item.id);
    if (
      "status" in item &&
      item.status === "draft" &&
      "status" in prev &&
      (prev.status === "published" || prev.status === "archived")
    )
      throw new Error(
        "Known " + family + " rows cannot return to draft: " + item.id,
      );
    if (!same(item, prev))
      changes.push({
        family,
        id: item.id,
        action:
          "status" in item && item.status === "archived" ? "ARCHIVE" : "UPDATE",
        before: fingerprint(prev),
        after: fingerprint(item),
      });
  }
  return changes;
}

function orderedQuestions(items: readonly PublicationQuestion[]) {
  return items.toSorted((a, b) => compareCodeUnits(a.id, b.id));
}
function stableBankMeaning(q: PublicationQuestion) {
  return [
    q.lessonId,
    q.type,
    q.correctAnswers.toSorted(compareCodeUnits),
    q.options.map(({ id }) => id).toSorted(compareCodeUnits),
  ];
}

function categoryImpact(before: SemanticManifest, after: SemanticManifest) {
  for (const p of after.practices) {
    const prior = before.practices.find(({ id }) => id === p.id);
    if (
      prior &&
      prior.version === p.version &&
      !same(
        [
          prior.moduleId,
          prior.lessonIds,
          prior.engineVersion,
          prior.componentKey,
          prior.assessmentMethod,
          prior.config,
        ],
        [
          p.moduleId,
          p.lessonIds,
          p.engineVersion,
          p.componentKey,
          p.assessmentMethod,
          p.config,
        ],
      )
    )
      throw new Error(
        "Practice contract changed without version increase: " + p.id,
      );
  }
  for (const lesson of after.lessons) {
    const previous = before.lessons.find(({ id }) => id === lesson.id);
    if (
      previous &&
      previous.moduleId !== lesson.moduleId &&
      lesson.version === previous.version
    )
      throw new Error(
        "Lesson parent changed without version increase: " + lesson.id,
      );
  }
  const members = (rows: SemanticManifest, id: string) =>
    rows.lessons
      .filter(
        (lesson) => lesson.moduleId === id && lesson.status === "published",
      )
      .map(({ id }) => id)
      .toSorted(compareCodeUnits);
  for (const a of after.assessments) {
    const scope = assessmentScope(a);
    const prior = before.assessments.find(
      (item) => item.purpose === a.purpose && assessmentScope(item) === scope,
    );
    if (
      prior &&
      prior.version === a.version &&
      (prior.questionCount !== a.questionCount ||
        (a.purpose === "MODULE_QUIZ" &&
          !same(members(before, scope), members(after, scope))))
    )
      throw new Error(
        "Assessment membership/count changed without version increase: " +
          scope,
      );
  }
}

export function fingerprintPublicationRequest(input: {
  manifest?: ContentManifest;
  questions: z.infer<typeof bankChangeSetSchema>;
  initialize: boolean;
}) {
  return fingerprint({
    manifest: input.manifest ?? null,
    questions: input.questions.toSorted((a, b) =>
      compareCodeUnits(a.question.id, b.question.id),
    ),
    initialize: input.initialize,
  });
}

export function createPublicationPlan(input: {
  current: Snapshot;
  manifest?: ContentManifest;
  questions: z.infer<typeof bankChangeSetSchema>;
  sourceRevision: string;
  target: string;
  initialize: boolean;
}) {
  const { current, manifest, questions, sourceRevision, target, initialize } =
    input;
  if (
    !current.state &&
    (!initialize ||
      !manifest ||
      Object.values(current.manifest).some(
        (rows) => Array.isArray(rows) && rows.length > 0,
      ) ||
      current.questions.length)
  )
    throw new Error(
      "Inactive registry requires explicit initialization against empty content.",
    );
  if (
    current.state &&
    manifestDigest(current.manifest) !== current.state.contentDigest
  )
    throw new Error(
      "The active database registry differs from its recorded digest.",
    );
  if (current.state && initialize)
    throw new Error("Cannot initialize active registry.");
  if (manifest && manifest.sourceRevision !== sourceRevision)
    throw new Error("Manifest provenance mismatch.");
  const semantic = sortedManifest(manifest ?? current.manifest);
  const assessments = (m: SemanticManifest) =>
    m.assessments.map((value) => ({
      ...value,
      id: value.purpose + ":" + assessmentScope(value),
    }));
  const impacts = [
    ...comparisons("domain", current.manifest.domains, semantic.domains, true),
    ...comparisons("module", current.manifest.modules, semantic.modules, true),
    ...comparisons("lesson", current.manifest.lessons, semantic.lessons, true),
    ...comparisons(
      "assessment",
      assessments(current.manifest),
      assessments(semantic),
      true,
    ),
    ...comparisons(
      "practice",
      current.manifest.practices,
      semantic.practices,
      true,
    ),
  ];
  categoryImpact(current.manifest, semantic);
  const effective = new Map(current.questions.map((q) => [q.id, q]));
  for (const { question, reviewedPresentation } of questions) {
    const previous = effective.get(question.id);
    if (
      previous &&
      !same(previous, question) &&
      question.version === previous.version
    ) {
      if (!same(stableBankMeaning(previous), stableBankMeaning(question)))
        throw new Error(
          "Question semantics changed without version increase: " + question.id,
        );
      const onlyStatus = same(
        { ...previous, status: question.status },
        question,
      );
      if (!onlyStatus && !reviewedPresentation)
        throw new Error(
          "Same-version presentation change requires reviewed classification: " +
            question.id,
        );
    }
    effective.set(question.id, question);
  }
  const all = orderedQuestions([...effective.values()]);
  const change = orderedQuestions(questions.map(({ question }) => question));
  const bankDiff = comparisons("question", current.questions, change, false);
  const registryChanged = !current.state || impacts.length !== 0;
  if (registryChanged && !manifest)
    throw new Error("Registry change requires an exact canonical manifest.");
  const expected = current.state;
  const moduleIds = new Set<string>();
  const lessonIds = new Set<string>();
  const questionChanges = new Set(bankDiff.map(({ id }) => id));
  const rows = [...impacts, ...bankDiff].toSorted(
    (a, b) =>
      compareCodeUnits(a.family, b.family) || compareCodeUnits(a.id, b.id),
  );
  for (const row of rows) {
    if (row.family === "lesson") lessonIds.add(row.id);
    if (row.family === "module") moduleIds.add(row.id);
    if (row.family === "assessment") {
      if (row.id.startsWith("LESSON_QUIZ:"))
        lessonIds.add(row.id.slice("LESSON_QUIZ:".length));
      else moduleIds.add(row.id.slice("MODULE_QUIZ:".length));
    }
  }
  for (const doc of [current.manifest, semantic]) {
    for (const module of doc.modules)
      if (
        impacts.some(
          (row) => row.family === "domain" && row.id === module.domainId,
        )
      )
        moduleIds.add(module.id);
    for (const definition of doc.practices)
      if (
        impacts.some(
          (row) => row.family === "practice" && row.id === definition.id,
        )
      ) {
        moduleIds.add(definition.moduleId);
        for (const id of definition.lessonIds) lessonIds.add(id);
      }
  }
  for (const q of [...current.questions, ...change])
    if (questionChanges.has(q.id)) lessonIds.add(q.lessonId);
  for (const doc of [current.manifest, semantic])
    for (const lesson of doc.lessons)
      if (lessonIds.has(lesson.id)) moduleIds.add(lesson.moduleId);
  for (const doc of [current.manifest, semantic])
    for (const lesson of doc.lessons)
      if (
        impacts.some(
          (row) => row.family === "module" && row.id === lesson.moduleId,
        )
      )
        lessonIds.add(lesson.id);
  const wantedDigest = registryChanged
    ? manifest?.contentDigest
    : expected?.contentDigest;
  if (!wantedDigest) throw new Error("Cannot calculate the active digest.");
  const revision =
    BigInt(expected?.questionBankRevision ?? "0") + BigInt(bankDiff.length > 0);
  if (revision > 9223372036854775807n)
    throw new Error("Question bank revision overflow.");
  const after = {
    schemaVersion: semantic.schemaVersion,
    contentDigest: wantedDigest,
    questionBankRevision: revision.toString(),
    sourceRevision: registryChanged ? sourceRevision : expected!.sourceRevision,
  };
  return {
    review: publicationReviewSchema.parse({
      target,
      sourceRevision,
      beforeFingerprint: current.fingerprint,
      expected,
      after,
      desiredFingerprint: fingerprint({ manifest: semantic, questions: all }),
      requestedFingerprint: fingerprintPublicationRequest(input),
      rows,
      kind: !expected
        ? "INITIALIZE"
        : registryChanged
          ? bankDiff.length
            ? "COORDINATED"
            : "CONTENT_ONLY"
          : bankDiff.length
            ? "BANK_ONLY"
            : "CODE_ONLY",
      affectedScopes: { lessons: lessonIds.size, modules: moduleIds.size },
    }),
    effective: { manifest: semantic, questions: all },
    changeSet: questions
      .filter(({ question }) => questionChanges.has(question.id))
      .toSorted((a, b) => compareCodeUnits(a.question.id, b.question.id)),
  };
}

export function matchesPublishedPlan(
  snapshot: Snapshot,
  review: ReturnType<typeof createPublicationPlan>["review"],
) {
  return (
    same(snapshot.state, review.after) &&
    fingerprint({
      manifest: sortedManifest(snapshot.manifest),
      questions: orderedQuestions(snapshot.questions),
    }) === review.desiredFingerprint
  );
}
