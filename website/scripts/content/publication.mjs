import { execFileSync, spawnSync } from "node:child_process";
import { open, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  bankChangeSetSchema,
  createPublicationPlan,
  fingerprint,
  fingerprintPublicationRequest,
  matchesPublishedPlan,
  publicationReviewSchema,
  publicationSnapshotSchema,
  verifyPublicationManifest,
} from "./publication-plan.ts";

const checkout = fileURLToPath(new URL("../../", import.meta.url));
const entrypoints = Object.freeze({
  snapshot: "private.publication_snapshot_v2",
  dryRun: "private.publication_dry_run_v2",
  apply: "private.publication_apply_v2",
});
const limit = 32 * 1024 * 1024;

function parseLocalDatabase(value, target) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(
      "TESTERLAB_PUBLISH_DB_URL must identify a disposable loopback PostgreSQL database.",
    );
  }
  if (
    !["postgresql:", "postgres:"].includes(url.protocol) ||
    url.hostname !== "127.0.0.1" ||
    !/^[1-9]\d{0,4}$/u.test(url.port) ||
    !/^[a-z][a-z0-9_]{0,62}$/u.test(url.pathname.slice(1)) ||
    !/^[a-z][a-z0-9_]{0,62}$/u.test(url.username) ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "Only an explicit IPv4 loopback port/user/database is supported; no query options.",
    );
  }
  const database = url.pathname.slice(1);
  if (target !== "local:" + url.port + "/" + database)
    throw new Error("Target must match local:<port>/<database> exactly.");
  return {
    database,
    port: url.port,
    user: url.username,
    password: decodeURIComponent(url.password),
  };
}

async function readJson(path, parse, label) {
  const file = await open(path, "r");
  try {
    const info = await file.stat();
    if (!info.isFile() || info.size > limit)
      throw new Error("Input must be a bounded regular file: " + label);
    try {
      const data = await file.readFile("utf8");
      if (Buffer.byteLength(data, "utf8") > limit)
        throw new Error("Input too large");
      return parse(JSON.parse(data));
    } catch (error) {
      // Do not echo input text or authored grading keys, even on parser errors.
      const issue = Array.isArray(error?.issues)
        ? error.issues[0]?.path?.join(".")
        : "";
      throw new Error("Invalid " + label + (issue ? " at " + issue : "") + ".");
    }
  } finally {
    await file.close();
  }
}

function sqlArg(value, kind) {
  const data = kind === "text" ? value : JSON.stringify(value);
  return (
    "pg_catalog.convert_from(pg_catalog.decode('" +
    Buffer.from(data, "utf8").toString("hex") +
    "','hex'),'UTF8')::" +
    kind
  );
}

function query(db, operation, { review, effective, changeSet } = {}) {
  const inherited = Object.fromEntries(
    Object.entries(process.env).filter(
      ([key]) => !/^PG/u.test(key) && key !== "TESTERLAB_PUBLISH_DB_URL",
    ),
  );
  const env = {
    ...inherited,
    PGHOST: "127.0.0.1",
    PGPORT: db.port,
    PGDATABASE: db.database,
    PGUSER: db.user,
    PGPASSWORD: db.password,
    PGPASSFILE: "/dev/null",
    PGSSLMODE: "disable",
    PGGSSENCMODE: "disable",
    PGCONNECT_TIMEOUT: "3",
    PGOPTIONS: "-c statement_timeout=20000 -c client_encoding=UTF8",
    LC_ALL: "C",
  };
  const args = review
    ? [
        sqlArg(review.beforeFingerprint, "text"),
        ...[review.expected, review.after, effective, changeSet].map((value) =>
          sqlArg(value, "jsonb"),
        ),
      ]
    : [];
  const preflight =
    "do $$ begin if pg_catalog.inet_server_addr() is distinct from '127.0.0.1'::inet" +
    " or pg_catalog.inet_server_port() is distinct from " +
    db.port +
    " or pg_catalog.current_database() is distinct from '" +
    db.database +
    "' then raise exception 'PUBLICATION_TARGET_MISMATCH'; end if; end $$;\n";
  const transaction =
    operation === "apply"
      ? "begin isolation level read committed;\n"
      : "begin isolation level read committed read only;\n";
  const child = spawnSync("psql", ["-XAtqw", "-v", "ON_ERROR_STOP=1"], {
    env,
    encoding: "utf8",
    timeout: 25000,
    maxBuffer: limit + 1024,
    input:
      transaction +
      preflight +
      "select " +
      entrypoints[operation] +
      "(" +
      args.join(",") +
      ");\ncommit;\n",
  });
  if (child.status !== 0) {
    const safe = child.stderr?.match(
      /^ERROR: +((?:PUBLICATION_[A-Z_]+)|canceling statement due to (?:lock|statement) timeout)$/mu,
    )?.[1];
    throw new Error(
      safe ??
        "Local publication database command failed; no provider details were printed.",
    );
  }
  try {
    return JSON.parse(child.stdout.trim());
  } catch {
    throw new Error(
      "Invalid local publication response; verify state before repeating an apply.",
    );
  }
}

