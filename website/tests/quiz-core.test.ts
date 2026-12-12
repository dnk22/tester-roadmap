import assert from "node:assert/strict";
import { test } from "node:test";
import { createContentRegistry } from "../src/features/content/contentRegistry.ts";
import { createQuizSnapshot } from "../src/features/quiz/core/quizAssignment.ts";
import type {
  AssignmentInputs,
  QuestionFacts,
  QuizSnapshot,
} from "../src/features/quiz/core/quizContracts.ts";
import { QuizCoreError } from "../src/features/quiz/core/quizErrors.ts";
import { gradeQuiz } from "../src/features/quiz/core/quizGrading.ts";
import {
  createQuizRequestSchema,
  MAX_QUIZ_QUESTIONS,
  QUIZ_VALIDITY_MS,
  type CreateQuizRequest,
  type QuizQuestion,
  type QuizScope,
} from "../src/features/quiz/core/quizSchemas.ts";

const attemptId = "40000000-0000-4000-8000-000000000001";
const now = Date.parse("2026-12-13T00:00:00.000Z");

function metadata(
  kind: string,
  id: string,
  order: number,
  rest: Record<string, unknown> = {},
) {
  return {
    source: id + ".mdx",
    data: {
      kind,
      id,
      slug: id,
      order,
      title: id,
      description: id,
      status: "published",
      ...rest,
    },
  };
}

const registry = createContentRegistry([
  metadata("domain", "topic", 1, { group: "foundational-knowledge" }),
  metadata("domain", "other-topic", 2, { group: "foundational-knowledge" }),
  metadata("module", "chapter", 1, { domainId: "topic" }),
  metadata("module", "empty-chapter", 2, { domainId: "topic" }),
  metadata("module", "other-chapter", 1, { domainId: "other-topic" }),
  metadata("lesson", "alpha", 1, { moduleId: "chapter", version: 1 }),
  metadata("lesson", "beta", 2, { moduleId: "chapter", version: 1 }),
  metadata("lesson", "gamma", 3, { moduleId: "chapter", version: 1 }),
  metadata("lesson", "hidden-lesson", 4, {
    moduleId: "chapter",
    version: 1,
    status: "draft",
  }),
  metadata("lesson", "other-lesson", 1, {
    moduleId: "other-chapter",
    version: 1,
  }),
]);

const question = (
  id: string,
  lessonId: string,
  overrides: Partial<QuizQuestion> = {},
): QuizQuestion => ({
  id,
  lessonId,
  type: "SINGLE_CHOICE",
  content: "Read the synthetic question " + id + ".",
  options: [
    { id: "one", content: "First option" },
    { id: "two", content: "Second option" },
    { id: "three", content: "Third option" },
  ],
  correctAnswers: ["one"],
  explanation: "Synthetic explanation for " + id + ".",
  difficulty: "beginner",
  references: [],
  status: "published",
  version: 2,
  ...overrides,
});
const bank = [
  ...Array.from({ length: 6 }, (_, i) => question("q-alpha-" + i, "alpha")),
  ...Array.from({ length: 4 }, (_, i) => question("q-beta-" + i, "beta")),
  ...Array.from({ length: 2 }, (_, i) => question("q-gamma-" + i, "gamma")),
  question("q-other", "other-lesson"),
  question("q-hidden-parent", "hidden-lesson"),
  question("q-missing-parent", "unknown-lesson"),
  question("q-draft", "alpha", { status: "draft" }),
  question("q-archived", "beta", { status: "archived" }),
];
const inputs = (
  overrides: Partial<AssignmentInputs> = {},
): AssignmentInputs => ({
  registry,
  questions: bank,
  now,
  random: () => 0,
  ...overrides,
});
const lesson = {
  purpose: "LESSON_QUIZ",
  lessonId: "alpha",
  attemptId,
} as const;
const chapter = {
  purpose: "MODULE_QUIZ",
  moduleId: "chapter",
  attemptId,
} as const;
const scope: QuizScope = { scopeType: "GLOBAL", scopeId: "global" };
const custom = {
  purpose: "CUSTOM_QUIZ",
  scope,
  mode: "ALL",
  count: "ALL",
  attemptId,
} satisfies CreateQuizRequest;
const lessonAssessment = {
  purpose: "LESSON_QUIZ",
  lessonId: "alpha",
  version: 7,
} as const;
const moduleAssessment = {
  purpose: "MODULE_QUIZ",
  moduleId: "chapter",
  version: 3,
} as const;

