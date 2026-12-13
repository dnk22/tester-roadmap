import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  aggregateGuestProgressV2,
  moduleCompletion,
  type GuestProgressFactsV2,
  type GuestPublishedProgressScope,
} from "../src/features/data-core/learning/progressV2.ts";
import {
  createTargetProgressRpc,
  progressSummaryV2Schema,
} from "../src/features/data-core/learning/progressRpcV2.ts";

const published: GuestPublishedProgressScope = {
  scope: { scopeType: "GLOBAL", scopeId: "global" },
  lessonIds: ["lesson-a", "lesson-b", "lesson-c", "lesson-d"],
  modules: [
    { moduleId: "mod-a", lessonIds: ["lesson-a"], assessmentVersion: 2 },
    {
      moduleId: "mod-b",
      lessonIds: ["lesson-b", "lesson-c", "lesson-d"],
      assessmentVersion: 3,
    },
  ],
  practiceIds: ["practice-multi", "practice-multi"],
  questionVersions: new Map([
    ["q-a", 2],
    ["q-b", 2],
    ["q-c", 2],
  ]),
};
const local: GuestProgressFactsV2 = {
  lessons: new Map([
    ["lesson-a", "COMPLETED"],
    ["lesson-b", "COMPLETED"],
    ["lesson-c", "IN_PROGRESS"],
    ["lesson-archived", "COMPLETED"],
  ]),
  passes: new Map([
    ["mod-a", [2]],
    ["mod-b", [2]],
  ]),
  retainedDesignatedModules: new Set(),
  questions: new Map([
    [
      "q-a",
      {
        attemptCount: 4,
        correctCount: 1,
        incorrectCount: 3,
        lastResult: "INCORRECT",
        lastQuestionVersion: 1,
      },
    ],
    [
      "q-b",
      {
        attemptCount: 2,
        correctCount: 2,
        incorrectCount: 0,
        lastResult: "CORRECT",
        lastQuestionVersion: 2,
      },
    ],
    [
      "q-archived",
      {
        attemptCount: 20,
        correctCount: 20,
        incorrectCount: 0,
        lastResult: "CORRECT",
        lastQuestionVersion: 2,
      },
    ],
  ]),
  practices: new Map([["practice-multi", "COMPLETED"]]),
  totalActivity: { quizSubmissions: 12, practiceSubmissions: 6 },
};

test("Guest aggregate uses raw eligible counts, active module versions and unique Practice IDs", () => {
  const result = aggregateGuestProgressV2(published, local);
  assert.equal(result?.kind, "COMPLETE");
  if (result?.kind !== "COMPLETE") throw new Error("expected complete fixture");
  const summary = result.summary;
  assert.equal(summary.learning.lessonCompletionPercentage, 50);
  assert.equal(summary.learning.publishedModules, 2);
  assert.equal(summary.learning.completedModules, 1);
  assert.equal(summary.quiz.totalAnswers, 6);
  assert.equal(summary.quiz.attemptAccuracyPercentage, 50);
  assert.equal(summary.quiz.currentAccuracyPercentage, 100);
  assert.equal(summary.quiz.needsReviewQuestions, 1);
  assert.equal(summary.practice.publishedPractices, 1);
  assert.deepEqual(summary.activity, {
    quizSubmissions: 12,
    practiceSubmissions: 6,
  });
  assert.ok(progressSummaryV2Schema.safeParse(summary).success);
});

test("incomplete bank facts remain unavailable; failed-only retained module activity can be pruned", () => {
  const { questionVersions: _, ...scope } = published;
  const partial = aggregateGuestProgressV2(scope, local);
  assert.equal(partial?.kind, "BANK_UNAVAILABLE");
  assert.ok(
    partial?.kind === "BANK_UNAVAILABLE" && !("quiz" in partial.partial),
  );
  const noLessonFacts = {
    eligible: true,
    lessons: [undefined],
    assessmentVersion: 3,
    passedVersions: [],
  };
  assert.equal(
    moduleCompletion({ ...noLessonFacts, startedDesignatedQuiz: true }),
    "IN_PROGRESS",
  );
  assert.equal(
    moduleCompletion({ ...noLessonFacts, startedDesignatedQuiz: false }),
    "NOT_STARTED",
  );
  assert.equal(
    moduleCompletion({
      ...noLessonFacts,
      startedDesignatedQuiz: false,
      passedVersions: [2],
    }),
    "IN_PROGRESS",
  );
});

test("Account read rejects impossible DTOs and checks the expected state and current owner fence", async () => {
  const result = aggregateGuestProgressV2(published, local);
  if (result?.kind !== "COMPLETE") throw new Error("expected complete fixture");
  const responses: unknown[] = [
    result.summary,
    {
      ...result.summary,
      quiz: { ...result.summary.quiz, coveragePercentage: 0 },
    },
  ];
  const calls: { path: string; body: unknown }[] = [];
  const expected = { schemaVersion: 1, contentDigest: "d".repeat(64) };
  let current = true;
  const client = createClient("https://unit-fixture.invalid", "inert-fixture", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: async (input, init) => {
        calls.push({
          path: new URL(String(input)).pathname,
          body: JSON.parse(String(init?.body)),
        });
        return Response.json(responses.shift());
      },
    },
  });
  const rpc = createTargetProgressRpc(client, expected, () => current);
  assert.deepEqual(await rpc.summary(published.scope), {
    ok: true,
    value: result.summary,
  });
  assert.deepEqual(calls[0], {
    path: "/rest/v1/rpc/get_progress_summary",
    body: {
      p_scope_type: "GLOBAL",
      p_scope_id: "global",
      p_expected_schema_version: 1,
      p_expected_content_digest: expected.contentDigest,
    },
  });
  assert.deepEqual(await rpc.summary(published.scope), {
    ok: false,
    reason: "INTERNAL_ERROR",
  });
  current = false;
  assert.deepEqual(await rpc.bootstrap(), { ok: false, reason: "CANCELLED" });
  assert.equal(calls.length, 2);
});
