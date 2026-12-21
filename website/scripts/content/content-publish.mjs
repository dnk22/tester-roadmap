import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { publicationEnvironment } from "./publication-env.mjs";
import { publishModule } from "./publish-module.mjs";
import { publishAutomatically } from "./publish-automatic.mjs";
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

function committedSource(revision) {
  return withCommittedQuestionBank(
    revision,
    (args) => publicationGit(args, "canonical inputs", false, true),
    (root) => readQuestionBankSource(root, revision),
  );
}

function verifyAutomaticSource(base, revision) {
  const source = process.env.TESTERLAB_DEV_PUBLICATION_CONTENT_SOURCE ?? "";
  if (
    !/^[a-f0-9]{40}$/u.test(source) ||
    publicationGit(["rev-parse", source + "^1"], "automatic content parent") !==
      base
  )
    throw new Error("PUBLICATION_UNVERIFIED_CONTENT_PROVENANCE");
  publicationGit(
    ["merge-base", "--is-ancestor", source, revision],
    "automatic content ancestry",
  );
  if (
    publicationGit(
      [
        "diff",
        "--name-only",
        source,
        revision,
        "--",
        "question-bank",
        "website/src/content",
      ],
      "automatic canonical scope",
    )
  )
    throw new Error("PUBLICATION_UNVERIFIED_CONTENT_PROVENANCE");
}

async function run() {
  let args;
  try {
    args = parseArgs({
      allowPositionals: false,
      options: {
        target: { type: "string" },
        module: { type: "string" },
        "automatic-base": { type: "string" },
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
  const automaticBase = values["automatic-base"];
  const dryRun = values["dry-run"] === true;
  const expectedPlan = values["expected-plan"];
  if (
    !["local", "dev", "prod"].includes(target) ||
    (existingModuleId !== undefined &&
      (target === "prod" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(existingModuleId))) ||
    (automaticBase !== undefined &&
      (target !== "dev" ||
        existingModuleId !== undefined ||
        !/^[a-f0-9]{40}$/u.test(automaticBase))) ||
    (dryRun
      ? expectedPlan !== undefined
      : !/^[a-f0-9]{64}$/u.test(expectedPlan ?? ""))
  )
    throw new Error(usage);
  const revision = publicationSourceRevision(target);
  if (automaticBase !== undefined)
    verifyAutomaticSource(automaticBase, revision);
  const source =
    target !== "local" || existingModuleId !== undefined
      ? await committedSource(revision)
      : await readQuestionBankSource(website, revision);
  const db = configuredBankDatabase(target, publicationEnvironment(target));
  const input = {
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
  };
  return automaticBase === undefined
    ? publishModule(input)
    : publishAutomatically({
        ...input,
        previous: await committedSource(automaticBase),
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
