import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bankQuestion, release, semantic } from "./publication-fixture.mjs";

const dir = mkdtempSync(join(tmpdir(), "testerlab-publication-smoke-"));
const revision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const port = process.env.PGPORT;
const database = process.env.PGDATABASE;
assert.equal(
  process.env.PGHOST,
  "127.0.0.1",
  "Use only the isolated native loopback fixture.",
);
assert.equal(process.env.TESTERLAB_DISPOSABLE_PUBLICATION, "yes");
const target = "local:" + port + "/" + database;
const connection = "postgresql://postgres@127.0.0.1:" + port + "/" + database;

function put(name, data) {
  const path = join(dir, name + ".json");
  writeFileSync(path, JSON.stringify(data), { mode: 0o600 });
  return path;
}
function callSql(query, user = "postgres") {
  return execFileSync(
    "psql",
    ["-XAtqw", "-v", "ON_ERROR_STOP=1", "-U", user, "-c", query],
    { encoding: "utf8", maxBuffer: 6 * 1024 * 1024 },
  ).trim();
}
function cmd(mode, action, plan, inputs = []) {
  return [
    "scripts/content/publication.mjs",
    mode,
    action,
    "--source-revision",
    revision,
    "--target",
    target,
    "--plan",
    join(dir, plan + ".json"),
    ...inputs,
  ];
}
function invoke(args, { failure, env = {} } = {}) {
  const run = spawnSync(process.execPath, args, {
    encoding: "utf8",
    env: { ...process.env, TESTERLAB_PUBLISH_DB_URL: connection, ...env },
  });
  if (failure) {
    assert.equal(run.status, 1, run.stdout);
    assert.match(run.stderr, failure);
    return;
  }
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}
function state() {
  return JSON.parse(callSql("select private.publication_snapshot_v2()"));
}
function publicTuple() {
  return JSON.parse(
    callSql(
      "set role anon; select api.get_content_registry_state()",
      "supabase_admin",
    ),
  );
}
function readPlan(name) {
  return JSON.parse(readFileSync(join(dir, name + ".json"), "utf8"));
}

