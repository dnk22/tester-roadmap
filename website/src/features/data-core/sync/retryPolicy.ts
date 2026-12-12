import type { DataError } from "../dataErrors.ts";

export const PENDING_LIMIT = 100;
export const PENDING_BYTE_LIMIT = 4 * 1024 * 1024;
const RETRY_DELAYS = [2_000, 5_000, 15_000];

export function retryablePendingError(reason: DataError): boolean {
  return reason === "NETWORK_ERROR" || reason === "RATE_LIMITED";
}

export function retryAfterTime(
  value: string | null,
  now: number,
): number | undefined {
  if (value === null) return undefined;
  if (/^[0-9]+$/.test(value)) {
    const seconds = Number(value);
    const at = now + 1_000 * seconds;
    return Number.isSafeInteger(at) ? at : undefined;
  }
  // Accept the unambiguous HTTP-date form, not date-like or relative values.
  if (
    !/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(
      value,
    )
  )
    return undefined;
  const at = Date.parse(value);
  return Number.isFinite(at) ? Math.max(now, at) : undefined;
}

export type PendingRetry =
  | {
      status: "PENDING";
      retryCount: number;
      nextRetryAt: number;
      lastErrorCode: DataError;
    }
  | {
      status: "FAILED";
      retryCount: number;
      nextRetryAt: number | null;
      lastErrorCode: DataError;
    };

// retryCount describes the number of the current automatic retry: zero for
// the original attempt. Call only after an actual or interrupted dispatch.
export function planPendingRetry(
  retryCount: number,
  reason: DataError,
  now: number,
  serverEarliestAt?: number,
): PendingRetry {
  const delay = RETRY_DELAYS[retryCount];
  if (!retryablePendingError(reason) || delay === undefined)
    return {
      status: "FAILED",
      retryCount,
      nextRetryAt:
        reason === "RATE_LIMITED" &&
        serverEarliestAt !== undefined &&
        serverEarliestAt > now
          ? serverEarliestAt
          : null,
      lastErrorCode: reason,
    };
  return {
    status: "PENDING",
    retryCount: retryCount + 1,
    nextRetryAt: Math.max(now + delay, serverEarliestAt ?? now),
    lastErrorCode: reason,
  };
}
