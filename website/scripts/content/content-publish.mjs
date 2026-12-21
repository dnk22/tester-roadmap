import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { publicationEnvironment } from "./publication-env.mjs";
import { publishModule } from "./publish-module.mjs";
import { readQuestionBankSource } from "./question-bank-source.mjs";
import { withCommittedQuestionBank } from "./question-bank-git-source.mjs";
import {
  publicationGit,
  publicationSourceRevision,
} from "./publication-git-source.mjs";
import {
  configuredBankDatabase,
  queryPublication,
} from "./publication-transport.mjs";

const website = fileURLToPath(new URL("../../", import.meta.url));
const usage =
  "Use content:publish --target local|dev|prod [--module ID] (--dry-run | --expected-plan SHA256).";

async function run() {
  let args;
  try {
    args = parseArgs({
      allowPositionals: false,
      options: {
        target: { type: "string" },
        module: { type: "string" },
        "dry-run": { type: "boolean" },
        "expected-plan": { type: "string" },
      },
    });
  } catch {
    throw new Error(usage);
  }
  const { values } = args;
  const target = values.target;
  const existingModuleId = values.module;
  const dryRun = values["dry-run"] === true;
  const expectedPlan = values["expected-plan"];
  if (
    !["local", "dev", "prod"].includes(target) ||
    (existingModuleId !== undefined &&
      (target === "prod" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(existingModuleId))) ||
    (dryRun
      ? expectedPlan !== undefined
      : !/^[a-f0-9]{64}$/u.test(expectedPlan ?? ""))
  )
    throw new Error(usage);
  const revision = publicationSourceRevision(target);
  const source =
    target !== "local" || existingModuleId !== undefined
      ? await withCommittedQuestionBank(
          revision,
          (args) => publicationGit(args, "canonical inputs", false, true),
          (root) => readQuestionBankSource(root, revision),
        )
      : await readQuestionBankSource(website, revision);
  const db = configuredBankDatabase(target, publicationEnvironment(target));
  return publishModule({
    ...source,
    sourceRevision: revision,
    target: db.label,
    dryRun,
    expectedPlan,
    existingModuleId,
    query: (operation, plan) => queryPublication(db, operation, plan),
    verifySource() {
      if (publicationSourceRevision(target) !== revision)
        throw new Error("Git HEAD changed after dry-run; start a fresh run.");
    },
  });
}

try {
  console.log(JSON.stringify(await run()));
} catch (error) {
  // Do not emit schema-parser input, raw snapshots, credentials or SQL.
  console.error(
    error instanceof Error && !Array.isArray(error.issues)
      ? error.message.split("\n", 1)[0]
      : "Invalid publication input.",
  );
  process.exitCode = 1;
}
