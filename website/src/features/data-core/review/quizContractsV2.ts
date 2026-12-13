import { z } from "astro/zod";
import { LOCALES, type Locale } from "../../../i18n/locales.ts";
import {
  domainMetadataSchema,
  semanticVersionSchema,
} from "../../content/contentSchemas.ts";
import { referenceSchema } from "../../content/referenceSchema.ts";
import type {
  AssignedQuestion,
  QuizAssignment,
  QuizPurpose,
} from "../../quiz/core/quizContracts.ts";
import {
  MAX_QUIZ_QUESTIONS,
  quizModeSchema,
  quizQuestionTextSchema,
  quizScopeSchema,
  submitQuizRequestSchema,
  type QuizScope,
} from "../../quiz/core/quizSchemas.ts";
import { QUIZ_VALIDITY_MS } from "../../quiz/core/quizSchemas.ts";
import { isOperationId, isUtcTimestamp } from "../learning/lessonContract.ts";

export const targetContentId = domainMetadataSchema.shape.id;
export const operationIdSchema = z.string().refine(isOperationId);
export const utcTimestampSchema = z.string().refine(isUtcTimestamp);
export const epochSchema = z.number().int().min(0).max(253_402_300_799_999);
export const quizPurposeSchema = z.enum([
  "LESSON_QUIZ",
  "MODULE_QUIZ",
  "CUSTOM_QUIZ",
]);
export const nonnegativeCount = z.number().int().nonnegative();

type QuizIdentity = {
  purpose: QuizPurpose;
  scope: QuizScope;
  mode: z.infer<typeof quizModeSchema>;
  assessmentVersion: number | null;
};
export function validQuizIdentity(value: QuizIdentity) {
  if (value.purpose === "CUSTOM_QUIZ") return value.assessmentVersion === null;
  return (
    value.mode === "RANDOM" &&
    value.assessmentVersion !== null &&
    value.scope.scopeType ===
      (value.purpose === "LESSON_QUIZ" ? "LESSON" : "MODULE")
  );
}

const optionSchema = z.strictObject({
  id: targetContentId,
  content: quizQuestionTextSchema,
});
const identifierSet = z
  .array(targetContentId)
  .min(1)
  .refine(
    (ids) => new Set(ids).size === ids.length,
    "Expected unique option IDs.",
  );
const orderedOptions = z
  .array(optionSchema)
  .min(2)
  .refine(
    (options) => new Set(options.map(({ id }) => id)).size === options.length,
    "Expected unique options.",
  );
const presentation = {
  lessonId: targetContentId,
  type: z.enum(["SINGLE_CHOICE", "MULTIPLE_CHOICE"]),
  content: quizQuestionTextSchema,
  options: orderedOptions,
};

export const assignedQuestionSchema = z.strictObject({
  questionId: targetContentId,
  questionVersion: semanticVersionSchema,
  ...presentation,
}) satisfies z.ZodType<AssignedQuestion>;

const englishPresentation = z.strictObject({
  translatedFromVersion: semanticVersionSchema,
  content: quizQuestionTextSchema,
  options: orderedOptions,
});

function identicalOptionIds(
  canonical: z.infer<typeof orderedOptions>,
  translated: z.infer<typeof orderedOptions>,
) {
  const ids = new Set(translated.map((option) => option.id));
  return (
    ids.size === canonical.length && canonical.every(({ id }) => ids.has(id))
  );
}

const accountAssignedQuestionSchema = assignedQuestionSchema
  .extend({
    translations: z
      .strictObject({ en: englishPresentation })
      .nullable()
      .optional(),
  })
  .refine((value) => {
    const en = value.translations?.en;
    return (
      !en ||
      (en.translatedFromVersion === value.questionVersion &&
        identicalOptionIds(value.options, en.options))
    );
  }, "Expected translation to match the fixed assignment version and option IDs.");

