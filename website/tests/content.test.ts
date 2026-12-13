import assert from "node:assert/strict";
import test from "node:test";
import { LEVELS, PHASES } from "../src/config/curriculum.ts";
import {
  lessonExtension,
  questionSchema,
  questionSetSchema,
  type LessonData,
  type Practice,
  type Question,
  type QuestionSet,
} from "../src/utils/contentSchemas.ts";
import {
  practiceHref,
  reviewHref,
  validateRelationships,
} from "./fixtures/historical-v1/content/validateRelationships.ts";

const lesson: LessonData = {
  lessonId: "demo-example",
  phaseId: "phase-01",
  order: 1,
  status: "demo",
  draft: false,
  title: "Demo",
  description: "Fixture",
  references: [],
};
const question: Question = {
  id: "demo-q1",
  type: "single-choice",
  question: "Fixture?",
  explanation: "Fixture.",
  options: [
    { id: "a", text: "A" },
    { id: "b", text: "B" },
  ],
  correctAnswers: ["a"],
};
const set: QuestionSet = {
  id: "demo-set",
  slug: "demo",
  title: "Demo set",
  lessonId: lesson.lessonId,
  status: "demo",
  questions: [question],
};
const practice: Practice = {
  id: "demo-lab",
  slug: "demo",
  title: "Demo practice",
  description: "Fixture",
  phaseId: "phase-01",
  lessonIds: [lesson.lessonId],
  type: "simulator",
  componentKey: "fixture",
  status: "demo",
  requirement: "Fixture",
  task: "Fixture",
};

function validInput() {
  return {
    levels: LEVELS,
    phases: PHASES,
    lessons: [
      { source: "learn/demo.mdx", data: { ...lesson }, href: "/learn/demo/" },
    ],
    questionSets: [{ source: "demo-set.json", data: { ...set } }],
    practices: [{ source: "demo-lab.json", data: { ...practice } }],
    componentKeys: ["fixture"],
  };
}

test("registry contains the approved five levels and twelve stable phases", () => {
  assert.deepEqual(
    LEVELS.map(({ id }) => id),
    ["level-01", "level-02", "level-03", "level-04", "level-05"],
  );
  assert.deepEqual(
    PHASES.map(({ id, levelId }) => [id, levelId]),
    [
      ["phase-01", "level-01"],
      ["phase-02", "level-01"],
      ["phase-03", "level-02"],
      ["phase-04", "level-02"],
      ["phase-05", "level-03"],
      ["phase-06", "level-03"],
      ["phase-07", "level-03"],
      ["phase-08", "level-04"],
      ["phase-09", "level-04"],
      ["phase-10", "level-04"],
      ["phase-11", "level-05"],
      ["phase-12", "level-05"],
    ],
  );
  assert.ok(PHASES.every(({ status }) => status === "planned"));
});

test("valid schemas and relationships, with metadata not required on non-lesson pages", () => {
  assert.ok(lessonExtension.safeParse({}).success);
  assert.ok(lessonExtension.safeParse(lesson).success);
  assert.ok(questionSetSchema.safeParse(set).success);
  assert.deepEqual(validateRelationships(validInput()), []);
  assert.equal(reviewHref(set, "phase-01"), "/review/demo/");
  assert.equal(practiceHref(practice), "/practice/demo/");
});

test("partial lesson metadata and untrusted link schemes fail schema", () => {
  const partial = lessonExtension.safeParse({ lessonId: "demo-example" });
  assert.ok(!partial.success);
  assert.ok(partial.error.issues.some(({ path }) => path[0] === "phaseId"));
  const unsafe = lessonExtension.safeParse({
    references: [
      {
        title: "Bad",
        url: "javascript:alert(1)",
        type: "article",
        provider: "Fixture",
        language: "en",
        access: "free",
        importance: "optional",
      },
    ],
  });
  assert.ok(!unsafe.success);
});

test("answer shape, duplicate options and dangling answer ID fail schema", () => {
  const result = questionSchema.safeParse({
    ...question,
    options: [question.options[0], question.options[0]],
    correctAnswers: ["unknown", "unknown"],
  });
  assert.ok(!result.success);
  const fields = result.error.issues.map(({ path }) => path.join("."));
  assert.deepEqual(fields, [
    "options.1.id",
    "correctAnswers.0",
    "correctAnswers.1",
    "correctAnswers",
  ]);
  assert.ok(
    !questionSchema.safeParse({ ...question, type: "true-false" }).success,
  );
  assert.ok(
    !questionSetSchema.safeParse({ ...set, phaseId: "phase-01" }).success,
  );
});

test("duplicate IDs and routes fail across authored entries", () => {
  const input = validInput();
  input.questionSets.push({
    source: "other.json",
    data: { ...set, id: "demo-another" },
  });
  input.lessons.push({
    source: "other.mdx",
    data: { ...lesson },
    href: "/learn/demo/",
  });
  const issues = validateRelationships(input).join("\n");
  assert.match(issues, /other\.json .*questions\[0\]\.id: duplicate "demo-q1"/);
  assert.match(issues, /other\.json .*slug: duplicate "\/review\/demo\/"/);
  assert.match(issues, /other\.mdx .*lessonId: duplicate "demo-example"/);
});

test("missing relationships, planned targets and lab keys fail with source fields", () => {
  const input = validInput();
  input.practices[0].data = {
    ...practice,
    componentKey: "missing",
    phaseId: "phase-92",
    lessonIds: ["demo-not-found"],
  };
  input.lessons[0].data = { ...lesson, status: "planned", draft: true };
  const issues = validateRelationships(input).join("\n");
  assert.match(issues, /demo-lab\.json .*phaseId: unknown phase "phase-92"/);
  assert.match(
    issues,
    /demo-lab\.json .*lessonIds\[0\]: unknown lesson "demo-not-found"/,
  );
  assert.match(
    issues,
    /demo-lab\.json .*componentKey: unregistered key "missing"/,
  );
  assert.match(
    issues,
    /demo-set\.json .*lessonId: lesson "demo-example" is not available/,
  );
});