function lessonInputs(
  count?: number,
  overrides: Partial<AssignmentInputs> = {},
) {
  return inputs({
    assessment: {
      purpose: lessonAssessment.purpose,
      lessonId: lessonAssessment.lessonId,
      version: lessonAssessment.version,
      count,
    },
    ...overrides,
  });
}

function chapterInputs(
  count?: number,
  overrides: Partial<AssignmentInputs> = {},
) {
  return inputs({
    assessment: {
      purpose: moduleAssessment.purpose,
      moduleId: moduleAssessment.moduleId,
      version: moduleAssessment.version,
      count,
    },
    ...overrides,
  });
}

function checkError(fn: () => unknown, code: QuizCoreError["code"]) {
  assert.throws(
    fn,
    (error) => error instanceof QuizCoreError && error.code === code,
  );
}

function assignmentIds(snapshot: QuizSnapshot) {
  return snapshot.assignment.questions.map(({ questionId }) => questionId);
}

function submit(snapshot: QuizSnapshot, selections: string[][]) {
  return {
    attemptId: snapshot.assignment.attemptId,
    answers: snapshot.assignment.questions.map(({ questionId }, index) => ({
      questionId,
      selectedAnswerIds: selections[index] ?? ["one"],
    })),
  };
}

test("accepts distinct designated requests and supported Custom presets or All", () => {
  assert.equal(createQuizRequestSchema.safeParse(lesson).success, true);
  assert.equal(createQuizRequestSchema.safeParse(chapter).success, true);
  for (const count of [5, 10, 20, 30, 50, "ALL"])
    assert.equal(
      createQuizRequestSchema.safeParse({ ...custom, mode: "RANDOM", count })
        .success,
      true,
    );
});

test("rejects invalid IDs and purpose/scope/mode/count combinations or client overrides", () => {
  for (const request of [
    { ...lesson, attemptId: "not-an-attempt" },
    { ...lesson, lessonId: "has spaces" },
    { ...lesson, count: 10 },
    { ...chapter, mode: "ALL" },
    { ...custom, purpose: "UNKNOWN" },
    { ...custom, scope: { scopeType: "GLOBAL", scopeId: "not-global" } },
    { ...custom, scope: { scopeType: "PHASE", scopeId: "chapter" } },
    { ...custom, mode: "UNSUPPORTED" },
    { ...custom, count: 5 },
    { ...custom, mode: "RANDOM", count: 4 },
    { ...custom, mode: "RANDOM", count: 201 },
  ])
    checkError(() => createQuizSnapshot(request, inputs()), "INVALID_REQUEST");
});

test("requires a matching designated assessment version, with validated configured count", () => {
  checkError(() => createQuizSnapshot(lesson, inputs()), "INVALID_ASSESSMENT");
  checkError(
    () => createQuizSnapshot(lesson, lessonInputs(0)),
    "INVALID_ASSESSMENT",
  );
  checkError(
    () => createQuizSnapshot(lesson, lessonInputs(201)),
    "INVALID_ASSESSMENT",
  );
  checkError(
    () =>
      createQuizSnapshot(
        lesson,
        lessonInputs(2, {
          assessment: { purpose: "LESSON_QUIZ", lessonId: "beta", version: 7 },
        }),
      ),
    "INVALID_ASSESSMENT",
  );
  checkError(
    () =>
      createQuizSnapshot(
        chapter,
        chapterInputs(2, {
          assessment: {
            purpose: "MODULE_QUIZ",
            moduleId: "chapter",
            version: 0,
          },
        }),
      ),
    "INVALID_ASSESSMENT",
  );
});

