import { execFile } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { setTimeout as sleep } from "node:timers/promises";
import { decodeSummary } from "./content-publication.mjs";
import { githubApi } from "./content-publication-auto-github.mjs";

const run = promisify(execFile);
const website = fileURLToPath(new URL("../../website/", import.meta.url));
const projectRef = "chqshdbntttxzrahlcma";
const origin = "https://tester-lab-dev.vercel.app";
const baseline = "7068c7b474c2cf15463d34de691b54b683814a6f";
const sha = /^[a-f0-9]{40}$/u;
const hash = /^[a-f0-9]{64}$/u;
const number = /^(?:0|[1-9][0-9]{0,18})$/u;
const families = [
  "domain",
  "module",
  "lesson",
  "assessment",
  "practice",
  "question",
];
const check = (ok, code) => {
  if (!ok) throw Error(code);
};

export function decodeModule(stdout, revision, phase) {
  const rows = stdout
    .split(/\r?\n/u)
    .filter((line) => line.trim().startsWith("{"));
  check(rows.length === 1, "INVALID_MODULE_RECEIPT");
  const s = JSON.parse(rows[0]);
  check(
    s?.target === "dev" &&
      s.sourceRevision === revision &&
      hash.test(s.planFingerprint) &&
      hash.test(s.contentDigest) &&
      typeof s.beforeRevision === "string" &&
      number.test(s.beforeRevision) &&
      typeof s.plannedRevision === "string" &&
      number.test(s.plannedRevision) &&
      s.inserted &&
      families.every(
        (k) => Number.isSafeInteger(s.inserted[k]) && s.inserted[k] >= 0,
      ),
    "INVALID_MODULE_RECEIPT",
  );
  const counts = Object.fromEntries(families.map((k) => [k, s.inserted[k]]));
  const unchanged =
    s.status === "NO_CHANGE" &&
    s.moduleId === null &&
    Object.values(counts).every((n) => n === 0) &&
    s.beforeRevision === s.plannedRevision;
  const changed =
    s.status === (phase === "plan" ? "DRY_RUN" : "APPLIED") &&
    typeof s.moduleId === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(s.moduleId) &&
    counts.module === 1 &&
    counts.domain <= 1 &&
    counts.lesson > 0 &&
    counts.question > 0 &&
    s.plannedRevision === (BigInt(s.beforeRevision) + 1n).toString();
  check(unchanged || changed, "INVALID_MODULE_RECEIPT");
  return {
    status: s.status,
    target: s.target,
    sourceRevision: revision,
    moduleId: s.moduleId,
    inserted: counts,
    beforeRevision: s.beforeRevision,
    plannedRevision: s.plannedRevision,
    contentDigest: s.contentDigest,
    planFingerprint: s.planFingerprint,
  };
}

