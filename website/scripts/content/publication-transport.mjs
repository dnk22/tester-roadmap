import { spawnSync } from "node:child_process";
import { Resolver } from "node:dns/promises";
import { readFileSync, statSync } from "node:fs";
import { isIPv4 } from "node:net";
import { isAbsolute } from "node:path";
import { devWriterLock } from "./dev-writer-lock.mjs";

const entrypoints = Object.freeze({
  snapshot: "private.publication_snapshot_v2",
  dryRun: "private.publication_dry_run_v2",
  apply: "private.publication_apply_v2",
});
const limit = 32 * 1024 * 1024;

export function parseLocalDatabase(value, target) {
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
  if (Number(url.port) > 65535)
    throw new Error("Invalid loopback database port.");
  const database = url.pathname.slice(1);
  if (target !== "local:" + url.port + "/" + database)
    throw new Error("Target must match local:<port>/<database> exactly.");
  return {
    label: target,
    database,
    port: url.port,
    user: url.username,
    password: decodePassword(url.password),
  };
}

const devRef = "chqshdbntttxzrahlcma";
const devProviderHost = /^aws-[0-9]+-ap-southeast-2\.pooler\.supabase\.com$/u;
const prodProviderHost =
  /^aws-[0-9]+-[a-z]{2}(?:-[a-z]+)+-[0-9]+\.pooler\.supabase\.com$/u;

function decodePassword(value) {
  try {
    const decoded = decodeURIComponent(value);
    if (decoded.includes("\0")) throw new Error();
    return decoded;
  } catch {
    throw new Error("Invalid publication database password encoding.");
  }
}

export function configuredBankDatabase(target, env = process.env) {
  if (target === "local") {
    let url;
    try {
      url = new URL(env.TESTERLAB_PUBLISH_DB_URL);
    } catch {
      throw new Error(
        "Configure an explicit disposable loopback database in TESTERLAB_PUBLISH_DB_URL.",
      );
    }
    return parseLocalDatabase(
      url.href,
      "local:" + url.port + "/" + url.pathname.slice(1),
    );
  }
  if (!["dev", "prod"].includes(target))
    throw new Error("Target must be explicitly local, dev or prod.");
  const label = target.toUpperCase();
  const prefix = "SUPABASE_" + label + "_";
  const ref = target === "dev" ? devRef : env.SUPABASE_PROD_PROJECT_REF;
  if (
    target === "prod" &&
    (!/^[a-z0-9]{20}$/u.test(ref ?? "") || ref === devRef)
  )
    throw new Error(
      "Configure SUPABASE_PROD_PROJECT_REF for a separate verified PROD project.",
    );
  const providerHost = target === "dev" ? devProviderHost : prodProviderHost;
  const host = env[prefix + "POOLER_HOST"];
  const caFile = env[prefix + "CA_FILE"];
  let url;
  try {
    url = new URL(env[prefix + "DB_URL"]);
  } catch {
    throw new Error(
      "Configure " +
        prefix +
        "DB_URL for the verified " +
        label +
        " Session Pooler.",
    );
  }
  if (
    !providerHost.test(host ?? "") ||
    url.hostname !== host ||
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    url.port !== "5432" ||
    url.username !== "postgres." + ref ||
    url.pathname !== "/postgres" ||
    !url.password ||
    url.href.includes("?") ||
    url.href.includes("#")
  )
    throw new Error(
      label +
        " requires the verified IPv4 Session Pooler on port 5432 and the exact " +
        label +
        " database and role, without URL options.",
    );
  try {
    if (!isAbsolute(caFile ?? "")) throw new Error();
    const info = statSync(caFile);
    if (!info.isFile() || info.size > 256 * 1024 || info.size === 0)
      throw new Error();
    if (!readFileSync(caFile, "utf8").includes("-----BEGIN CERTIFICATE-----"))
      throw new Error();
  } catch {
    throw new Error(
      "Configure " +
        prefix +
        "CA_FILE as an absolute path to the approved Supabase CA certificate.",
    );
  }
  return {
    label: target === "dev" ? "dev" : "prod:" + ref,
    host,
    caFile,
    port: "5432",
    database: "postgres",
    user: url.username,
    password: decodePassword(url.password),
  };
}

