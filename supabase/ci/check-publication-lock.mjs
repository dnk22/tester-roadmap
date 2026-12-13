import assert from "node:assert/strict";
import { spawn } from "node:child_process";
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
  await a.query("set statement_timeout = '8s';");
  await b.query("set statement_timeout = '8s';");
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
} finally {
  clearTimeout(timeout);
  a.close();
  b.close();
}
