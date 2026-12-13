import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";

const [command, ...args] = process.argv.slice(2);
if (!command) throw new Error("Pass the disposable CI psql command and arguments.");

function session(name) {
  const child = spawn(command, args, { stdio: ["pipe", "pipe", "pipe"] });
  let request;
  let stderr = "";
  let counter = 0;
  child.stderr.setEncoding("utf8").on("data", (data) => (stderr += data));
  child.stdin.on("error", (error) => request?.reject(error));
  child.on("error", (error) => request?.reject(error));
  child.on("exit", (code) => request?.reject(new Error(name + " psql exit " + code + ": " + stderr)));
  createInterface({ input: child.stdout }).on("line", (line) => {
    if (!request) return;
    if (line === request.marker) {
      const { resolve, lines } = request;
      request = undefined;
      resolve(lines.filter(Boolean).join("\n"));
    } else {
      request.lines.push(line);
    }
  });
  return {
    query(sql) {
      assert.equal(request, undefined, name + " already executing a query");
      return new Promise((resolve, reject) => {
        const marker = "testerlab-complete-" + name + "-" + ++counter;
        request = { resolve, reject, marker, lines: [] };
        child.stdin.write(sql + "\n\\echo " + marker + "\n");
      });
    },
    close: () => child.stdin.end(),
    terminate: () => child.kill(),
  };
}

const a = session("a");
const b = session("b");
const shared = "select private.lock_content_publication_shared();";
const exclusive = "select private.lock_content_publication_exclusive();";
const timeout = setTimeout(() => {
  a.terminate();
  b.terminate();
}, 25_000);

async function lockWaitsThenAcquires(holderRelease, contender, contenderPid) {
  // Start the request on B; A proves it is queued before releasing.
  const acquisition = b.query("begin; " + contender);
  acquisition.catch(() => {}); // Collected below, after the queue observation.
  let waiting = false;
  try {
    for (let attempt = 0; attempt < 80; attempt++) {
      waiting = (await a.query(
        "select exists (select from pg_catalog.pg_locks where locktype = 'advisory'" +
          " and pid = " + contenderPid +
          " and classid = 1414283586 and objid = 1 and objsubid = 2 and not granted);",
      )) === "t";
      if (waiting) break;
      await delay(40);
    }
    assert.ok(waiting, "the second session must really wait for the publication lock");
  } finally {
    await a.query(holderRelease);
    await acquisition;
  }
}

