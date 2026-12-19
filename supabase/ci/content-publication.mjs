import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const repo = "dnk22/tester-roadmap";
const ref = "refs/heads/dev";
const quizUrl = "https://tester-lab-dev.vercel.app/quizzes/";
const qrBaseline = "7068c7b474c2cf15463d34de691b54b683814a6f";
const gitSha = /^[a-f0-9]{40}$/u;
const hash = /^[a-f0-9]{64}$/u;
const revisionNumber = /^(?:0|[1-9][0-9]{0,18})$/u;
const countKeys = ["inserted", "updated", "archived", "unchanged"];
const website = fileURLToPath(new URL("../../website/", import.meta.url));
const run = promisify(execFile);

class PublicationError extends Error {}
function requireGate(pass, message) {
  if (!pass) throw new PublicationError(message);
}

export function readPublicationContext(env) {
  const {
    MODE: mode,
    REQUESTED_REVISION: revision,
    TESTERLAB_DEV_QR_VERIFIED_SHA: deployed,
    TESTERLAB_DEV_QR_DEPLOYMENT_ID: deploymentId,
    TESTERLAB_DEV_QR_HTML_SHA256: quizDigest,
  } = env;
  requireGate(
    env.GITHUB_ACTIONS === "true" &&
      env.GITHUB_REPOSITORY === repo &&
      env.GITHUB_REF === ref &&
      env.GITHUB_EVENT_NAME === "workflow_dispatch" &&
      env.GITHUB_RUN_ATTEMPT === "1" &&
      env.GITHUB_SHA === revision &&
      gitSha.test(revision ?? "") &&
      ["plan", "apply"].includes(mode),
    "INVALID_DEV_EXECUTION_CONTEXT",
  );
  requireGate(
    mode !== "apply" || env.TESTERLAB_DEV_PUBLICATION_ENABLED === "true",
    "HOSTED_DEV_PUBLICATION_DISABLED",
  );
  requireGate(
    gitSha.test(deployed ?? "") &&
      /^dpl_[A-Za-z0-9]{12,100}$/u.test(deploymentId ?? "") &&
      hash.test(quizDigest ?? ""),
    "HOSTED_DEV_QR_ATTESTATION_REQUIRED",
  );
  requireGate(
    env.SUPABASE_DEV_DB_URL &&
      env.SUPABASE_DEV_POOLER_HOST &&
      env.SUPABASE_DEV_CA_FILE,
    "PROTECTED_DEV_DATABASE_CONFIGURATION_REQUIRED",
  );
  return { mode, revision, deployed, deploymentId, quizDigest };
}

export async function verifyQuizArtifact(
  { deployed, revision, quizDigest },
  verifyAncestor,
  fetcher = fetch,
) {
  requireGate(
    (await verifyAncestor(qrBaseline, deployed)) &&
      (await verifyAncestor(deployed, revision)),
    "UNVERIFIED_DEV_QR_DEPLOYMENT_ANCESTRY",
  );
  let response;
  try {
    response = await fetcher(quizUrl, {
      redirect: "error",
      cache: "no-store",
      headers: { accept: "text/html" },
      signal: AbortSignal.timeout(15000),
    });
    const type = response.headers.get("content-type") ?? "";
    requireGate(
      response.status === 200 &&
        /^text\/html(?:;|$)/iu.test(type) &&
        response.body,
      "HOSTED_DEV_QUIZ_ROUTE_NOT_READY",
    );
    const digest = createHash("sha256");
    let bytes = 0;
    for await (const chunk of response.body) {
      bytes += chunk.byteLength;
      requireGate(bytes <= 1024 * 1024, "HOSTED_DEV_QUIZ_ARTIFACT_TOO_LARGE");
      digest.update(chunk);
    }
    requireGate(
      bytes > 0 && digest.digest("hex") === quizDigest,
      "HOSTED_DEV_QR_ARTIFACT_CHANGED",
    );
  } catch (error) {
    if (error instanceof PublicationError) throw error;
    throw new PublicationError("HOSTED_DEV_QUIZ_ROUTE_NOT_READY");
  }
}

