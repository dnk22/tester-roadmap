import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { importQuestionBank } from "./question-bank-import.mjs";
import {
  readQuestionBank,
  readQuestionBankSource,
} from "./question-bank-source.mjs";
import { withCommittedQuestionBank } from "./question-bank-git-source.mjs";
import {
  configuredBankDatabase,
  queryPublication,
} from "./publication-transport.mjs";

const website = fileURLToPath(new URL("../../", import.meta.url));
const repo = fileURLToPath(new URL("../../../", import.meta.url));
const upstream = "https://github.com/dnk22/tester-roadmap.git";

function git(args, operation, remote = false, bytes = false) {
  try {
    const output = execFileSync(
      "git",
      [
        "-c",
        "core.fsmonitor=false",
        "-c",
        "core.untrackedCache=false",
        ...args,
      ],
      {
        // Public ref verification must not use a checkout's local URL rewrites.
        cwd: remote ? "/" : repo,
        maxBuffer: 8 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 20000,
        env: {
          PATH: process.env.PATH,
          GIT_CONFIG_GLOBAL: "/dev/null",
          GIT_CONFIG_NOSYSTEM: "1",
          GIT_NO_REPLACE_OBJECTS: "1",
          GIT_TERMINAL_PROMPT: "0",
        },
      },
    );
    return bytes ? output : output.toString("utf8").trim();
  } catch {
    throw new Error("Could not verify Git " + operation + ".");
  }
}

function sourceRevision(target) {
  const head = git(["rev-parse", "HEAD"], "checkout");
  if (!/^[a-f0-9]{40}$/u.test(head))
    throw new Error("Invalid checkout revision.");
  if (target === "dev") {
    const branch = git(["branch", "--show-current"], "branch");
    if (
      (branch && branch !== "dev") ||
      git(
        ["ls-files", "-v", "--", "question-bank", "website/src/content"],
        "tracked input flags",
      )
        .split("\n")
        .some((line) => /^[a-zS] /u.test(line)) ||
      git(
        [
          "status",
          "--porcelain",
          "--untracked-files=all",
          "--ignore-submodules=none",
        ],
        "working tree",
      ) ||
      git(
        [
          "ls-files",
          "--others",
          "--ignored",
          "--exclude-standard",
          "--",
          "question-bank",
          "website/src/content",
        ],
        "publication inputs",
      )
    )
      throw new Error(
        "DEV publication requires a clean dev or detached checkout with tracked inputs only.",
      );
    const expected = head + "\trefs/heads/dev";
    if (
      git(
        ["ls-remote", "--exit-code", upstream, "refs/heads/dev"],
        "trusted dev HEAD",
        true,
      ) !== expected
    )
      throw new Error(
        "DEV publication requires the latest merged tester-roadmap dev commit.",
      );
  }
  return head;
}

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

  const revision = sourceRevision(target);
  const source =
    target === "dev"
      ? await withCommittedQuestionBank(
          revision,
          (args) => git(args, "canonical inputs", false, true),
          (root) => readQuestionBankSource(root, revision),
        )
      : await readQuestionBankSource(website, revision);
  const db = configuredBankDatabase(target);
  return importQuestionBank({
    ...source,
    sourceRevision: revision,
    target: db.label,
    dryRun: values["dry-run"] ?? false,
    expectedPlan,
    query: (operation, plan) => queryPublication(db, operation, plan),
    verifySource() {
      if (sourceRevision(target) !== revision)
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
