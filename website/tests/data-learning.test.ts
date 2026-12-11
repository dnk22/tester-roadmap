import assert from "node:assert/strict";
import test from "node:test";
import { createLessonOpenLifecycle } from "../src/features/data-core/learning/lessonLifecycle.ts";
import { createClient } from "@supabase/supabase-js";
import {
  InvalidLegacyDataError,
  planLegacyMigration,
} from "../src/features/data-core/learning/legacyPlan.ts";
import { parseLessonMutation } from "../src/features/data-core/learning/lessonContract.ts";
import { createRemoteLearningRepository } from "../src/features/data-core/learning/remoteLearning.ts";

const guestId = "00000000-0000-4000-8000-000000000001";
const lessonId = "demo-request-response";
const practiceId = "demo-range-p1";
const questionId = "demo-request-q1";
const ts = "2026-12-11T13:00:00.001Z";
const tsLater = "2026-12-11T13:01:00.000Z";
const event = (n: number, kind: string, id: string, at = ts) => ({
  eventId: `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
  kind,
  id,
  at,
});
const catalog = {
  isLesson: (id: string) => id === lessonId,
  isPractice: (id: string) => id === practiceId,
  getQuestion: (id: string) =>
    id === questionId
      ? {
          version: "1",
          optionIds: ["status-only", "compare-body"],
          correctAnswerIds: ["compare-body"],
        }
      : undefined,
};

test("legacy deduplicates chronological events without fabricating completion or attempts", () => {
  const wrong = {
    ...event(4, "question-answered", questionId),
    correct: false,
    answerIds: ["status-only"],
  };
  const right = {
    ...event(5, "question-answered", questionId, tsLater),
    correct: true,
    answerIds: ["compare-body"],
  };
  const inconsistent = {
    ...event(6, "question-answered", questionId, tsLater),
    correct: true,
    answerIds: ["status-only"],
  };
  const plan = planLegacyMigration(
    JSON.stringify({
      schemaVersion: 1,
      guestId,
      events: [
        event(2, "lesson-completed", lessonId, tsLater),
        event(1, "lesson-opened", lessonId),
        right,
        wrong,
        wrong,
        inconsistent,
        {
          ...event(7, "practice-executed", practiceId),
          outcome: "accepted",
          ignored: "not stored",
        },
        event(8, "practice-completed", practiceId, tsLater),
      ],
    }),
    catalog,
  );
  assert.deepEqual(plan.lessons, [
    {
      lessonId,
      status: "IN_PROGRESS",
      startedAt: Date.parse(ts),
      completedAt: null,
      lastAccessedAt: Date.parse(ts),
      updatedAt: Date.parse(ts),
    },
  ]);
  assert.deepEqual(
    plan.questions.map((row) => [
      row.attemptCount,
      row.correctCount,
      row.incorrectCount,
      row.lastResult,
    ]),
    [[2, 1, 1, "CORRECT"]],
  );
  assert.deepEqual(
    plan.practices.map((row) => [
      row.completionStatus,
      row.latestAssessmentResult,
      row.attemptCount,
    ]),
    [["COMPLETED", "NOT_ASSESSED", 0]],
  );
  assert.deepEqual(plan.evidence.map((row) => row.reason).sort(), [
    "MANUAL_LESSON_COMPLETION",
    "NOT_SUBMITTED_ATTEMPT",
    "UNVERIFIABLE_QUESTION",
  ]);
  assert.ok(plan.evidence.every((row) => !("ignored" in row.legacyPayload)));
});

test("corrupt/newer data and conflicting duplicate IDs fail without constructing migration records", () => {
  const conflict = {
    schemaVersion: 1,
    guestId,
    events: [
      event(1, "lesson-opened", lessonId),
      event(1, "lesson-completed", lessonId),
    ],
  };
  for (const raw of [
    "{",
    JSON.stringify({ ...conflict, schemaVersion: 2 }),
    JSON.stringify(conflict),
  ]) {
    assert.throws(
      () => planLegacyMigration(raw, catalog),
      InvalidLegacyDataError,
    );
  }
});

test("mutation DTO parser rejects malformed values and preserves server timestamp precision", () => {
  const timestamp = "2026-12-11T13:00:00.123456+00:00";
  const progress = {
    lessonId,
    status: "IN_PROGRESS",
    startedAt: timestamp,
    completedAt: null,
    lastAccessedAt: timestamp,
    updatedAt: timestamp,
  };
  assert.deepEqual(parseLessonMutation(progress), progress);
  assert.equal(
    parseLessonMutation({ ...progress, completedAt: timestamp }),
    undefined,
  );
  assert.equal(
    parseLessonMutation({ ...progress, lastAccessedAt: "null" }),
    undefined,
  );
  assert.equal(
    parseLessonMutation({ status: "ALREADY_PROCESSED", operationId: "bad" }),
    undefined,
  );
});

function stubClient(
  fn: (url: URL, init?: RequestInit) => Promise<Response> | Response,
) {
  return createClient("https://testerlab.example.test", "test-fixture-only", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: { fetch: async (input, init) => fn(new URL(String(input)), init) },
  });
}

test("remote status map makes bounded read-only API requests, with no per-item fetch", async () => {
  const ids = Array.from(
    { length: 101 },
    (_, index) => `demo-${String(index).padStart(3, "0")}`,
  );
  let calls = 0;
  const repo = createRemoteLearningRepository(
    stubClient((url, init) => {
      assert.equal(url.pathname, "/rest/v1/lesson_progress");
      assert.equal(url.searchParams.get("select"), "lesson_id,status");
      assert.equal(url.searchParams.get("limit"), "100");
      assert.equal(new Headers(init?.headers).get("accept-profile"), "api");
      assert.equal(init?.method ?? "GET", "GET");
      const batch = ids.slice(calls * 100, ++calls * 100);
      return Response.json(
        batch.map((lesson_id) => ({ lesson_id, status: "IN_PROGRESS" })),
      );
    }),
    () => true,
  );
  assert.deepEqual(await repo.getLessonStatusMap([]), { ok: true, value: {} });
  assert.equal(calls, 0);
  const result = await repo.getLessonStatusMap(ids);
  assert.ok(result.ok);
  assert.equal(Object.keys(result.value).length, 101);
  assert.equal(calls, 2);
});

test("remote open uses fixed RPC args, maps safe errors and drops stale responses", async () => {
  const operationId = "00000000-0000-4000-8000-000000000003";
  let current = true;
  let stale = false;
  const repo = createRemoteLearningRepository(
    stubClient((url, init) => {
      assert.equal(url.pathname, "/rest/v1/rpc/open_lesson");
      assert.equal(new Headers(init?.headers).get("content-profile"), "api");
      assert.deepEqual(JSON.parse(String(init?.body)), {
        p_lesson_id: lessonId,
        p_operation_id: operationId,
      });
      if (stale) current = false;
      return Response.json(
        {
          code: "P0001",
          message: "OPERATION_CONFLICT",
          details: "must not surface",
        },
        { status: 400 },
      );
    }),
    () => current,
  );
  assert.deepEqual(await repo.openLesson({ lessonId, operationId }), {
    ok: false,
    reason: "OPERATION_CONFLICT",
  });
  stale = true;
  assert.deepEqual(await repo.openLesson({ lessonId, operationId }), {
    ok: false,
    reason: "CANCELLED",
  });
});

test("actual-open lifecycle deduplicates repeated mounts without issuing any operation for creation alone", async () => {
  const requests: unknown[] = [];
  const lifecycle = createLessonOpenLifecycle(
    {
      async openLesson(request) {
        requests.push(request);
        return { ok: false, reason: "NETWORK_ERROR" };
      },
    },
    () => "00000000-0000-4000-8000-000000000099",
  );
  assert.equal(requests.length, 0);
  const first = lifecycle.opened(lessonId);
  const duplicate = lifecycle.opened(lessonId);
  assert.equal(first, duplicate);
  assert.deepEqual(await duplicate, { ok: false, reason: "NETWORK_ERROR" });
  assert.deepEqual(requests, [
    {
      lessonId,
      operationId: "00000000-0000-4000-8000-000000000099",
    },
  ]);
});
