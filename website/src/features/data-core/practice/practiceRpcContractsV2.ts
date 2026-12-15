import { z } from "astro/zod";
import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import {
  practiceResultSummarySchema,
  type PracticeResultSummary,
} from "../../practice/core/practiceAssessmentV2.ts";
import { jsonBytes, PRACTICE_RESULT_BYTES } from "../history/historyV2.ts";
import {
  nonnegativeCount,
  operationIdSchema,
  targetContentId,
  utcTimestampSchema,
} from "../review/quizContractsV2.ts";
import { assessmentResultSchema } from "../local/recordsV2.ts";
import { parsePracticeProgress } from "./practiceContract.ts";

export function canonicalPracticeUtc(value: string) {
  return value.replace(
    /(?:\.(\d{1,6}))?(?:Z|\+00:00)$/,
    (_match, fraction: string | undefined) =>
      "." + (fraction ?? "").padEnd(6, "0") + "Z",
  );
}

function assessmentMatches(summary: PracticeResultSummary, result: string) {
  switch (summary.componentKey) {
    case "system-observation":
      return result === "NOT_ASSESSED";
    case "boundary-values":
      return (
        result ===
        (summary.missing.length || summary.extra.length ? "FAILED" : "PASSED")
      );
    case "registration-report":
      return result === "SELF_ASSESSED";
  }
}

const confirmedGrade = {
  practiceId: targetContentId,
  completionStatus: z.literal("COMPLETED"),
  assessmentResult: assessmentResultSchema,
  score: z.null(),
  resultSummary: practiceResultSummarySchema.refine(
    (body) => jsonBytes(body) <= PRACTICE_RESULT_BYTES,
  ),
  submittedAt: utcTimestampSchema,
};

const practiceProgressSchema = z
  .strictObject({
    practiceId: targetContentId,
    completionStatus: z.literal("COMPLETED"),
    latestAssessmentResult: assessmentResultSchema,
    attemptCount: nonnegativeCount,
    passedCount: nonnegativeCount,
    failedCount: nonnegativeCount,
    startedAt: utcTimestampSchema,
    completedAt: utcTimestampSchema,
    lastAttemptedAt: utcTimestampSchema,
    updatedAt: utcTimestampSchema,
  })
  .refine((entry) => parsePracticeProgress(entry) !== undefined);

const practiceConfirmationSchema = z
  .strictObject({
    ...confirmedGrade,
    attemptId: operationIdSchema,
    practiceProgress: practiceProgressSchema,
  })
  .refine((result) => {
    const submitted = canonicalPracticeUtc(result.submittedAt);
    const latest = canonicalPracticeUtc(
      result.practiceProgress.lastAttemptedAt,
    );
    return (
      assessmentMatches(result.resultSummary, result.assessmentResult) &&
      result.practiceProgress.practiceId === result.practiceId &&
      result.practiceProgress.attemptCount >= 1 &&
      latest >= submitted &&
      (latest > submitted ||
        result.practiceProgress.latestAssessmentResult ===
          result.assessmentResult)
    );
  });

const practiceReceiptSchema = z.strictObject({
  status: z.literal("ALREADY_PROCESSED"),
  operationId: operationIdSchema,
  processedAt: utcTimestampSchema,
  resultReference: operationIdSchema,
});

export const practiceRpcResultSchema = z.union([
  practiceConfirmationSchema,
  practiceReceiptSchema,
]);
export type PracticeRpcResult = z.infer<typeof practiceRpcResultSchema>;

export const targetPracticeDetailSchema = z
  .strictObject({
    ...confirmedGrade,
    id: operationIdSchema,
    practiceVersion: semanticVersionSchema,
    engineVersion: semanticVersionSchema,
    startedAt: utcTimestampSchema,
  })
  .refine(
    (result) =>
      result.engineVersion === result.resultSummary.engineVersion &&
      (result.resultSummary.componentKey !== "system-observation" ||
        result.practiceVersion === result.engineVersion) &&
      canonicalPracticeUtc(result.submittedAt) >=
        canonicalPracticeUtc(result.startedAt) &&
      assessmentMatches(result.resultSummary, result.assessmentResult),
  );