test("validates the current pool, question version, option IDs and answer integrity", () => {
  const sample = question("invalid-candidate", "alpha");
  for (const questions of [
    [sample, sample],
    [{ ...sample, id: "?" }],
    [{ ...sample, version: 0 }],
    [{ ...sample, options: [sample.options[0], sample.options[0]] }],
    [{ ...sample, options: [] }],
    [{ ...sample, correctAnswers: ["one", "two"] }],
    [{ ...sample, type: "MULTIPLE_CHOICE", correctAnswers: ["one", "one"] }],
    [{ ...sample, correctAnswers: ["not-an-option"] }],
    [{ ...sample, correctAnswers: [] }],
  ])
    checkError(
      () => createQuizSnapshot(custom, inputs({ questions })),
      "INVALID_QUESTION_POOL",
    );
});

test("scopes exclusively via published Content Foundation ancestry", () => {
  const global = assignmentIds(createQuizSnapshot(custom, inputs()));
  assert.equal(global.length, 13);
  assert.ok(global.includes("q-other"));
  for (const id of [
    "q-draft",
    "q-archived",
    "q-hidden-parent",
    "q-missing-parent",
  ])
    assert.ok(!global.includes(id));
  const domain = createQuizSnapshot(
    { ...custom, scope: { scopeType: "DOMAIN", scopeId: "topic" } },
    inputs(),
  );
  assert.equal(domain.assignment.questions.length, 12);
  assert.ok(!assignmentIds(domain).includes("q-other"));
  checkError(
    () =>
      createQuizSnapshot(
        { ...custom, scope: { scopeType: "LESSON", scopeId: "hidden-lesson" } },
        inputs(),
      ),
    "INVALID_SCOPE",
  );
});

test("samples a lesson without replacement, deterministically using injected randomness", () => {
  const data = lessonInputs(undefined, { random: () => 0.999 });
  const first = createQuizSnapshot(lesson, data);
  assert.equal(first.assignment.assessmentVersion, 7);
  assert.equal(first.assignment.mode, "RANDOM");
  assert.deepEqual(first.assignment.scope, {
    scopeType: "LESSON",
    scopeId: "alpha",
  });
  assert.equal(first.assignment.questions.length, 5);
  assert.equal(new Set(assignmentIds(first)).size, 5);
  assert.deepEqual(
    assignmentIds(first),
    assignmentIds(createQuizSnapshot(lesson, data)),
  );
  assert.notDeepEqual(
    assignmentIds(first),
    assignmentIds(createQuizSnapshot(lesson, lessonInputs())),
  );
  checkError(
    () => createQuizSnapshot(lesson, lessonInputs(7)),
    "INSUFFICIENT_QUESTIONS",
  );
  checkError(
    () => createQuizSnapshot(lesson, lessonInputs(1, { random: () => 1 })),
    "INVALID_RANDOM",
  );
});

test("chapter assessment covers every published lesson and raises effective count", () => {
  const defaulted = createQuizSnapshot(chapter, chapterInputs());
  assert.equal(defaulted.assignment.questions.length, 10);
  assert.equal(defaulted.assignment.assessmentVersion, 3);
  assert.equal(new Set(assignmentIds(defaulted)).size, 10);
  assert.deepEqual(
    defaulted.assignment.questions.slice(0, 3).map(({ lessonId }) => lessonId),
    ["alpha", "beta", "gamma"],
  );
  const minimum = createQuizSnapshot(chapter, chapterInputs(1));
  assert.equal(minimum.assignment.questions.length, 3);
  assert.deepEqual(
    minimum.assignment.questions.map(({ lessonId }) => lessonId),
    ["alpha", "beta", "gamma"],
  );
});

test("rejects chapter coverage holes, an empty chapter, or insufficient remainder", () => {
  checkError(
    () =>
      createQuizSnapshot(
        chapter,
        chapterInputs(1, {
          questions: bank.filter((q) => q.lessonId !== "gamma"),
        }),
      ),
    "MODULE_COVERAGE_MISSING",
  );
  checkError(
    () => createQuizSnapshot(chapter, chapterInputs(13)),
    "INSUFFICIENT_QUESTIONS",
  );
  checkError(
    () =>
      createQuizSnapshot(
        { ...chapter, moduleId: "empty-chapter" },
        chapterInputs(1, {
          assessment: {
            purpose: "MODULE_QUIZ",
            moduleId: "empty-chapter",
            version: 1,
          },
        }),
      ),
    "MODULE_COVERAGE_MISSING",
  );
});