export const assignmentIdentity = {
  purpose: quizPurposeSchema,
  scope: quizScopeSchema,
  mode: quizModeSchema,
  assessmentVersion: semanticVersionSchema.nullable(),
};

export const accountQuizAssignmentSchema = z
  .strictObject({
    attemptId: operationIdSchema,
    ...assignmentIdentity,
    questions: z
      .array(accountAssignedQuestionSchema)
      .min(1)
      .max(MAX_QUIZ_QUESTIONS)
      .refine(
        (list) => new Set(list.map((q) => q.questionId)).size === list.length,
        "Expected unique assigned questions.",
      ),
    createdAt: utcTimestampSchema,
    expiresAt: utcTimestampSchema,
  })
  .refine(validQuizIdentity, "Purpose, scope, mode and version do not agree.")
  .refine(
    (value) =>
      Date.parse(value.expiresAt) - Date.parse(value.createdAt) ===
      QUIZ_VALIDITY_MS,
    "Assignment must expire seven days after creation.",
  ) satisfies z.ZodType<QuizAssignment>;

// The only client-controlled fields on Account submit; exact-set validation
// compares ordered selections against a prepared assignment, not a score.
export const accountQuizSubmitSchema = submitQuizRequestSchema;
export type AccountQuizSubmit = z.infer<typeof accountQuizSubmitSchema>;

export function matchesAssignmentAnswers(
  assignment: readonly AssignedQuestion[],
  answers: AccountQuizSubmit["answers"],
) {
  if (assignment.length !== answers.length) return false;
  return assignment.every((question, index) => {
    const answer = answers[index];
    if (!answer || answer.questionId !== question.questionId) return false;
    const { selectedAnswerIds } = answer;
    const allowed = new Set(question.options.map((option) => option.id));
    return (
      selectedAnswerIds.length > 0 &&
      new Set(selectedAnswerIds).size === selectedAnswerIds.length &&
      (question.type !== "SINGLE_CHOICE" || selectedAnswerIds.length === 1) &&
      selectedAnswerIds.every((id) => allowed.has(id))
    );
  });
}

export const questionSnapshotSchema = z
  .strictObject({
    ...presentation,
    locale: z.enum(LOCALES),
    correctAnswerIds: identifierSet,
    explanation: quizQuestionTextSchema,
    references: z.array(referenceSchema).optional(),
  })
  .superRefine((snapshot, ctx) => {
    const optionIds = new Set(snapshot.options.map((option) => option.id));
    if (
      snapshot.correctAnswerIds.some((id) => !optionIds.has(id)) ||
      (snapshot.type === "SINGLE_CHOICE" &&
        snapshot.correctAnswerIds.length !== 1)
    )
      ctx.addIssue({
        code: "custom",
        path: ["correctAnswerIds"],
        message: "Snapshot answer/options mismatch.",
      });
  });
export type QuestionSnapshot = z.infer<typeof questionSnapshotSchema>;

// Account captures the original applicable EN feedback as well as canonical
// VI. Guest/compact import keeps its single-language parser and payload.
export const accountQuestionSnapshotSchema = questionSnapshotSchema
  .safeExtend({
    translations: z
      .strictObject({
        en: englishPresentation.extend({
          explanation: quizQuestionTextSchema,
          references: z.array(referenceSchema).optional(),
        }),
      })
      .nullable()
      .optional(),
  })
  .refine(
    (snapshot) =>
      !snapshot.translations ||
      (snapshot.locale === "vi" &&
        identicalOptionIds(snapshot.options, snapshot.translations.en.options)),
    "Bilingual Account history requires original VI with matching EN options.",
  );

export function originalQuestionView(
  snapshot: QuestionSnapshot | null,
  requestedLocale: Locale,
) {
  if (!snapshot) return { status: "unavailable" } as const;
  return {
    status: "available",
    snapshot,
    isFallback: snapshot.locale !== requestedLocale,
  } as const;
}
