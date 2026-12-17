import { execFile } from "node:child_process";
import { lookup } from "node:dns/promises";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { isIPv4 } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import {
  configuredBankDatabase,
  resolvePoolerAddress,
} from "../../website/scripts/content/publication-transport.mjs";
import { withMigrationSession } from "./dev-migration-db.mjs";
import {
  assertAppendOnlyHistory,
  assertDryRun,
  coordinateMigration,
  digest,
  parseMigrationEntry,
  readOptions,
} from "./dev-migration-plan.mjs";

const exec = promisify(execFile);
const repository = "dnk22/tester-roadmap";
const devRef = "refs/heads/dev";
const maxBytes = 16 * 1024 * 1024;

async function command(executable, args, options, code) {
  try {
    return await exec(executable, args, {
      encoding: "buffer",
      maxBuffer: maxBytes,
      timeout: 15000,
      killSignal: "SIGKILL",
      ...options,
    });
  } catch {
    // Child-process errors may contain arguments, URLs, database data or SQL.
    throw new Error(code);
  }
}

function requireWorkflowContext(revision, env) {
  if (
    env.GITHUB_ACTIONS !== "true" ||
    env.GITHUB_REPOSITORY !== repository ||
    env.GITHUB_REF !== devRef ||
    env.GITHUB_SHA !== revision ||
    env.GITHUB_RUN_ATTEMPT !== "1" ||
    env.GITHUB_EVENT_NAME !== "workflow_dispatch"
  )
    throw new Error("INVALID_DEV_WORKFLOW_CONTEXT");
}

async function run() {
  const options = readOptions(process.argv.slice(2), process.env);
  requireWorkflowContext(options.revision, process.env);
  const db = configuredBankDatabase("dev");
  const project = await mkdtemp(join(tmpdir(), "testerlab-dev-migration-"));

  try {
    const baseEnv = {
      HOME: project,
      XDG_CONFIG_HOME: project,
      SUPABASE_HOME: project,
      PATH: process.env.PATH,
      LC_ALL: "C",
      DO_NOT_TRACK: "1",
    };
    const git = async (args) =>
      (
        await command(
          "git",
          args,
          {
            env: {
              ...baseEnv,
              GIT_CONFIG_NOSYSTEM: "1",
              GIT_CONFIG_GLOBAL: "/dev/null",
              GIT_TERMINAL_PROMPT: "0",
            },
          },
          "GIT_SOURCE_VERIFICATION_FAILED",
        )
      ).stdout;
    const verifySource = async () => {
      const [local, remote] = await Promise.all([
        git(["rev-parse", "HEAD"]),
        git([
          "ls-remote",
          "--exit-code",
          "https://github.com/" + repository + ".git",
          devRef,
        ]),
      ]);
      if (
        local.toString().trim() !== options.revision ||
        remote.toString().trim() !== options.revision + "\t" + devRef
      )
        throw new Error("STALE_OR_WRONG_DEV_SOURCE");
    };
    await verifySource();
    await assertAppendOnlyHistory(git, options.revision);
    const version = await command(
      "supabase",
      ["--version"],
      { env: baseEnv },
      "PINNED_SUPABASE_CLI_UNAVAILABLE",
    );
    if (version.stdout.toString().trim() !== "3.6.0")
      throw new Error("PINNED_SUPABASE_CLI_MISMATCH");

    const migrationDir = join(project, "supabase", "migrations");
    await mkdir(migrationDir, { recursive: true, mode: 0o700 });
    await writeFile(
      join(project, "supabase", "config.toml"),
      'project_id = "testerlab-guarded-migrations"\n\n[db.seed]\nenabled = false\n',
      { mode: 0o600 },
    );
    const entries = (
      await git([
        "ls-tree",
        "--full-tree",
        "-r",
        "-z",
        options.revision,
        "--",
        "supabase/migrations",
      ])
    )
      .toString()
      .split("\0")
      .filter(Boolean);
    if (!entries.length || entries.length > 3000)
      throw new Error("INVALID_MIGRATION_MANIFEST");
    const manifest = [];
    let totalBytes = 0;
    for (const entry of entries) {
      const { file, version, name, blob } = parseMigrationEntry(entry);
      const bytes = await git(["cat-file", "blob", blob]);
      totalBytes += bytes.length;
      if (!bytes.length || totalBytes > maxBytes)
        throw new Error("INVALID_MIGRATION_MANIFEST");
      await writeFile(join(migrationDir, file), bytes, {
        mode: 0o600,
        flag: "wx",
      });
      manifest.push({ version, name, file, sha256: digest(bytes) });
    }

    const hostaddr = await resolvePoolerAddress(db.host);
    const checkCliDns = async () => {
      const addresses = await lookup(db.host, { all: true });
      if (
        !addresses.length ||
        addresses.some(({ address }) => !isIPv4(address))
      )
        throw new Error("DEV_SESSION_POOLER_NOT_IPV4_ONLY");
    };
    await checkCliDns();
    const dbEnv = {
      ...baseEnv,
      PGDATABASE: db.database,
      PGHOST: db.host,
      PGHOSTADDR: hostaddr,
      PGPORT: db.port,
      PGUSER: db.user,
      PGPASSWORD: db.password,
      PGPASSFILE: "/dev/null",
      PGSSLMODE: "verify-full",
      PGSSLROOTCERT: db.caFile,
      PGGSSENCMODE: "disable",
      PGCONNECT_TIMEOUT: "5",
      PGOPTIONS: "-c statement_timeout=60000 -c lock_timeout=5000",
    };
    // In CLI v3.6.0 a passwordless URL resolves PGPASSWORD. The operator
    // provisions the DB secret only as an environment variable, never argv.
    const endpoint = new URL(
      "postgresql://" + db.host + ":" + db.port + "/" + db.database,
    );
    endpoint.username = db.user;
    endpoint.searchParams.set("sslmode", "verify-full");
    endpoint.searchParams.set("sslrootcert", db.caFile);
    endpoint.searchParams.set("connect_timeout", "5");
    endpoint.searchParams.set("options", dbEnv.PGOPTIONS);

    const result = await withMigrationSession(
      dbEnv,
      async ({ snapshot, withHeartbeat }) => {
        const push = async (dryRun) =>
          withHeartbeat(async (signal) => {
            await checkCliDns();
            return command(
              "supabase",
              [
                "--workdir",
                project,
                "db",
                "push",
                "--remote=" + endpoint.href,
                "--skip-vault",
                "--yes",
                "--output-format",
                "json",
                ...(dryRun ? ["--dry-run"] : []),
              ],
              {
                signal,
                cwd: project,
                env: dbEnv,
                timeout: dryRun ? 60000 : 240000,
              },
              dryRun ? "MIGRATION_DRY_RUN_FAILED" : "MIGRATION_APPLY_FAILED",
            );
          });
        return coordinateMigration({
          options,
          manifest,
          snapshot,
          verifySource,
          dryRun: async (pending) => {
            const out = await push(true);
            assertDryRun(
              out.stdout.toString() + "\n" + out.stderr.toString(),
              pending,
              db.host,
            );
          },
          apply: () => push(false),
        });
      },
    );
    console.log(JSON.stringify(result));
  } finally {
    await rm(project, { recursive: true, force: true });
  }
}

run().catch((error) => {
  const message = error instanceof Error ? error.message : "";
  console.error(
    /^[A-Z][A-Z0-9_]{3,90}$/u.test(message)
      ? message
      : "DEV_MIGRATION_PREREQUISITE_FAILED",
  );
  process.exitCode = 1;
});
