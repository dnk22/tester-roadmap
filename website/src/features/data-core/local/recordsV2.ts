import { z } from "astro/zod";
import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import { practicePayloadSchema } from "../../practice/core/practiceSchemas.ts";
import {
  ARTIFACT_BYTES,
  jsonBytes,
  PRACTICE_RESULT_BYTES,
} from "../history/historyV2.ts";
import { isUtcTimestamp } from "../learning/lessonContract.ts";
import {
  epochSchema,
  nonnegativeCount,
  operationIdSchema,
  targetContentId,
} from "../review/quizContractsV2.ts";
import { normalizeArtifact } from "../practice/practiceContract.ts";

export const assessmentResultSchema = z.enum([
  "PASSED",
  "FAILED",
  "SELF_ASSESSED",
  "NOT_ASSESSED",
]);
export const completionSchema = z.enum(["IN_PROGRESS", "COMPLETED"]);
export const artifactTypeSchema = z.enum(["TEST_CASE", "BUG_REPORT", "NOTE"]);
export const bookmarkTypeSchema = z.enum(["LESSON", "QUESTION", "PRACTICE"]);
export const artifactBodySchema = practicePayloadSchema.refine(
  (body) => jsonBytes(body) <= ARTIFACT_BYTES,
);
export const practiceResultSchema = practicePayloadSchema.refine(
  (body) => jsonBytes(body) <= PRACTICE_RESULT_BYTES,
);
const gradeScore = z.number().min(0).max(100).nullable();

const completedFields = {
  startedAt: epochSchema,
  completedAt: epochSchema.nullable(),
  updatedAt: epochSchema,
};
const completedAtValid = (status: string, time: number | null, start: number) =>
  (status === "COMPLETED") === (time !== null) &&
  (time === null || time >= start);

export const lessonRowV2Schema = z
  .strictObject({
    lessonId: targetContentId,
    status: completionSchema,
    ...completedFields,
    lastAccessedAt: epochSchema,
  })
  .refine(
    (row) =>
      completedAtValid(row.status, row.completedAt, row.startedAt) &&
      row.lastAccessedAt >= row.startedAt &&
      row.updatedAt >= row.startedAt,
  );
export const questionRowV2Schema = z
  .strictObject({
    questionId: targetContentId,
    lastQuestionVersion: semanticVersionSchema,
    lastResult: z.enum(["CORRECT", "INCORRECT"]),
    attemptCount: z.number().int().positive(),
    correctCount: nonnegativeCount,
    incorrectCount: nonnegativeCount,
    firstAnsweredAt: epochSchema,
    lastAnsweredAt: epochSchema,
    updatedAt: epochSchema,
  })
  .refine(
    (row) =>
      row.attemptCount === row.correctCount + row.incorrectCount &&
      (row.lastResult === "CORRECT" ? row.correctCount : row.incorrectCount) >
        0 &&
      row.lastAnsweredAt >= row.firstAnsweredAt &&
      row.updatedAt >= row.firstAnsweredAt,
  );
export const moduleQuizPassRowSchema = z.strictObject({
  moduleId: targetContentId,
  assessmentVersion: semanticVersionSchema,
  attemptId: operationIdSchema,
  passedAt: epochSchema,
});
export const practiceProgressRowV2Schema = z
  .strictObject({
    practiceId: targetContentId,
    completionStatus: completionSchema,
    latestAssessmentResult: assessmentResultSchema,
    attemptCount: nonnegativeCount,
    passedCount: nonnegativeCount,
    failedCount: nonnegativeCount,
    ...completedFields,
    lastAttemptedAt: epochSchema.nullable(),
  })
  .refine(
    (row) =>
      completedAtValid(row.completionStatus, row.completedAt, row.startedAt) &&
      row.passedCount + row.failedCount <= row.attemptCount &&
      row.updatedAt >= row.startedAt &&
      (row.lastAttemptedAt === null || row.lastAttemptedAt >= row.startedAt),
  );
export const practiceAttemptRowV2Schema = z
  .strictObject({
    id: operationIdSchema,
    practiceId: targetContentId,
    practiceVersion: semanticVersionSchema,
    engineVersion: semanticVersionSchema,
    completionStatus: completionSchema,
    assessmentResult: assessmentResultSchema,
    score: gradeScore,
    resultSummary: practiceResultSchema,
    startedAt: epochSchema,
    submittedAt: epochSchema,
  })
  .refine((row) => row.submittedAt >= row.startedAt);
export const artifactRowV2Schema = z
  .strictObject({
    id: operationIdSchema,
    practiceId: targetContentId,
    artifactType: artifactTypeSchema,
    title: z.string(),
    schemaVersion: z.literal(1),
    content: artifactBodySchema,
    createdAt: epochSchema,
    updatedAt: epochSchema,
  })
  .refine(
    (row) =>
      row.updatedAt >= row.createdAt &&
      normalizeArtifact({ ...row, artifactId: row.id, operationId: row.id }) !==
        undefined,
  );
export const bookmarkRowV2Schema = z.strictObject({
  targetType: bookmarkTypeSchema,
  targetId: targetContentId,
  createdAt: epochSchema,
});
export const dailyActivityRowV2Schema = z.strictObject({
  activityDate: z
    .string()
    .refine((value) => isUtcTimestamp(value + "T00:00:00Z")),
  lessonsCompleted: nonnegativeCount,
  quizSubmissions: nonnegativeCount,
  questionsAnswered: nonnegativeCount,
  practiceSubmissions: nonnegativeCount,
});

export type GuestModuleQuizPass = z.infer<typeof moduleQuizPassRowSchema>;
export type GuestPracticeAttemptV2 = z.infer<typeof practiceAttemptRowV2Schema>;
