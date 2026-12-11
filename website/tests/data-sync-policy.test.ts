import {
  packPendingRequest,
  unpackPendingRequest,
} from "../src/features/data-core/sync/pendingContract.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { createRetryAfterTracker } from "../src/features/data-core/sync/retryAfterTransport.ts";
import {
  planPendingRetry,
  retryAfterTime,
} from "../src/features/data-core/sync/retryPolicy.ts";

const now = Date.parse("2026-12-11T18:06:00Z");
const origin = "https://testerlab.example.test";
const id = "00000000-0000-4000-8000-000000000300";

test("queued retries are bounded and never earlier than a readable Retry-After", () => {
  assert.equal(retryAfterTime("65", now), now + 65_000);
  assert.equal(
    retryAfterTime(new Date(now + 30_000).toUTCString(), now),
    now + 30_000,
  );
  assert.equal(retryAfterTime("-3", now), undefined);
  assert.equal(retryAfterTime("5.5", now), undefined);
  for (const [index, delay] of [2000, 5000, 15000].entries()) {
    assert.deepEqual(planPendingRetry(index, "NETWORK_ERROR", now), {
      status: "PENDING",
      retryCount: index + 1,
      nextRetryAt: now + delay,
      lastErrorCode: "NETWORK_ERROR",
    });
  }
  assert.equal(
    planPendingRetry(0, "RATE_LIMITED", now, now + 60_000).nextRetryAt,
    now + 60_000,
  );
  assert.equal(planPendingRetry(3, "NETWORK_ERROR", now).status, "FAILED");
  assert.equal(planPendingRetry(0, "VALIDATION_ERROR", now).status, "FAILED");
});

test("only account queue RPC responses are tracked; import responses are not eligible", async () => {
  let count = 0;
  const tracker = createRetryAfterTracker(
    origin,
    async () => {
      count++;
      return Response.json(
        { error: "fixture" },
        { status: 429, headers: { "Retry-After": "65" } },
      );
    },
    () => now,
  );
  const res = await tracker.fetch(origin + "/rest/v1/rpc/open_lesson", {
    method: "POST",
    body: JSON.stringify({ p_operation_id: id }),
  });
  assert.equal(res.status, 429);
  assert.deepEqual(await res.json(), { error: "fixture" });
  assert.equal(tracker.take(id), now + 65_000);
  assert.equal(tracker.take(id), undefined);
  await tracker.fetch(origin + "/rest/v1/rpc/import_guest_data", {
    method: "POST",
    body: JSON.stringify({ p_import_id: id }),
  });
  await tracker.fetch(
    "https://different.example.test/rest/v1/rpc/open_lesson",
    { method: "POST", body: JSON.stringify({ p_operation_id: id }) },
  );
  assert.equal(tracker.take(id), undefined);
  assert.equal(count, 3, "the transport never retries on its own");
});

test("the durable queue preserves operation identity without proof, credentials or extra persisted fields", () => {
  const request = {
    kind: "SET_BOOKMARK" as const,
    input: {
      operationId: id,
      targetType: "LESSON" as const,
      targetId: "demo-request-response",
      bookmarked: true,
    },
  };
  const row = packPendingRequest(request);
  assert.ok(row);
  assert.deepEqual(
    unpackPendingRequest(row.id, row.kind, row.payload),
    request,
  );
  assert.equal(
    unpackPendingRequest(row.id, row.kind, { ...row.payload, userId: id }),
    undefined,
  );
  assert.equal(
    unpackPendingRequest(id, "SUBMIT_PRACTICE", {
      practiceId: "demo-range-p1",
      practiceVersion: "1",
      startedAt: "2026-12-11T13:00:00Z",
      submission: { kind: "RANGE", quantity: 2, score: 100 },
    }),
    undefined,
  );
});
