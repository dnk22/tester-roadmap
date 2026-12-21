import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { autoPublish } from "../../../../supabase/ci/content-publication-auto.mjs";
import { bankChangeSetSchema } from "../../../scripts/content/publication-plan.ts";
import { readQuestionBank } from "../../../scripts/content/question-bank-source.mjs";
import { publishModule } from "../../../scripts/content/publish-module.mjs";
import {
  configuredBankDatabase,
  queryPublication,
} from "../../../scripts/content/publication-transport.mjs";
import { rehearseF01Update } from "./rehearse-f01-update.mjs";
import { bankQuestion, release } from "./publication-fixture.mjs";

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
const historical = bankChangeSetSchema.parse(
  baselinePaths.flatMap((path) =>
    JSON.parse(
      execFileSync("git", ["show", publishedBaseline + ":" + path], {
        encoding: "utf8",
      }),
    ),
  ),
);
const all = await readQuestionBank(process.cwd());
const authored = all.filter((q) => q.status !== "draft");
// Seed any newly released scopes too: the historical bank alone cannot
// satisfy lesson/module coverage once another module becomes published.
const historicalLessons = new Set(
  historical.map(({ question }) => question.lessonId),
);
const baseline = [
  ...historical,
  ...authored
    .filter((q) => !historicalLessons.has(q.lessonId))
    .map((question) => ({ question })),
];
assert.ok(baseline.length && authored.length > baseline.length);
const original = new Map(
  baseline.map(({ question }) => [question.id, question]),
);
const inserts = authored.filter(
  (question) => !original.has(question.id),
).length;
const changed = authored.filter(
  (q) => original.has(q.id) && !isDeepStrictEqual(original.get(q.id), q),
);
const archived = changed.filter((q) => q.status === "archived").length;
const updates = changed.length - archived;
assert.ok(inserts > 0 && updates > 0);
assert.ok(changed.some((q) => q.version > original.get(q.id).version));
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
  assert.equal(
    publicCount(),
    baseline.filter(({ question }) => question.status === "published").length,
  );
  const before = snapshot();
  const dry = invoke("--dry-run");
  assert.equal(dry.status, "DRY_RUN");
  assert.equal(dry.inserted, inserts);
  assert.equal(dry.updated, updates);
  assert.equal(dry.archived, archived);
  assert.equal(dry.unchanged, authored.length - inserts - updates - archived);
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
    verifySource: async () => {
      assert.equal(
        execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
        revision,
      );
    },
    verifyDeployment: async () => ({
      sourceRevision: revision,
      contentDigest: dry.contentDigest,
    }),
    async invoke(command, args) {
      let summary;
      if (command === "content:publish") {
        try {
          summary = JSON.parse(
            run("scripts/content/content-publish.mjs", [
              "--target",
              "local",
              ...args,
            ]),
          );
        } catch (error) {
          if (String(error.stderr).trim() === "PUBLICATION_BANK_ONLY_REQUIRED")
            throw Error("PUBLICATION_BANK_ONLY_REQUIRED");
          throw error;
        }
      } else {
        assert.equal(command, "questions:import");
        summary = invoke(...args);
      }
      assert.equal(summary.target, "local:" + url.port + "/" + database);
      return JSON.stringify({ ...summary, target: "dev" });
    },
  };
  const result = await autoPublish(operation, coordinator);
  assert.equal(result.planFingerprint, dry.planFingerprint);
  assert.equal(result.status, "APPLIED");
  assert.equal(result.revision, dry.plannedRevision);
  const expected = new Map([...original, ...authored.map((q) => [q.id, q])]);
  assert.equal(
    publicCount(),
    [...expected.values()].filter((q) => q.status === "published").length,
  );
  const identities = JSON.parse(
    sql(
      `select jsonb_agg(jsonb_build_array(q->>'id', q->>'lessonId', q->>'status', q->'version') order by q->>'id' collate "C") from jsonb_array_elements(private.publication_snapshot_v2()->'questions') q;`,
    ),
  );
  assert.deepEqual(
    identities,
    [...expected.values()]
      .map((q) => [q.id, q.lessonId, q.status, q.version])
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  );
  assert.equal(progress(), userBefore);
  const after = snapshot();
  assert.notEqual(after, before);
  assert.equal(invoke().revision, result.revision);
  assert.equal(invoke("--dry-run").status, "NO_CHANGE");
  assert.equal((await autoPublish(operation, coordinator)).status, "NO_CHANGE");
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
            "contentDigest",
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
            "contentDigest",
            "inserted",
            "lane",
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
    `PASS disposable Question Bank (${all.length} authored, ${all.length - authored.length} drafts excluded), ${baseline.length} → ${expected.size} persisted, protected coordinator + real CLI, exact read-only dry-run, stale fingerprint rejection, no-op replay, unchanged progress and no public grading keys.`,
  );
  // The stack is discarded immediately after this lane. Exercise the generic
  // coordinator against the real private transaction without altering the
  // fixture's earlier historical-import or learner-progress assertions.
  const localDb = configuredBankDatabase("local");
  const query = (operation, plan) => queryPublication(localDb, operation, plan);
  await rehearseF01Update({ query, sql, target: localDb.label });
  const observed = await query("snapshot");
  const domainId = "ci-publish-domain";
  const moduleId = "ci-publish-module";
  const lessonId = "ci-publish-lesson";
  const next = release(revision, {
    ...observed.manifest,
    domains: [
      ...observed.manifest.domains,
      { id: domainId, status: "published" },
    ],
    modules: [
      ...observed.manifest.modules,
      { id: moduleId, domainId, status: "published" },
    ],
    lessons: [
      ...observed.manifest.lessons,
      { id: lessonId, moduleId, version: 1, status: "published" },
    ],
    assessments: [
      ...observed.manifest.assessments,
      { purpose: "LESSON_QUIZ", lessonId, questionCount: 1, version: 1 },
      { purpose: "MODULE_QUIZ", moduleId, questionCount: 1, version: 1 },
    ],
  });
  const nextQuestion = bankQuestion({
    id: "ci-publish-question",
    lessonId,
  });
  const publication = {
    manifest: next,
    questions: [...observed.questions, nextQuestion],
    sourceRevision: revision,
    target: localDb.label,
    query,
    verifySource() {
      assert.equal(
        execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
        revision,
      );
    },
  };
  const planned = await publishModule({ ...publication, dryRun: true });
  assert.equal(planned.status, "DRY_RUN");
  assert.deepEqual(planned.inserted, {
    domain: 1,
    module: 1,
    lesson: 1,
    assessment: 2,
    practice: 0,
    question: 1,
  });
  assert.equal(snapshot(), observed.fingerprint);
  const published = await autoPublish(operation, {
    verifySource: coordinator.verifySource,
    verifyDeployment: async () => ({
      sourceRevision: revision,
      contentDigest: next.contentDigest,
    }),
    async invoke(command, args) {
      assert.equal(command, "content:publish");
      const dryRun = args[0] === "--dry-run";
      const receipt = await publishModule({
        ...publication,
        dryRun,
        ...(dryRun ? {} : { expectedPlan: args[1] }),
      });
      return JSON.stringify({ ...receipt, target: "dev" });
    },
  });
  assert.equal(published.status, "APPLIED");
  assert.equal(progress(), userBefore);
  assert.equal(
    (await publishModule({ ...publication, dryRun: true })).status,
    "NO_CHANGE",
  );
  console.log(
    "PASS disposable coordinated module publication and no-op replay",
  );

  const old = await query("snapshot");
  const mixed = {
    ...publication,
    existingModuleId: moduleId,
    manifest: release(revision, {
      ...old.manifest,
      lessons: old.manifest.lessons.map((row) =>
        row.id === lessonId ? { ...row, version: 2 } : row,
      ),
    }),
    questions: old.questions.map((row) =>
      row.id === nextQuestion.id ? { ...row, version: 2 } : row,
    ),
  };
  const mixedPlan = await publishModule({ ...mixed, dryRun: true });
  assert.deepEqual(mixedPlan.updated, {
    lessons: [lessonId],
    questions: [nextQuestion.id],
  });
  assert.equal(snapshot(), old.fingerprint);
  await assert.rejects(
    publishModule({ ...mixed, dryRun: false, expectedPlan: "0".repeat(64) }),
    /PUBLICATION_STALE_PLAN/u,
  );
  assert.equal(snapshot(), old.fingerprint);
  const updated = await publishModule({
    ...mixed,
    dryRun: false,
    expectedPlan: mixedPlan.planFingerprint,
  });
  assert.equal(updated.status, "APPLIED");
  const active = await query("snapshot");
  assert.equal(active.state.contentDigest, mixed.manifest.contentDigest);
  assert.equal(
    active.state.questionBankRevision,
    (BigInt(old.state.questionBankRevision) + 1n).toString(),
  );
  assert.equal(
    active.manifest.lessons.find(({ id }) => id === lessonId).version,
    2,
  );
  assert.equal(
    active.questions.find(({ id }) => id === nextQuestion.id).version,
    2,
  );
  assert.equal(progress(), userBefore);
  assert.equal(
    (await publishModule({ ...mixed, dryRun: true })).status,
    "NO_CHANGE",
  );
  assert.equal(snapshot(), active.fingerprint);
  console.log(
    "PASS disposable existing-module mixed transaction, stale plan and no-op replay",
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