test("five Custom modes use supplied eligibility and facts, not inferred versions", () => {
  const facts = new Map<string, QuestionFacts>([
    ["q-alpha-0", { lastResult: "CORRECT", bookmarked: true }],
    ["q-alpha-1", { lastResult: "INCORRECT" }],
    ["q-alpha-2", { bookmarked: true }],
  ]);
  const data = inputs({ facts, questions: bank.slice(0, 6) });
  const pick = (
    mode: typeof custom.mode | "UNANSWERED" | "INCORRECT" | "BOOKMARKED",
  ) => assignmentIds(createQuizSnapshot({ ...custom, mode }, data));
  assert.deepEqual(pick("BOOKMARKED"), ["q-alpha-0", "q-alpha-2"]);
  assert.deepEqual(pick("INCORRECT"), ["q-alpha-1"]);
  assert.deepEqual(pick("UNANSWERED"), [
    "q-alpha-2",
    "q-alpha-3",
    "q-alpha-4",
    "q-alpha-5",
  ]);
  assert.equal(pick("ALL").length, 6);
  assert.equal(
    createQuizSnapshot({ ...custom, mode: "RANDOM", count: 5 }, data).assignment
      .questions.length,
    5,
  );
  checkError(
    () => createQuizSnapshot({ ...custom, mode: "INCORRECT" }, inputs()),
    "MISSING_FACTS",
  );
  checkError(
    () => createQuizSnapshot({ ...custom, mode: "INCORRECT", count: 5 }, data),
    "INSUFFICIENT_QUESTIONS",
  );
});

test("accepts All through the cap and rejects larger sets without silent truncation", () => {
  const questions = Array.from({ length: MAX_QUIZ_QUESTIONS + 1 }, (_, i) =>
    question("bulk-" + i, "alpha"),
  );
  assert.equal(
    createQuizSnapshot(custom, inputs({ questions: questions.slice(0, -1) }))
      .assignment.questions.length,
    200,
  );
  checkError(
    () => createQuizSnapshot(custom, inputs({ questions })),
    "QUESTION_CAP_EXCEEDED",
  );
  checkError(
    () => createQuizSnapshot(custom, inputs({ questions: [] })),
    "INSUFFICIENT_QUESTIONS",
  );
  assert.equal(
    createQuizSnapshot(
      { ...custom, mode: "RANDOM", count: 50 },
      inputs({ questions }),
    ).assignment.questions.length,
    50,
  );
});

test("grades multiple choice by exact set, ignores answer order, and gives no partial credit", () => {
  const multi = question("multi", "alpha", {
    type: "MULTIPLE_CHOICE",
    correctAnswers: ["one", "two"],
  });
  const snapshot = createQuizSnapshot(
    custom,
    inputs({ questions: [multi, question("single", "alpha")] }),
  );
  const reversed = submit(snapshot, [["two", "one"], ["one"]]);
  reversed.answers.reverse();
  const fullyCorrect = gradeQuiz(snapshot, reversed, now + 1000);
  assert.equal(fullyCorrect.score, 100);
  assert.equal(fullyCorrect.passed, null);
  assert.deepEqual(
    fullyCorrect.questionResults.map((q) => q.questionId),
    ["multi", "single"],
  );
  assert.equal(
    gradeQuiz(snapshot, submit(snapshot, [["one"], ["two"]]), now).score,
    0,
  );
  assert.equal(
    gradeQuiz(
      snapshot,
      submit(snapshot, [["one", "two", "three"], ["one"]]),
      now,
    ).score,
    50,
  );
});

test("rejects incomplete, duplicate, foreign, empty, and unknown option submissions", () => {
  const snapshot = createQuizSnapshot(lesson, lessonInputs(2));
  const valid = submit(snapshot, [["one"], ["one"]]);
  for (const payload of [
    { ...valid, attemptId: "40000000-0000-4000-8000-000000000002" },
    { ...valid, score: 100 },
    { ...valid, answers: [] },
    { ...valid, answers: valid.answers.slice(0, 1) },
    { ...valid, answers: [valid.answers[0], valid.answers[0]] },
    {
      ...valid,
      answers: [
        { questionId: "not-assigned", selectedAnswerIds: ["one"] },
        valid.answers[1],
      ],
    },
    submit(snapshot, [["one", "one"], ["one"]]),
    submit(snapshot, [["bogus"], ["one"]]),
    submit(snapshot, [["one", "two"], ["one"]]),
    submit(snapshot, [[], ["one"]]),
  ])
    checkError(() => gradeQuiz(snapshot, payload, now), "INVALID_ANSWERS");
});

