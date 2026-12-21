import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { withCommittedQuestionBank } from "../../../scripts/content/question-bank-git-source.mjs";
import { readQuestionBankSource } from "../../../scripts/content/question-bank-source.mjs";
import { publishAutomatically } from "../../../scripts/content/publish-automatic.mjs";

const baseline =
  "aa9aaf56bd5fbd16e1a6b154d8a09c9dadeb4b03c97317da4598ddc92236e7a5";
const candidate = "ba683ca275ab333a0833b620feaef912dc716381";
const nextDigest =
  "2eec31fdc6c18194725042018693689046e3f44d3a21c10809ec798fa3a80814";
const moduleId = "foundation-f01";
const lessonId = "foundation-f01-testware-traceability";
const questionId = "f01-06-q04";
const changed = [
  "f01-02-q04",
  "f01-03-q08",
  "f01-03-q12",
  "f01-04-q11",
  "f01-05-q04",
  "f01-05-q10",
  questionId,
];

// Called only from the isolated bank smoke after its real baseline import.
// Keep the general mixed-transaction smoke after F01 leaves this baseline.
export async function rehearseF01Update({ query, sql, target }) {
  assert.equal(process.env.TESTERLAB_DISPOSABLE_BANK_CI, "1");
  assert.match(target, /^local:\d+\/(?:testerlab_bank_ci|postgres)$/u);
  const current = await query("snapshot");
  assert.equal(
    current.state.contentDigest,
    baseline,
    "Exact F01 v1 baseline required",
  );
  const git = (args) =>
    execFileSync("git", args, {
      timeout: 30_000,
      maxBuffer: 8 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
  if (
    spawnSync("git", ["cat-file", "-e", candidate + "^{commit}"]).status !== 0
  )
    git([
      "fetch",
      "--no-tags",
      "https://github.com/dnk22/tester-roadmap.git",
      candidate,
    ]);
  assert.equal(git(["rev-parse", candidate]).toString().trim(), candidate);
  const source = await withCommittedQuestionBank(candidate, git, (root) =>
    readQuestionBankSource(root, candidate),
  );
  assert.equal(source.manifest.contentDigest, nextDigest);
  const active = current.questions.find((row) => row.id === questionId);
  const updated = source.questions.find((row) => row.id === questionId);
  assert.equal(active.version, 1);
  assert.equal(updated.version, 2);
  assert.equal(
    source.questions.filter(
      (row) =>
        row.status === "published" &&
        source.manifest.lessons.some(
          (lesson) =>
            lesson.id === row.lessonId && lesson.moduleId === moduleId,
        ),
    ).length,
    79,
  );

  const uid = "00000000-0000-4000-8000-000000049910";
  const otherUid = "00000000-0000-4000-8000-000000049916";
  const historical = "00000000-0000-4000-8000-000000049911";
  const pending = "00000000-0000-4000-8000-000000049912";
  const fresh = "00000000-0000-4000-8000-000000049913";
  const reopen = "00000000-0000-4000-8000-000000049914";
  const literal = (value) => "'" + String(value).replaceAll("'", "''") + "'";
  const json = (value) => literal(JSON.stringify(value)) + "::jsonb";
  const account = (statement, owner = uid) =>
    JSON.parse(
      sql(
        "set request.jwt.claims = " +
          literal(JSON.stringify({ sub: owner, role: "authenticated" })) +
          "; set role authenticated; select " +
          statement +
          ";",
      ),
    );
  const guest = (statement) =>
    JSON.parse(sql("set role anon; select " + statement + ";"));
  const assignment = (id) =>
    account(
      "api.create_quiz_assignment(" +
        literal(id) +
        "," +
        json({
          purpose: "CUSTOM_QUIZ",
          scope: { scopeType: "LESSON", scopeId: lessonId },
          mode: "BOOKMARKED",
          count: "ALL",
        }) +
        ")",
    );
  const submit = (id) =>
    account(
      "api.submit_quiz(" +
        literal(id) +
        "," +
        json([{ questionId, selectedAnswerIds: active.correctAnswers }]) +
        ")",
    );
  const summary = (digest) =>
    account(`api.get_progress_summary('MODULE','${moduleId}',1,'${digest}')`);
  const grading = (row) =>
    "api.grade_quiz(" +
    json([
      {
        questionId,
        questionVersion: row.version,
        selectedAnswerIds: row.correctAnswers,
      },
    ]) +
    ")";
  const oldDigest = current.state.contentDigest;
  const otherLesson = current.manifest.lessons.find(
    (lesson) => lesson.moduleId !== moduleId && lesson.status === "published",
  ).id;
  const otherStatus = (digest) =>
    account(
      `api.get_lesson_status_map(array['${lessonId}',${literal(otherLesson)}],1,'${digest}')`,
      otherUid,
    );
  sql(`insert into auth.users(id) values ('${uid}'),('${otherUid}');
    insert into platform.lesson_progress(user_id,lesson_id) values ('${otherUid}','${lessonId}');
    insert into platform.lesson_progress(user_id,lesson_id,status,completed_at)
      select '${uid}',id,'COMPLETED',now() from platform.content_lessons where module_id='${moduleId}';
    insert into platform.module_quiz_passes(user_id,module_id,assessment_version,passed_at,attempt_id)
      select '${uid}',module_id,version,now(),'${historical}' from platform.assessment_definitions
      where module_id='${moduleId}' and purpose='MODULE_QUIZ';`);
  assert.equal(
    account(
      `api.set_bookmark('${reopen}','QUESTION','${questionId}',true,1,'${oldDigest}')`,
    ).bookmarked,
    true,
  );
  assert.equal(assignment(historical).questions[0].questionId, questionId);
  const firstResult = submit(historical);
  assert.equal(firstResult.score, 100);
  const historicalSnapshot = () =>
    sql(
      `select to_jsonb(answer) from platform.quiz_attempt_answers answer where attempt_id='${historical}';`,
    );
  const oldHistory = historicalSnapshot();
  assert.ok(oldHistory, "Historical answer snapshot exists");
  assert.equal(otherStatus(oldDigest)[lessonId], "IN_PROGRESS");
  const pendingBefore = assignment(pending);
  assert.equal(pendingBefore.questions[0].questionVersion, 1);
  const oldSummary = summary(oldDigest);
  assert.equal(oldSummary.learning.completedModules, 1);
  assert.equal(oldSummary.quiz.currentCorrectQuestions, 1);
  assert.equal(guest(grading(active)).correctAnswers, 1);

  const input = {
    ...source,
    target,
    sourceRevision: candidate,
    previous: { manifest: current.manifest, questions: current.questions },
    query,
    verifySource() {},
  };
  const plan = await publishAutomatically({ ...input, dryRun: true });
  assert.deepEqual(plan.updated, { lessons: [lessonId], questions: changed });
  assert.ok(Object.values(plan.inserted).every((count) => count === 0));
  assert.equal(plan.beforeContentDigest, oldDigest);
  assert.equal(plan.contentDigest, nextDigest);
  assert.equal((await query("snapshot")).fingerprint, current.fingerprint);
  const after = await publishAutomatically({
    ...input,
    dryRun: false,
    expectedPlan: plan.planFingerprint,
  });
  assert.equal(after.status, "APPLIED");
  assert.equal(after.lane, "existing-module");
  assert.equal(
    after.plannedRevision,
    (BigInt(current.state.questionBankRevision) + 1n).toString(),
  );
  assert.equal(
    (await publishAutomatically({ ...input, dryRun: true })).status,
    "NO_CHANGE",
  );

  assert.throws(
    () => summary(oldDigest),
    (error) => String(error.stderr).includes("CONTENT_NOT_READY"),
  );
  const newSummary = summary(nextDigest);
  assert.deepEqual(newSummary.learning, oldSummary.learning);
  assert.equal(newSummary.quiz.publishedQuestions, 79);
  assert.equal(newSummary.quiz.needsReviewQuestions, 1);
  assert.equal(newSummary.quiz.totalAnswers, oldSummary.quiz.totalAnswers);
  assert.equal(
    account(
      `api.open_lesson('${lessonId}','00000000-0000-4000-8000-000000049915',1,'${nextDigest}')`,
    ).status,
    "COMPLETED",
  );
  assert.equal(otherStatus(nextDigest)[lessonId], "IN_PROGRESS");
  assert.equal(
    account(
      `api.open_lesson(${literal(otherLesson)},'00000000-0000-4000-8000-000000049917',1,'${nextDigest}')`,
      otherUid,
    ).status,
    "IN_PROGRESS",
  );
  assert.equal(otherStatus(nextDigest)[otherLesson], "IN_PROGRESS");
  assert.equal(submit(historical).status, "ALREADY_PROCESSED");
  assert.ok(
    historicalSnapshot() === oldHistory,
    "Historical answer snapshot remains unchanged",
  );
  assert.equal(
    summary(nextDigest).quiz.totalAnswers,
    oldSummary.quiz.totalAnswers,
  );
  assert.ok(
    JSON.stringify(account(`api.get_quiz_assignment('${pending}')`)) ===
      JSON.stringify(pendingBefore),
    "Owned pending assignment remains pinned",
  );
  const pendingResult = submit(pending);
  assert.equal(pendingResult.score, 100);
  assert.equal(pendingResult.questionResults[0].questionVersion, 1);
  assert.equal(assignment(fresh).questions[0].questionVersion, 2);
  assert.throws(
    () => guest(grading(active)),
    (error) => String(error.stderr).includes("CONTENT_VERSION_MISMATCH"),
  );
  assert.equal(guest(grading(updated)).correctAnswers, 1);
  console.log(
    "PASS exact F01 #85: one lesson/seven questions, Account completion/quiz replay retained, stale Guest version rejected, current Guest grade valid",
  );
}
