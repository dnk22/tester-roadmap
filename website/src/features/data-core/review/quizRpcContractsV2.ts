import { z } from "astro/zod";
import { isExactSelection } from "../../../utils/exactSelection.ts";
import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import { referenceSchema } from "../../content/referenceSchema.ts";
import {
  MAX_QUIZ_QUESTIONS,
  quizQuestionOptionSchema,
  quizQuestionTextSchema,
} from "../../quiz/core/quizSchemas.ts";
import {
  nonnegativeCount,
  operationIdSchema,
  targetContentId,
  utcTimestampSchema,
} from "./quizContractsV2.ts";

export const quizContentExpectationSchema = z.strictObject({
  schemaVersion: semanticVersionSchema,
  contentDigest: z.string().regex(/^[a-f0-9]{64}$/u),
});
export type QuizContentExpectation = z.infer<
  typeof quizContentExpectationSchema
>;

const answerIds = z
  .array(targetContentId)
  .min(1)
  .refine((values) => new Set(values).size === values.length);
const orderedOptions = z
  .array(quizQuestionOptionSchema)
  .min(2)
  .refine(
    (options) => new Set(options.map(({ id }) => id)).size === options.length,
  );

const gradeRequestItem = z.strictObject({
  questionId: targetContentId,
  questionVersion: semanticVersionSchema,
  selectedAnswerIds: answerIds,
});
export const guestGradeRequestSchema = z
  .array(gradeRequestItem)
  .min(1)
  .max(MAX_QUIZ_QUESTIONS)
  .refine(
    (items) =>
      new Set(items.map(({ questionId }) => questionId)).size === items.length,
  );
export type GuestGradeRequest = z.infer<typeof guestGradeRequestSchema>;

const questionFeedbackSchema = gradeRequestItem
  .extend({
    lessonId: targetContentId,
    content: quizQuestionTextSchema,
    options: orderedOptions,
    correctAnswerIds: answerIds,
    isCorrect: z.boolean(),
    explanation: quizQuestionTextSchema,
    references: z.array(referenceSchema),
    translations: z
      .strictObject({
        en: z.strictObject({
          translatedFromVersion: semanticVersionSchema,
          content: quizQuestionTextSchema,
          options: orderedOptions,
          explanation: quizQuestionTextSchema,
          references: z.array(referenceSchema),
        }),
      })
      .nullable(),
  })
  .refine((entry) => {
    const available = new Set(entry.options.map(({ id }) => id));
    const translated = entry.translations?.en;
    return (
      [...entry.correctAnswerIds, ...entry.selectedAnswerIds].every((id) =>
        available.has(id),
      ) &&
      entry.isCorrect ===
        isExactSelection(entry.correctAnswerIds, entry.selectedAnswerIds) &&
      (!translated ||
        (translated.translatedFromVersion === entry.questionVersion &&
          translated.options.length === entry.options.length &&
          entry.options.every(
            ({ id }, index) => translated.options[index]?.id === id,
          )))
    );
  }, "Quiz feedback does not match its question, options or original version.");

const gradeShape = {
  totalQuestions: z.number().int().min(1).max(MAX_QUIZ_QUESTIONS),
  correctAnswers: nonnegativeCount,
  incorrectAnswers: nonnegativeCount,
  score: z.number().min(0).max(100),
  questionResults: z
    .array(questionFeedbackSchema)
    .min(1)
    .max(MAX_QUIZ_QUESTIONS),
};
type GradeShape = z.infer<z.ZodObject<typeof gradeShape>>;
function consistentGrade(result: GradeShape) {
  const {
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    score,
    questionResults,
  } = result;
  return (
    questionResults.length === totalQuestions &&
    correctAnswers + incorrectAnswers === totalQuestions &&
    questionResults.filter((entry) => entry.isCorrect).length ===
      correctAnswers &&
    new Set(questionResults.map(({ questionId }) => questionId)).size ===
      totalQuestions &&
    Math.abs(score - (100 * correctAnswers) / totalQuestions) < 1e-9
  );
}
export const guestGradeResultSchema = z
  .strictObject(gradeShape)
  .refine(consistentGrade);
export type GuestGradeResult = z.infer<typeof guestGradeResultSchema>;

const confirmedQuizSchema = z
  .strictObject({
    ...gradeShape,
    attemptId: operationIdSchema,
    submittedAt: utcTimestampSchema,
    passed: z.boolean().nullable(),
  })
  .refine(consistentGrade)
  .refine(
    ({ passed, correctAnswers, totalQuestions }) =>
      passed === null || passed === 2 * correctAnswers >= totalQuestions,
  );

export const accountQuizReplaySchema = z.strictObject({
  status: z.literal("ALREADY_PROCESSED"),
  operationId: operationIdSchema,
  processedAt: utcTimestampSchema,
  resultReference: operationIdSchema,
});
export const accountQuizRpcResultSchema = z.union([
  confirmedQuizSchema,
  accountQuizReplaySchema,
]);
export type AccountQuizRpcResult = z.infer<typeof accountQuizRpcResultSchema>;
