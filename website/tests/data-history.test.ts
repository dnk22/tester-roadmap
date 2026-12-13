import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  attemptBoundary,
  attemptFilter,
  attemptPage,
} from "../src/features/data-core/history/attemptCursor.ts";
import {
  demoFreeProgress,
  parseActivity,
  parseQuizAttemptDetail,
  validActivityWindow,
} from "./fixtures/historical-v1/data-core/history/historyContract.ts";
import { createRemoteHistoryRepository } from "./fixtures/historical-v1/data-core/history/remoteHistory.ts";

const ts = "2026-12-11T13:00:00.123456+00:00";
const fixtureId = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const scope = {
  scopeType: "LESSON" as const,
  scopeId: "demo-request-response",
};
const quiz = {
  id: fixtureId(1),
  ...scope,
  quizMode: "ALL",
  assessmentVersion: "1",
  totalQuestions: 1,
  correctAnswers: 1,
  incorrectAnswers: 0,
  startedAt: "2026-12-11T12:57:00Z",
  submittedAt: ts,
  answers: [
    {
      questionId: "demo-request-q1",
      questionVersion: "1",
      selectedAnswerIds: ["compare-body"],
      isCorrect: true,
    },
  ],
};

test("history cursor preserves Postgres precision and rejects another scope, mode or list", () => {
  const first = attemptBoundary(
    "account",
    "quiz",
    ["LESSON", "demo-request-response"],
    { limit: 1 },
  );
  assert.ok(first);
  const page = attemptPage(first, [quiz, { ...quiz, id: fixtureId(2) }]);
  assert.ok(page.nextCursor);
  for (const boundary of [
    attemptBoundary("guest", "quiz", ["LESSON", "demo-request-response"], {
      cursor: page.nextCursor,
    }),
    attemptBoundary(
      "account",
      "practice",
      ["LESSON", "demo-request-response"],
      { cursor: page.nextCursor },
    ),
    attemptBoundary("account", "quiz", ["PHASE", "phase-01"], {
      cursor: page.nextCursor,
    }),
  ])
    assert.equal(boundary, undefined);
  const next = attemptBoundary(
    "account",
    "quiz",
    ["LESSON", "demo-request-response"],
    { cursor: page.nextCursor },
  );
  assert.deepEqual(next?.after, [ts, fixtureId(1)]);
  assert.ok(next?.after && attemptFilter(next.after).includes(ts));
});

test("calendar bounds and formal no-content rates never guess a percentage or scoped lifetime total", () => {
  assert.equal(validActivityWindow("2024-01-01", "2024-12-31"), true);
  assert.equal(validActivityWindow("2024-01-01", "2025-01-01"), false);
  assert.equal(validActivityWindow("2026-02-30", "2026-03-01"), false);
  assert.equal(demoFreeProgress(null, null).quizSubmissions, null);
  assert.equal(demoFreeProgress(5, 3).learnPercentage, null);
  assert.equal(demoFreeProgress(5, 3).completedLessons, 0);
});

test("quiz detail and timeline omit unexpected body fields and reject inconsistent grades", () => {
  assert.deepEqual(
    parseQuizAttemptDetail({ ...quiz, owner_email: "fixture@example.test" }),
    quiz,
  );
  assert.equal(
    parseQuizAttemptDetail({
      ...quiz,
      answers: [{ ...quiz.answers[0], isCorrect: false }],
    }),
    undefined,
  );
  const feed = {
    type: "ARTIFACT_SAVED",
    id: fixtureId(2),
    contentId: "demo-range-p1",
    occurredAt: ts,
    summary: { artifactType: "NOTE", content: { text: "not exported" } },
  };
  assert.deepEqual(parseActivity(feed), {
    ...feed,
    summary: { artifactType: "NOTE" },
  });
});

test("remote history fetches bounded projections and applies the strict second-page cursor", async () => {
  let n = 0;
  const row = {
    id: fixtureId(1),
    scope_id: quiz.scopeId,
    scope_type: quiz.scopeType,
    quiz_mode: quiz.quizMode,
    assessment_version: "1",
    total_questions: 1,
    correct_answers: 1,
    incorrect_answers: 0,
    started_at: quiz.startedAt,
    submitted_at: ts,
  };
  const sdk = createClient(
    "https://testerlab.example.test",
    "test-fixture-only",
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: async (input, init) => {
          n++;
          const url = new URL(String(input));
          assert.equal(url.pathname, "/rest/v1/quiz_history");
          assert.equal(new Headers(init?.headers).get("accept-profile"), "api");
          assert.equal(
            url.searchParams.get("select")?.split(",").includes("answers"),
            false,
          );
          assert.equal(url.searchParams.get("scope_type"), "eq.LESSON");
          assert.equal(url.searchParams.get("limit"), "2");
          if (n === 1)
            return Response.json([{ ...row, id: fixtureId(2) }, row]);
          assert.ok(
            url.searchParams
              .get("or")
              ?.includes('submitted_at.lt."' + ts + '"'),
          );
          return Response.json([row]);
        },
      },
    },
  );
  const repo = createRemoteHistoryRepository(sdk, () => true);
  const first = await repo.getQuizHistory({ scope, limit: 1 });
  assert.ok(first.ok && first.value.nextCursor);
  const second = await repo.getQuizHistory({
    scope,
    limit: 1,
    cursor: first.value.nextCursor,
  });
  assert.ok(second.ok);
  assert.deepEqual(
    second.value.items.map((item) => item.id),
    [fixtureId(1)],
  );
  assert.equal(second.value.nextCursor, null);
});
