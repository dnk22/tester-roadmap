import type { OperationType } from "../../../../../src/features/data-core/dataContracts.ts";

export type CacheFamily =
  | "bootstrap"
  | "lesson-status-map"
  | "progress-summary"
  | "phase-progress"
  | "question-progress"
  | "practice-progress";

export function cacheAffectedBy(kind: OperationType): readonly CacheFamily[] {
  switch (kind) {
    case "OPEN_LESSON":
      return ["bootstrap", "lesson-status-map", "phase-progress"];
    case "SUBMIT_QUIZ":
      return [
        "bootstrap",
        "lesson-status-map",
        "progress-summary",
        "phase-progress",
        "question-progress",
      ];
    case "OPEN_PRACTICE":
      return ["practice-progress", "phase-progress"];
    case "SUBMIT_PRACTICE":
      return [
        "bootstrap",
        "progress-summary",
        "phase-progress",
        "practice-progress",
      ];
    case "SAVE_ARTIFACT":
    case "DELETE_ARTIFACT":
    case "SET_BOOKMARK":
      return [];
  }
}