export async function verifyLiveDev({ revision, git, api, fetcher = fetch }) {
  const response = await fetcher(origin + "/dev-publication.json", {
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  check(
    response.ok &&
      /^application\/json(?:;|$)/iu.test(
        response.headers.get("content-type") ?? "",
      ),
    "DEV_DEPLOYMENT_NOT_READY",
  );
  let bytes = 0,
    body = "";
  check(response.body, "INVALID_DEV_DEPLOYMENT_PROOF");
  const decoder = new TextDecoder();
  for await (const chunk of response.body) {
    bytes += chunk.byteLength;
    check(bytes <= 1024, "INVALID_DEV_DEPLOYMENT_PROOF");
    body += decoder.decode(chunk, { stream: true });
  }
  body += decoder.decode();
  const proof = JSON.parse(body);
  check(
    sha.test(proof?.sourceRevision) &&
      hash.test(proof.contentDigest) &&
      proof.projectRef === projectRef,
    "INVALID_DEV_DEPLOYMENT_PROOF",
  );
  try {
    await git(["merge-base", "--is-ancestor", baseline, proof.sourceRevision]);
    await git(["merge-base", "--is-ancestor", proof.sourceRevision, revision]);
    const deployedTree = await git([
      "rev-parse",
      proof.sourceRevision + ":website",
    ]);
    const currentTree = await git(["rev-parse", revision + ":website"]);
    check(deployedTree === currentTree, "DEV_DEPLOYED_WEBSITE_DIFFERS");
  } catch {
    throw Error("DEV_DEPLOYED_WEBSITE_DIFFERS");
  }
  const statuses = await api(
    "/commits/" + proof.sourceRevision + "/statuses?per_page=100",
  );
  const status =
    Array.isArray(statuses) &&
    statuses.find(
      (s) =>
        s.context === "Vercel" &&
        s.creator?.login === "vercel[bot]" &&
        s.creator?.id === 35613825,
    );
  check(
    status?.state === "success" &&
      status.description === "Deployment has completed" &&
      /^https:\/\/vercel\.com\/nguyn-khnh-duys-projects\/tester-lab\/[A-Za-z0-9]+$/u.test(
        status.target_url,
      ),
    "VERCEL_READY_NOT_VERIFIED",
  );
  const quiz = await fetcher(origin + "/quizzes/", {
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  check(
    quiz.ok &&
      /^text\/html(?:;|$)/iu.test(quiz.headers.get("content-type") ?? ""),
    "DEV_QUIZ_ROUTE_NOT_READY",
  );
  await quiz.body?.cancel();
  return {
    sourceRevision: proof.sourceRevision,
    contentDigest: proof.contentDigest,
  };
}

export async function autoPublish(
  { revision, mode },
  { verifySource, verifyDeployment, invoke },
) {
  await verifySource();
  const deployed = await verifyDeployment();
  let lane = "module";
  let raw;
  try {
    raw = await invoke("content:publish", ["--dry-run"]);
  } catch (error) {
    // Only the explicit no-registry-delta classification permits the other lane.
    // Database validation failure, mixed scope, and stale state never fall back.
    if (error.message !== "PUBLICATION_BANK_ONLY_REQUIRED") throw error;
    lane = "bank";
    raw = await invoke("questions:import", ["--dry-run"]);
  }
  const decode = lane === "module" ? decodeModule : decodeSummary;
  const plan = decode(raw, revision, "plan");
  check(
    plan.contentDigest === deployed.contentDigest,
    "DEV_MANIFEST_NOT_DEPLOYED",
  );
  await verifySource();
  const current = await verifyDeployment();
  check(
    current.sourceRevision === deployed.sourceRevision &&
      current.contentDigest === deployed.contentDigest,
    "DEV_DEPLOYMENT_CHANGED",
  );
  if (mode === "plan" || plan.status === "NO_CHANGE") return { lane, ...plan };
  const command = lane === "module" ? "content:publish" : "questions:import";
  try {
    const receipt = decode(
      await invoke(command, ["--expected-plan", plan.planFingerprint]),
      revision,
      "apply",
    );
    check(
      receipt.status === "APPLIED" &&
        receipt.planFingerprint === plan.planFingerprint &&
        receipt.beforeRevision === plan.beforeRevision,
      "UNVERIFIED_IMPORT_RECEIPT",
    );
    if (lane === "module")
      check(
        receipt.moduleId === plan.moduleId &&
          receipt.contentDigest === plan.contentDigest &&
          receipt.plannedRevision === plan.plannedRevision &&
          families.every((k) => receipt.inserted[k] === plan.inserted[k]),
        "UNVERIFIED_IMPORT_RECEIPT",
      );
    else
      check(
        receipt.contentDigest === plan.contentDigest &&
          receipt.revision === plan.plannedRevision &&
          ["inserted", "updated", "archived", "unchanged"].every(
            (k) => receipt[k] === plan[k],
          ),
        "UNVERIFIED_IMPORT_RECEIPT",
      );
    const after = await verifyDeployment();
    check(
      after.sourceRevision === deployed.sourceRevision &&
        after.contentDigest === deployed.contentDigest,
      "DEV_DEPLOYMENT_CHANGED",
    );
    return { lane, ...receipt };
  } catch {
    throw Error("PUBLICATION_OUTCOME_UNVERIFIED_NO_AUTOMATIC_RETRY");
  }
}

// This lane is deliberately not discovered on push or via a fallback from the
// ordinary publisher. The PO supplies the exact reviewed plan for manual apply.
export function coordinatedRequest(env, mode) {
  const moduleId = env.REQUESTED_MODULE ?? "";
  const expectedPlan = env.REVIEWED_PLAN ?? "";
  if (!moduleId && !expectedPlan) return null;
  check(
    env.GITHUB_EVENT_NAME === "workflow_dispatch" &&
      env.GITHUB_ACTOR === "dnk22" &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(moduleId) &&
      moduleId.length <= 144 &&
      (mode === "apply" ? hash.test(expectedPlan) : expectedPlan === ""),
    "INVALID_COORDINATED_PUBLICATION_REQUEST",
  );
  return { moduleId, expectedPlan };
}

function decodeCoordinated(stdout, revision, moduleId, phase) {
  const rows = stdout
    .split(/\r?\n/u)
    .filter((line) => line.trim().startsWith("{"));
  check(rows.length === 1, "INVALID_COORDINATED_RECEIPT");
  const s = JSON.parse(rows[0]);
  const ids = (list) =>
    Array.isArray(list) &&
    list.every(
      (id) =>
        typeof id === "string" &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(id) &&
        id.length <= 144,
    ) &&
    new Set(list).size === list.length;
  check(
    s?.target === "dev" &&
      s.sourceRevision === revision &&
      s.moduleId === moduleId &&
      typeof s.planFingerprint === "string" &&
      hash.test(s.planFingerprint) &&
      typeof s.contentDigest === "string" &&
      hash.test(s.contentDigest) &&
      typeof s.beforeContentDigest === "string" &&
      hash.test(s.beforeContentDigest) &&
      typeof s.beforeRevision === "string" &&
      number.test(s.beforeRevision) &&
      typeof s.plannedRevision === "string" &&
      number.test(s.plannedRevision) &&
      families.every((k) => s.inserted?.[k] === 0) &&
      ids(s.updated?.lessons) &&
      ids(s.updated?.questions),
    "INVALID_COORDINATED_RECEIPT",
  );
  const { lessons, questions } = s.updated;
  check(
    s.plannedRevision ===
      (BigInt(s.beforeRevision) + BigInt(questions.length > 0)).toString() &&
      (s.contentDigest !== s.beforeContentDigest) === lessons.length > 0 &&
      s.status ===
        (lessons.length + questions.length === 0
          ? "NO_CHANGE"
          : phase === "plan"
            ? "DRY_RUN"
            : "APPLIED"),
    "INVALID_COORDINATED_RECEIPT",
  );
  return {
    status: s.status,
    target: "dev",
    sourceRevision: revision,
    moduleId,
    updated: { lessons, questions },
    beforeContentDigest: s.beforeContentDigest,
    contentDigest: s.contentDigest,
    beforeRevision: s.beforeRevision,
    plannedRevision: s.plannedRevision,
    planFingerprint: s.planFingerprint,
  };
}

export async function coordinatedPublish(
  { revision, mode, moduleId, expectedPlan },
  { verifySource, verifyDeployment, invoke },
) {
  await verifySource();
  const deployed = await verifyDeployment();
  const assertDeployment = async () => {
    const proof = await verifyDeployment();
    check(
      proof.sourceRevision === deployed.sourceRevision &&
        proof.contentDigest === deployed.contentDigest,
      "DEV_DEPLOYMENT_CHANGED",
    );
  };
  const args = ["--module", moduleId];
  const plan = decodeCoordinated(
    await invoke("content:publish", ["--dry-run", ...args]),
    revision,
    moduleId,
    "plan",
  );
  check(
    plan.contentDigest === deployed.contentDigest,
    "DEV_MANIFEST_NOT_DEPLOYED",
  );
  await verifySource();
  await assertDeployment();
  if (mode === "plan") return { lane: "existing-module", ...plan };
  check(
    mode === "apply" && plan.planFingerprint === expectedPlan,
    "REVIEWED_PLAN_MISMATCH",
  );
  if (plan.status === "NO_CHANGE") return { lane: "existing-module", ...plan };
  try {
    const receipt = decodeCoordinated(
      await invoke("content:publish", [
        "--expected-plan",
        expectedPlan,
        ...args,
      ]),
      revision,
      moduleId,
      "apply",
    );
    check(
      JSON.stringify(receipt) ===
        JSON.stringify({ ...plan, status: "APPLIED" }),
      "UNVERIFIED_IMPORT_RECEIPT",
    );
    await assertDeployment();
    return { lane: "existing-module", ...receipt };
  } catch {
    throw Error("PUBLICATION_OUTCOME_UNVERIFIED_NO_AUTOMATIC_RETRY");
  }
}

export async function waitForLiveDev(verify, pause = sleep, attempts = 15) {
  for (let i = 0; i < attempts; i++) {
    try {
      return await verify();
    } catch (error) {
      if (
        ![
          "DEV_DEPLOYMENT_NOT_READY",
          "DEV_DEPLOYED_WEBSITE_DIFFERS",
          "VERCEL_READY_NOT_VERIFIED",
        ].includes(error.message) ||
        i === attempts - 1
      )
        throw error;
      await pause(20000);
    }
  }
}

export function resolvePublicationMode(env) {
  const requested = env.MODE;
  const planOnly = env.TESTERLAB_DEV_PUBLICATION_PLAN_ONLY ?? "";
  check(
    ["", "false", "true"].includes(planOnly) &&
      ["plan", "apply", "deployment-check"].includes(requested),
    "INVALID_DEV_PUBLICATION_MODE",
  );
  const mode =
    planOnly === "true" && requested !== "deployment-check"
      ? "plan"
      : requested;
  check(
    mode !== "apply" || env.TESTERLAB_DEV_PUBLICATION_ENABLED === "true",
    "HOSTED_DEV_PUBLICATION_DISABLED",
  );
  return mode;
}

async function main(env) {
  const revision = env.GITHUB_SHA;
  check(
    env.GITHUB_ACTIONS === "true" &&
      env.GITHUB_REPOSITORY === "dnk22/tester-roadmap" &&
      env.GITHUB_REF === "refs/heads/dev" &&
      env.GITHUB_RUN_ATTEMPT === "1" &&
      ["push", "workflow_dispatch"].includes(env.GITHUB_EVENT_NAME) &&
      sha.test(revision) &&
      env.REQUESTED_REVISION === revision,
    "INVALID_DEV_EXECUTION_CONTEXT",
  );
  const mode = resolvePublicationMode(env);
  check(env.GH_TOKEN, "GITHUB_VERIFICATION_UNAVAILABLE");
  const toolsEnv = {
    PATH: env.PATH,
    HOME: env.HOME,
    LC_ALL: "C",
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_NO_REPLACE_OBJECTS: "1",
    GIT_TERMINAL_PROMPT: "0",
  };
  const git = async (args, cwd = website) =>
    (
      await run("git", args, {
        cwd,
        env: toolsEnv,
        encoding: "utf8",
        timeout: 15000,
        maxBuffer: 65536,
      })
    ).stdout.trim();
  const verifyDeployment = () =>
    verifyLiveDev({ revision, git, api: githubApi(env.GH_TOKEN) });
  if (mode === "deployment-check")
    return waitForLiveDev(async () => {
      const remote = await git(
        [
          "ls-remote",
          "--exit-code",
          "https://github.com/dnk22/tester-roadmap.git",
          "refs/heads/dev",
        ],
        "/",
      );
      check(
        remote === revision + "\trefs/heads/dev",
        "STALE_TRUSTED_DEV_SOURCE",
      );
      return verifyDeployment();
    });
  check(
    env.SUPABASE_DEV_DB_URL &&
      env.SUPABASE_DEV_POOLER_HOST &&
      env.SUPABASE_DEV_CA_FILE,
    "PROTECTED_DEV_DATABASE_CONFIGURATION_REQUIRED",
  );
  const coordinated = coordinatedRequest(env, mode);
  const dependencies = {
    async verifySource() {
      const [local, remote] = await Promise.all([
        git(["rev-parse", "HEAD"]),
        git(
          [
            "ls-remote",
            "--exit-code",
            "https://github.com/dnk22/tester-roadmap.git",
            "refs/heads/dev",
          ],
          "/",
        ),
      ]);
      check(
        local === revision && remote === revision + "\trefs/heads/dev",
        "STALE_TRUSTED_DEV_SOURCE",
      );
    },
    verifyDeployment,
    async invoke(command, args) {
      check(
        mode !== "plan" ||
          (args[0] === "--dry-run" &&
            (coordinated
              ? command === "content:publish" &&
                args.length === 3 &&
                args[1] === "--module" &&
                args[2] === coordinated.moduleId
              : args.length === 1)),
        "PLAN_ONLY_WRITE_FORBIDDEN",
      );
      try {
        return (
          await run("pnpm", ["--silent", command, "--target", "dev", ...args], {
            cwd: website,
            env: {
              ...toolsEnv,
              SUPABASE_DEV_DB_URL: env.SUPABASE_DEV_DB_URL,
              SUPABASE_DEV_POOLER_HOST: env.SUPABASE_DEV_POOLER_HOST,
              SUPABASE_DEV_CA_FILE: env.SUPABASE_DEV_CA_FILE,
            },
            timeout: 150000,
            maxBuffer: 128 * 1024,
            encoding: "utf8",
            killSignal: "SIGKILL",
          })
        ).stdout;
      } catch (error) {
        const lines = String(error.stderr ?? "")
          .trim()
          .split(/\r?\n/u);
        if (
          command === "content:publish" &&
          args[0] === "--dry-run" &&
          lines.includes("PUBLICATION_BANK_ONLY_REQUIRED")
        )
          throw Error("PUBLICATION_BANK_ONLY_REQUIRED");
        throw Error("PUBLICATION_CLI_BLOCKED");
      }
    },
  };
  const receipt = coordinated
    ? await coordinatedPublish({ revision, mode, ...coordinated }, dependencies)
    : await autoPublish({ revision, mode }, dependencies);
  return { ...receipt, mode };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    console.log(JSON.stringify({ ...(await main(process.env)), projectRef }));
  } catch (error) {
    // Only stable machine codes leave the workflow. Never log raw child output.
    const code = /^[A-Z_]+$/u.test(error.message)
      ? error.message
      : "PUBLICATION_PREREQUISITE_FAILED";
    console.error(
      JSON.stringify({
        status:
          code === "PUBLICATION_OUTCOME_UNVERIFIED_NO_AUTOMATIC_RETRY"
            ? "FAILED"
            : "BLOCKED",
        code,
      }),
    );
    process.exitCode = 1;
  }
}
