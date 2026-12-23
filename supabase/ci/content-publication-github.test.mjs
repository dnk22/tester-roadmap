import assert from "node:assert/strict";
import { test } from "node:test";
import {
  automaticDispatchDecision,
  verifyPublicationWorkflow,
} from "./content-publication-github.mjs";

const repo = "dnk22/tester-roadmap";
const environment = "testerlab-dev-publication";
const sha = "1".repeat(40);
const fixtures = { 1: "website-ci.yml", 2: "database-ci.yml" };
const jobNames = {
  1: ["validate"],
  2: ["browser", "verify (0)", "verify (11)", "verify (12)"],
};
const env = {
  GITHUB_REPOSITORY: repo,
  GH_TOKEN: "synthetic",
  REQUESTED_REVISION: sha,
  MODE: "apply",
  GITHUB_SHA: sha,
  GITHUB_REF: "refs/heads/dev",
  GITHUB_EVENT_NAME: "workflow_dispatch",
  GITHUB_RUN_ATTEMPT: "1",
  GITHUB_RUN_ID: "100",
  GITHUB_ACTOR: "operator",
};

function ci(workflow, event, edits = {}) {
  return {
    id: workflow * 10 + (event === "push" ? 1 : 2),
    workflow_id: workflow,
    head_sha: sha,
    head_branch: "dev",
    head_repository: { full_name: repo },
    event,
    run_number: event === "push" ? 1 : 2,
    run_attempt: 1,
    status: "completed",
    conclusion: "success",
    updated_at: "2026-12-17T04:00:00Z",
    ...edits,
  };
}

function fixture({
  dbDispatch,
  noDatabasePush,
  badJobs,
  docsOnly,
  secondHead,
  missingProtection,
  badPolicy,
  approver = "reviewer",
  unavailable,
} = {}) {
  let refCount = 0;
  return async (raw) => {
    const url = new URL(raw);
    assert.equal(url.origin, "https://api.github.com");
    const path = url.pathname.slice(("/repos/" + repo).length);
    let value;
    if (unavailable) return { ok: false };
    if (path === "/branches/dev")
      value = { name: "dev", protected: !missingProtection, commit: { sha } };
    else if (path === "/git/ref/heads/dev")
      value = {
        ref: "refs/heads/dev",
        object: {
          type: "commit",
          sha: ++refCount === 2 ? (secondHead ?? sha) : sha,
        },
      };
    else if (path === "/environments/" + environment)
      value = {
        name: environment,
        id: 5,
        protection_rules: [
          {
            type: "required_reviewers",
            prevent_self_review: true,
            reviewers: [{ type: "User", reviewer: { id: 10 } }],
          },
        ],
        deployment_branch_policy: {
          custom_branch_policies: true,
          protected_branches: false,
        },
      };
    else if (path.endsWith("/deployment-branch-policies"))
      value = {
        total_count: 1,
        branch_policies: [{ type: "branch", name: badPolicy ?? "dev" }],
      };
    else if (path === "/actions/runs/100/approvals")
      value = [
        {
          state: "approved",
          user: { login: approver, id: 10 },
          environments: [{ name: environment, id: 5 }],
        },
      ];
    else if (path.includes("/workflows/")) {
      const file = path.split("/")[3];
      const workflow = Number(
        Object.keys(fixtures).find((key) => fixtures[key] === file),
      );
      if (!path.endsWith("/runs"))
        value = {
          id: workflow,
          path: ".github/workflows/" + file,
          state: "active",
        };
      else {
        const thisEvent = url.searchParams.get("event");
        const runs =
          thisEvent === "push"
            ? workflow === 2 && noDatabasePush
              ? []
              : [ci(workflow, "push")]
            : workflow === 2 && dbDispatch
              ? [ci(workflow, "workflow_dispatch", dbDispatch)]
              : [];
        value = { total_count: runs.length, workflow_runs: runs };
      }
    } else if (path.includes("/jobs")) {
      const workflow = Math.trunc(Number(path.split("/")[3]) / 10);
      const jobs = jobNames[workflow].map((name) => ({
        name,
        status: "completed",
        conclusion: badJobs ?? "success",
        steps: ciSteps(docsOnly && workflow === 1 ? "docs" : "full"),
      }));
      value = { total_count: jobs.length, jobs };
    } else {
      const id = Number(path.split("/")[3]);
      assert.ok(id > 0);
      value = ci(
        Math.trunc(id / 10),
        id % 10 === 1 ? "push" : "workflow_dispatch",
      );
    }
    return { ok: true, json: async () => value };
  };
}
const verify = (options = {}, edits = {}) =>
  verifyPublicationWorkflow({ ...env, ...edits }, fixture(options));
