import assert from "node:assert/strict";
import { test } from "node:test";
import {
  eligiblePush,
  resolveContentScope,
  verifyAutoAdmission,
} from "./content-publication-auto-github.mjs";

const repo = "dnk22/tester-roadmap",
  revision = "1".repeat(40),
  before = "2".repeat(40);
const env = {
  GITHUB_REPOSITORY: repo,
  GITHUB_REF: "refs/heads/dev",
  GITHUB_EVENT_NAME: "push",
  GITHUB_SHA: revision,
  GITHUB_RUN_ATTEMPT: "1",
};
const event = {
  repository: { full_name: repo },
  ref: env.GITHUB_REF,
  before,
  after: revision,
};
const fixtures = {
  "website-ci.yml": { id: 1, names: ["validate"] },
  "database-ci.yml": {
    id: 2,
    names: ["browser", "verify (0)", "verify (11)", "verify (12)"],
  },
};
function fixture(edits = {}) {
  const calls = [];
  const api = async (path) => {
    calls.push(path);
    const name = path.match(/workflows\/([^/?]+)/u)?.[1];
    const metadata = fixtures[name];
    if (path === "/branches/dev")
      return {
        name: "dev",
        protected: !edits.unprotected,
        commit: { sha: edits.stale ? before : revision },
      };
    if (path.includes("/commits/"))
      return [{ number: 58, merge_commit_sha: revision, base: { ref: "dev" } }];
    if (path === "/pulls/58")
      return {
        number: 58,
        merged: true,
        merge_commit_sha: revision,
        merged_by: { login: edits.mergedBy ?? "dnk22" },
        base: { ref: "dev", repo: { full_name: repo } },
        head: { repo: { full_name: repo } },
      };
    if (path.endsWith("deployment-branch-policies?per_page=100"))
      return {
        total_count: 1,
        branch_policies: [{ type: "branch", name: edits.branch ?? "dev" }],
      };
    if (path.includes("/environments/"))
      return {
        name: "testerlab-dev-publication",
        deployment_branch_policy: {
          custom_branch_policies: true,
          protected_branches: false,
        },
      };
    const ci = (id) => ({
      id,
      head_sha: revision,
      head_branch: "dev",
      head_repository: { full_name: repo },
      event: "push",
      workflow_id: id,
      run_number: 1,
      run_attempt: 1,
      status: edits.pending === id ? "in_progress" : "completed",
      conclusion: edits.failed === id ? "failure" : "success",
    });
    if (metadata && !path.includes("/runs?"))
      return {
        id: metadata.id,
        state: "active",
        path: ".github/workflows/" + name,
      };
    if (metadata) {
      const runs = path.includes("event=push") ? [ci(metadata.id)] : [];
      return { total_count: runs.length, workflow_runs: runs };
    }
    const id = Number(path.match(/runs\/(\d+)/u)?.[1]);
    if (path.includes("/jobs?")) {
      const jobs = Object.values(fixtures)
        .find((x) => x.id === id)
        .names.map((name) => ({
          name,
          status: "completed",
          conclusion: "success",
          steps: ciSteps(edits.docsOnly ? "docs" : "full"),
        }));
      return { total_count: jobs.length, jobs };
    }
    return ci(id);
  };
  return { calls, api };
}
const verify = (edits, overrides = {}) =>
  verifyAutoAdmission({
    env: { ...env, ...overrides },
    contentRevision: revision,
    api: fixture(edits).api,
  });
