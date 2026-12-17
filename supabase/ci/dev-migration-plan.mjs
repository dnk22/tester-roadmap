import { createHash } from "node:crypto";

export const shaPattern = /^[a-f0-9]{40}$/u;
const digestPattern = /^[a-f0-9]{64}$/u;
const idPattern = /^[A-Za-z0-9][A-Za-z0-9_.-]{5,79}$/u;
const namePattern = /^[a-z0-9][a-z0-9_]*$/u;
export const digest = (content) =>
  createHash("sha256").update(content).digest("hex");

export function readOptions(args, env) {
  const valid = new Set([
    "--mode",
    "--revision",
    "--approved-plan",
    "--change-class",
    "--recovery-id",
    "--writer-barrier-id",
  ]);
  const values = new Map();
  for (let index = 0; index < args.length; index += 2) {
    const [key, value] = args.slice(index, index + 2);
    if (!valid.has(key) || values.has(key) || !value)
      throw new Error("INVALID_MIGRATION_INPUT");
    values.set(key, value);
  }
  const mode = values.get("--mode");
  const revision = values.get("--revision");
  if (!["plan", "apply"].includes(mode) || !shaPattern.test(revision ?? ""))
    throw new Error("INVALID_MIGRATION_INPUT");
  if (mode === "plan" && values.size !== 2)
    throw new Error("INVALID_MIGRATION_INPUT");
  if (mode === "apply") {
    if (env.TESTERLAB_DEV_MIGRATIONS_ENABLED !== "true")
      throw new Error("HOSTED_APPLY_DISABLED");
    if (values.get("--change-class") !== "compatible-additive")
      throw new Error("BREAKING_OR_UNCLASSIFIED_REQUIRES_SEPARATE_ROLLOUT");
    if (
      !digestPattern.test(values.get("--approved-plan") ?? "") ||
      !idPattern.test(values.get("--recovery-id") ?? "") ||
      !idPattern.test(values.get("--writer-barrier-id") ?? "")
    )
      throw new Error("MISSING_REVIEWED_OPERATION_EVIDENCE");
  }
  return { mode, revision, approvedPlan: values.get("--approved-plan") };
}

export function parseMigrationEntry(entry) {
  const match =
    /^100644 blob ([a-f0-9]{40})\tsupabase\/migrations\/((\d{14})_([a-z0-9][a-z0-9_]*)\.sql)$/u.exec(
      entry,
    );
  if (!match) throw new Error("INVALID_COMMITTED_MIGRATION_PATH");
  const [, blob, file, version, name] = match;
  return { blob, file, version, name };
}

// Hosted DEV recovery verified all 23 existing migrations from this
// exact merge. Migrations added later must never be edited/removed on dev.
export const hostedRecoveryRevision =
  "7068c7b474c2cf15463d34de691b54b683814a6f";

export async function assertAppendOnlyHistory(git, revision) {
  const ancestry = (await git(["rev-list", "--first-parent", revision]))
    .toString()
    .split("\n");
  if (!ancestry.includes(hostedRecoveryRevision))
    throw new Error("MISSING_VERIFIED_MIGRATION_ANCESTRY");
  const changes = (
    await git([
      "log",
      "--first-parent",
      "--diff-merges=first-parent",
      "--format=",
      "--name-status",
      "--no-renames",
      "-z",
      hostedRecoveryRevision + ".." + revision,
      "--",
      "supabase/migrations",
    ])
  )
    .toString()
    .split("\0")
    .slice(0, -1);
  if (
    changes.length % 2 !== 0 ||
    changes.some(
      (entry, i) =>
        i % 2 === 0 &&
        (entry !== "A" ||
          !/^supabase\/migrations\/\d{14}_[a-z0-9][a-z0-9_]*\.sql$/u.test(
            changes[i + 1],
          )),
    )
  )
    throw new Error("NON_APPEND_ONLY_MIGRATION_HISTORY");
}

export function pendingSuffix(manifest, ledger) {
  if (!manifest.length || ledger.length > manifest.length)
    throw new Error("MIGRATION_LEDGER_DRIFT");
  let prior = "";
  for (const row of manifest) {
    if (row.version <= prior || !namePattern.test(row.name))
      throw new Error("INVALID_MIGRATION_MANIFEST");
    prior = row.version;
  }
  for (const [i, row] of ledger.entries()) {
    const { version, name } = manifest[i];
    if (
      row.version !== version ||
      row.name !== name ||
      !digestPattern.test(row.digest)
    )
      throw new Error("MIGRATION_LEDGER_DRIFT");
  }
  return manifest.slice(ledger.length);
}

export function assertDryRun(output, pending, target) {
  const plans = output.split(/\r?\n/u).flatMap((line) => {
    try {
      const entry = JSON.parse(line);
      return entry?.dryRun === true ? [entry] : [];
    } catch {
      return [];
    }
  });
  const [plan] = plans;
  if (
    plans.length !== 1 ||
    plan.target?.kind !== "db-url" ||
    plan.target?.host !== target ||
    JSON.stringify(plan.migrations) !==
      JSON.stringify(pending.map((row) => row.file)) ||
    JSON.stringify(plan.roles) !== "[]" ||
    JSON.stringify(plan.seeds) !== "[]" ||
    plan.upToDate !== (pending.length === 0)
  )
    throw new Error("UNEXPECTED_MIGRATION_DRY_RUN");
}

export async function coordinateMigration({
  options,
  manifest,
  snapshot,
  verifySource,
  dryRun,
  apply,
}) {
  const { revision, mode, approvedPlan } = options;
  const before = await snapshot();
  const pending = pendingSuffix(manifest, before.ledger);
  const plan = digest(
    JSON.stringify({ revision, target: "testerlab-dev", manifest, before }),
  );
  const report = {
    revision,
    target: "testerlab-dev",
    plan,
    before: before.ledger.length,
    pending: pending.map(({ file, sha256 }) => ({ file, sha256 })),
  };
  const unchanged = (state) =>
    digest(JSON.stringify(state)) === digest(JSON.stringify(before));
  await dryRun(pending);
  if (!unchanged(await snapshot())) throw new Error("MIGRATION_PLAN_STALE");
  await verifySource();
  if (!unchanged(await snapshot())) throw new Error("MIGRATION_PLAN_STALE");
  if (mode === "plan" || !pending.length)
    return { ...report, status: pending.length ? "PLAN" : "NO_CHANGE" };
  if (plan !== approvedPlan) throw new Error("MIGRATION_PLAN_NOT_APPROVED");
  try {
    await apply();
    const after = await snapshot();
    if (
      pendingSuffix(manifest, after.ledger).length ||
      JSON.stringify(after.ledger.slice(0, before.ledger.length)) !==
        JSON.stringify(before.ledger) ||
      !before.contract.every((shape) => after.contract.includes(shape))
    )
      throw new Error("POST_MIGRATION_VERIFICATION_FAILED");
    return { ...report, status: "APPLIED", after: after.ledger.length };
  } catch {
    // An interrupted CLI may already have committed one or more migrations.
    throw new Error("APPLY_OUTCOME_UNVERIFIED_KEEP_BARRIER_NO_RETRY");
  }
}