try {
  // The disposable fixture login can switch roles; the baseline lock tests
  // still execute under the ordinary non-superuser migration role.
  await a.query("set role postgres; set statement_timeout = '8s';");
  await b.query("set role postgres; set statement_timeout = '8s';");
  const aPid = await a.query("select pg_catalog.pg_backend_pid();");
  const bPid = await b.query("select pg_catalog.pg_backend_pid();");
  assert.match(bPid, /^\d+$/u);
  assert.notEqual(aPid, bPid, "requires two independent backends");

  await a.query("begin; " + shared);
  await b.query("begin; " + shared);
  await b.query("rollback;");
  console.log("PASS shared/shared coexist");

  await lockWaitsThenAcquires("rollback;", exclusive, bPid);
  await b.query("commit;");
  console.log("PASS exclusive waits behind shared; rollback releases it");

  await a.query("begin; " + exclusive);
  // Existing UID namespace and the same bits in a single bigint are both independent.
  await b.query(
    "begin; select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(" +
      "'testerlab:user:00000000-0000-4000-8000-000000000001', 0));" +
      "select pg_catalog.pg_advisory_xact_lock((1414283586::bigint << 32) | 1); rollback;",
  );
  console.log("PASS bigint UID and two-int publication key spaces are distinct");

  await lockWaitsThenAcquires("commit;", exclusive, bPid);
  await b.query("rollback;");
  console.log("PASS exclusive/exclusive serialize; commit releases it");

  await a.query("begin; " + exclusive);
  await lockWaitsThenAcquires("rollback;", shared, bPid);
  await b.query("commit;");
  console.log("PASS shared waits behind exclusive; rollback releases it");

  // The provider must take its read snapshot *after* waiting, not before.
  // Only the disposable, unseeded CI cluster is a valid target for this fixture.
  assert.equal(
    await a.query("select count(*) from private.content_registry_state;"),
    "0",
    "the disposable registry must be empty",
  );
  await b.query("reset role; set role anon;");
  await a.query("begin; " + exclusive +
    "insert into private.content_registry_state " +
    "(schema_version, content_digest, source_revision, synced_at, question_bank_revision) " +
    "values (1, repeat('d',64), repeat('e',40), now(), 2);");
  try {
    const stalePage = `do $fixture$
    begin
      perform api.get_published_questions(
        '{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('d',64),
        '{"scope":{"scopeType":"GLOBAL","scopeId":"global"},"afterId":"sample","questionBankRevision":"1"}'
      );
      raise exception 'stale cursor should not page after a committed publication';
    exception when raise_exception then
      if sqlerrm <> 'CONTENT_VERSION_MISMATCH' then raise; end if;
    end
    $fixture$;`;
    await lockWaitsThenAcquires("commit;", stalePage, bPid);
    const revision = await b.query(
      "select api.get_published_questions('{\"scopeType\":\"GLOBAL\",\"scopeId\":\"global\"}',1,repeat('d',64))->>'questionBankRevision';",
    );
    assert.equal(revision, "2", "a fresh request should use the committed revision");
    await b.query("rollback;");
    console.log("PASS bank page sees the committed revision after lock wait; stale cursor must restart");
    await a.query("begin; " + exclusive +
      "update private.content_registry_state set content_digest=repeat('f',64),question_bank_revision=3 " +
      "where registry_key='singleton';");
    const obsoleteBuild = 'do $fixture$ begin ' +
      "perform api.get_question_bank_summary('{\"scopeType\":\"GLOBAL\",\"scopeId\":\"global\"}',1,repeat('d',64)); " +
      "raise exception 'old build accepted after new registry committed'; " +
      "exception when raise_exception then if sqlerrm <> 'CONTENT_NOT_READY' then raise; end if; end $fixture$;";
    await lockWaitsThenAcquires("commit;", obsoleteBuild, bPid);
    const active = await b.query("select (api.get_content_registry_state()->>'questionBankRevision');");
    assert.equal(active,"3","first state read sees new contract after lock release");
    await b.query("rollback;");
    console.log("PASS old build expectation cannot return new question summary after publication lock wait");

  } finally {
    assert.equal(await a.query(
      "delete from private.content_registry_state " +
      "where registry_key = 'singleton' and source_revision = repeat('e',40) " +
      "and ((content_digest=repeat('d',64) and question_bank_revision=2) " +
      "or (content_digest=repeat('f',64) and question_bank_revision=3)) returning registry_key;",
    ), "singleton", "remove exactly the disposable test state");
  }

  // Invoke the real admin entry twice with identical expected-absent state.
  // The contender must be stale only after the first atomic apply commits.
  await b.query("reset role; set role postgres;");
  const initial = JSON.parse(await a.query("select private.publication_snapshot_v2();"));
  assert.equal(initial.state, null);
  const manifest = Object.fromEntries(Object.entries(initial.manifest).sort(([left],[right]) =>
    left < right ? -1 : left > right ? 1 : 0));
  const digest = createHash("sha256").update(JSON.stringify(manifest), "utf8").digest("hex");
  const facts = {schemaVersion:1,contentDigest:digest,sourceRevision:"9".repeat(40),questionBankRevision:"0"};
  const sql = "private.publication_apply_v2('" + initial.fingerprint + "','null'::jsonb,'"
    + JSON.stringify(facts) + "'::jsonb,'" + JSON.stringify({manifest,questions:[]}) + "'::jsonb,'[]'::jsonb)";
  const firstApply = JSON.parse(await a.query("begin; select " + sql + ";"));
  assert.equal(firstApply.status, "PUBLISHED");
  try {
    const staleApply = "do $fixture$ begin perform " + sql + "; "
      + "raise exception 'competing apply must not reuse its stale snapshot'; "
      + "exception when serialization_failure then if sqlerrm <> 'PUBLICATION_STALE_PLAN' "
      + "then raise; end if; end $fixture$;";
    await lockWaitsThenAcquires("commit;", staleApply, bPid);
    await b.query("rollback;");
    const accepted = JSON.parse(await b.query("select private.publication_snapshot_v2();"));
    assert.deepEqual(accepted.state, facts);
    console.log("PASS real publication apply serializes stale competing plans without a second mutation");
  } finally {
    assert.equal(await a.query("delete from private.content_registry_state "
      + "where registry_key='singleton' and source_revision='" + facts.sourceRevision
      + "' and content_digest='" + digest + "' and question_bank_revision=0 returning registry_key;"), "singleton");
  }

} finally {
  clearTimeout(timeout);
  a.close();
  b.close();
}
