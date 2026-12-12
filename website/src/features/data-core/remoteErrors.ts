import type { DataError } from "./dataErrors.ts";

export function mapRemoteError(
  error: { code: string; message: string },
  status: number,
): DataError {
  if (status === 0) return "NETWORK_ERROR";
  if (status === 401) return "UNAUTHENTICATED";
  if (status === 403 || error.code === "42501") return "FORBIDDEN";
  if (status === 429) return "RATE_LIMITED";
  if (error.code === "22P02") return "VALIDATION_ERROR";
  if (error.code === "P0001") {
    switch (error.message) {
      case "UNAUTHENTICATED":
      case "VALIDATION_ERROR":
      case "CONTENT_NOT_FOUND":
      case "NOT_FOUND":
      case "CONTENT_VERSION_MISMATCH":
      case "OPERATION_CONFLICT":
        return error.message;
    }
  }
  return "INTERNAL_ERROR";
}
