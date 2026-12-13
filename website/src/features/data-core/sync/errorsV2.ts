import { isDataError, type DataError, type DataResult } from "../dataErrors.ts";
import { retryablePendingError } from "./retryPolicy.ts";

const quizErrorCodes = [
  "ASSIGNMENT_EXPIRED",
  "ASSIGNMENT_REVOKED",
  "ASSIGNMENT_UNAVAILABLE",
  "ALREADY_SUBMITTED",
  "INSUFFICIENT_QUESTIONS",
  "CONTENT_NOT_READY",
  "ASSIGNMENT_LIMIT_REACHED",
] as const;

export type TargetDataError = DataError | (typeof quizErrorCodes)[number];
export type TargetDataResult<T> =
  Extract<DataResult<T>, { ok: true }> | { ok: false; reason: TargetDataError };

export function targetErrorCode(value: unknown): TargetDataError {
  if (isDataError(value)) return value;
  return quizErrorCodes.find((code) => value === code) ?? "INTERNAL_ERROR";
}

export function targetErrorIsRetryable(code: TargetDataError) {
  return isDataError(code) && retryablePendingError(code);
}
