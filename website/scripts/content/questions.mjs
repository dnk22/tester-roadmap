import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { publicationEnvironment } from "./publication-env.mjs";
import { importQuestionBank } from "./question-bank-import.mjs";
import {
  readQuestionBank,
  readQuestionBankSource,
} from "./question-bank-source.mjs";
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
async function run() {
  const usage =
    "Use questions:validate or questions:import --target local|dev [--dry-run | --expected-plan SHA256].";
  let args;
  try {
    args = parseArgs({
      allowPositionals: true,
      options: {
        target: { type: "string" },
        "dry-run": { type: "boolean" },
        "expected-plan": { type: "string" },
      },
    });
  } catch {
    throw new Error(usage);
  }
  const { positionals, values } = args;
  const [command] = positionals;
  const target = values.target;
  const expectedPlan = values["expected-plan"];
  if (
    positionals.length !== 1 ||
    (expectedPlan !== undefined &&
      (command !== "import" ||
        values["dry-run"] === true ||
        !/^[a-f0-9]{64}$/u.test(expectedPlan))) ||
    (command === "validate"
      ? target !== undefined || values["dry-run"] !== undefined
      : command !== "import" || !["local", "dev"].includes(target))
  )
    throw new Error(usage);

  if (command === "validate") {
    const questions = await readQuestionBank(website);
    return { status: "VALID", questions: questions.length };
  }

  const revision = publicationSourceRevision(target);
  const source =
    target === "dev"
      ? await withCommittedQuestionBank(
          revision,
          (args) => publicationGit(args, "canonical inputs", false, true),
          (root) => readQuestionBankSource(root, revision),
        )
      : await readQuestionBankSource(website, revision);
  const db = configuredBankDatabase(target, publicationEnvironment(target));
  return importQuestionBank({
    ...source,
    sourceRevision: revision,
    target: db.label,
    dryRun: values["dry-run"] ?? false,
    expectedPlan,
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
  console.error(
    error instanceof Error ? error.message : "Question Bank import failed.",
  );
  process.exitCode = 1;
}
