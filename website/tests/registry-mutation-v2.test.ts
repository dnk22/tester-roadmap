import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { createTargetRegistryMutationRpc } from "../src/features/data-core/registryMutationRpcV2.ts";

const operationId = "80000000-0000-4000-8000-000000000001";
const artifactId = "80000000-0000-4000-8000-000000000002";
const at = "2026-01-01T00:00:01.000Z";
const expected = { schemaVersion: 1, contentDigest: "a".repeat(64) };
function fixture(value: unknown, expectation: typeof expected | null) {
  const calls: { path: string; body: unknown }[] = [];
  const client = createClient(
    "https://unit-fixture.invalid",
    "inert-test-key",
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: async (input, init) => {
          calls.push({
            path: new URL(String(input)).pathname,
            body: JSON.parse(String(init?.body)),
          });
          return Response.json(value);
        },
      },
    },
  );
  return {
    run: createTargetRegistryMutationRpc(client, expectation, () => true),
    calls,
  };
}

test("current registry writes use only exact expected state and the original operation identity", async () => {
  const receipt = {
    status: "ALREADY_PROCESSED",
    operationId,
    resultReference: null,
    processedAt: at,
  };
  const { run, calls } = fixture(receipt, expected);
  assert.deepEqual(
    await run({
      kind: "OPEN_LESSON",
      input: { operationId, lessonId: "lesson-1" },
    }),
    { ok: true, value: receipt },
  );
  assert.deepEqual(calls, [
    {
      path: "/rest/v1/rpc/open_lesson",
      body: {
        p_lesson_id: "lesson-1",
        p_operation_id: operationId,
        p_expected_schema_version: 1,
        p_expected_content_digest: expected.contentDigest,
      },
    },
  ]);
  const foreign = fixture(
    { ...receipt, resultReference: artifactId },
    expected,
  );
  assert.deepEqual(
    await foreign.run({
      kind: "OPEN_LESSON",
      input: { operationId, lessonId: "lesson-1" },
    }),
    { ok: false, reason: "INTERNAL_ERROR" },
  );
});

test("historic explicit removals are not gated on active expected content", async () => {
  const deleted = { artifactId, deleted: true };
  const { run, calls } = fixture(deleted, null);
  assert.deepEqual(
    await run({ kind: "DELETE_ARTIFACT", input: { operationId, artifactId } }),
    { ok: true, value: deleted },
  );
  assert.deepEqual(calls, [
    {
      path: "/rest/v1/rpc/delete_artifact",
      body: { p_operation_id: operationId, p_artifact_id: artifactId },
    },
  ]);
  const removed = {
    targetType: "LESSON",
    targetId: "lesson-1",
    bookmarked: false,
    createdAt: null,
  };
  const bookmark = fixture(removed, null);
  assert.deepEqual(
    await bookmark.run({
      kind: "SET_BOOKMARK",
      input: {
        operationId,
        targetType: "LESSON",
        targetId: "lesson-1",
        bookmarked: false,
      },
    }),
    { ok: true, value: removed },
  );
  assert.deepEqual(
    await bookmark.run({
      kind: "SET_BOOKMARK",
      input: {
        operationId,
        targetType: "LESSON",
        targetId: "lesson-1",
        bookmarked: true,
      },
    }),
    { ok: false, reason: "CONTENT_NOT_READY" },
  );
  assert.deepEqual(bookmark.calls, [
    {
      path: "/rest/v1/rpc/set_bookmark",
      body: {
        p_target_type: "LESSON",
        p_target_id: "lesson-1",
        p_bookmarked: false,
        p_operation_id: operationId,
        p_expected_schema_version: null,
        p_expected_content_digest: null,
      },
    },
  ]);
});
