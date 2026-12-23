import assert from "node:assert/strict";
import test from "node:test";
import { verifyDevWorkflow } from "./dev-migration-github.mjs";

const revision = "a".repeat(40);
const workflowRoot = "/repos/dnk22/tester-roadmap";
const envPath = "/environments/testerlab-dev-migration";

function fixture() {
  const env = {
    REQUESTED_REVISION: revision,
    GITHUB_SHA: revision,
    GITHUB_ACTOR: "dispatch-user",
    GITHUB_RUN_ID: "500",
    CHECK_ENVIRONMENT_APPROVAL: "true",
    MODE: "plan",
    GH_TOKEN: "fixture-only",
  };
  const paths = {
    "/branches/dev": {
      name: "dev",
      protected: true,
      commit: { sha: revision },
    },
    "/git/ref/heads/dev": {
      ref: "refs/heads/dev",
      object: { type: "commit", sha: revision },
    },
    [envPath]: {
      id: 12,
      name: "testerlab-dev-migration",
      protection_rules: [
        {
          type: "required_reviewers",
          prevent_self_review: true,
          reviewers: [{ type: "User", reviewer: { id: 2 } }],
        },
      ],
      deployment_branch_policy: {
        custom_branch_policies: true,
        protected_branches: false,
      },
    },
    [envPath + "/deployment-branch-policies"]: {
      total_count: 1,
      branch_policies: [{ type: "branch", name: "dev" }],
    },
    "/actions/runs/500/approvals": [
      {
        state: "approved",
        user: { login: "reviewer", id: 2 },
        environments: [{ id: 12, name: "testerlab-dev-migration" }],
      },
    ],
  };
  for (const [file, id, runId, names] of [
    ["website-ci.yml", 1, 51, ["validate"]],
    [
      "database-ci.yml",
      2,
      52,
      ["verify (0)", "verify (11)", "verify (12)", "browser"],
    ],
  ]) {
    const workflow = "/actions/workflows/" + file;
    const run = "/actions/runs/" + runId;
    paths[workflow] = {
      path: ".github/workflows/" + file,
      id,
      state: "active",
    };
    paths[workflow + "/runs"] = {
      total_count: 1,
      workflow_runs: [
        {
          head_sha: revision,
          head_repository: { full_name: "dnk22/tester-roadmap" },
          head_branch: "dev",
          event: "push",
          workflow_id: id,
          run_number: 1,
          status: "completed",
          conclusion: "success",
          id: runId,
          run_attempt: 1,
        },
      ],
    };
    paths[run] = { run_attempt: 1, conclusion: "success" };
    paths[run + "/attempts/1/jobs"] = {
      total_count: names.length,
      jobs: names.map((name) => ({
        name,
        status: "completed",
        conclusion: "success",
        steps: ciSteps(),
      })),
    };
  }
  const fetcher = async (url, options) => {
    const parsed = new URL(url);
    assert.equal(parsed.origin, "https://api.github.com");
    assert.equal(options.redirect, "error");
    const path = parsed.pathname.slice(workflowRoot.length);
    const value = paths[path];
    if (path.includes("/environments/") || path === "/branches/dev") {
      assert.equal(
        options.headers.Authorization,
        undefined,
        "no administration token",
      );
    }
    return { ok: value !== undefined, json: async () => value };
  };
  return { env, paths, verify: () => verifyDevWorkflow(env, fetcher) };
}

test("admits independently approved exact push CI", async () =>
  fixture().verify());

for (const [name, modify, message] of [
  [
    "wrong revision",
    ({ env }) => {
      env.REQUESTED_REVISION = "b".repeat(40);
    },
    /checkout/,
  ],
  [
    "unprotected dev",
    ({ paths }) => {
      paths["/branches/dev"].protected = false;
    },
    /branch protection/,
  ],
  [
    "stale dev",
    ({ paths }) => {
      paths["/git/ref/heads/dev"].object.sha = "b".repeat(40);
    },
    /stale/,
  ],
  [
    "failed latest CI",
    ({ paths }) => {
      paths[
        "/actions/workflows/website-ci.yml/runs"
      ].workflow_runs[0].conclusion = "failure";
    },
    /not succeeded/,
  ],
  [
    "docs-only Website CI",
    ({ paths }) => {
      paths["/actions/runs/51/attempts/1/jobs"].jobs[0].steps = ciSteps("docs");
    },
    /Full Website CI evidence/,
  ],
  [
    "skipped job",
    ({ paths }) => {
      paths["/actions/runs/51/attempts/1/jobs"].jobs[0].conclusion = "skipped";
    },
    /skipped/,
  ],
  [
    "CI rerun race",
    ({ paths }) => {
      paths["/actions/runs/52"].run_attempt = 2;
    },
    /attempt changed/,
  ],
  [
    "missing environment",
    ({ paths }) => {
      delete paths[envPath];
    },
    /unavailable/,
  ],
  [
    "missing required reviewer",
    ({ paths }) => {
      paths[envPath].protection_rules = [];
    },
    /reviewer/,
  ],
  [
    "prod policy",
    ({ paths }) => {
      paths[envPath + "/deployment-branch-policies"].branch_policies[0].name =
        "main";
    },
    /dev branch only/,
  ],
  [
    "missing approval",
    ({ paths }) => {
      paths["/actions/runs/500/approvals"] = [];
    },
    /independent/,
  ],
  [
    "self approval",
    ({ paths }) => {
      paths["/actions/runs/500/approvals"][0].user.login = "dispatch-user";
    },
    /independent/,
  ],
  [
    "breaking apply",
    ({ env }) => {
      env.MODE = "apply";
      env.CHANGE_CLASS = "breaking";
    },
    /compatible plan/,
  ],
]) {
  test("rejects " + name, async () => {
    const fake = fixture();
    modify(fake);
    await assert.rejects(fake.verify(), message);
  });
}

function ciSteps(scope = "full") {
  const full = scope === "full" ? "success" : "skipped";
  const docs = scope === "docs" ? "success" : "skipped";
  return [["Full Website CI evidence",full],["Docs-only CI evidence",docs],["Normal built-site smoke",full],["Exact candidate lesson quality gates",full]].map(([name,conclusion])=>({name,status:"completed",conclusion}));
}
