import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  contentRegistryStateSchema,
  contentStateCompatibility,
  createTargetContentStateRpc,
} from "../src/features/data-core/contentRegistryStateV2.ts";

const state = {
  schemaVersion: 1,
  contentDigest: "a".repeat(64),
  questionBankRevision: "9007199254740993",
};

function fixture(data: unknown, status = 200) {
  const received: { path: string; profile: string | null; body: unknown }[] =
    [];
  const client = createClient("https://unit-fixture.invalid", "inert-fixture", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: async (input, init) => {
        received.push({
          path: new URL(String(input)).pathname,
          profile: new Headers(init?.headers).get("Content-Profile"),
          body: JSON.parse(String(init?.body)),
        });
        return Response.json(data, { status });
      },
    },
  });
  return { read: createTargetContentStateRpc(client), received };
}

test("first state read uses only the approved public projection, with an exact decimal revision", async () => {
  const { read, received } = fixture(state);
  assert.deepEqual(await read(), { ok: true, value: state });
  assert.deepEqual(received, [
    {
      path: "/rest/v1/rpc/get_content_registry_state",
      profile: "api",
      body: {},
    },
  ]);
  for (const value of [
    { ...state, questionBankRevision: 42 },
    { ...state, questionBankRevision: "01" },
    { ...state, questionBankRevision: "9223372036854775808" },
    { ...state, sourceRevision: "private" },
  ])
    assert.equal(contentRegistryStateSchema.safeParse(value).success, false);
});

test("missing registry, cancellation and version compatibility do not fabricate active state", async () => {
  const unavailable = fixture(
    { code: "P0001", message: "CONTENT_NOT_READY" },
    400,
  );
  assert.deepEqual(await unavailable.read(), {
    ok: false,
    reason: "CONTENT_NOT_READY",
  });
  const aborted = fixture(state);
  assert.deepEqual(await aborted.read(AbortSignal.abort()), {
    ok: false,
    reason: "CANCELLED",
  });
  assert.equal(aborted.received.length, 0);
  const expected = { schemaVersion: 1, contentDigest: state.contentDigest };
  assert.equal(
    contentStateCompatibility(expected, {
      ...state,
      questionBankRevision: "9007199254740994",
    }),
    true,
  );
  assert.equal(
    contentStateCompatibility({ ...expected, schemaVersion: 2 }, state),
    false,
  );
});
