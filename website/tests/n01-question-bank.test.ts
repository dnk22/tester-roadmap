import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readCanonicalSources } from "../scripts/content/canonical-input.mjs";
import {
  bankChangeSetSchema,
  createPublicationPlan,
  fingerprint,
  publicationSnapshotSchema,
} from "../scripts/content/publication-plan.ts";
import { buildCanonicalSite } from "../src/features/content/canonicalSite.ts";
import { sortedManifest } from "../src/features/content/manifest/canonicalManifest.ts";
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
  assert.equal(new Set(bank.map(({ id }) => id)).size, bank.length);
  const published = bank.filter(({ status }) => status === "published");
  assert.equal(
    new Set(published.map(({ content }) => content)).size,
    published.length,
  );
  assert.equal(lessonIds.length, 6);
  assert.deepEqual(
    groups
      .map((group) => {
        const ids = new Set(group.map(({ question }) => question.lessonId));
        assert.equal(ids.size, 1);
        return [...ids][0];
      })
      .sort(),
    lessonIds,
  );
  for (const question of bank) {
    assert.notEqual(question.status, "draft", question.id);
    assert.ok(Number.isInteger(question.version) && question.version > 0);
    const optionIds = new Set(question.options.map(({ id }) => id));
    assert.equal(optionIds.size, question.options.length);
    assert.equal(
      new Set(question.options.map(({ content }) => content)).size,
      question.options.length,
    );
    assert.equal(
      new Set(question.correctAnswers).size,
      question.correctAnswers.length,
    );
    assert.ok(question.correctAnswers.every((id) => optionIds.has(id)));
    if (question.type === "MULTIPLE_CHOICE") {
      assert.match(question.content, /^Chọn tất cả/u);
      assert.ok(question.correctAnswers.length >= 2);
    } else {
      assert.equal(question.correctAnswers.length, 1);
    }
    const lesson = site.registry.resolveLesson(question.lessonId, "vi");
    assert.ok(lesson, question.id);
    assert.ok(
      question.references.some(({ url }) => url === lesson.href),
      question.id,
    );
  }
  for (const assessment of assessments) {
    if (assessment.purpose === "LESSON_QUIZ") {
      assert.equal(assessment.count, 5);
      assert.ok(
        published.filter(({ lessonId }) => lessonId === assessment.lessonId)
          .length >= assessment.count,
        assessment.lessonId,
      );
    }
  }
  assert.equal(assessments.length, 7);
  assert.deepEqual(
    assessments
      .flatMap((entry) =>
        entry.purpose === "LESSON_QUIZ" && entry.count === 5
          ? [entry.lessonId]
          : [],
      )
      .sort(),
    lessonIds,
  );
  assert.deepEqual(
    assessments
      .filter(({ purpose }) => purpose === "MODULE_QUIZ")
      .map(({ version: _, ...assessment }) => assessment),
    [{ purpose: "MODULE_QUIZ", moduleId, count: 10 }],
  );
  assert.equal(site.manifest.assessments.length, 7);
  assert.deepEqual(site.manifest.lessons.map(({ id }) => id).sort(), lessonIds);
  assert.ok(site.registry.quizPath(moduleId, "vi"));
});

test("N01 publication changes meaning only at a newer version and preserves issued grading", () => {
  const original = bank.find(
    ({ status, type }) => status === "published" && type === "SINGLE_CHOICE",
  );
  assert.ok(original);
  const replacement = original.options.find(
    ({ id }) => !original.correctAnswers.includes(id),
  );
  assert.ok(replacement);
  // Hypothetical answer change for the test only; no authored content is edited.
  const edited = { ...original, correctAnswers: [replacement.id] };
  const manifest = sortedManifest(site.manifest);
  const current = publicationSnapshotSchema.parse({
    state: {
      schemaVersion: site.manifest.schemaVersion,
      contentDigest: site.manifest.contentDigest,
      sourceRevision: site.manifest.sourceRevision,
      questionBankRevision: "1",
    },
    manifest,
    questions: bank,
    fingerprint: fingerprint({ manifest, questions: bank }),
  });
  const plan = (
    question: typeof original,
    snapshot = current,
    reviewedPresentation = false,
  ) =>
    createPublicationPlan({
      current: snapshot,
      questions: bankChangeSetSchema.parse([
        { question, reviewedPresentation },
      ]),
      sourceRevision: site.manifest.sourceRevision,
      target: "local:6543/testerlab",
      initialize: false,
    });

  assert.throws(() => plan(edited, current, true), /semantics changed/iu);
  const promoted = { ...edited, version: original.version + 1 };
  const result = plan(promoted);
  assert.equal(result.review.kind, "BANK_ONLY");
  assert.deepEqual(
    result.review.rows.map(({ family, action, id }) => ({
      family,
      action,
      id,
    })),
    [{ family: "question", action: "UPDATE", id: original.id }],
  );
  assert.equal(result.effective.questions.length, bank.length);
  const next = publicationSnapshotSchema.parse({
    ...current,
    state: result.review.after,
    questions: result.effective.questions,
    fingerprint: fingerprint(result.effective),
  });
  assert.throws(() => plan(original, next), /decreasing question version/iu);
  assert.equal(plan(promoted, next).review.rows.length, 0);

  const issue = ({
    translations: _,
    ...question
  }: NonNullable<typeof original>) =>
    createQuizSnapshot(
      {
        attemptId,
        purpose: "CUSTOM_QUIZ",
        scope: { scopeType: "LESSON", scopeId: original.lessonId },
        mode: "RANDOM",
        count: "ALL",
      },
      { registry: site.registry, questions: [question], now, random: () => 0 },
    );
  const issued = issue(original);
  const published = next.questions.find(({ id }) => id === original.id);
  assert.deepEqual(published, promoted);
  assert.ok(published);
  const updated = issue(published);
  const submission = {
    attemptId,
    answers: [
      { questionId: original.id, selectedAnswerIds: original.correctAnswers },
    ],
  };
  assert.equal(issued.assignment.questions[0]?.questionId, original.id);
  assert.equal(updated.assignment.questions[0]?.questionId, original.id);
  assert.equal(
    issued.assignment.questions[0]?.questionVersion,
    original.version,
  );
  assert.equal(
    updated.assignment.questions[0]?.questionVersion,
    promoted.version,
  );
  const historicalGrade = gradeQuiz(issued, submission, now);
  assert.equal(historicalGrade.score, 100);
  assert.equal(
    historicalGrade.questionResults[0]?.questionVersion,
    original.version,
  );
  assert.deepEqual(
    historicalGrade.questionResults[0]?.correctAnswerIds,
    original.correctAnswers,
  );
  assert.equal(gradeQuiz(updated, submission, now).score, 0);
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
