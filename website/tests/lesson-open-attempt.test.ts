import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createLessonOpenAttempt,
  type LessonOpenState,
} from "../src/features/data-core/learning/lessonOpenAttempt.ts";
import type { TargetDataResult } from "../src/features/data-core/sync/errorsV2.ts";

const id = "00000000-0000-4000-8000-000000000001";
type Reply = TargetDataResult<"pending" | "confirmed">;

test("Lesson Open allows exact-ID retry after non-admission and ignores concurrent requests", async () => {
  const outcome = Promise.withResolvers<Reply>();
  const seen: string[] = [];
  const stages: LessonOpenState[] = [];
  const attempt = createLessonOpenAttempt({
    operationId: id,
    isCurrent: () => true,
    async record(operationId) {
      seen.push(operationId);
      if (seen.length === 1) return outcome.promise;
      return { ok: true, value: "confirmed" };
    },
    onState: (status) => stages.push(status),
  });
  const first = attempt.run();
  await attempt.run();
  outcome.resolve({ ok: false, reason: "STORAGE_QUOTA" });
  await first;
  await attempt.run();
  await attempt.run();
  assert.deepEqual(seen, [id, id]);
  assert.deepEqual(stages, [
    "recording",
    "not-admitted",
    "recording",
    "confirmed",
  ]);
});

test("Lesson Open keeps durable Account admission pending until the exact acknowledgement", async () => {
  const outcome = Promise.withResolvers<Reply>();
  const stages: LessonOpenState[] = [];
  let calls = 0;
  const attempt = createLessonOpenAttempt({
    operationId: id,
    isCurrent: () => true,
    record() {
      calls++;
      return outcome.promise;
    },
    onState: (status) => stages.push(status),
  });
  const inflight = attempt.run();
  attempt.observe({ operationId: id.slice(0, -1) + "2", kind: "confirmed" });
  assert.deepEqual(stages, ["recording"]);
  outcome.resolve({ ok: true, value: "pending" });
  await inflight;
  await attempt.run();
  assert.deepEqual(stages, ["recording", "pending"]);
  attempt.observe({ operationId: id, kind: "confirmed" });
  await attempt.run();
  assert.equal(calls, 1);
  assert.deepEqual(stages, ["recording", "pending", "confirmed"]);
});

test("Lesson Open does not overwrite a peer outcome with older admission or after a generation change", async () => {
  const outcome = Promise.withResolvers<Reply>();
  const stages: LessonOpenState[] = [];
  let current = true;
  const attempt = createLessonOpenAttempt({
    operationId: id,
    isCurrent: () => current,
    record: () => outcome.promise,
    onState: (status) => stages.push(status),
  });
  const inflight = attempt.run();
  attempt.observe({ operationId: id, kind: "discarded" });
  assert.deepEqual(stages, ["recording", "unverified"]);
  const retry = attempt.run();
  current = false;
  attempt.observe({ operationId: id, kind: "confirmed" });
  outcome.resolve({ ok: true, value: "pending" });
  await Promise.all([inflight, retry]);
  assert.deepEqual(stages, ["recording", "unverified", "recording"]);
});

test("Lesson Open never infers confirmation from a missing row, and late exact confirmation still settles", async () => {
  const stages: LessonOpenState[] = [];
  const attempt = createLessonOpenAttempt({
    operationId: id,
    isCurrent: () => true,
    record: async () => ({ ok: true, value: "pending" }),
    onState: (stage) => stages.push(stage),
  });
  await attempt.run();
  await attempt.reconcile(async () => undefined);
  await attempt.reconcile(async (operationId) => {
    assert.equal(operationId, id);
    return false;
  });
  assert.deepEqual(stages, ["recording", "pending", "unverified"]);
  attempt.observe({ operationId: id, kind: "confirmed" });
  assert.deepEqual(stages, ["recording", "pending", "unverified", "confirmed"]);
});
