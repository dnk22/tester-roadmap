import assert from "node:assert/strict";
import { test } from "node:test";
import { createContentFreshnessV2 } from "../src/features/data-core/contentFreshnessV2.ts";
import type { ContentRegistryState } from "../src/features/data-core/contentRegistryStateV2.ts";
import type { TargetDataResult } from "../src/features/data-core/sync/errorsV2.ts";

const expected = { schemaVersion: 1, contentDigest: "a".repeat(64) };
const accepted = (
  questionBankRevision: string,
  contentDigest = expected.contentDigest,
) =>
  ({
    ok: true,
    value: { ...expected, contentDigest, questionBankRevision },
  }) as const;

test("only explicit refresh, exact decimal bank advancement, selective invalidation", async () => {
  let reads = 0;
  let response = accepted("9007199254740993");
  const freshness = createContentFreshnessV2(expected, async () => {
    reads++;
    return response;
  });
  assert.deepEqual(freshness.current(), {
    ok: false,
    reason: "CONTENT_NOT_READY",
  });
  assert.equal(reads, 0);
  const bootstrap = freshness.refresh("bootstrap");
  assert.equal(freshness.refresh("focus"), bootstrap);
  assert.deepEqual(await bootstrap, {
    ok: true,
    value: { state: response.value },
  });
  assert.equal(reads, 1);
  response = accepted("9007199254740994");
  const advanced = await freshness.refresh("reconnect");
  assert.ok(advanced.ok);
  assert.deepEqual(advanced.value.invalidate, {
    previous: "9007199254740993",
    current: "9007199254740994",
    clearQuestionBankPagesAndCounts: true,
    accountFamilies: [
      "bootstrap",
      "progress-summary",
      "domain-progress",
      "module-progress",
      "question-progress",
    ],
  });
  assert.deepEqual(freshness.current(), {
    ok: true,
    value: { state: response.value },
  });
  assert.deepEqual(await freshness.refresh("create"), freshness.current());
  response = accepted("9007199254740993");
  assert.deepEqual(await freshness.refresh("focus"), {
    ok: false,
    reason: "CONTENT_NOT_READY",
  });
});

test("digest mismatch, network failure, and late response never leave readiness enabled", async () => {
  const pending: Array<{
    signal: AbortSignal;
    complete: (result: TargetDataResult<ContentRegistryState>) => void;
  }> = [];
  const freshness = createContentFreshnessV2(
    expected,
    (signal) => new Promise((complete) => pending.push({ signal, complete })),
  );
  const first = freshness.refresh("bootstrap");
  await Promise.resolve();
  pending[0]!.complete(accepted("2", "f".repeat(64)));
  assert.deepEqual(await first, { ok: false, reason: "CONTENT_NOT_READY" });
  const stale = freshness.refresh("focus");
  await Promise.resolve();
  freshness.reset();
  assert.ok(pending[1]!.signal.aborted);
  const current = freshness.refresh("reconnect");
  await Promise.resolve();
  pending[1]!.complete(accepted("100"));
  assert.deepEqual(await stale, { ok: false, reason: "CANCELLED" });
  assert.equal(freshness.current().ok, false);
  pending[2]!.complete(accepted("3"));
  assert.equal((await current).ok, true);
  const offline = freshness.refresh("create");
  await Promise.resolve();
  pending[3]!.complete({ ok: false, reason: "NETWORK_ERROR" });
  assert.deepEqual(await offline, { ok: false, reason: "NETWORK_ERROR" });
  assert.deepEqual(freshness.current(), { ok: false, reason: "NETWORK_ERROR" });
});
