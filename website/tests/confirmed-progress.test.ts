import assert from "node:assert/strict";
import { test } from "node:test";
import { confirmedProgressRows } from "../src/components/dashboard/confirmedProgress.ts";
import { quizMetrics } from "../src/features/data-core/learning/progressV2.ts";

test("no confirmed model does not fabricate a numerator or a bank count", () => {
  const rows = confirmedProgressRows({ lessons: 3, practices: 0 });
  assert.deepEqual(
    rows.map(({ current, total, label }) => [current, total, label]),
    [
      [null, 3, "—/3"],
      [null, null, "—"],
      [0, 0, "0/0"],
    ],
  );
});

test("confirmed learning and practice render independently of bank availability", () => {
  const stats = {
    learning: {
      publishedLessons: 5,
      completedLessons: 2,
      inProgressLessons: 1,
      publishedModules: 2,
      completedModules: 0,
      passedModuleQuizzes: 1,
      lessonCompletionPercentage: 40,
      moduleCompletionPercentage: 0,
    },
    practice: {
      publishedPractices: 4,
      completedPractices: 1,
      inProgressPractices: 2,
      completionPercentage: 25,
    },
  };
  const off = confirmedProgressRows({ lessons: 5, practices: 4 }, stats);
  assert.deepEqual(
    off.map(({ label }) => label),
    ["2/5", "—", "1/4"],
  );
  const quiz = quizMetrics(
    new Map([
      ["one", 1],
      ["two", 1],
    ]),
    new Map([
      [
        "one",
        {
          attemptCount: 2,
          correctCount: 1,
          incorrectCount: 1,
          lastResult: "CORRECT",
          lastQuestionVersion: 1,
        },
      ],
    ]),
  );
  assert.deepEqual(
    confirmedProgressRows({ lessons: 5, practices: 4 }, { ...stats, quiz }).map(
      ({ label }) => label,
    ),
    ["2/5", "1/2", "1/4"],
  );
});
