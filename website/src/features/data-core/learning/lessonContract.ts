import type { LessonProgress, MutationResult } from "../dataContracts.ts";

export const LESSON_BATCH_SIZE = 100;
export const LESSON_OPEN_INTERVAL_MS = 1000;

export function isContentId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    [...value].length <= 128 &&
    value === value.trim()
  );
}

export function isOperationId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value)
  );
}

export function isLessonStatus(
  value: unknown,
): value is LessonProgress["status"] {
  return value === "IN_PROGRESS" || value === "COMPLETED";
}

export function isJsonRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isUtcTimestamp(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const prefix =
    /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.\d{1,6})?(?:Z|\+00:00)$/.exec(
      value,
    )?.[1];
  if (!prefix || prefix.startsWith("0000")) return false;
  const at = Date.parse(value);
  return (
    Number.isFinite(at) && new Date(at).toISOString().slice(0, 19) === prefix
  );
}

export function parseLessonMutation(
  value: unknown,
): MutationResult<LessonProgress> | undefined {
  if (!isJsonRecord(value)) return undefined;
  if (value.status === "ALREADY_PROCESSED") {
    const { operationId, processedAt, resultReference } = value;
    return isOperationId(operationId) &&
      isUtcTimestamp(processedAt) &&
      (resultReference === null || isOperationId(resultReference))
      ? {
          status: "ALREADY_PROCESSED",
          operationId,
          processedAt,
          resultReference,
        }
      : undefined;
  }
  const {
    lessonId,
    status,
    startedAt,
    completedAt,
    lastAccessedAt,
    updatedAt,
  } = value;
  if (
    !isContentId(lessonId) ||
    !isLessonStatus(status) ||
    !isUtcTimestamp(startedAt) ||
    !isUtcTimestamp(lastAccessedAt) ||
    !isUtcTimestamp(updatedAt) ||
    !(completedAt === null || isUtcTimestamp(completedAt)) ||
    (status === "COMPLETED") !== (completedAt !== null)
  )
    return undefined;
  const start = Date.parse(startedAt);
  if (
    Date.parse(lastAccessedAt) < start ||
    Date.parse(updatedAt) < start ||
    (completedAt !== null && Date.parse(completedAt) < start)
  )
    return undefined;
  return {
    lessonId,
    status,
    startedAt,
    completedAt,
    lastAccessedAt,
    updatedAt,
  };
}
