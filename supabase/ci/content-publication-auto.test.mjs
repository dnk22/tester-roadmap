import assert from "node:assert/strict";
import { test } from "node:test";
import {
  autoPublish,
  resolvePublicationMode,
  verifyLiveDev,
  waitForLiveDev,
} from "./content-publication-auto.mjs";

const revision = "1".repeat(40);
const contentDigest = "2".repeat(64);
const fingerprint = "3".repeat(64);
const proof = { sourceRevision: revision, contentDigest };
const common = {
  target: "dev",
  sourceRevision: revision,
  beforeRevision: "2",
  plannedRevision: "3",
  planFingerprint: fingerprint,
  contentDigest,
};
const modulePlan = {
  ...common,
  status: "DRY_RUN",
  moduleId: "newbie-n03",
  inserted: {
    domain: 0,
    module: 1,
    lesson: 4,
    assessment: 5,
    practice: 0,
    question: 28,
  },
};
const bankPlan = {
  ...common,
  status: "DRY_RUN",
  revision: "2",
  inserted: 0,
  updated: 2,
  archived: 0,
  unchanged: 26,
};
const { plannedRevision, ...bankReceipt } = bankPlan;
const fixture = (bank = false) => {
  const calls = [];
  return {
    calls,
    deps: {
      verifySource: async () => calls.push("source"),
      verifyDeployment: async () => proof,
      invoke: async (command, args) => {
        calls.push([command, ...args]);
        if (bank && command === "content:publish")
          throw Error("PUBLICATION_BANK_ONLY_REQUIRED");
        if (args[0] === "--dry-run")
          return JSON.stringify(bank ? bankPlan : modulePlan);
        return JSON.stringify(
          bank
            ? { ...bankReceipt, revision: plannedRevision, status: "APPLIED" }
            : { ...modulePlan, status: "APPLIED" },
        );
      },
    },
  };
};

test("new module and bank-only use exactly the same CLI and reviewed fingerprint", async () => {
  for (const bank of [false, true]) {
    const f = fixture(bank);
    const receipt = await autoPublish({ revision, mode: "apply" }, f.deps);
    assert.equal(receipt.status, "APPLIED");
    assert.equal(receipt.lane, bank ? "bank" : "module");
    assert.deepEqual(f.calls.at(-1), [
      bank ? "questions:import" : "content:publish",
      "--expected-plan",
      fingerprint,
    ]);
  }
});
test("plan-only lock overrides apply, including when the write flag is true", async () => {
  for (const bank of [false, true]) {
    const f = fixture(bank);
    const mode = resolvePublicationMode({
      MODE: "apply",
      TESTERLAB_DEV_PUBLICATION_PLAN_ONLY: "true",
      TESTERLAB_DEV_PUBLICATION_ENABLED: "true",
    });
    assert.equal(mode, "plan");
    assert.equal(
      (await autoPublish({ revision, mode }, f.deps)).status,
      "DRY_RUN",
    );
    assert.deepEqual(
      f.calls.filter(Array.isArray),
      bank
        ? [
            ["content:publish", "--dry-run"],
            ["questions:import", "--dry-run"],
          ]
        : [["content:publish", "--dry-run"]],
    );
  }
});

test("plan-only leaves deployment checks intact and rejects ambiguous config", () => {
  assert.equal(resolvePublicationMode({ MODE: "plan" }), "plan");
  assert.equal(
    resolvePublicationMode({
      MODE: "deployment-check",
      TESTERLAB_DEV_PUBLICATION_PLAN_ONLY: "true",
    }),
    "deployment-check",
  );
  assert.throws(
    () => resolvePublicationMode({ MODE: "apply" }),
    /HOSTED_DEV_PUBLICATION_DISABLED/u,
  );
  assert.equal(
    resolvePublicationMode({
      MODE: "apply",
      TESTERLAB_DEV_PUBLICATION_PLAN_ONLY: "false",
      TESTERLAB_DEV_PUBLICATION_ENABLED: "true",
    }),
    "apply",
  );
  for (const value of ["TRUE", "yes", " true "])
    assert.throws(
      () =>
        resolvePublicationMode({
          MODE: "apply",
          TESTERLAB_DEV_PUBLICATION_PLAN_ONLY: value,
          TESTERLAB_DEV_PUBLICATION_ENABLED: "true",
        }),
      /INVALID_DEV_PUBLICATION_MODE/u,
    );
});

