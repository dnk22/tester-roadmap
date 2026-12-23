import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import {
  inspect,
  WORKFLOWS,
  pushContext,
  selectRequest,
  readMarker,
  INDEX,
} from "../../scripts/docs/publication-ci-catchup.mjs";

const repo = "dnk22/tester-roadmap";
const environment = "testerlab-dev-publication";
const sha = /^[a-f0-9]{40}$/u;
const check = (ok, code) => {
  if (!ok) throw Error(code);
};
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

// The preflight runs at repo root; the protected runner reads from website/.
const bankPath = ":(top)question-bank";
const servingPaths = [
  bankPath,
  ":(top)website",
  ":(top,exclude)website/scripts/content/**",
  ":(top,exclude)website/tests/**",
];

export async function resolveContentScope(revision, read = git) {
  check(sha.test(revision ?? ""), "INVALID_DEV_EXECUTION_CONTEXT");
  const contentRevision = await read(
    "log",
    "--first-parent",
    "-1",
    "--format=%H",
    revision,
    "--",
    ...servingPaths,
  );
  check(sha.test(contentRevision ?? ""), "UNVERIFIED_CONTENT_SOURCE");
  const base = await read("rev-parse", contentRevision + "^1");
  check(
    sha.test(base ?? "") && base !== contentRevision,
    "UNVERIFIED_CONTENT_SOURCE",
  );
  check(
    !(await read(
      "diff",
      "--name-only",
      "--no-relative",
      contentRevision,
      revision,
      "--",
      bankPath,
      ":(top)website/src/content",
    )),
    "UNVERIFIED_CONTENT_SOURCE",
  );
  return { contentRevision, base };
}

// Metadata-only scheduler ticks are not publication attempts. Only the
// already-authorized CI catch-up request may trigger recovery of a stale run.
export function eligiblePush(event, env, read = git) {
  const ctx = pushContext(event, env);
  if (!ctx) return false;
  const paths = read(
    "diff",
    "--name-only",
    "--no-relative",
    ctx.before,
    ctx.revision,
  )
    .split("\n")
    .filter(Boolean);
  // Tooling-only pushes must never enroll a protected writer because an
  // unrelated pending change happens to exist on DEV. Keep serving-code fixes
  // and the separately validated metadata catch-up mechanism intact.
  if (
    paths.some(
      (path) =>
        path.startsWith("question-bank/") ||
        (path.startsWith("website/") &&
          !/^website\/(?:scripts\/content\/|tests\/)/u.test(path)),
    )
  )
    return true;
  if (
    paths.length !== 1 ||
    !/^execution\/tasks\/active\/[A-Z][A-Z0-9.-]*\.md$/u.test(
      paths[0],
    )
  )
    return false;
  const path = paths[0];
  if (
    read("rev-parse", ctx.revision + "^1") !== ctx.before ||
    read(
      "diff",
      "--name-status",
      "--no-relative",
      ctx.before,
      ctx.revision,
      "--",
      ":(top)" + path,
    ) !== "M\t" + path
  )
    return false;
  let beforeRecord, afterRecord;
  try {
    beforeRecord = read("show", ctx.before + ":" + path);
    afterRecord = read("show", ctx.revision + ":" + path);
  } catch {
    return false;
  }
  const next = readMarker(afterRecord);
  const previous = readMarker(beforeRecord);
  if (!next || JSON.stringify(next) === JSON.stringify(previous)) return false;
  let priorOtherChanges = [];
  if (previous) {
    read("merge-base", "--is-ancestor", previous.base, ctx.before);
    priorOtherChanges = read(
      "diff",
      "--name-only",
      "--no-relative",
      previous.base,
      ctx.before,
    )
      .split("\n")
      .filter(Boolean);
  }
  // The catch-up workflow independently verifies the exact same marker and
  // dispatches the two CI runs; this lane only waits for their verified result.
  return Boolean(
    selectRequest({
      paths,
      before: ctx.before,
      beforeRecord,
      afterRecord,
      beforeIndex: read("show", ctx.before + ":" + INDEX),
      afterIndex: read("show", ctx.revision + ":" + INDEX),
      priorOtherChanges,
    }),
  );
}

