import type {
  ArtifactSummary,
  ArtifactType,
  AssessmentResult,
  Bookmark,
  JsonObject,
  OpenPracticeRequest,
  PracticeArtifact,
  PracticeAttemptDetail,
  PracticeProgress,
  PracticeSubmissionResult,
  SaveArtifactRequest,
  SubmitPracticeRequest,
  TargetType,
} from "../dataContracts.ts";
import {
  isContentId,
  isJsonRecord,
  isLessonStatus,
  isOperationId,
  isUtcTimestamp,
} from "../learning/lessonContract.ts";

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

export function isTargetType(value: unknown): value is TargetType {
  return value === "LESSON" || value === "QUESTION" || value === "PRACTICE";
}

export function isArtifactType(value: unknown): value is ArtifactType {
  return value === "NOTE" || value === "TEST_CASE" || value === "BUG_REPORT";
}

function assessment(value: unknown): value is AssessmentResult {
  return (
    value === "PASSED" ||
    value === "FAILED" ||
    value === "SELF_ASSESSED" ||
    value === "NOT_ASSESSED"
  );
}

function count(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 2_147_483_647
  );
}

function text(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

const forbiddenText =
  /data:[^,;\s]+;base64,|authorization\s*:\s*(bearer|basic)\s+[a-z0-9+/_=.~-]+/i;

export function parseArtifactContent(
  type: ArtifactType,
  value: unknown,
): JsonObject | undefined {
  if (!isJsonRecord(value)) return undefined;
  const keys = Object.keys(value).length;
  let content: JsonObject;
  if (type === "NOTE") {
    if (keys !== 1 || !text(value.text)) return undefined;
    content = { text: value.text };
  } else {
    if (
      keys !== (type === "TEST_CASE" ? 2 : 3) ||
      !Array.isArray(value.steps) ||
      value.steps.length < 1 ||
      value.steps.length > 64 ||
      !value.steps.every(text) ||
      !text(value.expected)
    )
      return undefined;
    content = { steps: [...value.steps], expected: value.expected };
    if (type === "BUG_REPORT") {
      if (!text(value.actual)) return undefined;
      content.actual = value.actual;
    }
  }
  const fields = Object.values(content).flatMap((item) =>
    Array.isArray(item) ? item : [item],
  );
  if (
    fields.some((item) => typeof item !== "string" || forbiddenText.test(item))
  )
    return undefined;
  // Match the serialized separators used by PostgreSQL JSONB for these flat demo objects.
  const entries = Object.entries(content).map(
    ([key, item]) =>
      JSON.stringify(key) +
      ": " +
      (Array.isArray(item)
        ? "[" + item.map((child) => JSON.stringify(child)).join(", ") + "]"
        : JSON.stringify(item)),
  );
  const plain = "{" + entries.join(", ") + "}";
  return new TextEncoder().encode(plain).byteLength <= 262_144
    ? content
    : undefined;
}

export function normalizeArtifact(request: SaveArtifactRequest) {
  if (
    !isOperationId(request.operationId) ||
    !isOperationId(request.artifactId) ||
    !isContentId(request.practiceId) ||
    !isArtifactType(request.artifactType) ||
    request.schemaVersion !== 1 ||
    !text(request.title) ||
    request.title !== request.title.trim() ||
    [...request.title].length > 200 ||
    forbiddenText.test(request.title)
  )
    return undefined;
  const content = parseArtifactContent(request.artifactType, request.content);
  return content ? { ...request, content } : undefined;
}

export function parsePracticeProgress(
  value: unknown,
  columns = false,
): PracticeProgress | undefined {
  if (!isJsonRecord(value)) return undefined;
  const field = (dto: string, col: string) => value[columns ? col : dto];
  const id = field("practiceId", "practice_id");
  const status = field("completionStatus", "completion_status");
  const result = field("latestAssessmentResult", "latest_assessment_result");
  const attempts = field("attemptCount", "attempt_count");
  const passed = field("passedCount", "passed_count");
  const failed = field("failedCount", "failed_count");
  const start = field("startedAt", "started_at");
  const completed = field("completedAt", "completed_at");
  const last = field("lastAttemptedAt", "last_attempted_at");
  const updated = field("updatedAt", "updated_at");
  if (
    !isContentId(id) ||
    !isLessonStatus(status) ||
    !assessment(result) ||
    !count(attempts) ||
    !count(passed) ||
    !count(failed) ||
    passed + failed > attempts ||
    !isUtcTimestamp(start) ||
    !isUtcTimestamp(updated) ||
    !(completed === null || isUtcTimestamp(completed)) ||
    !(last === null || isUtcTimestamp(last)) ||
    (completed !== null) !== (status === "COMPLETED") ||
    (last === null) !== (attempts === 0) ||
    (attempts === 0 && result !== "NOT_ASSESSED")
  )
    return undefined;
  const time = Date.parse(start);
  if (
    Date.parse(updated) <
      Math.max(
        time,
        completed === null ? time : Date.parse(completed),
        last === null ? time : Date.parse(last),
      ) ||
    (completed !== null && Date.parse(completed) < time) ||
    (last !== null && Date.parse(last) < time)
  )
    return undefined;
  return {
    practiceId: id,
    completionStatus: status,
    latestAssessmentResult: result,
    attemptCount: attempts,
    passedCount: passed,
    failedCount: failed,
    startedAt: start,
    completedAt: completed,
    lastAttemptedAt: last,
    updatedAt: updated,
  };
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
    !assessment(assessmentResult) ||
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

export function parseBookmark(
  value: unknown,
  columns = false,
): Bookmark | undefined {
  if (!isJsonRecord(value)) return undefined;
  const type = value[columns ? "target_type" : "targetType"];
  const id = value[columns ? "target_id" : "targetId"];
  const when = value[columns ? "created_at" : "createdAt"];
  return isTargetType(type) && isContentId(id) && isUtcTimestamp(when)
    ? { targetType: type, targetId: id, createdAt: when }
    : undefined;
}

export function parseArtifactSummary(
  value: unknown,
  columns = false,
): ArtifactSummary | undefined {
  if (!isJsonRecord(value)) return undefined;
  const { id, title } = value;
  const practiceId = value[columns ? "practice_id" : "practiceId"];
  const type = value[columns ? "artifact_type" : "artifactType"];
  const version = value[columns ? "schema_version" : "schemaVersion"];
  const created = value[columns ? "created_at" : "createdAt"];
  const updated = value[columns ? "updated_at" : "updatedAt"];
  if (
    !isOperationId(id) ||
    !isContentId(practiceId) ||
    !isArtifactType(type) ||
    !text(title) ||
    !count(version) ||
    version < 1 ||
    !isUtcTimestamp(created) ||
    !isUtcTimestamp(updated) ||
    Date.parse(updated) < Date.parse(created)
  )
    return undefined;
  return {
    id,
    practiceId,
    artifactType: type,
    title,
    schemaVersion: version,
    createdAt: created,
    updatedAt: updated,
  };
}

export function parseArtifact(value: unknown): PracticeArtifact | undefined {
  if (!isJsonRecord(value)) return undefined;
  const summary = parseArtifactSummary(value);
  if (!summary || summary.schemaVersion !== 1) return undefined;
  const content = parseArtifactContent(summary.artifactType, value.content);
  return content ? { ...summary, content } : undefined;
}
