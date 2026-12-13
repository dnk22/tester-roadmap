import { z } from "astro/zod";
import { LOCALES } from "../../../i18n/locales.ts";
import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import { practicePayloadSchema } from "../../practice/core/practiceSchemas.ts";
import {
  MAX_QUIZ_QUESTIONS,
  QUIZ_VALIDITY_MS,
} from "../../quiz/core/quizSchemas.ts";
import { assignmentFits } from "../history/historyV2.ts";
import {
  targetAssignedQuestionSchema,
  assignmentIdentity,
  epochSchema,
  matchesAssignmentAnswers,
  operationIdSchema,
  targetContentId,
  validQuizIdentity,
} from "../review/quizContractsV2.ts";
import { isTargetOwnerKey, type TargetOwnerKey } from "./dataDatabaseV2.ts";

export function targetQuizDraftKey(
  value: z.infer<z.ZodObject<typeof assignmentIdentity>>,
) {
  if (!validQuizIdentity(value))
    throw new Error("Invalid target quiz identity.");
  return JSON.stringify([
    value.purpose,
    value.scope.scopeType,
    value.scope.scopeId,
    value.mode,
  ]);
}

const ownerKey = z.custom<TargetOwnerKey>(isTargetOwnerKey);
export const targetQuizDraftSchema = z
  .strictObject({
    ownerKey,
    draftKey: z.string(),
    attemptId: operationIdSchema,
    ...assignmentIdentity,
    questions: z
      .array(targetAssignedQuestionSchema)
      .min(1)
      .max(MAX_QUIZ_QUESTIONS),
    answers: z.record(targetContentId, z.array(targetContentId)),
    currentQuestionIndex: z.number().int().min(0),
    createdAt: epochSchema,
    expiresAt: epochSchema,
    updatedAt: epochSchema,
    submissionState: z.enum(["EDITING", "SUBMIT_PENDING"]),
    submissionLocale: z.enum(LOCALES).optional(),
  })
  .refine((row) => {
    if (
      !validQuizIdentity(row) ||
      (row.submissionLocale !== undefined &&
        (!row.ownerKey.startsWith("guest:") ||
          row.submissionState !== "SUBMIT_PENDING"))
    )
      return false;
    const questions = new Map(
      row.questions.map((question) => [question.questionId, question]),
    );
    if (
      questions.size !== row.questions.length ||
      row.currentQuestionIndex >= row.questions.length ||
      row.draftKey !== targetQuizDraftKey(row) ||
      row.expiresAt - row.createdAt !== QUIZ_VALIDITY_MS ||
      row.updatedAt < row.createdAt ||
      !assignmentFits(row.questions)
    )
      return false;
    return (
      Object.entries(row.answers).every(([id, answers]) => {
        const question = questions.get(id);
        return (
          question &&
          (!answers.length ||
            matchesAssignmentAnswers(
              [question],
              [{ questionId: id, selectedAnswerIds: answers }],
            ))
        );
      }) &&
      (row.submissionState !== "SUBMIT_PENDING" ||
        matchesAssignmentAnswers(
          row.questions,
          row.questions.map((q) => ({
            questionId: q.questionId,
            selectedAnswerIds: row.answers[q.questionId] ?? [],
          })),
        ))
    );
  });
export type TargetQuizDraft = z.infer<typeof targetQuizDraftSchema>;

export const targetPracticeDraftSchema = z
  .strictObject({
    ownerKey,
    practiceId: targetContentId,
    practiceVersion: semanticVersionSchema,
    componentKey: targetContentId,
    engineVersion: semanticVersionSchema,
    draftSchemaVersion: semanticVersionSchema,
    data: practicePayloadSchema,
    startedAt: epochSchema,
    updatedAt: epochSchema,
  })
  .refine((row) => row.updatedAt >= row.startedAt);
export type TargetPracticeDraft = z.infer<typeof targetPracticeDraftSchema>;