async function run() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      "dry-run": { type: "boolean" },
      apply: { type: "boolean" },
      initialize: { type: "boolean" },
      input: { type: "string" },
      questions: { type: "string" },
      plan: { type: "string" },
      target: { type: "string" },
      "source-revision": { type: "string" },
    },
  });
  const [mode] = positionals;
  const sourceRevision = values["source-revision"];
  const target = values.target;
  const initialize = values.initialize ?? false;
  if (
    positionals.length !== 1 ||
    !["manifest", "bank"].includes(mode) ||
    Boolean(values["dry-run"]) === Boolean(values.apply) ||
    !sourceRevision ||
    !target ||
    !values.plan ||
    (mode === "manifest"
      ? !values.input
      : values.input || !values.questions || initialize)
  ) {
    throw new Error(
      "Use exactly one of --dry-run/--apply with --target local:<port>/<database>, --source-revision and --plan. content:sync requires --input <canonical-manifest.json> (optional --questions); questions:import requires --questions.",
    );
  }
  const head = execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: checkout,
    encoding: "utf8",
  }).trim();
  if (!/^[a-f0-9]{40}$/u.test(sourceRevision) || sourceRevision !== head)
    throw new Error("Source revision must match the checked-out Git commit.");
  const db = parseLocalDatabase(process.env.TESTERLAB_PUBLISH_DB_URL, target);
  const manifest = values.input
    ? await readJson(
        values.input,
        verifyPublicationManifest,
        "canonical manifest",
      )
    : undefined;
  if (manifest && manifest.sourceRevision !== sourceRevision)
    throw new Error(
      "Manifest provenance differs from the reviewed source revision.",
    );
  const questions = values.questions
    ? await readJson(
        values.questions,
        (data) => bankChangeSetSchema.parse(data),
        "bank change set",
      )
    : [];
  const request = { target, sourceRevision, manifest, questions, initialize };
  const review = values.apply
    ? await readJson(
        values.plan,
        (data) => publicationReviewSchema.parse(data),
        "review plan",
      )
    : undefined;
  if (
    review &&
    (review.target !== target ||
      review.sourceRevision !== sourceRevision ||
      review.requestedFingerprint !== fingerprintPublicationRequest(request))
  ) {
    throw new Error(
      "Target, source revision or inputs no longer match the review plan.",
    );
  }
  const observed = publicationSnapshotSchema.safeParse(query(db, "snapshot"));
  if (!observed.success)
    throw new Error("Invalid canonical local publication snapshot.");
  const current = observed.data;
  if (review && matchesPublishedPlan(current, review)) {
    console.log(
      JSON.stringify({ status: "UNCHANGED_VERIFIED", state: review.after }),
    );
    return;
  }
  if (review && current.fingerprint !== review.beforeFingerprint)
    throw new Error("PUBLICATION_STALE_PLAN");
  const plan = createPublicationPlan({ ...request, current });
  if (review) {
    if (fingerprint(review) !== fingerprint(plan.review))
      throw new Error("The reviewed plan changed; run a fresh dry run.");
    const result = query(db, "apply", plan);
    console.log(JSON.stringify({ ...result, state: plan.review.after }));
  } else {
    const validation = query(db, "dryRun", plan);
    await writeFile(values.plan, JSON.stringify(plan.review, null, 2) + "\n", {
      mode: 0o600,
      flag: "wx",
    });
    console.log(
      JSON.stringify({
        status: "DRY_RUN",
        kind: plan.review.kind,
        actions: plan.review.rows.length,
        affectedScopes: plan.review.affectedScopes,
        validation,
      }),
    );
  }
}

try {
  await run();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Publication failed.");
  process.exitCode = 1;
}
