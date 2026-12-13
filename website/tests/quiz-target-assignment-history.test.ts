import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { loadCompleteEligibleQuestionBank } from "../src/features/data-core/review/quizAssignmentDraftV2.ts";
import { createTargetAccountQuizHistory } from "../src/features/data-core/review/quizHistoryListV2.ts";
import { selectTargetDesignatedQuizQuestions } from "../src/features/quiz/core/quizSampling.ts";

const scope = { scopeType: "MODULE", scopeId: "fixture-module" } as const;
function question(id: string, lessonId = "fixture-lesson") {
  return {
    id,
    lessonId,
    type: "SINGLE_CHOICE",
    difficulty: "beginner",
    version: 2,
    content: "Câu hỏi",
    options: [
      { id: "a", content: "A" },
      { id: "b", content: "B" },
    ],
    translations: null,
  };
}
const next = { scope, afterId: "q-a", questionBankRevision: "10" };

test("Guest reads all scoped pages from one revision, never a partial mixed pool", async () => {
  const qA = question("q-a"),
    qB = question("q-b");
  const result = await loadCompleteEligibleQuestionBank(
    scope,
    async (_scope, cursor) =>
      cursor
        ? {
            ok: true,
            value: {
              questionBankRevision: "10",
              questions: [qB],
              nextCursor: null,
            },
          }
        : {
            ok: true,
            value: {
              questionBankRevision: "10",
              questions: [qA],
              nextCursor: next,
            },
          },
  );
  assert.deepEqual(result, { ok: true, value: [qA, qB] });
  const changed = await loadCompleteEligibleQuestionBank(
    scope,
    async (_scope, cursor) =>
      cursor
        ? {
            ok: true,
            value: {
              questionBankRevision: "11",
              questions: [qB],
              nextCursor: null,
            },
          }
        : {
            ok: true,
            value: {
              questionBankRevision: "10",
              questions: [qA],
              nextCursor: next,
            },
          },
  );
  assert.deepEqual(changed, { ok: false, reason: "CONTENT_VERSION_MISMATCH" });
  const malformed = await loadCompleteEligibleQuestionBank(scope, async () => ({
    ok: true,
    value: {
      questionBankRevision: "10",
      questions: [qA],
      nextCursor: { ...next, afterId: "unrelated" },
    },
  }));
  assert.deepEqual(malformed, { ok: false, reason: "INTERNAL_ERROR" });
});

test("Guest target designated sample covers all lessons without grading data", () => {
  const selected = selectTargetDesignatedQuizQuestions(
    [
      question("q-a", "lesson-a"),
      question("q-b", "lesson-b"),
      question("q-c", "lesson-b"),
    ],
    { purpose: "MODULE_QUIZ", count: 1 },
    () => 0,
    ["lesson-a", "lesson-b"],
  );
  assert.deepEqual(
    selected.map(({ id }) => id),
    ["q-a", "q-b"],
  );
  assert.equal("correctAnswerIds" in selected[0], false);
});

test("Account summary preserves keyset precision and binds opaque cursor to the owner generation", async () => {
  const owner = "00000000-0000-4000-8000-000000040501";
  const generation = "00000000-0000-4000-8000-000000040502";
  const rows = [
    {
      id: "00000000-0000-4000-8000-000000040503",
      purpose: "MODULE_QUIZ",
      scope_type: "MODULE",
      scope_id: "fixture-module",
      quiz_mode: "RANDOM",
      assessment_version: 2,
      total_questions: 1,
      correct_answers: 1,
      incorrect_answers: 0,
      started_at: "2026-12-13T00:00:00+00:00",
      submitted_at: "2026-12-13T00:10:00.123456+00:00",
    },
    {
      id: "00000000-0000-4000-8000-000000040504",
      purpose: "MODULE_QUIZ",
      scope_type: "MODULE",
      scope_id: "fixture-module",
      quiz_mode: "RANDOM",
      assessment_version: 2,
      total_questions: 1,
      correct_answers: 0,
      incorrect_answers: 1,
      started_at: "2026-12-12T00:00:00+00:00",
      submitted_at: "2026-12-12T00:12:00.654321+00:00",
    },
  ];
  const calls: URL[] = [];
  const client = createClient("https://fixture.invalid", "inert-test-key", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: async (input) => {
        calls.push(new URL(String(input)));
        return Response.json(calls.length === 1 ? rows : [rows[1]]);
      },
    },
  });
  const list = createTargetAccountQuizHistory(client, {
    userId: owner,
    generation,
    isCurrent: () => true,
  });
  const head = await list({ scope, limit: 1 });
  assert.ok(head.ok && head.value.nextCursor);
  assert.equal(head.value.items[0]?.submittedAt, rows[0]?.submitted_at);
  assert.equal(calls[0]?.searchParams.get("scope_id"), "eq.fixture-module");
  const cursor = head.value.nextCursor;
  const tail = await list({ scope, cursor, limit: 1 });
  assert.ok(tail.ok && tail.value.nextCursor === null);
  assert.match(
    calls[1]?.searchParams.get("or") ?? "",
    /00:10:00\.123456\+00:00/,
  );
  const relogged = createTargetAccountQuizHistory(client, {
    userId: owner,
    generation: rows[1].id,
    isCurrent: () => true,
  });
  assert.deepEqual(await relogged({ scope, cursor }), {
    ok: false,
    reason: "VALIDATION_ERROR",
  });
  assert.equal(calls.length, 2);
});
