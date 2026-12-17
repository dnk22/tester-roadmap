import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";
import { devWriterLock } from "../../website/scripts/content/dev-writer-lock.mjs";

const identitySql = `
  select current_database() = 'postgres'
    and session_user = 'postgres' and current_user = 'postgres'
    and not (select rolsuper from pg_catalog.pg_roles where rolname = current_user)
    and pg_catalog.to_regclass('supabase_migrations.schema_migrations') is not null;
`;

const snapshotSql = `
  select pg_catalog.json_build_object(
    'ledger', coalesce((
      select json_agg(json_build_object(
        'version', version, 'name', name, 'digest',
        pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
          coalesce(pg_catalog.to_json(statements)::text, 'null'), 'UTF8'
        )), 'hex')
      ) order by version)
      from supabase_migrations.schema_migrations
    ), '[]'::json),
    'compatibleQuiz', (
      pg_catalog.has_schema_privilege('anon', 'api', 'USAGE')
      and pg_catalog.has_schema_privilege('authenticated', 'api', 'USAGE')
      and pg_catalog.has_function_privilege('anon',
        pg_catalog.to_regprocedure('api.get_question_bank_summary(jsonb)'), 'EXECUTE') is true
      and pg_catalog.has_function_privilege('anon',
        pg_catalog.to_regprocedure('api.get_published_questions(jsonb,jsonb,integer)'), 'EXECUTE') is true
      and pg_catalog.has_function_privilege('authenticated',
        pg_catalog.to_regprocedure('api.create_quiz_assignment(uuid,jsonb)'), 'EXECUTE') is true
      and pg_catalog.has_function_privilege('authenticated',
        pg_catalog.to_regprocedure('api.grade_quiz(jsonb,jsonb)'), 'EXECUTE') is true
    ),
    'contract', coalesce((
      select json_agg(shape order by shape)
      from (
        select json_build_array(
          p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid),
          pg_catalog.pg_get_function_result(p.oid), p.proargnames, p.pronargdefaults,
          p.prosecdef,
          pg_catalog.has_function_privilege('anon', p.oid, 'EXECUTE'),
          pg_catalog.has_function_privilege('authenticated', p.oid, 'EXECUTE')
        )::text as shape
        from pg_catalog.pg_proc p
        join pg_catalog.pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'api'
      ) shapes
    ), '[]'::json)
  );
`;

export async function withMigrationSession(
  env,
  work,
  { verifyIdentity = true } = {},
) {
  const child = spawn("psql", ["-XAtqw", "-v", "ON_ERROR_STOP=1"], {
    env,
    stdio: ["pipe", "pipe", "ignore"],
  });
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  const reader = lines[Symbol.asyncIterator]();
  const lease = new AbortController();
  const lose = () => lease.abort(new Error("DEV_DATABASE_SESSION_LOST"));
  child.once("exit", lose);
  child.once("error", lose);
  child.stdin.on("error", lose);

  async function query(sql) {
    if (lease.signal.aborted) throw lease.signal.reason;
    const timeout = setTimeout(() => {
      lose();
      child.kill("SIGKILL");
    }, 8000);
    try {
      child.stdin.write(sql + "\n");
      const row = await reader.next();
      if (row.done || lease.signal.aborted)
        throw new Error("DEV_DATABASE_SESSION_LOST");
      return row.value;
    } finally {
      clearTimeout(timeout);
    }
  }

  async function withHeartbeat(run) {
    const ignoreAfterFinish = new AbortController();
    const pulse = (async () => {
      try {
        while (!ignoreAfterFinish.signal.aborted) {
          await delay(1500, undefined, { signal: ignoreAfterFinish.signal });
          if ((await query(leaseSql)) !== "t") throw new Error();
        }
      } catch {
        if (!ignoreAfterFinish.signal.aborted) lose();
      }
    })();
    try {
      // The caller must honor the abort signal and wait for its subprocess to exit.
      const result = await run(lease.signal);
      if (lease.signal.aborted) throw lease.signal.reason;
      return result;
    } finally {
      ignoreAfterFinish.abort();
      await pulse;
    }
  }

  const leaseSql = `
    select exists (
      select from pg_catalog.pg_locks where pid = pg_catalog.pg_backend_pid()
      and locktype = 'advisory' and classid = ${devWriterLock.namespace}
      and objid = ${devWriterLock.operation} and objsubid = 2
      and mode = 'ExclusiveLock' and granted
    );
  `;
  try {
    if (verifyIdentity && (await query(identitySql)) !== "t")
      throw new Error("DEV_DATABASE_IDENTITY_MISMATCH");
    if (
      (await query(`
        begin isolation level read committed read only;
        set local idle_in_transaction_session_timeout = '30s';
        set local statement_timeout = '5s';
        select pg_catalog.pg_try_advisory_xact_lock(
          ${devWriterLock.namespace}, ${devWriterLock.operation}
        );
      `)) !== "t"
    )
      throw new Error("DEV_DATABASE_WRITER_BUSY");
    async function snapshot() {
      if ((await query(leaseSql)) !== "t")
        throw new Error("DEV_DATABASE_SESSION_LOST");
      const result = JSON.parse(await query(snapshotSql));
      if (verifyIdentity && result.compatibleQuiz !== true)
        throw new Error("INCOMPATIBLE_DEV_QUIZ_CONTRACT");
      if (
        !Array.isArray(result.ledger) ||
        !Array.isArray(result.contract) ||
        (verifyIdentity && (!result.ledger.length || !result.contract.length))
      )
        throw new Error("DEV_DATABASE_SNAPSHOT_INVALID");
      return result;
    }
    return await work({ snapshot, withHeartbeat });
  } finally {
    lines.close();
    child.stdin.end();
    child.kill("SIGTERM");
  }
}
