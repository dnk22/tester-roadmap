import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import {
  decodeSummary,
  orchestratePublication,
  readPublicationContext,
  verifyQuizArtifact,
} from "./content-publication.mjs";

const revision = "1".repeat(40);
const deployed = "2".repeat(40);
const actualPlan = "f".repeat(64);
const html = "<!doctype html><title>Quiz</title>";
const context = {
  revision,
  deployed,
  quizDigest: createHash("sha256").update(html).digest("hex"),
  deploymentId: "dpl_0123456789ABCDEF",
  mode: "apply",
};
const pending = {
  status: "DRY_RUN",
  target: "dev",
  sourceRevision: revision,
  planFingerprint: actualPlan,
  beforeRevision: "1",
  revision: "1",
  plannedRevision: "2",
  inserted: 6,
  updated: 7,
  archived: 0,
  unchanged: 65,
};
const { plannedRevision, ...receipt } = pending;
const applied = { ...receipt, status: "APPLIED", revision: plannedRevision };
const noOp = {
  ...receipt,
  status: "NO_CHANGE",
  inserted: 0,
  updated: 0,
  unchanged: 78,
};

test("protected workflow context requires dev, opt-in, target config and attestation", () => {
  const env = {
    MODE: "apply",
    REQUESTED_REVISION: revision,
    GITHUB_ACTIONS: "true",
    GITHUB_REPOSITORY: "dnk22/tester-roadmap",
    GITHUB_REF: "refs/heads/dev",
    GITHUB_EVENT_NAME: "workflow_dispatch",
    GITHUB_RUN_ATTEMPT: "1",
    GITHUB_SHA: revision,
    SUPABASE_DEV_DB_URL: "test",
    SUPABASE_DEV_POOLER_HOST: "test",
    SUPABASE_DEV_CA_FILE: "test",
    TESTERLAB_DEV_PUBLICATION_ENABLED: "true",
    TESTERLAB_DEV_QR_VERIFIED_SHA: deployed,
    TESTERLAB_DEV_QR_DEPLOYMENT_ID: context.deploymentId,
    TESTERLAB_DEV_QR_HTML_SHA256: context.quizDigest,
  };
  assert.deepEqual(readPublicationContext(env), context);
  for (const [key, wrong] of [
    ["GITHUB_REF", "refs/heads/main"],
    ["GITHUB_EVENT_NAME", "workflow_run"],
    ["GITHUB_REPOSITORY", "fork/tester-roadmap"],
    ["GITHUB_SHA", deployed],
    ["GITHUB_RUN_ATTEMPT", "2"],
    ["MODE", "unknown"],
  ])
    assert.throws(
      () => readPublicationContext({ ...env, [key]: wrong }),
      /INVALID_DEV/u,
    );
  assert.throws(
    () =>
      readPublicationContext({ ...env, TESTERLAB_DEV_PUBLICATION_ENABLED: "" }),
    /DISABLED/u,
  );
  assert.throws(
    () => readPublicationContext({ ...env, TESTERLAB_DEV_QR_HTML_SHA256: "" }),
    /ATTESTATION/u,
  );
  assert.throws(
    () => readPublicationContext({ ...env, SUPABASE_DEV_DB_URL: "" }),
    /CONFIGURATION/u,
  );
  assert.equal(
    readPublicationContext({
      ...env,
      MODE: "plan",
      TESTERLAB_DEV_PUBLICATION_ENABLED: "",
    }).mode,
    "plan",
  );
});

test("artifact proof checks ancestry and bytes of the fixed direct public DEV alias", async () => {
  const calls = [];
  const ancestors = async (base, head) => {
    calls.push([base, head]);
    return true;
  };
  const response = (body = html) =>
    new Response(body, { headers: { "content-type": "text/html" } });
  await verifyQuizArtifact(context, ancestors, async (url, options) => {
    assert.equal(url, "https://tester-lab-dev.vercel.app/quizzes/");
    assert.equal(options.redirect, "error");
    assert.equal(options.cache, "no-store");
    return response();
  });
  assert.equal(calls[0][1], deployed);
  assert.deepEqual(calls[1], [deployed, revision]);
  await assert.rejects(
    verifyQuizArtifact(
      context,
      async () => false,
      () => assert.fail(),
    ),
    /ANCESTRY/u,
  );
  await assert.rejects(
    verifyQuizArtifact(context, ancestors, () => response("different")),
    /ARTIFACT_CHANGED/u,
  );
  await assert.rejects(
    verifyQuizArtifact(context, ancestors, () =>
      response("x".repeat(1024 * 1024 + 1)),
    ),
    /TOO_LARGE/u,
  );
  await assert.rejects(
    verifyQuizArtifact(
      context,
      ancestors,
      () => new Response(null, { status: 403 }),
    ),
    /NOT_READY/u,
  );
});

