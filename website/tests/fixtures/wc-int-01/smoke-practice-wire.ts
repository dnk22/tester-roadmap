import assert from "node:assert/strict";
import { createLocalSdkClient } from "./localSdkClient.ts";
import { createTargetPracticeRpc } from "../../../src/features/data-core/practice/practiceRpcV2.ts";
import type { PracticeDefinition } from "../../../src/features/practice/core/practiceSchemas.ts";
import { assessPracticeV2 } from "../../../src/features/practice/registry/assessPracticeV2.ts";

const url = new URL(process.env.TESTERLAB_QUIZ_LOCAL_URL ?? "");
assert.equal(url.protocol, "http:");
assert.equal(url.hostname, "127.0.0.1");
assert.ok(url.port);
const [jwtA, jwtB] = [
  process.env.TESTERLAB_QUIZ_FIXTURE_JWT_A,
  process.env.TESTERLAB_QUIZ_FIXTURE_JWT_B,
];
assert.ok(jwtA && jwtB);

const owner = createTargetPracticeRpc(createLocalSdkClient(url, jwtA));
const stranger = createTargetPracticeRpc(createLocalSdkClient(url, jwtB));
const guest = createTargetPracticeRpc(createLocalSdkClient(url));
const expected = { schemaVersion: 1, contentDigest: "d".repeat(64) };
const cases: {
  definition: Pick<
    PracticeDefinition,
    "id" | "componentKey" | "type" | "assessmentMethod" | "config"
  >;
  submission: unknown;
}[] = [
  {
    definition: {
      id: "wire-observation",
      componentKey: "system-observation",
      type: "DOCUMENTATION_EDITOR",
      assessmentMethod: "UNASSESSED",
      config: { topics: ["cpu", "os"], offerNotes: true },
    },
    submission: { observed: ["os", "cpu"], confirmed: true },
  },
  {
    definition: {
      id: "wire-boundary",
      componentKey: "boundary-values",
      type: "SIMULATOR",
      assessmentMethod: "AUTOMATIC",
      config: {
        minimum: Number.MIN_SAFE_INTEGER + 2,
        maximum: Number.MAX_SAFE_INTEGER - 2,
        technique: "three-value",
      },
    },
    submission: {
      values: [Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER + 2],
    },
  },
  {
    definition: {
      id: "wire-registration",
      componentKey: "registration-report",
      type: "TESTING_SANDBOX",
      assessmentMethod: "SELF_ASSESSMENT",
      config: {
        minimumAliasLength: 3,
        maximumAliasLength: 12,
        minimumAge: 18,
        maximumAge: 60,
        defects: ["accept-short-alias", "reject-upper-age"],
      },
    },
    submission: {
      scenario: { alias: " ab ", age: 20 },
      report: {
        title: "\u00a0Tiếng Việt" + "😀".repeat(55) + "\ufeff",
        steps: "Nhập bí danh\r\nGửi",
        expected: "Từ chối",
        actual: "Chấp nhận",
      },
      acknowledged: ["steps", "actual", "expected"],
    },
  },
];

for (const [i, item] of cases.entries()) {
  const definition = {
    ...item.definition,
    version: 2,
    engineVersion: 1,
    status: "published" as const,
  };
  const raw = {
    attemptId: "00000000-0000-4000-8000-00000005074" + i,
    practiceId: definition.id,
    practiceVersion: 2,
    engineVersion: 1,
    startedAt: "2026-01-01T00:00:00Z",
    submission: item.submission,
  };
  const local = assessPracticeV2(definition, raw);
  assert.ok(local);
  assert.equal((await guest.submit(raw, expected)).ok, false);
  // Race two held requests for the same immutable input; PostgreSQL owner
  // serialization must produce one result and one durable receipt.
  const replies = await Promise.all([
    owner.submit(raw, expected),
    owner.submit(raw, expected),
  ]);
  assert.ok(
    replies.every((result) => result.ok),
    `${definition.id}: ${JSON.stringify(replies.map((reply) => (reply.ok ? "OK" : reply.reason)))}`,
  );
  const responses = replies.flatMap((result) =>
    result.ok ? [result.value] : [],
  );
  const confirmations = responses.filter((v) => !("status" in v));
  const receipts = responses.filter((v) => "status" in v);
  assert.equal(confirmations.length, 1);
  assert.equal(receipts.length, 1);
  const confirmation = confirmations[0];
  assert.ok(confirmation && !("status" in confirmation));
  assert.equal(confirmation.assessmentResult, local.outcome.assessmentResult);
  assert.equal(confirmation.score, null);
  assert.deepEqual(confirmation.resultSummary, local.resultSummary);
  const detail = await owner.detail(raw.attemptId);
  assert.ok(detail.ok);
  assert.deepEqual(detail.value.resultSummary, local.resultSummary);
  assert.deepEqual(await stranger.detail(raw.attemptId), {
    ok: false,
    reason: "NOT_FOUND",
  });
}
const history = await createLocalSdkClient(url, jwtA)
  .schema("api")
  .from("practice_history")
  .select("id,practice_version,engine_version");
assert.equal(history.error, null);
assert.equal(history.data?.length, 3);
assert.ok(
  history.data?.every(
    (row) => row.practice_version === 2 && row.engine_version === 1,
  ),
);
console.log(
  "PASS Practice three-engine TypeScript/SQL parity, exact bilingual-safe evidence limits, same-ID races, history and A/B isolation over real loopback PostgREST.",
);
