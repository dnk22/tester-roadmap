import type { AuthError } from "../auth/authTypes.ts";

export type DataError =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "CONTENT_NOT_FOUND"
  | "NOT_FOUND"
  | "CONTENT_VERSION_MISMATCH"
  | "OPERATION_CONFLICT"
  | "IMPORT_NOT_ALLOWED"
  | "NETWORK_ERROR"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "STORAGE_UNAVAILABLE"
  | "STORAGE_QUOTA"
  | "CANCELLED";

export type DataResult<T> =
  { ok: true; value: T } | { ok: false; reason: DataError };

export function mapAuthDataError(reason: AuthError): DataError {
  if (reason === "authNetwork") return "NETWORK_ERROR";
  if (reason === "authRateLimited") return "RATE_LIMITED";
  if (reason === "authInvalidCredentials") return "UNAUTHENTICATED";
  return "INTERNAL_ERROR";
}

export function mapStorageError(cause: unknown): DataError {
  const name =
    typeof cause === "object" && cause !== null && "name" in cause
      ? cause.name
      : undefined;
  if (name === "QuotaExceededError") return "STORAGE_QUOTA";
  if (name === "AbortError") return "CANCELLED";
  if (name === "MissingAPIError" || name === "SecurityError")
    return "STORAGE_UNAVAILABLE";
  return "INTERNAL_ERROR";
}
