import assert from "node:assert/strict";
import { test } from "node:test";
import {
  autoPublish,
  coordinatedPublish,
  coordinatedRequest,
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
const base = "5".repeat(40);
const beforeContentDigest = "4".repeat(64);
const request = { revision, base, mode: "apply" };
const planArgs = ["content:publish", "--automatic-base", base, "--dry-run"];
function automaticPlan(lane) {
  if (lane === "module") return { lane, ...modulePlan, beforeContentDigest };
  if (lane === "bank")
    return { lane, ...bankPlan, beforeContentDigest: contentDigest };
  if (lane === "existing-module") return { lane, ...coordinatedPlan };
  return {
    ...modulePlan,
    lane: "no-change",
    status: "NO_CHANGE",
    moduleId: null,
    plannedRevision: "2",
    beforeContentDigest: contentDigest,
    inserted: Object.fromEntries(
      Object.keys(modulePlan.inserted).map((key) => [key, 0]),
    ),
  };
}
function sanitized(s) {
  if (s.lane !== "existing-module") return s;
  const { inserted, ...result } = s;
  return result;
}
function fixture(lane = "module") {
  const calls = [];
  const plan = automaticPlan(lane);
  const receipt = { ...plan, status: "APPLIED" };
  if (lane === "bank") {
    receipt.revision = receipt.plannedRevision;
    delete receipt.plannedRevision;
  }
  return {
    calls,
    plan,
    receipt,
    deps: {
      verifySource: async () => calls.push("source"),
      verifyDeployment: async () => {
        calls.push("deployment");
        return proof;
      },
      invoke: async (command, args) => {
        calls.push([command, ...args]);
        return JSON.stringify({
          ...(args[2] === "--dry-run" ? plan : receipt),
          neverExpose: "private payload",
        });
      },
    },
  };
}
const lanes = ["module", "bank", "existing-module"];

test("all three automatic lanes forward the exact fingerprint once and sanitize output", async () => {
  for (const lane of lanes) {
    const f = fixture(lane);
    assert.deepEqual(await autoPublish(request, f.deps), sanitized(f.receipt));
    assert.deepEqual(f.calls, [
      "source",
      "deployment",
      planArgs,
      "source",
      "deployment",
      [
        "content:publish",
        "--automatic-base",
        base,
        "--expected-plan",
        fingerprint,
      ],
      "deployment",
    ]);
  }
});
test("plan-only overrides the enabled writer in all lanes; no change never applies", async () => {
  const mode = resolvePublicationMode({
    MODE: "apply",
    TESTERLAB_DEV_PUBLICATION_PLAN_ONLY: "true",
    TESTERLAB_DEV_PUBLICATION_ENABLED: "true",
  });
  assert.equal(mode, "plan");
  for (const lane of [...lanes, "no-change"]) {
    const f = fixture(lane);
    assert.deepEqual(
      await autoPublish(
        lane === "no-change" ? request : { ...request, mode },
        f.deps,
      ),
      sanitized(f.plan),
    );
    assert.deepEqual(f.calls.filter(Array.isArray), [planArgs]);
  }
});
test("deployment-check survives plan-only and invalid or disabled mode fails closed", () => {
  assert.equal(
    resolvePublicationMode({
      MODE: "deployment-check",
      TESTERLAB_DEV_PUBLICATION_PLAN_ONLY: "true",
    }),
    "deployment-check",
  );
  assert.equal(
    resolvePublicationMode({
      MODE: "apply",
      TESTERLAB_DEV_PUBLICATION_ENABLED: "true",
    }),
    "apply",
  );
  assert.throws(
    () => resolvePublicationMode({ MODE: "apply" }),
    /HOSTED_DEV_PUBLICATION_DISABLED/u,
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
test("invalid target, stale HEAD/deployment, and unsupported or failed dry-run never apply or fall back", async () => {
  let verifies = 0;
  let deployments = 0;
  for (const [override, error] of [
    [
      {
        verifySource: async () => {
          if (++verifies === 2) throw Error("stale HEAD");
        },
      },
      /stale HEAD/u,
    ],
    [
      {
        verifyDeployment: async () => ({
          ...proof,
          ...(++deployments === 2 ? { sourceRevision: base } : {}),
        }),
      },
      /DEV_DEPLOYMENT_CHANGED/u,
    ],
    [
      {
        verifyDeployment: async () => ({
          ...proof,
          contentDigest: beforeContentDigest,
        }),
      },
      /DEV_MANIFEST_NOT_DEPLOYED/u,
    ],
  ]) {
    const f = fixture("existing-module");
    await assert.rejects(
      autoPublish(request, { ...f.deps, ...override }),
      error,
    );
    assert.deepEqual(f.calls.filter(Array.isArray), [planArgs]);
  }
  for (const code of [
    "PUBLICATION_UNRELATED_BANK_DRIFT",
    "PUBLICATION_BANK_ONLY_REQUIRED",
    "PUBLICATION_DRY_RUN_MISMATCH",
  ]) {
    const f = fixture("bank");
    await assert.rejects(
      autoPublish(request, {
        ...f.deps,
        invoke: async (cmd, args) => {
          f.calls.push([cmd, ...args]);
          throw Error(code);
        },
      }),
      new RegExp(code, "u"),
    );
    assert.deepEqual(f.calls.filter(Array.isArray), [planArgs]);
  }
  const f = fixture();
  f.plan.target = "prod";
  await assert.rejects(autoPublish(request, f.deps), /INVALID_MODULE_RECEIPT/u);
  assert.deepEqual(f.calls.filter(Array.isArray), [planArgs]);
});
test("malformed module fingerprint and digest stop before the apply invocation", async () => {
  for (const [field, value] of [
    ["planFingerprint", [fingerprint]],
    ["contentDigest", [contentDigest]],
  ]) {
    const f = fixture("module");
    f.plan[field] = value;
    await assert.rejects(
      autoPublish(request, f.deps),
      /INVALID_(?:MODULE|AUTOMATIC)_RECEIPT/u,
    );
    assert.deepEqual(f.calls.filter(Array.isArray), [planArgs]);
  }
});

test("ambiguous apply or any scope/receipt drift leaves an unknown outcome and never retries", async () => {
  for (const mutate of [
    () => {
      throw Error("connection lost");
    },
    (r) => ({ ...r, planFingerprint: "0".repeat(64) }),
    (r) => ({ ...r, beforeContentDigest: "0".repeat(64) }),
    (r) => ({ ...r, updated: { ...r.updated, lessons: ["other-lesson"] } }),
  ]) {
    const f = fixture("existing-module");
    let writes = 0;
    const invoke = f.deps.invoke;
    f.deps.invoke = async (cmd, args) => {
      if (args[2] === "--dry-run") return invoke(cmd, args);
      writes++;
      return JSON.stringify(mutate(f.receipt));
    };
    await assert.rejects(autoPublish(request, f.deps), /NO_AUTOMATIC_RETRY/u);
    assert.equal(writes, 1);
  }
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

const coordinatedPlan = {
  ...common,
  moduleId: "foundation-f01",
  status: "DRY_RUN",
  beforeContentDigest: "4".repeat(64),
  inserted: {
    domain: 0,
    module: 0,
    lesson: 0,
    assessment: 0,
    practice: 0,
    question: 0,
  },
  updated: { lessons: ["test-lesson"], questions: ["test-question"] },
};
const manual = {
  GITHUB_EVENT_NAME: "workflow_dispatch",
  GITHUB_ACTOR: "dnk22",
  REQUESTED_MODULE: "foundation-f01",
};
test("coordinated mode requires explicit PO dispatch and reviewed apply fingerprint", () => {
  assert.equal(coordinatedRequest({}, "apply"), null);
  assert.equal(coordinatedRequest(manual, "plan").moduleId, "foundation-f01");
  assert.equal(
    coordinatedRequest({ ...manual, REVIEWED_PLAN: fingerprint }, "apply")
      .expectedPlan,
    fingerprint,
  );
  for (const invalid of [
    [{ ...manual, GITHUB_EVENT_NAME: "push" }, "plan"],
    [{ ...manual, GITHUB_ACTOR: "other" }, "plan"],
    [manual, "apply"],
    [{ ...manual, REVIEWED_PLAN: fingerprint }, "plan"],
  ]) {
    assert.throws(
      () => coordinatedRequest(...invalid),
      /INVALID_COORDINATED_PUBLICATION_REQUEST/u,
    );
  }
});

test("coordinated workflow checks deployed digest and fails without exact reviewed plan", async () => {
  const calls = [];
  const deps = {
    verifySource: async () => {},
    verifyDeployment: async () => proof,
    invoke: async (command, args) => {
      calls.push([command, ...args]);
      return JSON.stringify({
        ...coordinatedPlan,
        status: args[0] === "--dry-run" ? "DRY_RUN" : "APPLIED",
        privateField: "not passed to summary",
      });
    },
  };
  const args = { revision, moduleId: "foundation-f01" };
  assert.equal(
    (await coordinatedPublish({ ...args, mode: "plan" }, deps)).status,
    "DRY_RUN",
  );
  await assert.rejects(
    coordinatedPublish(
      { ...args, mode: "apply", expectedPlan: "0".repeat(64) },
      deps,
    ),
    /REVIEWED_PLAN_MISMATCH/u,
  );
  await assert.rejects(
    coordinatedPublish(
      { ...args, mode: "plan" },
      {
        ...deps,
        verifyDeployment: async () => ({
          ...proof,
          contentDigest: "0".repeat(64),
        }),
      },
    ),
    /DEV_MANIFEST_NOT_DEPLOYED/u,
  );
  assert.ok(calls.every(([, flag]) => flag === "--dry-run"));
  const r = await coordinatedPublish(
    { ...args, mode: "apply", expectedPlan: fingerprint },
    deps,
  );
  assert.equal(r.status, "APPLIED");
  assert.equal(r.privateField, undefined);
  assert.deepEqual(calls.at(-1), [
    "content:publish",
    "--expected-plan",
    fingerprint,
    "--module",
    "foundation-f01",
  ]);
});

test("coordinated uncertain apply is never retried", async () => {
  let writes = 0;
  await assert.rejects(
    coordinatedPublish(
      {
        revision,
        mode: "apply",
        expectedPlan: fingerprint,
        moduleId: "foundation-f01",
      },
      {
        verifySource: async () => {},
        verifyDeployment: async () => proof,
        invoke: async (_, [flag]) => {
          if (flag === "--dry-run") return JSON.stringify(coordinatedPlan);
          writes++;
          throw Error("ambiguous");
        },
      },
    ),
    /PUBLICATION_OUTCOME_UNVERIFIED_NO_AUTOMATIC_RETRY/u,
  );
  assert.equal(writes, 1);
});
