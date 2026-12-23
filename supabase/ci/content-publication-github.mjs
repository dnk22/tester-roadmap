import { websiteEvidence } from "../../scripts/docs/ci-scope.mjs";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const repo = "dnk22/tester-roadmap";
const environment = "testerlab-dev-publication";
const workflows = {
  "website-ci.yml": ["validate"],
  "database-ci.yml": ["browser", "verify (0)", "verify (11)", "verify (12)"],
};

class GateError extends Error {
  constructor(message, skipAutomaticDispatch = false) {
    super(message);
    this.skipAutomaticDispatch = skipAutomaticDispatch;
  }
}
function requireGate(pass, message, skipAutomaticDispatch = false) {
  if (!pass) throw new GateError(message, skipAutomaticDispatch);
}

export async function verifyPublicationWorkflow(
  env = process.env,
  fetcher = fetch,
  eventReader = (path) => JSON.parse(readFileSync(path, "utf8")),
) {
  const sha = env.REQUESTED_REVISION;
  const branch = "refs/heads/dev";
  requireGate(
    env.GITHUB_REPOSITORY === repo &&
      env.GH_TOKEN &&
      /^[a-f0-9]{40}$/u.test(sha ?? "") &&
      env.GITHUB_RUN_ATTEMPT === "1",
    "Invalid trusted publication execution context.",
  );
  const allowedCiEvents = ["push", "workflow_dispatch"];
  const event = env.GITHUB_EVENT_NAME;
  let trigger;
  if (event === "workflow_dispatch") {
    requireGate(
      env.GITHUB_REF === branch &&
        env.GITHUB_SHA === sha &&
        ["plan", "apply"].includes(env.MODE),
      "Dispatch must name the exact dev revision.",
    );
  } else {
    requireGate(
      event === "workflow_run" && env.CHECK_ENVIRONMENT_APPROVAL !== "true",
      "Only a dev dispatch may enter the protected publication job.",
    );
    const payload = eventReader(env.GITHUB_EVENT_PATH);
    trigger = payload.workflow_run;
    requireGate(
      payload.action === "completed" &&
        payload.repository?.full_name === repo &&
        trigger?.head_repository?.full_name === repo &&
        trigger.head_branch === "dev" &&
        trigger.head_sha === sha &&
        allowedCiEvents.includes(trigger.event) &&
        trigger.status === "completed" &&
        trigger.conclusion === "success" &&
        Number.isSafeInteger(trigger.id) &&
        Number.isSafeInteger(trigger.workflow_id),
      "Untrusted or unsuccessful publication trigger.",
    );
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
    requireGate(response.ok, "GitHub verification unavailable.");
    return response.json();
  };
  const assertHead = async () => {
    const ref = await api("/git/ref/heads/dev");
    requireGate(
      ref.ref === branch && ref.object?.type === "commit",
      "Invalid trusted dev reference.",
    );
    requireGate(
      ref.object.sha === sha,
      "The trusted dev revision is stale.",
      true,
    );
  };
  const dev = await api("/branches/dev", false);
  requireGate(
    dev.name === "dev" && dev.protected === true,
    "Exact dev branch protection could not be verified.",
  );
  requireGate(
    dev.commit?.sha === sha,
    "The trusted dev revision is stale.",
    true,
  );
  await assertHead();
  let trustedTrigger = !trigger;
  const completed = [];
  for (const [file, expected] of Object.entries(workflows)) {
    const base = "/actions/workflows/" + file;
    const metadata = await api(base);
    requireGate(
      metadata.path === ".github/workflows/" + file &&
        metadata.state === "active" &&
        Number.isSafeInteger(metadata.id),
      "Required CI workflow identity mismatch.",
    );
    if (trigger?.workflow_id === metadata.id) {
      trustedTrigger = true;
    }
    const results = await Promise.all(
      allowedCiEvents.map(async (ciEvent) => {
        const result = await api(
          base +
            "/runs?branch=dev&event=" +
            ciEvent +
            "&head_sha=" +
            sha +
            "&per_page=100",
        );
        requireGate(
          Array.isArray(result.workflow_runs) &&
            result.workflow_runs.length === result.total_count,
          "Required exact-revision CI evidence is incomplete.",
        );
        requireGate(
          result.workflow_runs.every(
            (run) =>
              run.head_sha === sha &&
              run.event === ciEvent &&
              run.head_branch === "dev" &&
              run.head_repository?.full_name === repo &&
              run.workflow_id === metadata.id &&
              Number.isSafeInteger(run.id) &&
              Number.isSafeInteger(run.run_number) &&
              Number.isSafeInteger(run.run_attempt),
          ),
          "Required CI run identity mismatch.",
        );
        return result.workflow_runs;
      }),
    );
    const runs = results.flat().toSorted((a, b) => b.run_number - a.run_number);
    const run = runs[0];
    requireGate(
      run?.status === "completed" && run.conclusion === "success",
      "Latest required exact-revision CI has not succeeded.",
      run?.status !== "completed",
    );
    if (trigger?.workflow_id === metadata.id) {
      requireGate(
        runs.some(({ id }) => id === trigger.id),
        "Trigger is not an exact trusted CI run.",
      );
    }
    completed.push({
      id: run.id,
      attempt: run.run_attempt,
      updated: Date.parse(run.updated_at),
    });
    const jobs = await api(
      "/actions/runs/" +
        run.id +
        "/attempts/" +
        run.run_attempt +
        "/jobs?per_page=100",
    );
    requireGate(
      Array.isArray(jobs.jobs) &&
        jobs.jobs.length === jobs.total_count &&
        expected.every(
          (name) =>
            jobs.jobs.filter(
              (job) =>
                job.name === name &&
                job.status === "completed" &&
                job.conclusion === "success",
            ).length === 1,
        ) &&
        jobs.jobs.every(
          (job) => job.status === "completed" && job.conclusion === "success",
        ),
      "Required CI jobs are missing, skipped or unsuccessful.",
    );
    requireGate(file !== "website-ci.yml" || websiteEvidence(jobs.jobs) === "full", "Full Website CI evidence is missing.");
    const latest = await api("/actions/runs/" + run.id);
    requireGate(
      latest.id === run.id &&
        latest.head_sha === sha &&
        latest.status === "completed" &&
        latest.run_attempt === run.run_attempt &&
        latest.conclusion === "success",
      "Required CI attempt changed.",
    );
  }
  requireGate(trustedTrigger, "Trigger is not an approved CI workflow.");

  const envPath = "/environments/" + environment;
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
  requireGate(
    target.name === environment &&
      Number.isSafeInteger(target.id) &&
      reviewers.length > 0 &&
      target.deployment_branch_policy?.custom_branch_policies === true &&
      target.deployment_branch_policy?.protected_branches === false,
    "Independent publication environment protection is missing.",
  );
  const policies = await api(
    envPath + "/deployment-branch-policies?per_page=100",
    false,
  );
  requireGate(
    policies.total_count === 1 &&
      policies.branch_policies?.length === 1 &&
      policies.branch_policies[0].name === "dev" &&
      policies.branch_policies[0].type === "branch",
    "Publication environment must permit only branch dev.",
  );
  if (env.CHECK_ENVIRONMENT_APPROVAL === "true") {
    requireGate(
      /^\d+$/u.test(env.GITHUB_RUN_ID ?? "") && env.GITHUB_ACTOR,
      "Invalid publication approval context.",
    );
    const approvals = await api(
      "/actions/runs/" + env.GITHUB_RUN_ID + "/approvals",
    );
    requireGate(
      Array.isArray(approvals) &&
        approvals.some(
          (approval) =>
            approval.state === "approved" &&
            approval.user?.login &&
            approval.user.login.toLowerCase() !==
              env.GITHUB_ACTOR.toLowerCase() &&
            reviewers.some(
              (reviewer) => reviewer.reviewer.id === approval.user.id,
            ) &&
            approval.environments?.some(
              ({ id, name }) => id === target.id && name === environment,
            ),
        ),
      "Independent approval for this publication run was not verified.",
    );
  }
  await assertHead();
  const ordered = completed.toSorted(
    (a, b) => b.updated - a.updated || b.id - a.id,
  );
  return {
    revision: sha,
    ciRunIds: completed.map(({ id }) => id),
    isLatestRequiredCompletion: Boolean(
      trigger &&
      completed.every(({ updated }) => Number.isFinite(updated)) &&
      trigger.id === ordered[0]?.id &&
      trigger.run_attempt === ordered[0].attempt,
    ),
  };
}

export async function automaticDispatchDecision(
  verify = verifyPublicationWorkflow,
) {
  try {
    return (await verify()).isLatestRequiredCompletion ? "DISPATCH" : "SKIP";
  } catch (error) {
    // An early CI completion or a superseded revision is not a failed import.
    if (error instanceof GateError && error.skipAutomaticDispatch)
      return "SKIP";
    throw error;
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    if (process.env.REQUIRE_LATEST_COMPLETION === "true") {
      console.log(await automaticDispatchDecision());
    } else {
      await verifyPublicationWorkflow();
      console.log(
        "PASS exact dev revision, required CI jobs and publication environment protections.",
      );
    }
  } catch (error) {
    console.error(
      error instanceof GateError
        ? error.message
        : "GitHub publication verification unavailable.",
    );
    process.exitCode = 1;
  }
}
