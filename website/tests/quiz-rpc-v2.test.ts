import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { createTargetQuizRpc } from "../src/features/data-core/review/quizRpcV2.ts";

const attemptId = "00000000-0000-4000-8000-000000040510";
const expectation = { schemaVersion: 1, contentDigest: "b".repeat(64) };
const options = [
  { id: "a", content: "Có" },
  { id: "b", content: "Không" },
];
const item = {
  questionId: "fixture-a",
  questionVersion: 2,
  selectedAnswerIds: ["a"],
};
const feedback = {
  ...item,
  lessonId: "fixture-lesson",
  content: "  **VI** \n",
  options,
  correctAnswerIds: ["a"],
  isCorrect: true,
  explanation: "Original feedback",
  references: [],
  translations: null,
};
const guestGrade = {
  totalQuestions: 1,
  correctAnswers: 1,
  incorrectAnswers: 0,
  score: 100,
  questionResults: [feedback],
};
const attempt = {
  attemptId,
  purpose: "LESSON_QUIZ",
  scope: { scopeType: "LESSON", scopeId: "fixture-lesson" },
  mode: "RANDOM",
  assessmentVersion: 1,
  questions: [
    {
      questionId: item.questionId,
      questionVersion: item.questionVersion,
      lessonId: feedback.lessonId,
      type: "SINGLE_CHOICE",
      content: feedback.content,
      options,
      translations: null,
    },
  ],
  createdAt: "2026-12-13T00:00:00.000Z",
  expiresAt: "2026-12-20T00:00:00.000Z",
};
const submit = {
  attemptId,
  answers: [
    { questionId: item.questionId, selectedAnswerIds: item.selectedAnswerIds },
  ],
};

function fixture(reply: unknown, status = 200) {
  const calls: { path: string; profile: string | null; body: unknown }[] = [];
  const client = createClient("https://fixture.invalid", "inert-test-key", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: async (input, init) => {
        calls.push({
          path: new URL(String(input)).pathname,
          profile: new Headers(init?.headers).get("Content-Profile"),
          body: JSON.parse(String(init?.body)),
        });
        return Response.json(reply, { status });
      },
    },
  });
  return { rpc: createTargetQuizRpc(client), calls };
}

test("Guest grade uses source expectation and selected versions only; no Account authority", async () => {
  const { rpc, calls } = fixture(guestGrade);
  assert.deepEqual(await rpc.gradeGuest([item], expectation), {
    ok: true,
    value: guestGrade,
  });
  assert.deepEqual(calls, [
    {
      path: "/rest/v1/rpc/grade_quiz",
      profile: "api",
      body: {
        p_questions: [item],
        p_expected_schema_version: 1,
        p_expected_content_digest: "b".repeat(64),
      },
    },
  ]);
  for (const malformed of [
    { ...guestGrade, attemptId },
    { ...guestGrade, score: 90 },
    { ...guestGrade, questionResults: [{ ...feedback, questionVersion: 3 }] },
    {
      ...guestGrade,
      questionResults: [
        { ...feedback, selectedAnswerIds: ["b"], correctAnswerIds: ["b"] },
      ],
    },
  ])
    assert.deepEqual(
      await fixture(malformed).rpc.gradeGuest([item], expectation),
      { ok: false, reason: "INTERNAL_ERROR" },
    );
});

test("Account create validates scope identity and omits duplicate attempt ID from JSON", async () => {
  const { rpc, calls } = fixture(attempt);
  const body = { purpose: "LESSON_QUIZ", lessonId: "fixture-lesson" };
  assert.deepEqual(
    await rpc.createAccount({ attemptId, ...body }, expectation),
    { ok: true, value: attempt },
  );
  assert.deepEqual(calls[0], {
    path: "/rest/v1/rpc/create_quiz_assignment",
    profile: "api",
    body: {
      p_attempt_id: attemptId,
      p_request: body,
      p_expected_schema_version: 1,
      p_expected_content_digest: "b".repeat(64),
    },
  });
  assert.deepEqual(
    await fixture({
      ...attempt,
      scope: { scopeType: "LESSON", scopeId: "other" },
    }).rpc.createAccount({ attemptId, ...body }, expectation),
    { ok: false, reason: "INTERNAL_ERROR" },
  );
});

test("restore and submit use no current-state guard on previously fixed assignment", async () => {
  const restore = fixture(attempt);
  assert.deepEqual(await restore.rpc.restoreAccount(attemptId), {
    ok: true,
    value: attempt,
  });
  assert.deepEqual(restore.calls[0]?.body, { p_attempt_id: attemptId });
  const result = {
    ...guestGrade,
    attemptId,
    submittedAt: "2026-12-13T00:10:00.000Z",
    passed: true,
  };
  const submitted = fixture(result);
  assert.deepEqual(await submitted.rpc.submitAccount(submit), {
    ok: true,
    value: result,
  });
  assert.deepEqual(submitted.calls[0]?.body, {
    p_attempt_id: attemptId,
    p_answers: submit.answers,
  });
  const replay = {
    status: "ALREADY_PROCESSED",
    operationId: attemptId,
    resultReference: attemptId,
    processedAt: "2026-12-13T00:10:00.000Z",
  };
  assert.deepEqual(await fixture(replay).rpc.submitAccount(submit), {
    ok: true,
    value: replay,
  });
});

test("invalid, aborted and terminal errors are handled without inventing grades", async () => {
  const { rpc, calls } = fixture(guestGrade);
  const controller = new AbortController();
  controller.abort();
  assert.deepEqual(
    await rpc.gradeGuest([item], expectation, controller.signal),
    { ok: false, reason: "CANCELLED" },
  );
  assert.deepEqual(await rpc.gradeGuest([item, item], expectation), {
    ok: false,
    reason: "VALIDATION_ERROR",
  });
  assert.deepEqual(
    await rpc.createAccount(
      { attemptId, purpose: "LESSON_QUIZ", lessonId: "fixture-lesson" },
      {
        schemaVersion: 0,
        contentDigest: "wrong",
      },
    ),
    { ok: false, reason: "VALIDATION_ERROR" },
  );
  assert.equal(calls.length, 0);
  for (const reason of [
    "CONTENT_NOT_READY",
    "CONTENT_VERSION_MISMATCH",
    "ASSIGNMENT_UNAVAILABLE",
    "OPERATION_CONFLICT",
  ]) {
    assert.deepEqual(
      await fixture({ code: "P0001", message: reason }, 400).rpc.submitAccount(
        submit,
      ),
      { ok: false, reason },
    );
  }
  assert.deepEqual(
    await fixture(
      { code: "P0001", message: "sensitive SQL details" },
      400,
    ).rpc.submitAccount(submit),
    {
      ok: false,
      reason: "INTERNAL_ERROR",
    },
  );
});
