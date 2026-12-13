import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { createTargetPracticeRpc } from "../src/features/data-core/practice/practiceRpcV2.ts";

const attemptId = "50000000-0000-4000-8000-000000000101";
const otherId = "50000000-0000-4000-8000-000000000102";
const expectation = { schemaVersion: 1, contentDigest: "a".repeat(64) };
const submission = {
  attemptId,
  practiceId: "practice-fixture",
  practiceVersion: 2,
  engineVersion: 1,
  startedAt: "2026-12-12T00:00:00.000Z",
  submission: { values: [30, 32] },
};
const submittedAt = "2026-12-12T00:00:00.001244+00:00";
const confirmed = {
  attemptId,
  practiceId: submission.practiceId,
  completionStatus: "COMPLETED",
  assessmentResult: "FAILED",
  score: null,
  resultSummary: {
    componentKey: "boundary-values",
    engineVersion: 1,
    selected: [30, 32],
    expected: [29, 30, 31],
    missing: [29, 31],
    extra: [32],
  },
  submittedAt,
  practiceProgress: {
    practiceId: submission.practiceId,
    completionStatus: "COMPLETED",
    latestAssessmentResult: "FAILED",
    attemptCount: 1,
    passedCount: 0,
    failedCount: 1,
    startedAt: submission.startedAt,
    completedAt: submittedAt,
    lastAttemptedAt: submittedAt,
    updatedAt: submittedAt,
  },
};

function fixture(reply: unknown, status = 200) {
  const requests: { path: string; profile: string | null; body: unknown }[] =
    [];
  const client = createClient("https://fixture.invalid", "inert-test-key", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: async (input, init) => {
        requests.push({
          path: new URL(String(input)).pathname,
          profile: new Headers(init?.headers).get("Content-Profile"),
          body: JSON.parse(String(init?.body)),
        });
        return Response.json(reply, { status });
      },
    },
  });
  return { rpc: createTargetPracticeRpc(client), requests };
}

test("Practice submits typed versions and current state, never a local score or owner", async () => {
  const { rpc, requests } = fixture(confirmed);
  assert.deepEqual(await rpc.submit(submission, expectation), {
    ok: true,
    value: confirmed,
  });
  assert.deepEqual(requests, [
    {
      path: "/rest/v1/rpc/submit_practice",
      profile: "api",
      body: {
        p_attempt_id: attemptId,
        p_practice_id: submission.practiceId,
        p_practice_version: 2,
        p_engine_version: 1,
        p_started_at: submission.startedAt,
        p_submission: submission.submission,
        p_expected_schema_version: 1,
        p_expected_content_digest: expectation.contentDigest,
      },
    },
  ]);
  assert.deepEqual(
    await rpc.submit({ ...submission, score: 100 }, expectation),
    {
      ok: false,
      reason: "VALIDATION_ERROR",
    },
  );
  assert.equal(requests.length, 1);
});

test("Practice confirmation validates exact receipt and does not accept forged result details", async () => {
  const replay = {
    status: "ALREADY_PROCESSED",
    operationId: attemptId,
    processedAt: submittedAt,
    resultReference: attemptId,
  };
  assert.deepEqual(await fixture(replay).rpc.submit(submission, expectation), {
    ok: true,
    value: replay,
  });
  for (const invalid of [
    { ...replay, resultReference: otherId },
    { ...confirmed, practiceId: "foreign" },
    { ...confirmed, score: 100 },
    {
      ...confirmed,
      resultSummary: { ...confirmed.resultSummary, missing: [] },
    },
  ])
    assert.deepEqual(
      await fixture(invalid).rpc.submit(submission, expectation),
      { ok: false, reason: "INTERNAL_ERROR" },
    );
});

test("Practice owned detail reads a typed historical summary without a current content gate", async () => {
  const { practiceProgress: _progress, attemptId: _id, ...rest } = confirmed;
  const detail = {
    ...rest,
    id: attemptId,
    practiceVersion: 2,
    engineVersion: 1,
    startedAt: submission.startedAt,
  };
  const { rpc, requests } = fixture(detail);
  assert.deepEqual(await rpc.detail(attemptId), { ok: true, value: detail });
  assert.deepEqual(requests, [
    {
      path: "/rest/v1/rpc/get_practice_attempt_detail",
      profile: "api",
      body: { p_attempt_id: attemptId },
    },
  ]);
  assert.deepEqual(
    await fixture({ ...detail, engineVersion: 2 }).rpc.detail(attemptId),
    { ok: false, reason: "INTERNAL_ERROR" },
  );
  assert.deepEqual(
    await fixture(
      { code: "P0001", message: "CONTENT_NOT_READY" },
      400,
    ).rpc.submit(submission, expectation),
    { ok: false, reason: "CONTENT_NOT_READY" },
  );
});