export function decodeSummary(stdout, revision, type) {
  const all = stdout
    .split(/\r?\n/u)
    .filter((line) => line.trim().startsWith("{"));
  let summary;
  try {
    requireGate(all.length === 1, "INVALID_IMPORT_RECEIPT");
    summary = JSON.parse(all[0]);
    requireGate(
      summary && typeof summary === "object" && !Array.isArray(summary),
      "INVALID_IMPORT_RECEIPT",
    );
  } catch {
    throw new PublicationError("INVALID_IMPORT_RECEIPT");
  }
  const {
    status,
    target,
    sourceRevision,
    beforeRevision,
    planFingerprint,
    plannedRevision,
  } = summary;
  requireGate(
    target === "dev" &&
      sourceRevision === revision &&
      typeof planFingerprint === "string" &&
      hash.test(planFingerprint) &&
      typeof beforeRevision === "string" &&
      typeof summary.revision === "string" &&
      revisionNumber.test(beforeRevision) &&
      revisionNumber.test(summary.revision) &&
      countKeys.every(
        (key) => Number.isSafeInteger(summary[key]) && summary[key] >= 0,
      ),
    "INVALID_IMPORT_RECEIPT",
  );
  const changed = countKeys.slice(0, 3).some((key) => summary[key] > 0);
  const next = (BigInt(beforeRevision) + 1n).toString();
  if (type === "plan") {
    requireGate(
      summary.revision === beforeRevision &&
        ((status === "NO_CHANGE" &&
          !changed &&
          plannedRevision === undefined) ||
          (status === "DRY_RUN" && changed && plannedRevision === next)),
      "INVALID_IMPORT_RECEIPT",
    );
  } else {
    requireGate(
      status === "APPLIED" &&
        changed &&
        summary.revision === next &&
        plannedRevision === undefined,
      "INVALID_IMPORT_RECEIPT",
    );
  }
  // Only selected validated fields may leave the process. Never echo child stdout.
  return {
    status,
    target,
    sourceRevision,
    beforeRevision,
    revision: summary.revision,
    planFingerprint,
    ...(hash.test(summary.contentDigest ?? "")
      ? { contentDigest: summary.contentDigest }
      : {}),
    ...(status === "DRY_RUN" ? { plannedRevision } : {}),
    ...Object.fromEntries(countKeys.map((key) => [key, summary[key]])),
  };
}

export async function orchestratePublication(
  context,
  { verifyDevSource, verifyDeployment, importBank },
) {
  await verifyDevSource();
  await verifyDeployment();
  const plan = decodeSummary(
    await importBank(["--dry-run"]),
    context.revision,
    "plan",
  );
  await verifyDevSource();
  await verifyDeployment();
  if (context.mode === "plan" || plan.status === "NO_CHANGE") return plan;
  try {
    const result = decodeSummary(
      await importBank(["--expected-plan", plan.planFingerprint]),
      context.revision,
      "apply",
    );
    requireGate(
      result.planFingerprint === plan.planFingerprint &&
        result.beforeRevision === plan.beforeRevision &&
        result.revision === plan.plannedRevision &&
        countKeys.every((key) => result[key] === plan[key]),
      "UNVERIFIED_IMPORT_RECEIPT",
    );
    await verifyDeployment();
    return result;
  } catch {
    throw new PublicationError(
      "PUBLICATION_OUTCOME_UNVERIFIED_NO_AUTOMATIC_RETRY",
    );
  }
}

async function main(env) {
  const context = readPublicationContext(env);
  const toolsEnv = {
    PATH: env.PATH,
    HOME: env.HOME,
    LC_ALL: "C",
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_NO_REPLACE_OBJECTS: "1",
    GIT_TERMINAL_PROMPT: "0",
  };
  const git = (args, cwd) =>
    run("git", args, {
      cwd,
      env: toolsEnv,
      encoding: "utf8",
      maxBuffer: 64 * 1024,
      timeout: 15000,
    });
  const verifyAncestor = async (base, head) => {
    try {
      await git(["merge-base", "--is-ancestor", base, head], website);
      return true;
    } catch {
      return false;
    }
  };
  const report = await orchestratePublication(context, {
    async verifyDevSource() {
      const [local, remote] = await Promise.all([
        git(["rev-parse", "HEAD"], website),
        git(
          [
            "ls-remote",
            "--exit-code",
            "https://github.com/" + repo + ".git",
            ref,
          ],
          "/",
        ),
      ]).catch(() => {
        throw new PublicationError("TRUSTED_DEV_SOURCE_UNAVAILABLE");
      });
      requireGate(
        local.stdout.trim() === context.revision &&
          remote.stdout.trim() === context.revision + "\t" + ref,
        "STALE_TRUSTED_DEV_SOURCE",
      );
    },
    verifyDeployment: () => verifyQuizArtifact(context, verifyAncestor),
    async importBank(extra) {
      try {
        return (
          await run(
            "pnpm",
            ["--silent", "questions:import", "--target", "dev", ...extra],
            {
              cwd: website,
              env: {
                ...toolsEnv,
                SUPABASE_DEV_DB_URL: env.SUPABASE_DEV_DB_URL,
                SUPABASE_DEV_POOLER_HOST: env.SUPABASE_DEV_POOLER_HOST,
                SUPABASE_DEV_CA_FILE: env.SUPABASE_DEV_CA_FILE,
              },
              encoding: "utf8",
              maxBuffer: 128 * 1024,
              timeout: 150000,
              killSignal: "SIGKILL",
            },
          )
        ).stdout;
      } catch (error) {
        // Never print arbitrary text, arguments, answer payloads or credentials.
        const known = String(error.stderr ?? "")
          .split(/\r?\n/u)
          .find((line) =>
            /^(PUBLICATION_(?:STALE_PLAN|DEV_WRITER_BUSY|DEV_CONTRACT_MISMATCH|TARGET_MISMATCH))$/u.test(
              line,
            ),
          );
        throw new PublicationError(
          known ?? "QUESTION_BANK_IMPORT_CHECK_FAILED",
        );
      }
    },
  });
  return {
    ...report,
    projectRef: "chqshdbntttxzrahlcma",
    deployedSha: context.deployed,
    deploymentId: context.deploymentId,
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    console.log(JSON.stringify(await main(process.env)));
  } catch (error) {
    const code =
      error instanceof PublicationError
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
