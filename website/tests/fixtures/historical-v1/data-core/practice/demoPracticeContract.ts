import type {
  AssessmentResult,
  JsonObject,
  OpenPracticeRequest,
  PracticeAttemptDetail,
  PracticeSubmissionResult,
  SubmitPracticeRequest,
} from "../../../../../src/features/data-core/dataContracts.ts";
import {
  isContentId,
  isJsonRecord,
  isLessonStatus,
  isOperationId,
  isUtcTimestamp,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import {
  isAssessmentResult,
  parsePracticeProgress,
} from "../../../../../src/features/data-core/practice/practiceContract.ts";
export {
  isArtifactType,
  isTargetType,
  normalizeArtifact,
  parseArtifact,
  parseArtifactContent,
  parseArtifactSummary,
  parseBookmark,
  parsePracticeProgress,
} from "../../../../../src/features/data-core/practice/practiceContract.ts";

export type DemoPracticeDefinition = {
  version: string;
  engineKey: "range-check";
  minimum: number;
  maximum: number;
};
export type PracticeCatalog = (
  practiceId: string,
) => DemoPracticeDefinition | undefined;

type DemoSubmission =
  | { kind: "RANGE"; quantity: number }
  | { kind: "SELF_ASSESSMENT"; confirmed: true };

export function parseDemoSubmission(
  value: unknown,
): DemoSubmission | undefined {
  if (!isJsonRecord(value) || Object.keys(value).length !== 2) return undefined;
  if (
    value.kind === "RANGE" &&
    typeof value.quantity === "number" &&
    Number.isSafeInteger(value.quantity)
  )
    return { kind: "RANGE", quantity: value.quantity };
  if (value.kind === "SELF_ASSESSMENT" && value.confirmed === true)
    return { kind: "SELF_ASSESSMENT", confirmed: true };
  return undefined;
}

export function gradeDemoPractice(
  submission: DemoSubmission,
  model: DemoPracticeDefinition,
): {
  assessmentResult: AssessmentResult;
  score: number | null;
  resultSummary: JsonObject;
} {
  if (submission.kind === "SELF_ASSESSMENT")
    return {
      assessmentResult: "SELF_ASSESSED",
      score: null,
      resultSummary: submission,
    };
  const passed =
    submission.quantity >= model.minimum &&
    submission.quantity <= model.maximum;
  return {
    assessmentResult: passed ? "PASSED" : "FAILED",
    score: passed ? 100 : 0,
    resultSummary: submission,
  };
}

export function validOpenPractice(request: OpenPracticeRequest) {
  return isContentId(request.practiceId) && isOperationId(request.operationId);
}

export function normalizePracticeSubmit(request: SubmitPracticeRequest) {
  if (
    !isContentId(request.practiceId) ||
    !isContentId(request.practiceVersion) ||
    !isOperationId(request.attemptId) ||
    !isUtcTimestamp(request.startedAt)
  )
    return undefined;
  const submission = parseDemoSubmission(request.submission);
  return submission ? { ...request, submission } : undefined;
}

function parseGrade(value: Record<string, unknown>) {
  const {
    practiceId,
    completionStatus,
    assessmentResult,
    score,
    resultSummary,
    submittedAt,
  } = value;
  const summary = parseDemoSubmission(resultSummary);
  if (
    !isContentId(practiceId) ||
    !isLessonStatus(completionStatus) ||
    !isAssessmentResult(assessmentResult) ||
    !(
      score === null ||
      (typeof score === "number" &&
        Number.isFinite(score) &&
        score >= 0 &&
        score <= 100)
    ) ||
    !summary ||
    !isUtcTimestamp(submittedAt)
  )
    return undefined;
  return {
    practiceId,
    completionStatus,
    assessmentResult,
    score,
    resultSummary: summary,
    submittedAt,
  };
}

export function parsePracticeSubmission(
  value: unknown,
): PracticeSubmissionResult | undefined {
  if (!isJsonRecord(value) || !isOperationId(value.attemptId)) return undefined;
  const data = parseGrade(value);
  const progress = parsePracticeProgress(value.practiceProgress);
  if (
    !data ||
    !progress ||
    progress.practiceId !== data.practiceId ||
    data.completionStatus !== progress.completionStatus ||
    data.assessmentResult !== progress.latestAssessmentResult
  )
    return undefined;
  return { ...data, attemptId: value.attemptId, practiceProgress: progress };
}

export function parsePracticeAttempt(
  value: unknown,
): PracticeAttemptDetail | undefined {
  if (
    !isJsonRecord(value) ||
    !isOperationId(value.id) ||
    !isContentId(value.practiceVersion) ||
    !isUtcTimestamp(value.startedAt)
  )
    return undefined;
  const data = parseGrade(value);
  if (!data || Date.parse(value.startedAt) > Date.parse(data.submittedAt))
    return undefined;
  return {
    ...data,
    id: value.id,
    practiceVersion: value.practiceVersion,
    startedAt: value.startedAt,
  };
}
