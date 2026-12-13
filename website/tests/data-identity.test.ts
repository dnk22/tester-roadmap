import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { createAuthService } from "../src/features/auth/authService.ts";
import { createRegistrationProof } from "../src/features/data-core/identity/registrationProof.ts";
import {
  createOneShotGuestImport,
  exceedsImportLimit,
} from "./fixtures/historical-v1/data-core/identity/remoteGuestImport.ts";
import type { GuestSnapshot } from "./fixtures/historical-v1/data-core/identity/dataTransitionStorage.ts";

const empty: GuestSnapshot = {
  lessonProgress: [],
  questionProgress: [],
  quizAttempts: [],
  practiceProgress: [],
  practiceAttempts: [],
  bookmarks: [],
  artifacts: [],
  dailyActivity: [],
};
const importId = "00000000-0000-4000-8000-000000000250";

test("registration proof is 32 random bytes encoded without padding; hash matches its UTF-8 string", async () => {
  const first = await createRegistrationProof();
  const second = await createRegistrationProof();
  assert.match(first.proof, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(Buffer.from(first.proof, "base64url").length, 32);
  assert.notEqual(first.proof, second.proof);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(first.proof),
  );
  assert.equal(first.hash, Buffer.from(digest).toString("hex"));
});

function stub(
  fn: (input: URL, init?: RequestInit) => Response | Promise<Response>,
) {
  return createClient("https://testerlab.example.test", "test-fixture-only", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: { fetch: async (input, init) => fn(new URL(String(input)), init) },
  });
}

test("uses the one authenticated RPC with the fixed arguments and accepts a terminal error response", async () => {
  let calls = 0;
  const run = createOneShotGuestImport(
    stub((url, init) => {
      calls++;
      assert.equal(url.pathname, "/rest/v1/rpc/import_guest_data");
      assert.equal(new Headers(init?.headers).get("content-profile"), "api");
      assert.deepEqual(JSON.parse(String(init?.body)), {
        p_import_id: importId,
        p_registration_proof: "A".repeat(43),
        p_schema_version: 1,
        p_data: empty,
      });
      return Response.json({
        status: "FAILED",
        importId,
        errorCode: "VALIDATION_ERROR",
      });
    }),
  );
  assert.deepEqual(
    await run(
      { importId, registrationProof: "A".repeat(43), data: empty },
      () => true,
    ),
    { status: "FAILED" },
  );
  assert.equal(calls, 1);
});

test("a timeout or provider failure remains unknown, with no automatic second import", async () => {
  let calls = 0;
  let aborted = false;
  const run = createOneShotGuestImport(
    stub((_url, init) => {
      calls++;
      return new Promise<Response>((resolve) => {
        init?.signal?.addEventListener(
          "abort",
          () => {
            aborted = true;
            resolve(Response.json({}, { status: 503 }));
          },
          { once: true },
        );
      });
    }),
    20,
  );
  assert.deepEqual(
    await run(
      { importId, registrationProof: "A".repeat(43), data: empty },
      () => true,
    ),
    { status: "UNKNOWN" },
  );
  assert.equal(calls, 1);
  assert.equal(aborted, true);
});

test("Supabase signup receives only the registration hash, not the raw proof", async () => {
  const proof = await createRegistrationProof();
  let sent = 0;
  const sdk = stub((url, init) => {
    assert.equal(url.pathname, "/auth/v1/signup");
    const body = JSON.parse(String(init?.body));
    assert.deepEqual(body.data, {
      display_name: "Fixture",
      testerlab_registration_proof_hash: proof.hash,
    });
    assert.equal(String(init?.body).includes(proof.proof), false);
    sent++;
    return Response.json(
      { error_code: "email_exists", msg: "fixture decline" },
      { status: 400 },
    );
  });
  const auth = createAuthService(sdk.auth);
  const fields = {
    email: "fixture@example.test",
    password: "fixture-only-123",
    displayName: "Fixture",
  };
  assert.deepEqual(await auth.register(fields, proof.hash), {
    ok: false,
    reason: "authSignupRejected",
  });
  assert.deepEqual(await auth.register(fields, "invalid"), {
    ok: false,
    reason: "authInvalidInput",
  });
  assert.equal(sent, 1);
});

test("oversized snapshot is detected before auth without silently truncating data", () => {
  assert.equal(exceedsImportLimit(empty), false);
  const title = "Demo only";
  const at = "2026-01-01T13:00:00Z";
  const snapshot: GuestSnapshot = {
    ...empty,
    artifacts: Array.from({ length: 18 }, (_, index) => ({
      id: String(index),
      practiceId: "demo-range-p1",
      artifactType: "NOTE",
      title,
      schemaVersion: 1,
      content: { text: "x".repeat(250_000) },
      createdAt: at,
      updatedAt: at,
    })),
  };
  assert.equal(exceedsImportLimit(snapshot), true);
});
