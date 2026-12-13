import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MANAGED_DEV_TARGET } from "../../../scripts/content/managed-publication-plan.ts";

// This is the only runner with SQL execution. The actual managed handoff
// generator is offline and this fixture refuses all other environments.
assert.equal(process.env.TESTERLAB_DISPOSABLE_REAL_STACK, "1");
const db = new URL(process.env.TESTERLAB_BROWSER_DB_URL);
const container = process.env.TESTERLAB_BROWSER_DB_CONTAINER;
assert.equal(db.protocol, "postgresql:");
assert.equal(db.hostname, "127.0.0.1");
assert.equal(db.username, "postgres");
assert.equal(db.pathname, "/postgres");
assert.ok(db.port && !db.search && !db.hash);
assert.match(container, /^supabase_db_testerlab-browser-[a-z0-9]{8}$/u);

const target = "local:" + db.port + "/postgres";
const dir = mkdtempSync(join(tmpdir(), "testerlab-managed-publication-"));
const revision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const operator = "scripts/content/prepare-managed-initialization.mjs";
function prepare(args, error) {
  const result = spawnSync(process.execPath, [operator, ...args], {
    encoding: "utf8",
    timeout: 30_000,
  });
  if (error) {
    assert.equal(result.status, 1);
    assert.match(result.stderr, error);
  } else {
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  }
}
function sql(input, failure) {
  const result = spawnSync(
    "docker",
    [
      "exec",
      "--user",
      "postgres",
      "-i",
      "-e",
      "PGPASSWORD",
      container,
      "psql",
      "-XAtqw",
      "-h",
      "127.0.0.1",
      "-p",
      db.port,
      "-U",
      "postgres",
      "-d",
      "postgres",
    ],
    {
      env: { ...process.env, PGPASSWORD: decodeURIComponent(db.password) },
      encoding: "utf8",
      maxBuffer: 2 * 1024 * 1024,
      timeout: 25_000,
      input,
    },
  );
  if (failure) {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, failure);
    return;
  }
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

try {
  const read = prepare(["snapshot", "--target", target]);
  const managed = prepare(["snapshot", "--target", MANAGED_DEV_TARGET]);
  sql(managed, /PUBLICATION_TARGET_MISMATCH/u);
  const initial = sql(read);
  assert.equal(JSON.parse(initial).state, null);
  assert.equal(JSON.parse(initial).questions.length, 0);
  const input = join(dir, "snapshot.json");
  writeFileSync(input, initial, { mode: 0o600 });
  const args = [
    "--target",
    target,
    "--snapshot",
    input,
    "--source-revision",
    revision,
    "--out",
    dir,
  ];
  prepare(["plan", ...args]);
  const review = JSON.parse(readFileSync(join(dir, "review.json"), "utf8"));
  assert.equal(review.expected, null);
  assert.deepEqual(review.rows, []);
  const dry = sql(readFileSync(join(dir, "dry-run.sql"), "utf8"));
  assert.equal(JSON.parse(dry).validation.checkedQuestions, 0);
  assert.equal(sql(read), initial);
  const evidence = join(dir, "dry-result.json");
  writeFileSync(evidence, dry, { mode: 0o600 });
  prepare(
    [
      "apply-sql",
      ...args,
      "--dry-run-result",
      evidence,
      "--reviewed-fingerprint",
      "0".repeat(64),
    ],
    /REVIEW_FINGERPRINT_MISMATCH/u,
  );
  prepare([
    "apply-sql",
    ...args,
    "--dry-run-result",
    evidence,
    "--reviewed-fingerprint",
    review.reviewFingerprint,
  ]);
  const apply = readFileSync(join(dir, "apply.sql"), "utf8");
  assert.equal(JSON.parse(sql(apply)).result.status, "PUBLISHED");
  const after = JSON.parse(sql(read));
  assert.deepEqual(after.state, review.after);
  assert.equal(after.questions.length, 0);
  assert.ok(
    Object.values(after.manifest)
      .filter(Array.isArray)
      .every((rows) => rows.length === 0),
  );
  sql(apply, /PUBLICATION_STALE_PLAN/u);
  assert.deepEqual(JSON.parse(sql(read)), after);
  console.log(
    "PASS managed handoff refuses wrong target/stale state, verifies a read-only dry run and atomically initializes only the normal empty content",
  );

  // Remove only the exact rehearsal singleton from this disposable fixture.
  // The next browser suite starts with its own independently reviewed input.
  assert.match(after.state.contentDigest, /^[a-f0-9]{64}$/u);
  assert.equal(after.state.sourceRevision, revision);
  assert.equal(
    sql(`delete from private.content_registry_state where registry_key = 'singleton'
    and schema_version = 1 and question_bank_revision = 0
    and source_revision = '${revision}' and content_digest = '${after.state.contentDigest}'
    returning registry_key;`),
    "singleton",
  );
  assert.equal(JSON.parse(sql(read)).state, null);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
