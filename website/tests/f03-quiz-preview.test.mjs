import assert from "node:assert/strict";
import test from "node:test";
import {
  buildQuizPreviewSource,
  createPreviewRpc,
  takingQuestion,
} from "./fixtures/lesson-quality/quiz-preview-source.mjs";

const moduleId = "foundation-f03";
const routes = "website/src/content/docs/learn/foundation/static-testing/";
const bankRoot = "question-bank/foundation/f03/";
const assessmentPath = `website/src/content/assessments/${moduleId}-module-quiz.json`;
const assessment = { purpose: "MODULE_QUIZ", moduleId, version: 1, count: 10 };
const scope = { scopeType: "MODULE", scopeId: moduleId };

function authoredFixture() {
  const paths = new Map([
    [assessmentPath, JSON.stringify(assessment)],
    [
      routes + "_index.mdx",
      `---\nkind: module\nid: ${moduleId}\nstatus: "draft"\n---\n\nOverview.\n`,
    ],
  ]);
  const lessonIds = Array.from(
    { length: 6 },
    (_, index) => `${moduleId}-lesson-${index + 1}`,
  );
  const lessons = new Map();
  const overviews = new Map(
    ["vi", "en"].map((locale) => [
      `${moduleId}:${locale}`,
      {
        path: `${locale === "en" ? "/en" : ""}/learn/foundation/static-testing/`,
        status: "draft",
        lessons: [],
      },
    ]),
  );
  const parents = new Map();
  const questions = [];
  for (const [index, lessonId] of lessonIds.entries()) {
    paths.set(
      routes + `_lesson-${index + 1}.mdx`,
      `---\nkind: lesson\nid: ${lessonId}\nmoduleId: ${moduleId}\nstatus: "draft"\n---\n\nLesson.\n`,
    );
    parents.set(lessonId, { moduleId });
    lessons.set(
      `${lessonId}:vi`,
      ["vi", "en"].map((shellLocale) => {
        const module = overviews.get(`${moduleId}:${shellLocale}`);
        const path = module.path + `lesson-${index + 1}/`;
        module.lessons.push({ path, title: `Lesson ${index + 1}` });
        return { shellLocale, path };
      }),
    );
    const rows = Array.from({ length: index < 4 ? 11 : 10 }, (_, number) => ({
      id: `f03-${index + 1}-q${String(number + 1).padStart(2, "0")}`,
      lessonId,
      type: "SINGLE_CHOICE",
      difficulty: "beginner",
      version: 1,
      status: "draft",
      content: "Fixture prompt for isolated screenshot transport.",
      options: [
        { id: "a", content: "An incorrect choice" },
        { id: "b", content: "The correct choice" },
      ],
      correctAnswers: ["b"],
      explanation: "Post-submit explanation only.",
      references: [],
      translations: null,
    }));
    questions.push(...rows);
    paths.set(
      bankRoot + `lesson-${index + 1}.json`,
      JSON.stringify(rows.map((question) => ({ question }))),
    );
  }
  const plan = { lessons, overviews };
  const bank = {
    manifest: { modules: [], lessons: [], assessments: [] },
    questions,
    parents,
  };
  const reader = {
    paths: (candidate, prefix) => {
      assert.equal(candidate, "candidate");
      return [...paths.keys()].filter((path) => path.startsWith(prefix));
    },
    read: (candidate, path) => {
      assert.equal(candidate, "candidate");
      assert.ok(paths.has(path), path);
      return paths.get(path);
    },
  };
  return {
    build: (options = {}) =>
      buildQuizPreviewSource(reader, "candidate", bank, plan, {
        moduleId,
        ...options,
      }),
    bank,
    paths,
  };
}

test("F03 preview reads exact Draft-only source, scopes chapter links and grades exactly once", () => {
  const { build, bank } = authoredFixture();
  const data = build();
  assert.deepEqual(data.assessment, assessment);
  assert.deepEqual(data.questions, bank.questions);
  assert.equal(data.questions.length, 64);
  assert.equal(data.documents.length, 7);
  assert.equal(data.sources.length, 7);
  assert.equal(data.selections.length, 10);
  assert.equal(
    data.siteLessons.vi.chapter,
    "/learn/foundation/static-testing/quiz/",
  );
  assert.equal(
    data.siteLessons.en.chapter,
    "/en/learn/foundation/static-testing/quiz/",
  );
  assert.ok(
    data.siteLessons.en.links.every(({ path }) =>
      path.startsWith("/en/learn/foundation/static-testing/"),
    ),
  );
  const rpc = createPreviewRpc(data);
  const args = {
    p_assessment: { purpose: "MODULE_QUIZ", scopeId: moduleId, version: 1 },
    p_questions: data.selections.map(({ id, version, selectedAnswerIds }) => ({
      questionId: id,
      questionVersion: version,
      selectedAnswerIds,
    })),
  };
  assert.throws(() =>
    rpc.answer("get_question_bank_summary", {
      p_scope: { ...scope, scopeId: "foundation-f02" },
    }),
  );
  assert.equal(
    rpc.answer("get_question_bank_summary", { p_scope: scope }).total,
    64,
  );
  const page = rpc.answer("get_published_questions", {
    p_scope: scope,
    p_cursor: null,
    p_limit: 100,
  });
  assert.deepEqual(page.questions, data.questions.map(takingQuestion));
  assert.ok(
    page.questions.every(
      (row) => !("correctAnswers" in row) && !("explanation" in row),
    ),
  );
  assert.throws(() => rpc.answer("grade_quiz", args));
  rpc.allowSubmit();
  assert.throws(() =>
    rpc.answer("grade_quiz", {
      ...args,
      p_assessment: { ...args.p_assessment, scopeId: "foundation-f02" },
    }),
  );
  const grade = rpc.answer("grade_quiz", args);
  assert.deepEqual(
    [grade.correctAnswers, grade.incorrectAnswers, grade.score],
    [9, 1, 90],
  );
  assert.equal(grade.questionResults[0].isCorrect, false);
  assert.throws(() => rpc.answer("grade_quiz", args));
});

test("F03 rejects unknown profiles, Published capture, mismatched sources and changed assessment", () => {
  const { build, bank, paths } = authoredFixture();
  assert.throws(() => build({ moduleId: "foundation-f04" }), /not authorized/u);
  assert.throws(
    () => build({ sourceMode: "published-refinement" }),
    /Draft-only/u,
  );
  bank.manifest.modules.push({ id: moduleId, status: "published" });
  assert.throws(() => build());
  bank.manifest.modules.pop();
  const path = bankRoot + "lesson-1.json";
  const source = paths.get(path);
  paths.set(
    path,
    source.replace("Post-submit explanation only.", "Different bytes."),
  );
  assert.throws(() => build());
  paths.set(path, source);
  for (const changed of [
    { count: 9 },
    { version: 2 },
    { moduleId: "foundation-f02" },
  ]) {
    paths.set(assessmentPath, JSON.stringify({ ...assessment, ...changed }));
    assert.throws(() => build());
  }
  paths.set(assessmentPath, JSON.stringify(assessment));
  const document = routes + "_lesson-1.mdx";
  paths.set(
    document,
    paths.get(document).replace('status: "draft"', 'status: "published"'),
  );
  assert.throws(() => build(), /cannot mix/u);
});