try {
  const firstManifest = put("first", release(revision));
  const question = bankQuestion();
  const bank = put("initial-bank", [{ question }]);
  const initialArgs = [
    "--initialize",
    "--input",
    firstManifest,
    "--questions",
    bank,
  ];
  const before = state();
  assert.equal(before.state, null, "Publication smoke must start fresh.");
  invoke(cmd("manifest", "--dry-run", "bad-target", initialArgs), {
    failure: /only an explicit ipv4 loopback/iu,
    env: {
      TESTERLAB_PUBLISH_DB_URL:
        "postgresql://postgres@db.invalid:5432/postgres",
    },
  });
  const dry = invoke(cmd("manifest", "--dry-run", "initial", initialArgs));
  assert.equal(dry.kind, "INITIALIZE");
  assert.deepEqual(state(), before);
  const reviewed = readPlan("initial");
  assert.equal(reviewed.expected, null);
  assert.ok(!JSON.stringify(reviewed).includes(question.explanation));
  assert.ok(!JSON.stringify(reviewed).includes("correctAnswers"));

  // Inject a deliberately late error on the final registry write in this
  // disposable test cluster, after content rows would have been inserted.
  callSql(
    "create function private.fixture_reject_registry() returns trigger language plpgsql as " +
      "$$ begin raise exception 'PUBLICATION_FIXTURE_ROLLBACK'; end; $$; " +
      "create trigger fixture_reject_registry before insert on private.content_registry_state " +
      "for each row execute function private.fixture_reject_registry()",
    "supabase_admin",
  );
  invoke(cmd("manifest", "--apply", "initial", initialArgs), {
    failure: /PUBLICATION_FIXTURE_ROLLBACK/u,
  });
  assert.deepEqual(state(), before);
  callSql(
    "drop trigger fixture_reject_registry on private.content_registry_state; " +
      "drop function private.fixture_reject_registry()",
    "supabase_admin",
  );

  const done = invoke(cmd("manifest", "--apply", "initial", initialArgs));
  assert.equal(done.status, "PUBLISHED");
  assert.equal(done.state.questionBankRevision, "1");
  const checkpoint = state();
  assert.equal(
    checkpoint.state.contentDigest,
    JSON.parse(readFileSync(firstManifest)).contentDigest,
  );
  assert.equal(
    invoke(cmd("manifest", "--apply", "initial", initialArgs)).status,
    "UNCHANGED_VERIFIED",
  );
  assert.deepEqual(state(), checkpoint);
  // Legacy valid authored rows could omit EN references; a read must normalize
  // them without causing a synthetic bank change or logging authored content.
  callSql(
    "update platform.question_bank set translations=translations #- '{en,references}' where id='test-question'",
  );
  assert.deepEqual(state(), checkpoint);
  assert.deepEqual(publicTuple(), {
    schemaVersion: 1,
    contentDigest: checkpoint.state.contentDigest,
    questionBankRevision: "1",
  });

  const currentTimestamp = callSql(
    "select synced_at from private.content_registry_state",
  );
  const a = put("change-a", [
    {
      question: { ...question, content: "Thay đổi A 🚦" },
      reviewedPresentation: true,
    },
  ]);
  const b = put("change-b", [
    {
      question: { ...question, content: "Thay đổi B" },
      reviewedPresentation: true,
    },
  ]);
  invoke(cmd("bank", "--dry-run", "bank-a", ["--questions", a]));
  invoke(cmd("bank", "--dry-run", "bank-b", ["--questions", b]));
  invoke(cmd("bank", "--apply", "bank-a", ["--questions", b]), {
    failure: /inputs no longer match/iu,
  });
  assert.equal(
    invoke(cmd("bank", "--apply", "bank-a", ["--questions", a])).status,
    "PUBLISHED",
  );
  invoke(cmd("bank", "--apply", "bank-b", ["--questions", b]), {
    failure: /PUBLICATION_STALE_PLAN/u,
  });
  assert.equal(state().state.questionBankRevision, "2");
  assert.equal(state().state.contentDigest, checkpoint.state.contentDigest);
  assert.equal(
    callSql("select synced_at from private.content_registry_state"),
    currentTimestamp,
  );
  const empty = put("empty-bank", []);
  invoke(cmd("bank", "--dry-run", "code-only", ["--questions", empty]));
  assert.equal(readPlan("code-only").kind, "CODE_ONLY");
  assert.equal(
    invoke(cmd("bank", "--apply", "code-only", ["--questions", empty])).status,
    "UNCHANGED_VERIFIED",
  );

  const baseline = state();
  const archive = put("bad-archive", [
    { question: { ...baseline.questions[0], status: "archived" } },
  ]);
  invoke(cmd("bank", "--dry-run", "archive", ["--questions", archive]), {
    failure: /PUBLICATION_INSUFFICIENT_COVERAGE/u,
  });
  assert.deepEqual(state(), baseline);
  const max = release(revision, {
    ...semantic,
    assessments: semantic.assessments.map((r) => ({
      ...r,
      questionCount: 200,
      version: 2,
    })),
  });
  const maxManifest = put("max", max);
  const wide = put(
    "wide",
    Array.from({ length: 200 }, (_, i) => ({
      question: bankQuestion({
        id: "wide-" + String(i).padStart(3, "0"),
        content: "🚦".repeat(3000),
      }),
    })),
  );
  invoke(
    cmd("manifest", "--dry-run", "oversized", [
      "--input",
      maxManifest,
      "--questions",
      wide,
    ]),
    { failure: /PUBLICATION_UNCONSTRUCTIBLE_ASSESSMENT/u },
  );
  assert.deepEqual(state(), baseline);
  const small = put(
    "small",
    Array.from({ length: 199 }, (_, i) => ({
      question: bankQuestion({ id: "small-" + i, content: "🚦".repeat(2400) }),
    })),
  );
  const maxArgs = ["--input", maxManifest, "--questions", small];
  const canCreate = invoke(cmd("manifest", "--dry-run", "max-ok", maxArgs));
  assert.ok(canCreate.validation.maxModuleBytes <= 2097152);
  assert.equal(
    invoke(cmd("manifest", "--apply", "max-ok", maxArgs)).state
      .questionBankRevision,
    "3",
  );
  assert.equal(state().questions.length, 200);

  // Authenticate only a local disposable identity; never call hosted Auth.
  callSql(
    "insert into auth.users(id,email) values ('00000000-0000-4000-8000-000000065001','pub@example.invalid')",
    "supabase_admin",
  );
  const now = publicTuple();
  const actor =
    "set role authenticated; set request.jwt.claim.sub = '00000000-0000-4000-8000-000000065001'; ";
  const attempt = "'00000000-0000-4000-8000-000000068001'::uuid";
  const expected = now.schemaVersion + ",'" + now.contentDigest + "'";
  const asJson = (value) =>
    "'" + JSON.stringify(value).replaceAll("'", "''") + "'::jsonb";
  const response = JSON.parse(
    callSql(
      actor +
        "select api.create_quiz_assignment(" +
        attempt +
        "," +
        asJson({ purpose: "MODULE_QUIZ", moduleId: "test-module" }) +
        "," +
        expected +
        ")",
      "supabase_admin",
    ),
  );
  assert.equal(response.questions.length, 200);
  const choices = response.questions.map(({ questionId, questionVersion }) => ({
    questionId,
    questionVersion,
    selectedAnswerIds: ["first"],
  }));
  const result = JSON.parse(
    callSql(
      actor +
        "select api.submit_quiz(" +
        attempt +
        "," +
        asJson(choices.map(({ questionVersion, ...selection }) => selection)) +
        ")",
      "supabase_admin",
    ),
  );
  assert.equal(result.correctAnswers, 200);
  const history = callSql(
    actor + "select api.get_quiz_attempt_detail(" + attempt + ")",
    "supabase_admin",
  );
  assert.ok(Buffer.byteLength(history, "utf8") < 2097152);
  assert.equal(JSON.parse(history).answers.length, 200);
  const guest = JSON.parse(
    callSql(
      "set role anon; select api.grade_quiz(" +
        asJson(choices) +
        "," +
        expected +
        ")",
      "supabase_admin",
    ),
  );
  assert.equal(guest.correctAnswers, 200);
  const old = state().questions.find(({ id }) => id === "test-question");
  const coordinated = put("positive-archive", [
    { question: { ...old, status: "archived" } },
    { question: bankQuestion({ id: "replacement-question" }) },
  ]);
  const archiveArgs = ["--questions", coordinated];
  invoke(cmd("bank", "--dry-run", "archive-ok", archiveArgs));
  assert.equal(
    readPlan("archive-ok").rows.find(({ id }) => id === "test-question").action,
    "ARCHIVE",
  );
  assert.equal(
    invoke(cmd("bank", "--apply", "archive-ok", archiveArgs)).state
      .questionBankRevision,
    "4",
  );
  assert.equal(
    state().questions.filter(({ status }) => status === "published").length,
    200,
  );
  assert.equal(
    state().questions.find(({ id }) => id === "test-question").status,
    "archived",
  );
  assert.equal(
    JSON.parse(
      callSql(
        actor + "select api.get_quiz_attempt_detail(" + attempt + ")",
        "supabase_admin",
      ),
    ).answers.length,
    200,
  );
  const illegal = put("known-not-draft", [
    { question: { ...old, status: "draft" } },
  ]);
  invoke(
    cmd("bank", "--dry-run", "known-not-draft", ["--questions", illegal]),
    { failure: /cannot return to draft/iu },
  );
  console.log(
    "PASS direct loopback read-only plan, SHA/intent binding, late rollback, stale conflict, bank-only timestamps, explicit archive/history, and 200-question Account assignment/submit/history and Guest grade.",
  );
  console.log(
    "PASS measured lesson/module upper bound " +
      canCreate.validation.maxModuleBytes +
      " bytes; original retained Account history " +
      Buffer.byteLength(history, "utf8") +
      " bytes.",
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
