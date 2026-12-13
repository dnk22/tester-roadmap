import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  gradeDemoQuiz,
  normalizeQuiz,
} from "./fixtures/historical-v1/data-core/review/quizContract.ts";
import { createRemoteReviewRepository } from "./fixtures/historical-v1/data-core/review/remoteReview.ts";
import type { SubmitQuizRequest } from "../src/features/data-core/dataContracts.ts";

const attemptId = "00000000-0000-4000-8000-000000000011";
const startedAt = "2026-12-11T13:00:00.000Z";
const submittedAt = "2026-12-11T13:01:00.000Z";
const request: SubmitQuizRequest = {
  attemptId,
  scopeType: "LESSON",
  scopeId: "demo-request-response",
  quizMode: "ALL",
  assessmentVersion: "1",
  startedAt,
  answers: [
    { questionId: "demo-request-q1", selectedAnswerIds: ["compare-body"] },
  ],
};

test("canonicalization rejects duplicates and graders require exact known option sets", () => {
  assert.equal(
    normalizeQuiz({
      ...request,
      answers: [request.answers[0], request.answers[0]],
    }),
    undefined,
  );
  const quiz = normalizeQuiz(request);
  assert.ok(quiz);
  const question = {
    id: "demo-request-q1",
    type: "multi-choice" as const,
    optionIds: ["compare-body", "other"],
    correctAnswerIds: ["compare-body", "other"],
  };
  assert.equal(
    gradeDemoQuiz(quiz, { version: "1", questions: [question] })?.[0]
      ?.isCorrect,
    false,
  );
  const answer = normalizeQuiz({
    ...request,
    answers: [
      { questionId: question.id, selectedAnswerIds: ["other", "compare-body"] },
    ],
  });
  assert.ok(answer);
  assert.deepEqual(
    gradeDemoQuiz(answer, { version: "1", questions: [question] })?.[0],
    {
      questionId: question.id,
      selectedAnswerIds: ["compare-body", "other"],
      questionVersion: "1",
      isCorrect: true,
    },
  );
});

test("remote quiz validates explicit RPC arguments and does not trust malformed grade data", async () => {
  let stale = false;
  const userGrade = {
    attemptId,
    totalQuestions: 1,
    correctAnswers: 1,
    incorrectAnswers: 0,
    score: 100,
    passed: true,
    submittedAt,
    questionResults: [{ questionId: "demo-request-q1", isCorrect: true }],
    lessonProgress: {
      lessonId: request.scopeId,
      status: "COMPLETED",
      startedAt,
      completedAt: submittedAt,
      lastAccessedAt: startedAt,
      updatedAt: submittedAt,
    },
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
          assert.equal(
            new URL(String(input)).pathname,
            "/rest/v1/rpc/submit_quiz",
          );
          assert.equal(
            new Headers(init?.headers).get("content-profile"),
            "api",
          );
          assert.deepEqual(JSON.parse(String(init?.body)), {
            p_attempt_id: attemptId,
            p_scope_type: "LESSON",
            p_scope_id: request.scopeId,
            p_quiz_mode: "ALL",
            p_assessment_version: "1",
            p_started_at: startedAt,
            p_answers: request.answers,
          });
          return Response.json({
            ...userGrade,
            ...(stale ? { correctAnswers: 0 } : {}),
          });
        },
      },
    },
  );
  const repository = createRemoteReviewRepository(sdk, () => true);
  assert.deepEqual(await repository.submitQuiz(request), {
    ok: true,
    value: userGrade,
  });
  stale = true;
  assert.deepEqual(await repository.submitQuiz(request), {
    ok: false,
    reason: "INTERNAL_ERROR",
  });
});