test("plan mode and identical module never write", async () => {
  const f = fixture();
  assert.equal(
    (await autoPublish({ revision, mode: "plan" }, f.deps)).status,
    "DRY_RUN",
  );
  assert.equal(f.calls.filter(Array.isArray).length, 1);
  const noOp = {
    ...modulePlan,
    status: "NO_CHANGE",
    moduleId: null,
    plannedRevision: "2",
    inserted: Object.fromEntries(
      Object.keys(modulePlan.inserted).map((k) => [k, 0]),
    ),
  };
  f.deps.invoke = async (_, args) => {
    assert.deepEqual(args, ["--dry-run"]);
    return JSON.stringify(noOp);
  };
  assert.equal(
    (await autoPublish({ revision, mode: "apply" }, f.deps)).status,
    "NO_CHANGE",
  );
});
test("wrong deployment digest and generic module failure block before any apply/fallback", async () => {
  for (const bank of [true, false]) {
    const f = fixture(bank);
    f.deps.verifyDeployment = async () => ({
      ...proof,
      contentDigest: "a".repeat(64),
    });
    await assert.rejects(
      autoPublish({ revision, mode: "apply" }, f.deps),
      /DEV_MANIFEST_NOT_DEPLOYED/u,
    );
    assert.ok(f.calls.filter(Array.isArray).every((c) => c[1] === "--dry-run"));
  }
  const f = fixture();
  f.deps.invoke = async (command) => {
    assert.equal(command, "content:publish");
    throw Error("PUBLICATION_UNRELATED_BANK_DRIFT");
  };
  await assert.rejects(
    autoPublish({ revision, mode: "apply" }, f.deps),
    /UNRELATED_BANK_DRIFT/u,
  );
});
test("ambiguous apply remains failed and never retries", async () => {
  const f = fixture();
  let writes = 0;
  const invoke = f.deps.invoke;
  f.deps.invoke = async (command, args) => {
    if (args[0] === "--dry-run") return invoke(command, args);
    writes++;
    throw Error("connection lost");
  };
  await assert.rejects(
    autoPublish({ revision, mode: "apply" }, f.deps),
    /NO_AUTOMATIC_RETRY/u,
  );
  assert.equal(writes, 1);
});
test("Vercel green ignored build, wrong tree, target and stale alias cannot authorize writes", async () => {
  const status = {
    context: "Vercel",
    state: "success",
    description: "Deployment has completed",
    creator: { login: "vercel[bot]", id: 35613825 },
    target_url: "https://vercel.com/nguyn-khnh-duys-projects/tester-lab/abc123",
  };
  const deps = {
    revision,
    git: async () => "same-tree",
    api: async () => [status],
    fetcher: async (url) =>
      url.endsWith(".json")
        ? Response.json({ ...proof, projectRef: "chqshdbntttxzrahlcma" })
        : new Response("<html/>", { headers: { "content-type": "text/html" } }),
  };
  assert.deepEqual(await verifyLiveDev(deps), proof);
  await assert.rejects(
    verifyLiveDev({
      ...deps,
      api: async () => [
        { ...status, description: "Canceled by Ignored Build Step" },
      ],
    }),
    /VERCEL_READY/u,
  );
  await assert.rejects(
    verifyLiveDev({
      ...deps,
      git: async () => {
        throw Error();
      },
    }),
    /WEBSITE_DIFFERS/u,
  );
  await assert.rejects(
    verifyLiveDev({
      ...deps,
      fetcher: async () => Response.json({ ...proof, projectRef: "prod" }),
    }),
    /INVALID_DEV_DEPLOYMENT/u,
  );
});

test("read-only deployment readiness polling is bounded and rejects wrong target immediately", async () => {
  let calls = 0,
    pauses = 0;
  assert.deepEqual(
    await waitForLiveDev(
      async () => {
        if (++calls === 1) throw Error("DEV_DEPLOYMENT_NOT_READY");
        return proof;
      },
      async () => {
        pauses++;
      },
      3,
    ),
    proof,
  );
  assert.equal(pauses, 1);
  await assert.rejects(
    waitForLiveDev(
      async () => {
        throw Error("INVALID_DEV_DEPLOYMENT_PROOF");
      },
      () => assert.fail(),
      3,
    ),
    /INVALID_DEV_DEPLOYMENT_PROOF/u,
  );
  calls = 0;
  await assert.rejects(
    waitForLiveDev(
      async () => {
        calls++;
        throw Error("VERCEL_READY_NOT_VERIFIED");
      },
      async () => {},
      3,
    ),
    /VERCEL_READY/u,
  );
  assert.equal(calls, 3);
});