const triggered = (edits = {}) => ({
  action: "completed",
  repository: { full_name: repo },
  workflow_run: ci(1, "push", edits),
});
const verifyEvent = (edits = {}, options = {}) =>
  verifyPublicationWorkflow(
    {
      ...env,
      GITHUB_EVENT_NAME: "workflow_run",
      GITHUB_REF: "refs/heads/main",
      GITHUB_SHA: "different",
    },
    fixture(options),
    () => triggered(edits),
  );

test("manual recovery requires exact trusted dev; either exact CI event may qualify", async () => {
  await verify();
  await verify({ dbDispatch: {}, noDatabasePush: true });
  for (const overrides of [
    { GITHUB_REF: "refs/heads/main" },
    { GITHUB_SHA: "stale" },
    { GITHUB_REPOSITORY: "fork/repo" },
    { GITHUB_EVENT_NAME: "pull_request" },
    { GITHUB_RUN_ATTEMPT: "2" },
    { MODE: "wrong" },
  ])
    await assert.rejects(verify({}, overrides));
});

test("automatic workflow_run evaluates the original CI event, not GITHUB_REF", async () => {
  assert.equal((await verifyEvent()).isLatestRequiredCompletion, false);
  assert.equal(
    (await verifyEvent({ workflow_id: 2, id: 21 })).isLatestRequiredCompletion,
    true,
  );
  for (const edits of [
    { event: "pull_request" },
    { head_repository: { full_name: "fork/repo" } },
    { head_branch: "main" },
    { head_sha: "2".repeat(40) },
    { conclusion: "failure" },
    { workflow_id: 123 },
    { id: 88 },
  ])
    await assert.rejects(verifyEvent(edits));
});

test("newer failed or unfinished same-head CI cannot fall back to older green", async () => {
  await assert.rejects(
    verify({ dbDispatch: { conclusion: "failure" } }),
    /Latest required/u,
  );
  await assert.rejects(
    verify({ dbDispatch: { status: "in_progress", conclusion: null } }),
    /Latest required/u,
  );
  await assert.rejects(verify({ badJobs: "skipped" }), /jobs/u);
  await assert.rejects(verify({ noDatabasePush: true }), /Latest required/u);
});

test("branch and provider protection, exact head and current independent approval", async () => {
  await verify({}, { CHECK_ENVIRONMENT_APPROVAL: "true" });
  await assert.rejects(
    verify({ approver: "OPERATOR" }, { CHECK_ENVIRONMENT_APPROVAL: "true" }),
    /Independent approval/u,
  );
  await assert.rejects(verify({ secondHead: "2".repeat(40) }), /stale/u);
  await assert.rejects(verify({ missingProtection: true }), /protection/u);
  await assert.rejects(verify({ badPolicy: "main" }), /permit only/u);
  await assert.rejects(verify({ unavailable: true }), /unavailable/u);
});

test("early or superseded automation completion quietly skips, while hard failures still block", async () => {
  assert.equal(
    await automaticDispatchDecision(() =>
      verifyEvent(
        {},
        {
          dbDispatch: { status: "in_progress", conclusion: null },
        },
      ),
    ),
    "SKIP",
  );
  assert.equal(
    await automaticDispatchDecision(() =>
      verifyEvent(
        {},
        {
          secondHead: "2".repeat(40),
        },
      ),
    ),
    "SKIP",
  );
  assert.equal(
    await automaticDispatchDecision(() =>
      verifyEvent({ workflow_id: 2, id: 21 }),
    ),
    "DISPATCH",
  );
  await assert.rejects(
    automaticDispatchDecision(() =>
      verifyEvent(
        {},
        {
          dbDispatch: { conclusion: "failure" },
        },
      ),
    ),
    /Latest required/u,
  );
});

function ciSteps(scope = "full") {
  const full = scope === "full" ? "success" : "skipped";
  const docs = scope === "docs" ? "success" : "skipped";
  return [["Full Website CI evidence",full],["Docs-only CI evidence",docs],["Normal built-site smoke",full],["Exact candidate lesson quality gates",full]].map(([name,conclusion])=>({name,status:"completed",conclusion}));
}

test("docs-only evidence blocks guarded publication", async()=>{
  await assert.rejects(verify({docsOnly:true}), /Full Website CI evidence/u);
});
