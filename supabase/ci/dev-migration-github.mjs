import { websiteEvidence } from "../../scripts/docs/ci-scope.mjs";
import { pathToFileURL } from "node:url";

const repo = "dnk22/tester-roadmap";
class GateError extends Error {}
function fail(message) {
  throw new GateError(message);
}
const refPattern = /^[A-Za-z0-9][A-Za-z0-9._-]{5,79}$/u;
export async function verifyDevWorkflow(env = process.env, fetcher = fetch) {
  const sha = env.REQUESTED_REVISION;
  if (!/^[a-f0-9]{40}$/u.test(sha) || sha !== env.GITHUB_SHA) {
    fail("Dispatch revision does not match the exact dev checkout.");
  }
  const { MODE, PLAN, CHANGE_CLASS, RECOVERY, BARRIER } = env;
  if (MODE === "apply") {
    if (
      !/^[a-f0-9]{64}$/u.test(PLAN) ||
      CHANGE_CLASS !== "compatible-additive" ||
      !refPattern.test(RECOVERY) ||
      !refPattern.test(BARRIER)
    ) {
      fail(
        "Apply requires a reviewed compatible plan, recovery and barrier references.",
      );
    }
  } else if (MODE !== "plan" || PLAN || CHANGE_CLASS || RECOVERY || BARRIER) {
    fail("Invalid plan dispatch inputs.");
  }
  const api = async (path, authenticated = true) => {
    const response = await fetcher(
      "https://api.github.com/repos/" + repo + path,
      {
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        headers: {
          Accept: "application/vnd.github+json",
          ...(authenticated ? { Authorization: "Bearer " + env.GH_TOKEN } : {}),
        },
      },
    );
    if (!response.ok)
      fail(
        "GitHub verification is unavailable; no database connection attempted.",
      );
    return response.json();
  };
  const branch = await api("/branches/dev", false);
  if (
    branch.name !== "dev" ||
    branch.protected !== true ||
    branch.commit?.sha !== sha
  ) {
    fail(
      "GitHub dev branch protection or exact revision could not be verified.",
    );
  }
  const ref = await api("/git/ref/heads/dev");
  if (
    ref.ref !== "refs/heads/dev" ||
    ref.object?.type !== "commit" ||
    ref.object.sha !== sha
  ) {
    fail("The merged dev revision is stale.");
  }
  for (const file of ["website-ci.yml", "database-ci.yml"]) {
    const path = ".github/workflows/" + file;
    const meta = await api("/actions/workflows/" + file);
    if (meta.path !== path || meta.state !== "active")
      fail("Required CI workflow identity mismatch.");
    const list = await api(
      "/actions/workflows/" +
        file +
        "/runs?branch=dev&event=push&head_sha=" +
        sha +
        "&per_page=100",
    );
    const runs = list.workflow_runs;
    if (
      !Array.isArray(runs) ||
      runs.length === 0 ||
      runs.length !== list.total_count ||
      runs.some((run) => !Number.isSafeInteger(run.run_number))
    ) {
      fail("Required exact-revision CI evidence is missing or incomplete.");
    }
    const run = runs.toSorted((a, b) => b.run_number - a.run_number)[0];
    if (
      run.head_sha !== sha ||
      run.event !== "push" ||
      run.head_branch !== "dev" ||
      run.head_repository?.full_name !== repo ||
      run.workflow_id !== meta.id ||
      run.status !== "completed" ||
      run.conclusion !== "success"
    ) {
      fail("Latest required push CI has not succeeded for this revision.");
    }
    if (!Number.isSafeInteger(run.id) || !Number.isSafeInteger(run.run_attempt))
      fail("Invalid CI run identity.");
    const listJobs = await api(
      "/actions/runs/" +
        run.id +
        "/attempts/" +
        run.run_attempt +
        "/jobs?per_page=100",
    );
    const expected =
      file === "website-ci.yml"
        ? ["validate"]
        : ["browser", "verify (0)", "verify (11)", "verify (12)"];
    if (
      !Array.isArray(listJobs.jobs) ||
      listJobs.jobs.length !== listJobs.total_count ||
      expected.some(
        (name) =>
          listJobs.jobs.filter(
            (job) =>
              job.name === name &&
              job.status === "completed" &&
              job.conclusion === "success",
          ).length !== 1,
      ) ||
      listJobs.jobs.some((job) => job.conclusion !== "success")
    ) {
      fail("Required CI jobs are missing, skipped or unsuccessful.");
    }
    if (file === "website-ci.yml" && websiteEvidence(listJobs.jobs) !== "full") fail("Full Website CI evidence is missing.");
    const latest = await api("/actions/runs/" + run.id);
    if (
      latest.run_attempt !== run.run_attempt ||
      latest.conclusion !== "success"
    )
      fail("Required CI attempt changed.");
  }
  const envPath = "/environments/testerlab-dev-migration";
  const target = await api(envPath, false);
  const rules = target.protection_rules;
  const reviewers = Array.isArray(rules)
    ? rules
        .filter(
          (rule) =>
            rule.type === "required_reviewers" &&
            rule.prevent_self_review === true,
        )
        .flatMap((rule) => rule.reviewers ?? [])
        .filter(
          (reviewer) =>
            reviewer.type === "User" &&
            Number.isSafeInteger(reviewer.reviewer?.id),
        )
    : [];
  if (
    target.name !== "testerlab-dev-migration" ||
    !Number.isSafeInteger(target.id) ||
    reviewers.length === 0 ||
    target.deployment_branch_policy?.custom_branch_policies !== true ||
    target.deployment_branch_policy?.protected_branches !== false
  ) {
    fail("Required DEV environment reviewer or bypass protection is missing.");
  }
  const policies = await api(
    envPath + "/deployment-branch-policies?per_page=100",
    false,
  );
  if (
    policies.total_count !== 1 ||
    policies.branch_policies?.length !== 1 ||
    policies.branch_policies[0].name !== "dev" ||
    policies.branch_policies[0].type !== "branch"
  ) {
    fail("DEV environment must permit the dev branch only.");
  }
  if (env.CHECK_ENVIRONMENT_APPROVAL === "true") {
    const runId = env.GITHUB_RUN_ID;
    if (!/^\d+$/u.test(runId)) fail("Invalid dispatch run identity.");
    const approvals = await api("/actions/runs/" + runId + "/approvals");
    if (
      !Array.isArray(approvals) ||
      !approvals.some(
        (approval) =>
          approval.state === "approved" &&
          approval.user?.login &&
          approval.user.login !== env.GITHUB_ACTOR &&
          reviewers.some(
            (reviewer) => reviewer.reviewer.id === approval.user.id,
          ) &&
          approval.environments?.some(
            (env) => env.id === target.id && env.name === target.name,
          ),
      )
    ) {
      fail("This run has no verifiable independent DEV environment approval.");
    }
  }
  const finalRef = await api("/git/ref/heads/dev");
  if (finalRef.object?.sha !== sha)
    fail("The merged dev revision changed during preflight.");
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    await verifyDevWorkflow();
    console.log(
      "PASS exact dev SHA, both push CI workflows, and protected DEV environment.",
    );
  } catch (error) {
    // Never display upstream response bodies, request headers or supplied input.
    console.error(
      error instanceof GateError
        ? error.message
        : "GitHub verification is unavailable.",
    );
    process.exitCode = 1;
  }
}
