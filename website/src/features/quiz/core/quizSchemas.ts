import { z } from "astro/zod";
import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import { referenceSchema } from "../../content/referenceSchema.ts";
import type { QuizMode, Scope } from "../../data-core/dataContracts.ts";
import { isOperationId } from "../../data-core/learning/lessonContract.ts";

export const MAX_QUIZ_QUESTIONS = 200;
export const LESSON_DEFAULT_COUNT = 5;
export const MODULE_DEFAULT_COUNT = 10;
export const QUIZ_VALIDITY_MS = 7 * 24 * 60 * 60 * 1000;

const contentId = z
  .string()
  .max(128)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
const version = semanticVersionSchema;
const text = z
  .string()
  .refine((value) => value.trim().length > 0, "Expected nonblank text.");
const publication = z.enum(["draft", "published", "archived"]);
const attemptId = z
  .string()
  .refine(isOperationId, "Expected an operation UUID.");
const quizMode = z.enum([
  "RANDOM",
  "ALL",
  "UNANSWERED",
  "INCORRECT",
  "BOOKMARKED",
] satisfies readonly QuizMode[]);
const quizCount = z.literal([5, 10, 20, 30, 50, "ALL"]);
const configuredCount = z.number().int().min(1).max(MAX_QUIZ_QUESTIONS);

type TargetScope = Omit<Scope, "scopeType"> & {
  scopeType:
    Exclude<Scope["scopeType"], "LEVEL" | "PHASE"> | "DOMAIN" | "MODULE";
};

const scopeSchema = z.discriminatedUnion("scopeType", [
  z.strictObject({
    scopeType: z.literal("GLOBAL"),
    scopeId: z.literal("global"),
  }),
  z.strictObject({ scopeType: z.literal("DOMAIN"), scopeId: contentId }),
  z.strictObject({ scopeType: z.literal("MODULE"), scopeId: contentId }),
  z.strictObject({ scopeType: z.literal("LESSON"), scopeId: contentId }),
]) satisfies z.ZodType<TargetScope>;

export const createQuizRequestSchema = z.discriminatedUnion("purpose", [
  z.strictObject({
    attemptId,
    purpose: z.literal("LESSON_QUIZ"),
    lessonId: contentId,
  }),
  z.strictObject({
    attemptId,
    purpose: z.literal("MODULE_QUIZ"),
    moduleId: contentId,
  }),
  z
    .strictObject({
      attemptId,
      purpose: z.literal("CUSTOM_QUIZ"),
      scope: scopeSchema,
      mode: quizMode,
      count: quizCount,
    })
    .refine(({ mode, count }) => mode !== "ALL" || count === "ALL", {
      path: ["count"],
      message: "All mode requires All count.",
    }),
]);

export const designatedAssessmentSchema = z.discriminatedUnion("purpose", [
  z.strictObject({
    purpose: z.literal("LESSON_QUIZ"),
    lessonId: contentId,
    version,
    count: configuredCount.optional(),
  }),
  z.strictObject({
    purpose: z.literal("MODULE_QUIZ"),
    moduleId: contentId,
    version,
    count: configuredCount.optional(),
  }),
]);

export const quizQuestionTypeSchema = z.enum([
  "SINGLE_CHOICE",
  "MULTIPLE_CHOICE",
]);
export const quizQuestionOptionSchema = z.strictObject({
  id: contentId,
  content: text,
});
export const quizQuestionTextSchema = text;
export const quizQuestionDifficultySchema = z.enum([
  "beginner",
  "intermediate",
  "advanced",
]);

const questionSchema = z
  .strictObject({
    id: contentId,
    lessonId: contentId,
    type: quizQuestionTypeSchema,
    content: text,
    options: z.array(quizQuestionOptionSchema).min(2),
    correctAnswers: z.array(contentId).min(1),
    explanation: text,
    difficulty: quizQuestionDifficultySchema,
    references: z.array(referenceSchema).default([]),
    status: publication,
    version,
  })
  .superRefine(({ type, options, correctAnswers }, ctx) => {
    const optionIds = new Set(options.map(({ id }) => id));
    if (optionIds.size !== options.length)
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "Duplicate option IDs.",
      });
    if (
      new Set(correctAnswers).size !== correctAnswers.length ||
      correctAnswers.some((id) => !optionIds.has(id))
    )
      ctx.addIssue({
        code: "custom",
        path: ["correctAnswers"],
        message:
          "Correct answers must be unique IDs from the question options.",
      });
    if (type === "SINGLE_CHOICE" && correctAnswers.length !== 1)
      ctx.addIssue({
        code: "custom",
        path: ["correctAnswers"],
        message: "Single choice has exactly one correct option.",
      });
  });

export const questionPoolSchema = z
  .array(questionSchema)
  .superRefine((questions, ctx) => {
    const ids = new Set<string>();
    for (const [index, { id }] of questions.entries()) {
      if (ids.has(id))
        ctx.addIssue({
          code: "custom",
          path: [index, "id"],
          message: "Duplicate question ID in current pool: " + id,
        });
      ids.add(id);
    }
  });

const answerSchema = z.strictObject({
  questionId: contentId,
  selectedAnswerIds: z
    .array(contentId)
    .min(1)
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "Duplicate selected option IDs.",
    ),
});

export const submitQuizRequestSchema = z.strictObject({
  attemptId,
  answers: z
    .array(answerSchema)
    .min(1)
    .max(MAX_QUIZ_QUESTIONS)
    .refine(
      (answers) =>
        new Set(answers.map(({ questionId }) => questionId)).size ===
        answers.length,
      "Duplicate question answers.",
    ),
});

export {
  contentId as quizContentIdSchema,
  scopeSchema as quizScopeSchema,
  quizMode as quizModeSchema,
};

export type QuizScope = z.infer<typeof scopeSchema>;
export type CreateQuizRequest = z.infer<typeof createQuizRequestSchema>;
export type SubmitQuizRequest = z.infer<typeof submitQuizRequestSchema>;
export type DesignatedAssessment = z.input<typeof designatedAssessmentSchema>;
export type QuizQuestion = z.infer<typeof questionSchema>;
