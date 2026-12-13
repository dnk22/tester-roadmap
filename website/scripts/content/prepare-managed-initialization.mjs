// Offline handoff only. This command cannot connect to Postgres or Vercel.
import { execFileSync } from "node:child_process";
import { constants } from "node:fs";
import { open, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { fingerprint } from "./publication-plan.ts";
import {
  managedInitialization,
  managedInitializationSql,
  managedSnapshotSql,
  verifyManagedDryRun,
} from "./managed-publication-plan.ts";

const website = fileURLToPath(new URL("../../", import.meta.url));
const limit = 32 * 1024 * 1024;
const manifestPath = join(
  website,
  "test-results/content-manifest/manifest.json",
);

async function privateJson(path, label) {
  if (!path) throw new Error(`Missing ${label} file.`);
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.size > limit || (stat.mode & 0o077) !== 0)
      throw new Error(`Use a bounded private ${label} file (mode 0600).`);
    try {
      const raw = await file.readFile("utf8");
      if (Buffer.byteLength(raw, "utf8") > limit) throw new Error();
      return JSON.parse(raw);
    } catch {
      throw new Error(`Invalid ${label} JSON.`);
    }
  } finally {
    await file.close();
  }
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      target: { type: "string" },
      "source-revision": { type: "string" },
      snapshot: { type: "string" },
      "dry-run-result": { type: "string" },
      "reviewed-fingerprint": { type: "string" },
      out: { type: "string" },
    },
  });
  const [step] = positionals;
  if (positionals.length !== 1 || !values.target)
    throw new Error(
      "Choose snapshot, plan, or apply-sql and an explicit --target.",
    );
  const target = values.target;
  if (step === "snapshot") {
    process.stdout.write(managedSnapshotSql(target));
    return;
  }
  if (step !== "plan" && step !== "apply-sql")
    throw new Error("Unknown operator step.");

  const revision = values["source-revision"] ?? "";
  const git = (...args) =>
    execFileSync("git", args, { cwd: website, encoding: "utf8" }).trim();
  if (
    !/^[a-f0-9]{40}$/u.test(revision) ||
    git("rev-parse", "HEAD") !== revision ||
    git("status", "--porcelain")
  )
    throw new Error(
      "A clean checkout of the exact reviewed source is required.",
    );
  if (!values.out)
    throw new Error("Use --out with a private operator directory.");

  // Always compile the checked-in normal input. Never accept --input, fixture
  // or bank changes, nor a manifest assembled by the operator externally.
  execFileSync(
    process.execPath,
    [
      join(website, "scripts/content/generate-manifest.mjs"),
      "--source-revision",
      revision,
    ],
    { cwd: website, stdio: "pipe" },
  );
  const plan = managedInitialization(
    target,
    revision,
    JSON.parse(await readFile(manifestPath, "utf8")),
    await privateJson(values.snapshot, "snapshot"),
  );
  const out = resolve(values.out);
  const save = (name, data) =>
    writeFile(join(out, name), data, { mode: 0o600, flag: "wx" });
  const reviewFingerprint = fingerprint(plan.review);
  if (step === "plan") {
    await save(
      "review.json",
      JSON.stringify({ reviewFingerprint, ...plan.review }, null, 2) + "\n",
    );
    await save("dry-run.sql", managedInitializationSql("dry-run", plan));
  } else {
    verifyManagedDryRun(
      await privateJson(values["dry-run-result"], "server dry-run result"),
      plan,
      values["reviewed-fingerprint"] ?? "",
    );
    await save("apply.sql", managedInitializationSql("apply", plan));
  }
  console.log(
    JSON.stringify({
      target,
      revision,
      reviewFingerprint,
      stage: step,
      databaseTouched: false,
    }),
  );
}

try {
  await main();
} catch (error) {
  // Never print the received snapshot or schema-validation input.
  const message =
    error instanceof Error && !Array.isArray(error.issues)
      ? error.message.split("\n", 1)[0]
      : "Invalid private publication input.";
  console.error(message);
  process.exitCode = 1;
}
