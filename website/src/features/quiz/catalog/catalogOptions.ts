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

/** Only a confirmed reading may turn a preference into a usable count. */
export function catalogCountChoices(
  eligible: number | undefined,
  mode: QuizMode,
  preference?: CatalogCount,
) {
  const marks = catalogCounts.filter(
    (mark) =>
      eligible !== undefined &&
      (mark === "ALL" || mark <= MAX_QUIZ_QUESTIONS) &&
      catalogAttemptCount(eligible, mark, mode) !== undefined,
  );
  const preferred = preference ?? 10;
  const selected = marks.includes(preferred)
    ? preferred
    : marks.find((mark) => mark === "ALL");
  return {
    marks,
    selected,
    total:
      eligible !== undefined && selected !== undefined
        ? catalogAttemptCount(eligible, selected, mode)
        : undefined,
  };
}