test("only real source changes on trusted dev trigger a publication candidate", () => {
  assert.equal(
    eligiblePush(event, env, () => "question-bank/n03/01.json"),
    true,
  );
  assert.equal(
    eligiblePush({ ...event, forced: true }, env, () => assert.fail()),
    false,
  );
  assert.equal(
    eligiblePush(
      event,
      env,
      () => "execution/task-index.md",
    ),
    false,
  );
  assert.equal(
    eligiblePush(event, { ...env, GITHUB_REF: "refs/heads/main" }, () =>
      assert.fail(),
    ),
    false,
  );
});
test("new execution record path only enrolls a precisely bound publication catch-up", () => {
  const path = "execution/tasks/active/F02-DEV-PUBLICATION.md";
  const index =
    "| ID | Status | Type | Owner | Priority | Depends on / gates | Record / evidence |\n" +
    "| --- | --- | --- | --- | --- | --- | --- |\n" +
    "| F02-DEV-PUBLICATION | APPROVED | Publication | Mít | — | source accepted | [record](tasks/active/F02-DEV-PUBLICATION.md) |\n";
  const record = "# F02-DEV-PUBLICATION — Execution record";
  const marker = '<!-- publication-ci-catchup {"base":"' + before + '","version":1} -->';
  const read = (after, paths = path) => (...args) => {
    if (args[0] === "diff") return args[1] === "--name-only" ? paths : "M\t" + path;
    if (args[0] === "rev-parse") return before;
    if (args[0] === "show") {
      if (args[1].endsWith(":execution/task-index.md")) return index;
      if (args[1] === before + ":" + path) return record;
      if (args[1] === revision + ":" + path) return after;
    }
    assert.fail(args.join(" "));
  };
  assert.equal(eligiblePush(event, env, read(record + "\nprogress")), false);
  assert.equal(eligiblePush(event, env, read(record + "\n" + marker)), true);
  assert.equal(eligiblePush(event, env, read(record + "\n" + marker, path + "\nexecution/evidence/other.md")), false);
  assert.equal(eligiblePush(event, env, read(record, "curriculum/foundation/f02.md\nexecution/task-index.md")), false);
});
test("exact protected dev, owner merge, DEV-only environment and both CI required", async () => {
  assert.equal((await verify({})).pr, 58);
  for (const edits of [
    { unprotected: true },
    { stale: true },
    { mergedBy: "other" },
    { branch: "main" },
    { pending: 2 },
    { failed: 1 },
  ])
    await assert.rejects(verify(edits));
  for (const overrides of [
    { GITHUB_REF: "refs/heads/main" },
    { GITHUB_REPOSITORY: "fork/repo" },
    { GITHUB_EVENT_NAME: "pull_request" },
    { GITHUB_RUN_ATTEMPT: "2" },
  ])
    await assert.rejects(verify({}, overrides));
});

test("publication support tooling alone never admits an automatic DEV writer", () => {
  const support = [
    "website/scripts/content/publish-module.mjs",
    "website/tests/fixtures/wc-int-01/smoke-question-bank-import.mjs",
    "supabase/ci/content-publication-auto-github.mjs",
    ".github/workflows/content-publication.yml",
    "docs/publication/f01-coordinated-dev-cutover.md",
  ];
  assert.equal(
    eligiblePush(event, env, () => support.join("\n")),
    false,
  );
  assert.equal(
    eligiblePush(event, env, () =>
      [...support, "website/src/content/f01.mdx"].join("\n"),
    ),
    true,
  );
  assert.equal(
    eligiblePush(event, env, () => "website/src/components/Search.astro"),
    true,
  );
});

test("first-parent source scope ignores tooling and rejects later canonical changes", async () => {
  const contentRevision = "3".repeat(40);
  const base = "4".repeat(40);
  const calls = [];
  const read = (...args) => {
    calls.push(args);
    if (args[0] === "log") return contentRevision;
    if (args[0] === "rev-parse") return base;
    return "";
  };
  assert.deepEqual(await resolveContentScope(revision, read), {
    contentRevision,
    base,
  });
  assert.deepEqual(calls, [
    [
      "log",
      "--first-parent",
      "-1",
      "--format=%H",
      revision,
      "--",
      "question-bank",
      "website",
      ":(exclude)website/scripts/content/**",
      ":(exclude)website/tests/**",
    ],
    ["rev-parse", contentRevision + "^1"],
    [
      "diff",
      "--name-only",
      contentRevision,
      revision,
      "--",
      "question-bank",
      "website/src/content",
    ],
  ]);
  await assert.rejects(
    resolveContentScope(revision, (...args) =>
      args[0] === "diff" ? "question-bank/untrusted.json" : read(...args),
    ),
    /UNVERIFIED_CONTENT_SOURCE/u,
  );
  await assert.rejects(
    resolveContentScope(revision, () => ""),
    /UNVERIFIED_CONTENT_SOURCE/u,
  );
});

function ciSteps(scope = "full") {
  const full = scope === "full" ? "success" : "skipped";
  const docs = scope === "docs" ? "success" : "skipped";
  return [["Full Website CI evidence",full],["Docs-only CI evidence",docs],["Normal built-site smoke",full],["Exact candidate lesson quality gates",full]].map(([name,conclusion])=>({name,status:"completed",conclusion}));
}

test("docs-only Website CI cannot authorize automatic hosted publication", async () => {
  await assert.rejects(verify({ docsOnly: true }), /EXACT_CI_NOT_READY/u);
});
