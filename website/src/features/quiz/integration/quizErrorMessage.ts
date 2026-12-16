import type { MessageKey } from "../../../i18n/messages.ts";
import type { TargetDataError } from "../../data-core/sync/errorsV2.ts";

export function quizAttemptMessage(reason: TargetDataError): MessageKey {
  switch (reason) {
    case "CONTENT_NOT_FOUND":
      return "catalogScopeUnavailable";
    case "CONTENT_VERSION_MISMATCH":
      return "quizAssessmentChanged";
    case "CONTENT_NOT_READY":
      return "catalogUnavailable";
    case "ASSIGNMENT_EXPIRED":
    case "ASSIGNMENT_REVOKED":
    case "ASSIGNMENT_UNAVAILABLE":
      return "quizAssignmentEnded";
    case "NETWORK_ERROR":
      return "quizNeedsConnection";
    case "RATE_LIMITED":
      return "quizRateLimited";
    case "INSUFFICIENT_QUESTIONS":
      return "catalogCountTooHigh";
    case "OPERATION_CONFLICT":
      return "quizDraftConflict";
    default:
      return "quizSubmitError";
  }
}

export function endsQuizAssignment(reason?: TargetDataError) {
  return (
    reason === "ASSIGNMENT_EXPIRED" ||
    reason === "ASSIGNMENT_REVOKED" ||
    reason === "ASSIGNMENT_UNAVAILABLE" ||
    reason === "CONTENT_NOT_FOUND" ||
    reason === "CONTENT_VERSION_MISMATCH"
  );
}
