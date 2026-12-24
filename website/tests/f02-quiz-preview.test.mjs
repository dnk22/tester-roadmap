import assert from "node:assert/strict";
import test from "node:test";
import { finishQuizCapture } from "./fixtures/lesson-quality/quiz-preview.mjs";
import {
  createPreviewRpc,
  fixtureReleaseSource,
  moduleId,
  previewApplicable,
  takingQuestion,
} from "./fixtures/lesson-quality/quiz-preview-source.mjs";

const lessonId = "foundation-f02-sample";
const source = `---\nkind: lesson\nid: ${lessonId}\nmoduleId: ${moduleId}\nstatus: "draft"\n---\n\nExample text.\nstatus: "draft"\n`;
const scope = { scopeType: "MODULE", scopeId: moduleId };
const options = [
  { id: "a", content: "First choice" },
  { id: "b", content: "Second choice" },
];
const question = {
  id: "f02-fixture-q01",
  lessonId,
  type: "SINGLE_CHOICE",
  difficulty: "beginner",
  version: 1,
  status: "draft",
  content: "A question with a concrete scenario.",
  options,
  correctAnswers: ["b"],
  explanation: "Only included after submission.",
  references: [],
  translations: {
    en: {
      translatedFromVersion: 1,
      content: "English question",
      options,
      explanation: "English explanation remains withheld too.",
      references: [],
    },
  },
};
const args = {
  p_assessment: { purpose: "MODULE_QUIZ", scopeId: moduleId, version: 1 },
  p_questions: [
    {
      questionId: question.id,
      questionVersion: 1,
      selectedAnswerIds: ["a"],
    },
  ],
};
const serve = () =>
  createPreviewRpc({
    questions: [question, { ...question, id: "f02-fixture-q02" }],
    selections: [{ ...question, selectedAnswerIds: ["a"] }],
    lessonIds: [lessonId],
    assessment: { purpose: "MODULE_QUIZ", moduleId, version: 1, count: 1 },
  });

test("preview is scoped to F02 Draft, with a frontmatter-only disposable projection", () => {
  assert.equal(previewApplicable([{ lesson: { source } }]), true);
  assert.equal(
    previewApplicable([
      {
        lesson: {
          source: source.replace(
            `moduleId: ${moduleId}`,
            "moduleId: other-module",
          ),
        },
      },
    ]),
    false,
  );
  assert.equal(previewApplicable([]), false);
  const projected = fixtureReleaseSource(source, lessonId);
  assert.equal(
    projected,
    source.replace('status: "draft"', 'status: "published"'),
  );
  assert.throws(() => fixtureReleaseSource(source, "another-lesson"));
  assert.throws(() => fixtureReleaseSource(projected, lessonId));
});

test("prompt DTO allowlist excludes grading fields at base, translated and option levels", () => {
  const unexpected = {
    ...question,
    arbitrary: "cannot leak",
    options: [{ ...options[0], isCorrect: false }, options[1]],
  };
  const expected = {
    content: question.content,
    options,
    type: question.type,
    id: question.id,
    lessonId,
    version: 1,
    difficulty: "beginner",
    translations: {
      en: {
        ...Object.fromEntries(
          ["content", "translatedFromVersion", "options"].map((key) => [
            key,
            question.translations.en[key],
          ]),
        ),
      },
    },
  };
  assert.deepEqual(takingQuestion(unexpected), expected);
  assert.deepEqual(
    takingQuestion({ ...question, translations: null }).translations,
    null,
  );
});

