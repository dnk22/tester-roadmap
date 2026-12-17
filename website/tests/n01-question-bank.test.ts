import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readCanonicalSources } from "../scripts/content/canonical-input.mjs";
import { bankChangeSetSchema } from "../scripts/content/publication-plan.ts";
import { buildCanonicalSite } from "../src/features/content/canonicalSite.ts";
import { createPracticeEngineRegistry } from "../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../src/features/practice/registry/representativePracticeEngines.ts";
import { createQuizSnapshot } from "../src/features/quiz/core/quizAssignment.ts";
import { gradeQuiz } from "../src/features/quiz/core/quizGrading.ts";
import { designatedAssessmentSchema } from "../src/features/quiz/core/quizSchemas.ts";

const now = Date.parse("2026-12-13T00:00:00Z");
const attemptId = "8c12bd42-42eb-4f17-b2b2-ed54cc892a18";
const moduleId = "newbie-n01";
const bankDirectory = new URL(
  "../../question-bank/newbie/n01/",
  import.meta.url,
);

const sources = await readCanonicalSources(
  fileURLToPath(new URL("../src/", import.meta.url)),
);
const bankFiles = (await readdir(bankDirectory)).filter((file) =>
  file.endsWith(".json"),
);
const groups = await Promise.all(
  bankFiles.map(async (file) =>
    bankChangeSetSchema.parse(
      JSON.parse(await readFile(new URL(file, bankDirectory), "utf8")),
    ),
  ),
);
const bank = bankChangeSetSchema
  .parse(groups.flat())
  .map(({ question }) => question);
const assessments = sources.assessments.map(({ data }) =>
  designatedAssessmentSchema.parse(data),
);
const engines = createPracticeEngineRegistry(representativePracticeEngines);
const site = buildCanonicalSite({
  sources,
  sourceRevision: "a".repeat(40),
  resolvePractice: engines.resolve,
});
const lessons = [...site.curriculum.lesson.values()].filter(
  (lesson) => lesson.moduleId === moduleId,
);
const lessonIds = lessons.map(({ id }) => id).sort();

