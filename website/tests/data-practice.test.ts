import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  artifactBoundary,
  artifactPage,
  bookmarkBoundary,
  bookmarkFilter,
  bookmarkPage,
} from "../src/features/data-core/practice/collectionCursor.ts";
import {
  gradeDemoPractice,
  normalizeArtifact,
  parseDemoSubmission,
} from "./fixtures/historical-v1/data-core/practice/demoPracticeContract.ts";
import { createRemoteArtifactsRepository } from "./fixtures/historical-v1/data-core/practice/remoteCollections.ts";
import { createRemotePracticeRepository } from "./fixtures/historical-v1/data-core/practice/remotePractice.ts";

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const practiceId = "demo-range-p1";
const timestamp = "2026-12-11T13:00:00.123456+00:00";
const catalog = {
  engineKey: "range-check" as const,
  version: "1",
  minimum: 1,
  maximum: 5,
};

test("grades both inclusive endpoints and keeps unscored self-assessment distinct", () => {
  for (const [quantity, expected] of [
    [0, "FAILED"],
    [1, "PASSED"],
    [5, "PASSED"],
    [6, "FAILED"],
  ] as const) {
    const input = parseDemoSubmission({ kind: "RANGE", quantity });
    assert.ok(input);
    assert.equal(gradeDemoPractice(input, catalog).assessmentResult, expected);
  }
  assert.equal(
    parseDemoSubmission({ kind: "RANGE", quantity: 0, passed: true }),
    undefined,
  );
  assert.equal(
    parseDemoSubmission({ kind: "RANGE", quantity: 1.5 }),
    undefined,
  );
  const self = parseDemoSubmission({
    kind: "SELF_ASSESSMENT",
    confirmed: true,
  });
  assert.ok(self);
  assert.deepEqual(gradeDemoPractice(self, catalog), {
    assessmentResult: "SELF_ASSESSED",
    score: null,
    resultSummary: self,
  });
});

test("allows structured demo artifacts but not extra fields, pasted header or attachment", () => {
  const request = {
    operationId: id(1),
    artifactId: id(2),
    practiceId,
    artifactType: "NOTE" as const,
    title: "Boundary",
    schemaVersion: 1,
  };
  assert.ok(
    normalizeArtifact({
      ...request,
      content: { text: "Check both endpoints." },
    }),
  );
  for (const text of [
    "Authorization: Bearer TEST_ONLY",
    "data:image/png;base64,TEST_ONLY",
    "  ",
  ]) {
    assert.equal(
      normalizeArtifact({ ...request, content: { text } }),
      undefined,
    );
  }
  assert.equal(
    normalizeArtifact({
      ...request,
      content: { text: "safe", rawResponse: "omit" },
    }),
    undefined,
  );
});

test("collection cursor stays tied to filters and keeps server microseconds", () => {
  const boundary = bookmarkBoundary({ targetType: "PRACTICE", limit: 1 });
  assert.ok(boundary);
  const page = bookmarkPage(boundary, [
    {
      targetType: "PRACTICE",
      targetId: 'demo, "quoted"',
      createdAt: timestamp,
    },
    { targetType: "PRACTICE", targetId: practiceId, createdAt: timestamp },
  ]);
  assert.ok(page.nextCursor);
  assert.equal(
    bookmarkBoundary({ targetType: "LESSON", cursor: page.nextCursor }),
    undefined,
  );
  const next = bookmarkBoundary({
    targetType: "PRACTICE",
    cursor: page.nextCursor,
  });
  assert.equal(next?.after?.[0], timestamp);
  assert.ok(
    next?.after && bookmarkFilter(next.after).includes('"demo, \\"quoted\\""'),
  );
  const artifacts = artifactBoundary({
    practiceId,
    artifactType: "NOTE",
    limit: 1,
  });
  assert.ok(artifacts);
  const row = {
    id: id(1),
    practiceId,
    artifactType: "NOTE" as const,
    title: "Memo",
    schemaVersion: 1,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  const art = artifactPage(artifacts, [row, { ...row, id: id(2) }]);
  assert.ok(art.nextCursor);
  assert.equal(
    artifactBoundary({ artifactType: "NOTE", cursor: art.nextCursor }),
    undefined,
  );
  assert.deepEqual(
    artifactBoundary({
      practiceId,
      artifactType: "NOTE",
      cursor: art.nextCursor,
    })?.after,
    [timestamp, id(1)],
  );
});

function client(
  fn: (url: URL, init?: RequestInit) => Promise<Response> | Response,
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

test("remote practice sends the validated demo payload and fences old identity results", async () => {
  let current = true;
  const repo = createRemotePracticeRepository(
    client((url, init) => {
      assert.equal(url.pathname, "/rest/v1/rpc/submit_practice");
      assert.equal(new Headers(init?.headers).get("content-profile"), "api");
      assert.deepEqual(JSON.parse(String(init?.body)), {
        p_attempt_id: id(1),
        p_practice_id: practiceId,
        p_practice_version: "1",
        p_started_at: timestamp,
        p_submission: { kind: "RANGE", quantity: 5 },
      });
      current = false;
      return Response.json({
        status: "ALREADY_PROCESSED",
        operationId: id(1),
        processedAt: timestamp,
        resultReference: id(1),
      });
    }),
    () => current,
  );
  assert.deepEqual(
    await repo.submitPractice({
      attemptId: id(1),
      practiceId,
      practiceVersion: "1",
      startedAt: timestamp,
      submission: { kind: "RANGE", quantity: 5 },
    }),
    { ok: false, reason: "CANCELLED" },
  );
});

test("remote artifact metadata uses view and a scoped cursor; body uses the owner-checked RPC", async () => {
  let n = 0;
  const repo = createRemoteArtifactsRepository(
    client((url) => {
      n++;
      if (url.pathname.endsWith("/get_artifact_detail")) {
        return Response.json(
          { code: "P0001", message: "NOT_FOUND", details: "ignored" },
          { status: 400 },
        );
      }
      assert.equal(url.pathname, "/rest/v1/practice_artifacts");
      assert.equal(url.searchParams.get("select")?.includes("content"), false);
      assert.equal(url.searchParams.get("limit"), "2");
      const dto = {
        practice_id: practiceId,
        artifact_type: "NOTE",
        title: "Fixture",
        schema_version: 1,
        created_at: timestamp,
        updated_at: timestamp,
      };
      if (n === 1)
        return Response.json([
          { ...dto, id: id(2) },
          { ...dto, id: id(1) },
        ]);
      assert.ok(url.searchParams.get("or")?.includes(timestamp));
      return Response.json([{ ...dto, id: id(1) }]);
    }),
    () => true,
  );
  const fst = await repo.getArtifacts({ practiceId, limit: 1 });
  assert.ok(fst.ok && fst.value.nextCursor);
  const next = await repo.getArtifacts({
    practiceId,
    limit: 1,
    cursor: fst.value.nextCursor,
  });
  assert.ok(next.ok);
  assert.deepEqual(
    next.value.items.map((row) => row.id),
    [id(1)],
  );
  assert.deepEqual(await repo.getArtifactDetail(id(3)), {
    ok: false,
    reason: "NOT_FOUND",
  });
});
