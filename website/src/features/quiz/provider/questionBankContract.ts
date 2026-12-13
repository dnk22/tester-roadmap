import { z } from "astro/zod";
import type { Locale } from "../../../i18n/locales.ts";
import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import {
  quizContentIdSchema,
  quizQuestionDifficultySchema,
  quizQuestionOptionSchema,
  quizQuestionTextSchema,
  quizQuestionTypeSchema,
  quizScopeSchema,
} from "../core/quizSchemas.ts";

export const QUESTION_BANK_DEFAULT_PAGE_SIZE = 20;
export const QUESTION_BANK_MAX_PAGE_SIZE = 100;

const revision = z
  .string()
  .regex(/^(0|[1-9][0-9]{0,18})$/u)
  .refine((value) => value.length < 19 || value <= "9223372036854775807");

export const questionBankCursorSchema = z.strictObject({
  scope: quizScopeSchema,
  afterId: quizContentIdSchema,
  questionBankRevision: revision,
});

const options = z
  .array(quizQuestionOptionSchema)
  .min(2)
  .refine(
    (list) => new Set(list.map((option) => option.id)).size === list.length,
  );
const presentation = { content: quizQuestionTextSchema, options };
const english = z.strictObject({
  translatedFromVersion: semanticVersionSchema,
  ...presentation,
});

const publishedQuestionSchema = z
  .strictObject({
    id: quizContentIdSchema,
    lessonId: quizContentIdSchema,
    type: quizQuestionTypeSchema,
    difficulty: quizQuestionDifficultySchema,
    version: semanticVersionSchema,
    ...presentation,
    translations: z.strictObject({ en: english }).nullable(),
  })
  .refine((question) => {
    const translation = question.translations?.en;
    if (!translation) return true;
    const ids = new Set(translation.options.map((option) => option.id));
    return (
      translation.translatedFromVersion === question.version &&
      ids.size === question.options.length &&
      question.options.every((option) => ids.has(option.id))
    );
  }, "Expected a current, fully translated unit with identical option IDs.");

export const questionBankPageSchema = z.strictObject({
  questionBankRevision: revision,
  questions: z.array(publishedQuestionSchema).max(QUESTION_BANK_MAX_PAGE_SIZE),
  nextCursor: questionBankCursorSchema.nullable(),
});

export const questionBankSummarySchema = z.strictObject({
  questionBankRevision: revision,
  total: z.number().int().nonnegative(),
  groups: z.array(
    z.strictObject({
      scopeId: quizContentIdSchema,
      count: z.number().int().positive(),
    }),
  ),
});

export type QuestionBankCursor = z.infer<typeof questionBankCursorSchema>;
export type PublishedQuestion = z.infer<typeof publishedQuestionSchema>;
export type QuestionBankPage = z.infer<typeof questionBankPageSchema>;
export type QuestionBankSummary = z.infer<typeof questionBankSummarySchema>;

/** Markdown remains text; render via the Quiz Markdown allowlist, never raw HTML. */
export function localizePublishedQuestion(
  question: PublishedQuestion,
  locale: Locale,
) {
  const en = locale === "en" ? question.translations?.en : undefined;
  return en
    ? {
        locale: "en" as const,
        isFallback: false,
        content: en.content,
        options: en.options,
      }
    : {
        locale: "vi" as const,
        isFallback: locale === "en",
        content: question.content,
        options: question.options,
      };
}
