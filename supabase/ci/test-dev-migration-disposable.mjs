import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { promisify } from "node:util";
import { setTimeout as delay } from "node:timers/promises";
import {
  assertDryRun,
  coordinateMigration,
  digest,
  parseMigrationEntry,
} from "./dev-migration-plan.mjs";
import {
  parseLocalDatabase,
  queryPublication,
} from "../../website/scripts/content/publication-transport.mjs";
import { withMigrationSession } from "./dev-migration-db.mjs";

const [workdir, port] = process.argv.slice(2);
assert.match(basename(workdir), /^testerlab-ci-[A-Za-z0-9]+$/u);
assert.match(port, /^[1-9]\d{0,4}$/u);
assert.ok(Number(port) <= 65535 && Number(port) !== 5432);
const target = "127.0.0.1";
const dir = join(workdir, "supabase", "migrations");
const migration = "20900101000000_dbdev02_disposable_fixture.sql";
const table = "public.dbdev02_disposable_fixture";
const dbUrl = `postgresql://postgres@${target}:${port}/postgres?sslmode=disable&options=-c%20statement_timeout%3D1490`;
const pgEnv = {
  PATH: process.env.PATH,
  PGHOST: target,
  PGPORT: port,
  PGDATABASE: "postgres",
  PGUSER: "postgres",
  PGPASSWORD: "postgres",
  PGSSLMODE: "disable",
  PGCONNECT_TIMEOUT: "3",
  PGPASSFILE: "/dev/null",
};
const psqlArgs = ["-XAtqw", "-v", "ON_ERROR_STOP=1"];
const query = (sql) =>
  execFileSync("psql", [...psqlArgs, "-c", sql], {
    env: pgEnv,
    encoding: "utf8",
    timeout: 12000,
  }).trim();
const cliEnv = {
  DO_NOT_TRACK: "1",
  PGPASSWORD: pgEnv.PGPASSWORD,
  HOME: join(workdir, "home"),
  SUPABASE_HOME: join(workdir, "home"),
  PATH: process.env.PATH,
  ...(process.env.npm_config_cache
    ? { npm_config_cache: process.env.npm_config_cache }
    : {}),
};
const executable = execFileSync(
  "npx",
  ["--yes", "--package", "supabase@3.6.0", "--", "which", "supabase"],
  { encoding: "utf8", timeout: 90000 },
).trim();
assert.ok(executable.startsWith("/") && !executable.includes("\n"));
const cli = async (signal, ...args) =>
  (
    await promisify(execFile)(executable, ["--workdir", workdir, ...args], {
      env: cliEnv,
      encoding: "utf8",
      timeout: 90000,
      signal,
    })
  ).stdout;
const isFixtureTableMissing = () =>
  query(`select to_regclass('${table}') is null`) === "t";
assert.equal(isFixtureTableMissing(), true);
writeFileSync(
  join(dir, migration),
  `do $$ begin
    if current_setting('statement_timeout') <> '1490ms' then
      raise exception 'Expected verified CLI startup options';
    end if;
  end $$;
  create table ${table} (id int primary key);
  `,
  { flag: "wx", mode: 0o600 },
);
const manifest = readdirSync(dir)
  .sort()
  .map((file) => {
    const bytes = readFileSync(join(dir, file));
    const row = parseMigrationEntry(
      `100644 blob ${"0".repeat(40)}\tsupabase/migrations/${file}`,
    );
    return { ...row, sha256: digest(bytes) };
  });
assert.equal(manifest.at(-1).file, migration);
const revision = "1".repeat(40);
const dryRun = async (signal, pending) =>
  assertDryRun(
    await cli(
      signal,
      "db",
      "push",
      "--dry-run",
      "--skip-vault",
      "--yes",
      "--output-format",
      "json",
      "--remote=" + dbUrl,
    ),
    pending,
    target,
  );
let applies = 0;
const apply = async (signal) => {
  applies += 1;
  await cli(signal, "db", "push", "--skip-vault", "--yes", "--remote=" + dbUrl);
};
const withSession = (work) =>
  withMigrationSession(pgEnv, work, { verifyIdentity: false });
assert.equal((await cli(undefined, "--version")).trim(), "3.6.0");
await withSession(async ({ snapshot, withHeartbeat }) => {
  const run = (options) =>
    coordinateMigration({
      options: { revision, ...options },
      manifest,
      snapshot,
      verifySource: () => {},
      dryRun: (pending) => withHeartbeat((signal) => dryRun(signal, pending)),
      apply: () => withHeartbeat(apply),
    });
  const before = await snapshot();
  assert.equal(query("select pg_try_advisory_xact_lock(1414283586, 2)"), "f");
  const serverIdentity = query(
    "select inet_server_addr()::text || ':' || inet_server_port()::text",
  );
  if (
    serverIdentity === `${target}/32:${port}` ||
    serverIdentity === `${target}:${port}`
  ) {
    const publication = parseLocalDatabase(
      `postgresql://postgres:postgres@${target}:${port}/postgres`,
      `local:${port}/postgres`,
    );
    await assert.rejects(
      queryPublication(publication, "apply", {
        review: { beforeFingerprint: "", expected: {}, after: {} },
        effective: [],
        changeSet: {},
      }),
      /PUBLICATION_DEV_WRITER_BUSY/u,
    );
    console.log(
      "PASS actual publication transport rejected behind migration lock.",
    );
  } else {
    console.log(
      "Port-forwarded fixture: publication transport identity differs; verifying real SQL lock and competing migration.",
    );
  }

  await assert.rejects(
    withSession(() => assert.fail("Concurrent migration must never enter.")),
    /DEV_DATABASE_WRITER_BUSY/u,
  );
  const plan = await run({ mode: "plan" });
  assert.equal(plan.status, "PLAN");
  assert.deepEqual(
    plan.pending.map(({ file }) => file),
    [migration],
  );
  assert.deepEqual(await snapshot(), before);
  assert.equal(isFixtureTableMissing(), true);
  await assert.rejects(
    run({
      mode: "apply",
      approvedPlan: "f".repeat(64),
    }),
    /MIGRATION_PLAN_NOT_APPROVED/u,
  );
  assert.deepEqual(await snapshot(), before);
  const applied = await run({ mode: "apply", approvedPlan: plan.plan });
  assert.equal(applied.status, "APPLIED");
  assert.equal(applied.after, before.ledger.length + 1);
  assert.equal(isFixtureTableMissing(), false);
  const replay = await run({ mode: "apply", approvedPlan: plan.plan });
  assert.equal(replay.status, "NO_CHANGE");
  assert.equal(applies, 1);
  assert.equal(query("select pg_try_advisory_xact_lock(1414283586, 2)"), "f");
});
let reopened = false;
for (let i = 0; i < 10 && !reopened; i += 1) {
  reopened = query("select pg_try_advisory_xact_lock(1414283586, 2)") === "t";
  if (!reopened) await delay(100);
}
assert.equal(
  reopened,
  true,
  "The writer lock must be released on session exit.",
);
console.log(
  "PASS exact pinned CLI dry-run, stale-plan denial, apply, no-op, and exclusive operational writer key (disposable only).",
);