test("exact N01 source links six well-formed published question sets and seven assessments", () => {
  assert.equal(groups.length, 6);
  assert.equal(bank.length, 78);
  assert.equal(new Set(bank.map(({ id }) => id)).size, 78);
  assert.equal(new Set(bank.map(({ content }) => content)).size, 78);
  assert.equal(new Set(bank.map(({ lessonId }) => lessonId)).size, 6);
  assert.equal(lessonIds.length, 6);
  assert.deepEqual(
    groups
      .map((group) => {
        const ids = new Set(group.map(({ question }) => question.lessonId));
        assert.equal(ids.size, 1);
        assert.equal(
          group.length,
          ids.has("newbie-n01-computers-hardware-software") ? 18 : 12,
        );
        const kinds = new Set(group.map(({ question }) => question.type));
        assert.equal(kinds.size, 2);
        return [...ids][0];
      })
      .sort(),
    lessonIds,
  );
  // Expected published revisions after the N01 QP review. Unlisted IDs stay v1.
  const versionGroups = [
    { lesson: "01", version: 2, numbers: [5, 6, 9, 10, 11, 14, 16, 18] },
    { lesson: "01", version: 3, numbers: [7, 8] },
    { lesson: "02", version: 2, numbers: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
    { lesson: "03", version: 2, numbers: [2, 3, 4, 5, 6, 7, 8, 10, 11, 12] },
    { lesson: "04", version: 2, numbers: [2, 3, 4, 7, 8, 9, 10, 11, 12] },
    {
      lesson: "05",
      version: 2,
      numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    },
    {
      lesson: "06",
      version: 2,
      numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    },
  ];
  const expectedVersions = new Map<string, number>(
    versionGroups.flatMap(({ lesson, version, numbers }) =>
      numbers.map(
        (n) =>
          [`n01-${lesson}-q${String(n).padStart(2, "0")}`, version] as const,
      ),
    ),
  );
  assert.equal(
    bank.filter(({ version }) => version > 1).length,
    expectedVersions.size,
  );
  const firstLesson = bank.filter(
    ({ lessonId }) => lessonId === "newbie-n01-computers-hardware-software",
  );
  assert.equal(
    firstLesson.filter(({ type }) => type === "SINGLE_CHOICE").length,
    13,
  );
  assert.equal(
    firstLesson.filter(({ type }) => type === "MULTIPLE_CHOICE").length,
    5,
  );
  assert.deepEqual(
    firstLesson.map(({ id }) => id).sort(),
    Array.from(
      { length: 18 },
      (_, i) => `n01-01-q${String(i + 1).padStart(2, "0")}`,
    ),
  );
  for (const question of bank) {
    assert.equal(question.status, "published");
    assert.equal(question.translations, null);
    assert.equal(
      question.version,
      expectedVersions.get(question.id) ?? 1,
      question.id,
    );
    assert.equal(question.options.length, 4);
    assert.equal(
      new Set(question.options.map(({ content }) => content)).size,
      4,
    );
    if (question.type === "MULTIPLE_CHOICE") {
      assert.match(question.content, /^Chọn tất cả/u);
      assert.equal(question.correctAnswers.length, 2);
    }
    const lesson = site.registry.resolveLesson(question.lessonId, "vi");
    assert.ok(lesson, question.id);
    assert.deepEqual(
      question.references.map(({ url }) => url),
      [lesson.href],
    );
  }
  assert.equal(assessments.length, 7);
  assert.deepEqual(
    assessments
      .flatMap((entry) =>
        entry.purpose === "LESSON_QUIZ" &&
        entry.count === 5 &&
        entry.version === 1
          ? [entry.lessonId]
          : [],
      )
      .sort(),
    lessonIds,
  );
  assert.deepEqual(
    assessments.filter(({ purpose }) => purpose === "MODULE_QUIZ"),
    [{ purpose: "MODULE_QUIZ", moduleId, version: 1, count: 10 }],
  );
  assert.equal(site.manifest.assessments.length, 7);
  assert.deepEqual(site.manifest.lessons.map(({ id }) => id).sort(), lessonIds);
  assert.ok(site.registry.quizPath(moduleId, "vi"));
});

test("published N01 snapshot keeps scope, counts, exact sets and threshold", () => {
  const questions = bank.map(({ translations: _, ...question }) => question);
  const options = { registry: site.registry, questions, now, random: () => 0 };
  for (const assessment of assessments) {
    if (assessment.purpose !== "LESSON_QUIZ") continue;
    const { lessonId } = assessment;
    const snapshot = createQuizSnapshot(
      { attemptId, purpose: "LESSON_QUIZ", lessonId },
      { ...options, assessment },
    );
    assert.equal(snapshot.assignment.questions.length, 5);
    assert.equal(
      new Set(snapshot.assignment.questions.map(({ questionId }) => questionId))
        .size,
      5,
    );
    assert.ok(
      snapshot.assignment.questions.every(
        (question) => question.lessonId === lessonId,
      ),
    );
  }
  const definition = assessments.find((item) => item.purpose === "MODULE_QUIZ");
  assert.ok(definition);
  const snapshot = createQuizSnapshot(
    { attemptId, purpose: "MODULE_QUIZ", moduleId },
    { ...options, assessment: definition },
  );
  assert.equal(snapshot.assignment.questions.length, 10);
  assert.deepEqual(
    [
      ...new Set(snapshot.assignment.questions.map(({ lessonId }) => lessonId)),
    ].sort(),
    lessonIds,
  );
  assert.equal(
    new Set(snapshot.assignment.questions.map(({ questionId }) => questionId))
      .size,
    10,
  );
  const payload = (correctCount: number) => ({
    attemptId,
    answers: snapshot.grading.map(
      ({ questionId, correctAnswerIds }, index) => ({
        questionId,
        selectedAnswerIds:
          index < correctCount
            ? [...correctAnswerIds].reverse()
            : snapshot.assignment.questions[index]?.options
                .filter(({ id }) => !correctAnswerIds.includes(id))
                .slice(0, 1)
                .map(({ id }) => id),
      }),
    ),
  });
  assert.equal(gradeQuiz(snapshot, payload(5), now + 1000).passed, true);
  assert.equal(gradeQuiz(snapshot, payload(4), now + 1000).passed, false);
  const custom = createQuizSnapshot(
    {
      attemptId,
      purpose: "CUSTOM_QUIZ",
      scope: { scopeType: "MODULE", scopeId: moduleId },
      mode: "RANDOM",
      count: 5,
    },
    {
      ...options,
      questions: questions.filter(({ type }) => type === "MULTIPLE_CHOICE"),
    },
  );
  const customAnswers = custom.grading.map(
    ({ questionId, correctAnswerIds }) => ({
      questionId,
      selectedAnswerIds: correctAnswerIds,
    }),
  );
  const first = customAnswers[0];
  assert.ok(first);
  const incomplete = customAnswers.map((entry) =>
    entry === first
      ? { ...entry, selectedAnswerIds: entry.selectedAnswerIds.slice(0, 1) }
      : entry,
  );
  assert.equal(
    gradeQuiz(custom, { attemptId, answers: incomplete }, now + 1000)
      .correctAnswers,
    4,
  );
  assert.equal(
    gradeQuiz(custom, { attemptId, answers: customAnswers }, now + 1000).passed,
    null,
  );
});