export async function resolvePoolerAddress(host) {
  const resolver = new Resolver({ timeout: 3000, tries: 1 });
  try {
    const addresses = await resolver.resolve4(host);
    const address = addresses.find(isIPv4);
    if (address) return address;
  } catch {
    // Never print DNS resolver details or the supplied connection string.
  }
  throw new Error(
    "The verified Session Pooler has no reachable IPv4 DNS answer.",
  );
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

export async function queryPublication(
  db,
  operation,
  { review, effective, changeSet } = {},
  { resolveAddress = resolvePoolerAddress, spawn = spawnSync } = {},
) {
  if (
    !Object.hasOwn(entrypoints, operation) ||
    (operation !== "snapshot" && !review)
  )
    throw new Error("Invalid publication operation.");
  const hosted = db.label === "dev" || /^prod:[a-z0-9]{20}$/u.test(db.label);
  const hostaddr = hosted ? await resolveAddress(db.host) : "127.0.0.1";
  const env = {
    PATH: process.env.PATH,
    PGHOST: hosted ? db.host : hostaddr,
    PGHOSTADDR: hostaddr,
    PGPORT: db.port,
    PGDATABASE: db.database,
    PGUSER: db.user,
    PGPASSWORD: db.password,
    PGPASSFILE: "/dev/null",
    PGSSLMODE: hosted ? "verify-full" : "disable",
    ...(hosted ? { PGSSLROOTCERT: db.caFile } : {}),
    PGGSSENCMODE: "disable",
    PGCONNECT_TIMEOUT: "3",
    PGOPTIONS: "-c statement_timeout=20000 -c client_encoding=UTF8",
    LC_ALL: "C",
    // The isolated Docker CI psql shim validates these selectors itself.
    ...(!hosted && process.env.TESTERLAB_BROWSER_DB_CONTAINER
      ? {
          TESTERLAB_BROWSER_DB_CONTAINER:
            process.env.TESTERLAB_BROWSER_DB_CONTAINER,
          TESTERLAB_BROWSER_INTERNAL_PORT:
            process.env.TESTERLAB_BROWSER_INTERNAL_PORT,
        }
      : {}),
  };
  const args = review
    ? [
        sqlArg(review.beforeFingerprint, "text"),
        ...[review.expected, review.after, effective, changeSet].map((value) =>
          sqlArg(value, "jsonb"),
        ),
      ]
    : [];
  // Supavisor terminates TLS; its backend pg_stat_ssl is not the client TLS status.
  // Trust the verified client endpoint and require the exact effective backend identity.
  const identity = hosted
    ? "pg_catalog.current_database() <> 'postgres' or session_user <> 'postgres' or current_user <> 'postgres'"
    : "pg_catalog.inet_server_addr() is distinct from '127.0.0.1'::inet" +
      " or pg_catalog.inet_server_port() is distinct from " +
      db.port +
      " or pg_catalog.current_database() is distinct from '" +
      db.database +
      "'";
  const requiredQuiz = [
    "api.get_question_bank_summary(jsonb)",
    "api.get_published_questions(jsonb,jsonb,integer)",
    "api.create_quiz_assignment(uuid,jsonb)",
    "api.grade_quiz(jsonb,jsonb)",
  ];
  const requiredPublication = [
    entrypoints.snapshot + "()",
    ...[entrypoints.dryRun, entrypoints.apply].map(
      (name) => name + "(text,jsonb,jsonb,jsonb,jsonb)",
    ),
  ];
  const incompatible = [
    "not exists (select 1 from supabase_migrations.schema_migrations " +
      "where version = '20261216144819' and name = 'quiz_db_runtime')",
    ...requiredQuiz.map(
      (signature) => "pg_catalog.to_regprocedure('" + signature + "') is null",
    ),
    ...requiredPublication.map(
      (signature) =>
        "pg_catalog.has_function_privilege('postgres', pg_catalog.to_regprocedure('" +
        signature +
        "'), 'EXECUTE') is distinct from true",
    ),
  ].join(" or ");
  const preflight =
    "do $$ begin if " +
    identity +
    " then raise exception 'PUBLICATION_TARGET_MISMATCH'; end if; " +
    (hosted
      ? "if " +
        incompatible +
        " then raise exception 'PUBLICATION_" +
        (db.label === "dev" ? "DEV" : "PROD") +
        "_CONTRACT_MISMATCH'; end if; "
      : "") +
    "end $$;\n";
  const transaction =
    operation === "apply"
      ? "begin isolation level read committed;\n"
      : "begin isolation level read committed read only;\n";
  const writerGate =
    operation === "apply"
      ? `do $$ begin
          if not pg_catalog.pg_try_advisory_xact_lock(
            ${devWriterLock.namespace}, ${devWriterLock.operation}
          ) then raise exception 'PUBLICATION_DEV_WRITER_BUSY'; end if;
        end $$;
`
      : "";
  const child = spawn("psql", ["-XAtqw", "-v", "ON_ERROR_STOP=1"], {
    env,
    encoding: "utf8",
    timeout: 25000,
    maxBuffer: limit + 1024,
    input:
      transaction +
      preflight +
      writerGate +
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
        "Publication database command failed; verify target state before repeating an apply.",
    );
  }
  try {
    return JSON.parse(child.stdout.trim());
  } catch {
    throw new Error(
      "Invalid publication response; verify state before repeating an apply.",
    );
  }
}
