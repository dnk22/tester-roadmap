import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { orchestratePublication } from "../../../../supabase/ci/content-publication.mjs";
import { bankChangeSetSchema } from "../../../scripts/content/publication-plan.ts";
import { readQuestionBank } from "../../../scripts/content/question-bank-source.mjs";

assert.equal(process.env.TESTERLAB_DISPOSABLE_BANK_CI, "1");
const url = new URL(process.env.TESTERLAB_PUBLISH_DB_URL);
assert.match(
  url.href,
  /^postgresql:\/\/postgres@127\.0\.0\.1:\d+\/(?:testerlab_bank_ci|postgres)$/u,
);
const database = url.pathname.slice(1);
if (database === "postgres") {
  assert.match(
    process.env.TESTERLAB_BROWSER_DB_CONTAINER,
    /^supabase_db_testerlab-browser-[a-z0-9]{8}$/u,
  );
  assert.equal(url.port, process.env.TESTERLAB_BROWSER_INTERNAL_PORT);
}
const revision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const publishedBaseline = "5913b32630012e12bc1c953bb8355081dedfef27";
const baselinePaths = execFileSync(
  "git",
  [
    "ls-tree",
    "-r",
    "--full-tree",
    "--name-only",
    publishedBaseline,
    "question-bank",
  ],
  { encoding: "utf8" },
)
  .trim()
  .split("\n")
  .filter(Boolean);
assert.ok(baselinePaths.length, "The historical bank must be present.");
const baseline = bankChangeSetSchema.parse(
  baselinePaths.flatMap((path) =>
    JSON.parse(
      execFileSync("git", ["show", publishedBaseline + ":" + path], {
        encoding: "utf8",
      }),
    ),
  ),
);
const authored = await readQuestionBank(process.cwd());
assert.ok(baseline.length && authored.length > baseline.length);
const original = new Map(
  baseline.map(({ question }) => [question.id, question]),
);
const inserts = authored.filter(
  (question) => !original.has(question.id),
).length;
const updates = authored.filter(
  (question) =>
    question.version > (original.get(question.id)?.version ?? question.version),
).length;
assert.ok(inserts > 0 && updates > 0);
const dir = mkdtempSync(join(tmpdir(), "testerlab-bank-import-"));
function run(script, args) {
  return execFileSync(process.execPath, [script, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}
function sql(input) {
  return execFileSync("psql", ["-XAtqw", "-v", "ON_ERROR_STOP=1"], {
    input,
    encoding: "utf8",
    env: {
      ...process.env,
      PGHOST: "127.0.0.1",
      PGPORT: url.port,
      PGUSER: "postgres",
      PGDATABASE: database,
    },
  }).trim();
}
function invoke(...args) {
  return JSON.parse(
    run("scripts/content/questions.mjs", [
      "import",
      "--target",
      "local",
      ...args,
    ]),
  );
}
try {
  const manifest = run("scripts/content/generate-manifest.mjs", [
    "--source-revision",
    revision,
  ]);
  const bankPath = join(dir, "baseline.json");
  const plan = join(dir, "review.json");
  writeFileSync(bankPath, JSON.stringify(baseline), { mode: 0o600 });
  const init = [
    "manifest",
    "--initialize",
    "--input",
    manifest,
    "--questions",
    bankPath,
    "--target",
    "local:" + url.port + "/" + database,
    "--source-revision",
    revision,
    "--plan",
    plan,
  ];
  run("scripts/content/publication.mjs", [...init, "--dry-run"]);
  assert.equal(
    JSON.parse(run("scripts/content/publication.mjs", [...init, "--apply"]))
      .status,
    "PUBLISHED",
  );

  const user = "00000000-0000-4000-8000-000000049901";
  sql(`insert into auth.users(id) values ('${user}'); insert into platform.lesson_progress(user_id, lesson_id)
    select '${user}', id from platform.content_lessons order by id limit 1;`);
  const progress = () =>
    sql(
      `select to_jsonb(r) from platform.lesson_progress r where user_id='${user}';`,
    );
  const snapshot = () =>
    sql("select private.publication_snapshot_v2()->>'fingerprint';");
  const publicCount = () =>
    Number(
      sql(
        'set role anon; select api.get_question_bank_summary(\'{"scopeType":"GLOBAL","scopeId":"global"}\') ->> \'total\';',
      ),
    );
  const userBefore = progress();
  assert.ok(userBefore);
  assert.equal(publicCount(), baseline.length);
  const before = snapshot();
  const dry = invoke("--dry-run");
  assert.equal(dry.status, "DRY_RUN");
  assert.equal(dry.inserted, inserts);
  assert.equal(dry.updated, updates);
  assert.equal(snapshot(), before);
  assert.match(dry.planFingerprint, /^[a-f0-9]{64}$/u);
  assert.throws(
    () => invoke("--expected-plan", "0".repeat(64)),
    (error) => String(error.stderr).includes("PUBLICATION_STALE_PLAN"),
  );
  assert.equal(snapshot(), before);
  // Exercise the production coordinator and real CLI together while replacing
  // only hosted boundaries with isolated fixtures. The child target stays local.
  const operation = { mode: "apply", revision };
  const coordinator = {
    verifyDevSource: async () => {
      assert.equal(
        execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
        revision,
      );
    },
    verifyDeployment: async () => {},
    async importBank(args) {
      const summary = invoke(...args);
      assert.equal(summary.target, "local:" + url.port + "/" + database);
      return JSON.stringify({ ...summary, target: "dev" });
    },
  };
  const result = await orchestratePublication(operation, coordinator);
  assert.equal(result.planFingerprint, dry.planFingerprint);
  assert.equal(result.status, "APPLIED");
  assert.equal(result.revision, dry.plannedRevision);
  assert.equal(
    publicCount(),
    authored.filter((q) => q.status === "published").length,
  );
  assert.equal(progress(), userBefore);
  const after = snapshot();
  assert.notEqual(after, before);
  assert.equal(invoke().revision, result.revision);
  assert.equal(invoke("--dry-run").status, "NO_CHANGE");
  assert.equal(
    (await orchestratePublication(operation, coordinator)).status,
    "NO_CHANGE",
  );
  assert.throws(
    () => invoke("--expected-plan", dry.planFingerprint),
    (error) => String(error.stderr).includes("PUBLICATION_STALE_PLAN"),
  );
  assert.equal(snapshot(), after);
  const projection = JSON.parse(
    sql(
      'set role anon; select api.get_published_questions(\'{"scopeType":"GLOBAL","scopeId":"global"}\', null, 2);',
    ),
  );
  assert.equal(projection.questions.length, 2);
  const serialized = JSON.stringify(projection);
  assert.doesNotMatch(
    serialized,
    /"(?:correctAnswers|correctAnswerIds|explanation|references)":/u,
  );
  for (const summary of [dry, result])
    assert.deepEqual(
      Object.keys(summary).sort(),
      (summary === dry
        ? [
            "archived",
            "beforeRevision",
            "inserted",
            "planFingerprint",
            "plannedRevision",
            "revision",
            "sourceRevision",
            "status",
            "target",
            "unchanged",
            "updated",
          ]
        : [
            "archived",
            "beforeRevision",
            "inserted",
            "planFingerprint",
            "revision",
            "sourceRevision",
            "status",
            "target",
            "unchanged",
            "updated",
          ]
      ).sort(),
    );
  console.log(
    `PASS disposable Question Bank ${baseline.length} → ${authored.length}, protected coordinator + real CLI, exact read-only dry-run, stale fingerprint rejection, no-op replay, unchanged progress and no public grading keys.`,
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
