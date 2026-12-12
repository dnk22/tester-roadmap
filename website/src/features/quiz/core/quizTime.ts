import { QuizCoreError } from "./quizErrors.ts";

export function quizTimestamp(time: number) {
  const date = new Date(time);
  if (!Number.isSafeInteger(time) || !Number.isFinite(date.getTime())) {
    throw new QuizCoreError(
      "INVALID_TIME",
      "Expected a valid timestamp in milliseconds.",
    );
  }
  return date.toISOString();
}
