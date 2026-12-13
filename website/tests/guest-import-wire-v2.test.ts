import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { prepareGuestImportArgsV2 } from "../src/features/data-core/identity/guestImportV2.ts";
import { createOneShotGuestImportV2 } from "../src/features/data-core/identity/remoteGuestImportV2.ts";

const identifier = "90000000-0000-4000-8000-000000000001";
const data = {
  lessonProgress: [],
  questionProgress: [],
  quizAttempts: [],
  moduleQuizPasses: [],
  practiceProgress: [],
  practiceAttempts: [],
  bookmarks: [],
  artifacts: [],
  dailyActivity: [],
};
const expectation = { schemaVersion: 1, contentDigest: "a".repeat(64) };
async function args() {
  const prepared = await prepareGuestImportArgsV2(
    data,
    { ownerKey: `guest:${identifier}`, generation: identifier },
    {
      importId: identifier,
      registrationProof: "fixture".padEnd(43, "x"),
      expectation,
    },
  );
  assert.ok(prepared);
  return prepared;
}
function fixture(
  fetcher: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
) {
  return createClient("https://unit-fixture.invalid", "inert-key", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: { fetch: fetcher },
  });
}

test("a single registration attempt includes the expected state and never submits again", async () => {
  const calls: unknown[] = [];
  const answer = {
    status: "IMPORTED",
    importId: identifier,
    importedAt: "2026-01-01T00:00:00.000Z",
  };
  const one = createOneShotGuestImportV2(
    fixture(async (_, init) => {
      calls.push(JSON.parse(String(init?.body)));
      return Response.json(answer);
    }),
  );
  const prepared = await args();
  assert.deepEqual(await one(prepared, () => true), answer);
  assert.deepEqual(await one(prepared, () => true), { status: "UNKNOWN" });
  assert.deepEqual(calls, [prepared]);
  assert.equal(prepared.p_expected_schema_version, 1);
  assert.equal(prepared.p_expected_content_digest, expectation.contentDigest);
});

test("timeout and old owner results are unknown, with no automatic second import", async () => {
  let calls = 0;
  const one = createOneShotGuestImportV2(
    fixture(async () => {
      calls += 1;
      return new Promise(() => {});
    }),
    8,
  );
  const prepared = await args();
  assert.deepEqual(await one(prepared, () => true), { status: "UNKNOWN" });
  assert.deepEqual(await one(prepared, () => true), { status: "UNKNOWN" });
  assert.equal(calls, 1);
  let current = true;
  const stale = createOneShotGuestImportV2(
    fixture(async () => {
      current = false;
      return Response.json({
        status: "IMPORTED",
        importId: identifier,
        importedAt: "2026-01-01T00:00:00.000Z",
      });
    }),
  );
  assert.deepEqual(await stale(prepared, () => current), { status: "UNKNOWN" });
});
