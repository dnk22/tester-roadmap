import type { QuizMode } from "../../data-core/dataContracts.ts";
import { MAX_QUIZ_QUESTIONS } from "../core/quizSchemas.ts";

export const catalogModes = [
  "RANDOM",
  "ALL",
  "UNANSWERED",
  "INCORRECT",
  "BOOKMARKED",
] as const;
export const catalogCounts = [5, 10, 20, 30, 50, "ALL"] as const;
export type CatalogCount = (typeof catalogCounts)[number];

export function catalogAttemptCount(
  eligible: number,
  count: CatalogCount,
  mode: QuizMode,
) {
  if (
    !Number.isSafeInteger(eligible) ||
    eligible <= 0 ||
    !catalogCounts.includes(count) ||
    (mode === "ALL" && count !== "ALL")
  )
    return undefined;
  if (count === "ALL") return Math.min(eligible, MAX_QUIZ_QUESTIONS);
  return count <= eligible ? count : undefined;
}