test("uses the exact 50% threshold without rounding and never passes Custom scope", () => {
  const even = createQuizSnapshot(lesson, lessonInputs(2));
  assert.equal(
    gradeQuiz(even, submit(even, [["one"], ["two"]]), now).passed,
    true,
  );
  const odd = createQuizSnapshot(lesson, lessonInputs(3));
  assert.equal(
    gradeQuiz(odd, submit(odd, [["one"], ["two"], ["two"]]), now).passed,
    false,
  );
  const passing = gradeQuiz(odd, submit(odd, [["one"], ["one"], ["two"]]), now);
  assert.equal(passing.passed, true);
  assert.equal(passing.score, 200 / 3);
  const customLesson = createQuizSnapshot(
    { ...custom, scope: { scopeType: "LESSON", scopeId: "alpha" } },
    inputs(),
  );
  assert.equal(
    gradeQuiz(customLesson, submit(customLesson, []), now).passed,
    null,
  );
});

test("grades the pinned original options/version and validates the exact seven-day boundary", () => {
  const original = question("q-pin", "alpha");
  const snapshot = createQuizSnapshot(
    custom,
    inputs({ questions: [original] }),
  );
  const assigned = snapshot.assignment.questions[0];
  const firstOption = original.options[0];
  assert.ok(assigned && firstOption);
  assert.ok(!("correctAnswerIds" in assigned));
  original.version = 3;
  firstOption.content = "Changed";
  original.correctAnswers = ["two"];
  const payload = submit(snapshot, [["one"]]);
  const result = gradeQuiz(snapshot, payload, now + QUIZ_VALIDITY_MS - 1);
  assert.equal(result.score, 100);
  assert.equal(result.questionResults[0]?.questionVersion, 2);
  assert.equal(
    snapshot.assignment.questions[0]?.options[0]?.content,
    "First option",
  );
  assert.deepEqual(result.questionResults[0]?.correctAnswerIds, ["one"]);
  checkError(
    () => gradeQuiz(snapshot, payload, now + QUIZ_VALIDITY_MS),
    "ASSIGNMENT_EXPIRED",
  );
  checkError(() => gradeQuiz(snapshot, payload, now - 1), "INVALID_TIME");
  checkError(() => gradeQuiz(snapshot, payload, NaN), "INVALID_TIME");
  checkError(
    () => gradeQuiz({ ...snapshot, grading: [] }, payload, now),
    "INVALID_SNAPSHOT",
  );
});

test("retains authored Markdown spacing in the pinned question and feedback", () => {
  const content = "    console.log('sample');\n";
  const explanation = "    expected result\n";
  const snapshot = createQuizSnapshot(
    custom,
    inputs({
      questions: [
        question("markdown-sample", "alpha", { content, explanation }),
      ],
    }),
  );
  assert.equal(snapshot.assignment.questions[0]?.content, content);
  assert.equal(
    gradeQuiz(snapshot, submit(snapshot, []), now).questionResults[0]
      ?.explanation,
    explanation,
  );
});

test("rejects a chapter whose mandatory coverage alone exceeds the cap", () => {
  const largeRegistry = createContentRegistry([
    metadata("domain", "topic", 1, { group: "foundational-knowledge" }),
    metadata("module", "chapter", 1, { domainId: "topic" }),
    ...Array.from({ length: MAX_QUIZ_QUESTIONS + 1 }, (_, index) =>
      metadata("lesson", "lesson-" + index, index + 1, {
        moduleId: "chapter",
        version: 1,
      }),
    ),
  ]);
  checkError(
    () =>
      createQuizSnapshot(
        chapter,
        chapterInputs(1, { registry: largeRegistry, questions: [] }),
      ),
    "QUESTION_CAP_EXCEEDED",
  );
});