test("receipts enforce target and QA invariants while discarding unexpected private fields", () => {
  const stdout = JSON.stringify({
    ...pending,
    raw: "secret",
    correctAnswerIds: ["never-publish"],
  });
  assert.deepEqual(decodeSummary(stdout, revision, "plan"), pending);
  for (const mismatch of [
    { target: "prod" },
    { sourceRevision: "3".repeat(40) },
    { inserted: -1 },
    { revision: "2" },
    { plannedRevision: "9" },
    { status: "APPLIED" },
    { status: "NO_CHANGE", plannedRevision: undefined },
    { planFingerprint: "invalid" },
  ]) {
    assert.throws(
      () =>
        decodeSummary(
          JSON.stringify({ ...pending, ...mismatch }),
          revision,
          "plan",
        ),
      /INVALID_IMPORT_RECEIPT/u,
    );
  }
  assert.throws(
    () => decodeSummary(stdout + "\n" + stdout, revision, "plan"),
    /INVALID/u,
  );
});

function fixture(summary = pending) {
  const calls = [];
  const deps = {
    verifyDevSource: async () => {
      calls.push("source");
    },
    verifyDeployment: async () => {
      calls.push("deployment");
    },
    importBank: async (args) => {
      calls.push(args);
      return JSON.stringify(args[0] === "--dry-run" ? summary : applied);
    },
  };
  return { calls, deps };
}

test("manual plan and UI-only catch-up/no-op observations invoke read-only importer only", async () => {
  const plan = fixture();
  assert.equal(
    (await orchestratePublication({ ...context, mode: "plan" }, plan.deps))
      .status,
    "DRY_RUN",
  );
  assert.deepEqual(plan.calls, [
    "source",
    "deployment",
    ["--dry-run"],
    "source",
    "deployment",
  ]);
  const unchanged = fixture(noOp);
  assert.equal(
    (await orchestratePublication(context, unchanged.deps)).status,
    "NO_CHANGE",
  );
  assert.deepEqual(unchanged.calls, plan.calls);
});

test("apply uses the same command once with the exact freshly observed plan", async () => {
  const f = fixture();
  assert.deepEqual(await orchestratePublication(context, f.deps), applied);
  assert.deepEqual(f.calls, [
    "source",
    "deployment",
    ["--dry-run"],
    "source",
    "deployment",
    ["--expected-plan", actualPlan],
    "deployment",
  ]);
});

test("source/alias drift or an invalid plan stops before any apply", async () => {
  for (const check of ["verifyDevSource", "verifyDeployment"]) {
    const f = fixture();
    let n = 0;
    f.deps[check] = () => {
      if (++n === 2) throw new Error("STALE");
    };
    await assert.rejects(orchestratePublication(context, f.deps), /STALE/u);
    assert.deepEqual(f.calls.filter(Array.isArray), [["--dry-run"]]);
  }
});

test("ambiguous apply never retries and recovery can observe committed no-op", async () => {
  const f = fixture();
  let attempts = 0;
  f.deps.importBank = async (args) => {
    if (args[0] === "--dry-run") return JSON.stringify(pending);
    attempts += 1;
    throw new Error("must not leak child diagnostic");
  };
  await assert.rejects(
    orchestratePublication(context, f.deps),
    /^Error: PUBLICATION_OUTCOME_UNVERIFIED_NO_AUTOMATIC_RETRY$/u,
  );
  assert.equal(attempts, 1);
  const recovery = fixture({ ...noOp, beforeRevision: "2", revision: "2" });
  assert.equal(
    (await orchestratePublication(context, recovery.deps)).status,
    "NO_CHANGE",
  );
  assert.deepEqual(recovery.calls.filter(Array.isArray), [["--dry-run"]]);
});