export async function verifyAutoAdmission({
  env = process.env,
  api,
  contentRevision,
  pause = sleep,
  wait = false,
}) {
  const revision = env.GITHUB_SHA;
  check(
    env.GITHUB_REPOSITORY === repo &&
      env.GITHUB_REF === "refs/heads/dev" &&
      ["push", "workflow_dispatch"].includes(env.GITHUB_EVENT_NAME) &&
      env.GITHUB_RUN_ATTEMPT === "1" &&
      sha.test(revision) &&
      sha.test(contentRevision) &&
      (env.GITHUB_EVENT_NAME === "push" || env.REQUESTED_REVISION === revision),
    "INVALID_DEV_EXECUTION_CONTEXT",
  );
  async function head() {
    const dev = await api("/branches/dev");
    check(
      dev.name === "dev" && dev.protected === true,
      "DEV_BRANCH_PROTECTION_REQUIRED",
    );
    check(dev.commit?.sha === revision, "STALE_TRUSTED_DEV_SOURCE");
  }
  await head();
  const prs = await api("/commits/" + contentRevision + "/pulls?per_page=100");
  const matching = Array.isArray(prs)
    ? prs.filter(
        (p) => p.merge_commit_sha === contentRevision && p.base?.ref === "dev",
      )
    : [];
  check(matching.length === 1, "PO_MERGED_CONTENT_PR_REQUIRED");
  const pr = await api("/pulls/" + matching[0].number);
  check(
    pr.merged === true &&
      pr.merge_commit_sha === contentRevision &&
      pr.base?.ref === "dev" &&
      pr.base?.repo?.full_name === repo &&
      pr.head?.repo?.full_name === repo &&
      pr.merged_by?.login === "dnk22",
    "PO_MERGED_CONTENT_PR_REQUIRED",
  );
  const target = await api("/environments/" + environment);
  check(
    target.name === environment &&
      target.deployment_branch_policy?.custom_branch_policies === true &&
      target.deployment_branch_policy?.protected_branches === false,
    "DEV_PUBLICATION_ENVIRONMENT_REQUIRED",
  );
  const policies = await api(
    "/environments/" + environment + "/deployment-branch-policies?per_page=100",
  );
  check(
    policies.total_count === 1 &&
      policies.branch_policies?.length === 1 &&
      policies.branch_policies[0].name === "dev" &&
      policies.branch_policies[0].type === "branch",
    "DEV_PUBLICATION_ENVIRONMENT_MUST_PERMIT_ONLY_DEV",
  );
  // Ordinary CI remains credential-free. Poll only missing/pending CI, never
  // retry a failed or ambiguous result. Revalidate again before the write job.
  for (let attempt = 0; attempt < (wait ? 85 : 1); attempt++) {
    await head();
    const states = await Promise.all(
      Object.keys(WORKFLOWS).map((file) => inspect(api, file, revision)),
    );
    if (states.every((s) => s === "success")) {
      await head();
      return { revision, contentRevision, pr: pr.number };
    }
    if (wait && attempt < 84) await pause(20000);
  }
  throw Error("EXACT_CI_NOT_READY");
}

export function githubApi(token, fetcher = fetch) {
  return async (path) => {
    const response = await fetcher(
      "https://api.github.com/repos/" + repo + path,
      {
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: "Bearer " + token,
          Accept: "application/vnd.github+json",
        },
      },
    );
    check(response.ok, "GITHUB_VERIFICATION_UNAVAILABLE");
    return response.json();
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    check(process.env.GH_TOKEN, "GITHUB_VERIFICATION_UNAVAILABLE");
    if (
      process.env.WAIT_FOR_CI === "true" &&
      process.env.GITHUB_EVENT_NAME === "push"
    ) {
      const event = JSON.parse(
        readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"),
      );
      if (!eligiblePush(event, process.env)) {
        console.log(
          "No approved publication source change or catch-up request.",
        );
        process.exit(0);
      }
    }
    const scope = await resolveContentScope(process.env.GITHUB_SHA);
    const result = await verifyAutoAdmission({
      api: githubApi(process.env.GH_TOKEN),
      contentRevision: scope.contentRevision,
      wait: process.env.WAIT_FOR_CI === "true",
    });
    console.log(JSON.stringify(result));
    if (process.env.GITHUB_OUTPUT)
      (await import("node:fs")).appendFileSync(
        process.env.GITHUB_OUTPUT,
        "eligible=true\n",
      );
  } catch (error) {
    console.error("DEV publication admission blocked:", error.message);
    process.exitCode = 1;
  }
}