function page(rpc, p_cursor) {
  return rpc.answer("get_published_questions", {
    p_scope: scope,
    p_cursor,
    p_limit: 1,
  });
}
test("fixture pagination and grade RPC fail closed outside the candidate scope and before submit", () => {
  const rpc = serve();
  assert.throws(() =>
    rpc.answer("get_question_bank_summary", {
      p_scope: { scopeType: "MODULE", scopeId: "foreign-module" },
    }),
  );
  assert.throws(() => rpc.answer("get_content_registry_state", {}));
  assert.throws(() => page(rpc, null));
  assert.throws(() => rpc.answer("grade_quiz", args));
  const summary = rpc.answer("get_question_bank_summary", { p_scope: scope });
  assert.deepEqual(summary.assessment, {
    version: 1,
    questionCount: 1,
    lessonIds: [lessonId],
  });
  const first = page(rpc, null);
  assert.deepEqual(first.questions, [takingQuestion(question)]);
  assert.throws(() => rpc.allowSubmit());
  assert.throws(() =>
    page(rpc, { ...first.nextCursor, questionBankRevision: "2" }),
  );
  const second = page(rpc, first.nextCursor);
  assert.equal(second.nextCursor, null);
  assert.deepEqual(
    second.questions.map(({ id }) => id),
    ["f02-fixture-q02"],
  );
  assert.throws(() => rpc.answer("grade_quiz", args));
  rpc.allowSubmit();
  assert.throws(() =>
    rpc.answer("grade_quiz", {
      ...args,
      p_questions: [{ ...args.p_questions[0], questionVersion: 2 }],
    }),
  );
  assert.throws(() =>
    rpc.answer("grade_quiz", {
      ...args,
      p_questions: [{ ...args.p_questions[0], questionId: "forged-question" }],
    }),
  );
  const grade = rpc.answer("grade_quiz", args);
  assert.equal(grade.score, 0);
  assert.equal(grade.correctAnswers, 0);
  assert.equal(grade.incorrectAnswers, 1);
  assert.equal(grade.questionResults[0].explanation, question.explanation);
  assert.deepEqual(grade.questionResults[0].correctAnswerIds, ["b"]);
  assert.deepEqual(rpc.calls, { summary: 1, bank: 2, grade: 1 });
  assert.throws(() => rpc.answer("grade_quiz", args));
  assert.throws(() => page(rpc, second.nextCursor));
});

test("capture finalization attempts every release and fails closed without raw diagnostics", async () => {
  const cases = [
    [],
    ["browser"],
    ["server"],
    ["fixture"],
    ["browser", "server", "fixture"],
  ];
  for (const failing of cases) {
    const state = { result: "FAIL", phase: "browser" };
    const attempted = [];
    const releases = ["browser", "server", "fixture"].map((resource) => [
      resource,
      async () => {
        // PASS cannot be reached before the last resource is released.
        assert.equal(state.result, "FAIL");
        attempted.push(resource);
        if (failing.includes(resource))
          throw new Error("private cleanup detail");
      },
    ]);
    await finishQuizCapture(state, true, releases);
    assert.deepEqual(attempted, ["browser", "server", "fixture"]);
    assert.equal(state.result, failing.length ? "FAIL" : "PASS");
    assert.equal(state.phase, failing.length ? "cleanup" : "browser");
    assert.deepEqual(
      state.cleanupFailures,
      failing.length ? failing : undefined,
    );
    assert.ok(!JSON.stringify(state).includes("private cleanup detail"));
  }
});

test("failed journey stays FAIL and a context-close rejection cannot become PASS", async () => {
  const incomplete = { result: "FAIL", phase: "answer" };
  let closed = false;
  await finishQuizCapture(incomplete, false, [
    [
      "context",
      () => {
        closed = true;
      },
    ],
  ]);
  assert.ok(closed);
  assert.deepEqual(incomplete, { result: "FAIL", phase: "answer" });
  const observed = { result: "FAIL", phase: "review" };
  await finishQuizCapture(observed, true, [
    [
      "context",
      () => {
        throw new Error("private context detail");
      },
    ],
  ]);
  assert.deepEqual(observed, {
    result: "FAIL",
    phase: "cleanup",
    cleanupFailures: ["context"],
  });
});
