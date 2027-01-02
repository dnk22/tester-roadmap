import assert from "node:assert/strict";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import { designatedAssessmentSchema } from "../../../src/features/quiz/core/quizSchemas.ts";
import { selectTargetDesignatedQuizQuestions } from "../../../src/features/quiz/core/quizSampling.ts";
import { guestGradeResultSchema } from "../../../src/features/data-core/review/quizRpcContractsV2.ts";
import {
  questionBankPageSchema,
  questionBankSummarySchema,
} from "../../../src/features/quiz/provider/questionBankContract.ts";
import { compareCodeUnits } from "../../../src/features/content/manifest/canonicalManifest.ts";
import { bankChangeSetSchema } from "../../../scripts/content/publication-plan.ts";
import { isExactSelection } from "../../../src/utils/exactSelection.ts";
import { sha256 } from "../../../scripts/content/lesson-quality/scope.mjs";

export const moduleId = "foundation-f02";
const PREVIEW_PROFILES = new Map([
  [moduleId, { slug: "testing-in-sdlc" }],
  [
    "foundation-f03",
    {
      slug: "static-testing",
      draftInventory: { lessons: 6, questions: 64, count: 10, version: 1 },
    },
  ],
  [
    "foundation-f05",
    {
      slug: "managing-test-activities",
      draftInventory: {
        lessons: 9,
        questions: 84,
        count: 10,
        version: 1,
        lessonQuizCount: 5,
      },
    },
  ],
  [
    "foundation-f06",
    {
      slug: "test-tools-automation-fundamentals",
      draftInventory: {
        lessons: 3,
        lessonIds: [
          "foundation-f06-automation-decisions",
          "foundation-f06-test-automation-fundamentals",
          "foundation-f06-test-tools",
        ],
        questions: 34,
        count: 10,
        version: 1,
        lessonQuizCount: 5,
      },
    },
  ],
  [
    "foundation-f07",
    {
      slug: "practical-testing-workflow-tools",
      draftInventory: {
        lessons: 6,
        lessonIds: [
          "foundation-f07-defect-workflow-retesting",
          "foundation-f07-project-workspace-requirements",
          "foundation-f07-technical-evidence-collection",
          "foundation-f07-test-case-test-data-management",
          "foundation-f07-test-execution",
          "foundation-f07-testing-handoff-reporting",
        ],
        questions: 65,
        count: 10,
        version: 1,
        lessonQuizCount: 5,
      },
    },
  ],
]);
const revision = "1";
export const previewRandom = () => 0;

export function fixtureReleaseSource(source, id) {
  const opening = source.match(/^---\r?\n[\s\S]*?\r?\n---(?=\r?\n|$)/u)?.[0];
  const { frontmatter } = parseFrontmatter(source);
  assert.ok(opening && frontmatter.id === id && frontmatter.status === "draft");
  const status = /^status:[\t ]*"draft"[\t ]*(?=\r?$)/gmu;
  assert.equal([...opening.matchAll(status)].length, 1);
  const result = opening.replace(status, 'status: "published"');
  const actual = parseFrontmatter(result + source.slice(opening.length));
  assert.deepEqual(actual.frontmatter, { ...frontmatter, status: "published" });
  return result + source.slice(opening.length);
}

export function quizPreviewTargets(units, publishedF02 = false) {
  const draftIds = new Set(
    units.flatMap(({ lesson }) => {
      const { frontmatter } = parseFrontmatter(lesson.source);
      return frontmatter.status === "draft" ? [frontmatter.moduleId] : [];
    }),
  );
  return [...PREVIEW_PROFILES.keys()].flatMap((id) => {
    if (id === moduleId && publishedF02)
      return [{ moduleId: id, sourceMode: "published-refinement" }];
    return draftIds.has(id) ? [{ moduleId: id, sourceMode: "draft" }] : [];
  });
}

export function buildQuizPreviewSource(
  reader,
  candidate,
  bank,
  plan,
  { sourceMode = "draft", base, moduleId: previewId = moduleId } = {},
) {
  const profile = PREVIEW_PROFILES.get(previewId);
  assert.ok(profile, "Quiz preview module is not authorized.");
  assert.ok(["draft", "published-refinement"].includes(sourceMode));
  const published = sourceMode === "published-refinement";
  const { draftInventory, slug } = profile;
  assert.ok(
    !published || !draftInventory,
    "Quiz preview profile is Draft-only.",
  );
  const bankRoot = `question-bank/foundation/${previewId.slice("foundation-".length)}/`;
  const routeRoot = `website/src/content/docs/learn/foundation/${slug}/`;
  const assessmentPath = `website/src/content/assessments/${previewId}-module-quiz.json`;
  const status = published ? "published" : "draft";
  const modules = bank.manifest.modules.filter(({ id }) => id === previewId);
  const assessments = bank.manifest.assessments.filter(
    (item) => item.moduleId === previewId,
  );
  if (published) {
    assert.ok(
      base,
      "Published refinement requires a verified comparison base.",
    );
    assert.equal(modules.length, 1);
    assert.equal(modules[0].status, status);
  } else {
    assert.equal(modules.length, 0);
    assert.equal(assessments.length, 0);
  }
  const overview = plan.overviews.get(previewId + ":vi");
  assert.ok(overview?.status === status && overview.lessons.length);
  const documents = reader.paths(candidate, routeRoot).flatMap((path) => {
    if (!/\/_.*\.mdx?$/u.test(path)) return [];
    const source = reader.read(candidate, path);
    const { frontmatter: data } = parseFrontmatter(source);
    if (data.id !== previewId && data.moduleId !== previewId) {
      assert.ok(!draftInventory, "Unrelated document in the Draft profile.");
      return [];
    }
    assert.equal(
      data.status,
      status,
      "Preview cannot mix published and Draft document sources.",
    );
    return [{ path, id: data.id, data, source }];
  });
  const lessons = documents.filter(({ data }) => data.kind === "lesson");
  const authoredLessonIds = lessons.map(({ id }) => id).sort();
  if (draftInventory?.lessonIds)
    assert.deepEqual(
      authoredLessonIds,
      draftInventory.lessonIds,
      "Draft Quiz inventory must match the exact reviewed lesson IDs.",
    );
  const lessonIds = [...new Set(authoredLessonIds)];
  assert.equal(lessonIds.length, overview.lessons.length);
  assert.equal(documents.filter(({ id }) => id === previewId).length, 1);
  for (const id of lessonIds) {
    const released = bank.manifest.lessons.filter((entry) => entry.id === id);
    assert.equal(released.length, published ? 1 : 0);
    if (published) assert.equal(released[0].status, status);
  }
  const questionFiles = reader.paths(candidate, bankRoot);
  assert.equal(questionFiles.length, lessonIds.length);
  const questions = bank.questions.filter(
    ({ lessonId }) => bank.parents.get(lessonId)?.moduleId === previewId,
  );
  assert.ok(questions.length > 0);
  assert.ok(
    questions.every(
      ({ status, lessonId }) =>
        status === (published ? "published" : "draft") &&
        lessonIds.includes(lessonId),
    ),
  );
  assert.deepEqual(
    [...new Set(questions.map(({ lessonId }) => lessonId))].sort(),
    lessonIds,
  );
  const sourcePaths = [assessmentPath, ...questionFiles];
  if (published) {
    assert.deepEqual(
      [...reader.paths(base, bankRoot)].sort(),
      [...questionFiles].sort(),
      "Published Quiz source inventory changed.",
    );
    for (const path of sourcePaths)
      assert.equal(
        reader.read(candidate, path),
        reader.read(base, path),
        "Published Quiz source differs from the reviewed baseline.",
      );
  }
  const authored = questionFiles.flatMap((path) =>
    bankChangeSetSchema
      .parse(JSON.parse(reader.read(candidate, path)))
      .map(({ question }) => question),
  );
  assert.deepEqual(
    authored.toSorted((a, b) => compareCodeUnits(a.id, b.id)),
    questions,
  );
  const assessment = designatedAssessmentSchema.parse(
    JSON.parse(reader.read(candidate, assessmentPath)),
  );
  assert.equal(assessment.purpose, "MODULE_QUIZ");
  assert.equal(assessment.moduleId, previewId);
  assert.ok(Number.isInteger(assessment.count));
  if (draftInventory) {
    assert.equal(lessons.length, draftInventory.lessons);
    assert.equal(questions.length, draftInventory.questions);
    assert.ok(
      questions.every(({ version }) => version === draftInventory.version),
    );
    assert.equal(assessment.count, draftInventory.count);
    assert.equal(assessment.version, draftInventory.version);
  }
  if (draftInventory?.lessonQuizCount !== undefined) {
    const root = "website/src/content/assessments/";
    const expectedPaths = [
      assessmentPath,
      ...lessonIds.map((id) => root + id + ".json"),
    ].sort();
    assert.deepEqual(
      reader
        .paths(candidate, root)
        .filter((path) => path.startsWith(root + previewId + "-"))
        .sort(),
      expectedPaths,
      "Draft assessment inventory must match the exact lesson set.",
    );
    for (const id of lessonIds) {
      const path = root + id + ".json";
      const lessonAssessment = designatedAssessmentSchema.parse(
        JSON.parse(reader.read(candidate, path)),
      );
      assert.deepEqual(lessonAssessment, {
        purpose: "LESSON_QUIZ",
        lessonId: id,
        version: draftInventory.version,
        count: draftInventory.lessonQuizCount,
      });
      sourcePaths.push(path);
    }
  }
  if (published) {
    const { count, ...definition } = assessment;
    assert.deepEqual(
      assessments.filter(({ purpose }) => purpose === "MODULE_QUIZ"),
      [{ ...definition, questionCount: count }],
    );
  }
  const selected = selectTargetDesignatedQuizQuestions(
    questions,
    assessment,
    previewRandom,
    lessonIds,
  );
  assert.equal(selected.length, assessment.count);
  const first = selected[0];
  const wrong = first.options.find(
    ({ id }) => !first.correctAnswers.includes(id),
  );
  assert.ok(wrong, "Preview needs a genuine incorrect choice to show review.");
  const selections = selected.map((question, index) => ({
    ...question,
    selectedAnswerIds: index
      ? question.options
          .filter(({ id }) => question.correctAnswers.includes(id))
          .map(({ id }) => id)
      : [wrong.id],
  }));
  const siteLessons = Object.fromEntries(
    ["vi", "en"].map((locale) => {
      const module = plan.overviews.get(previewId + ":" + locale);
      assert.ok(module?.status === status);
      const links = lessons.flatMap(({ id, data }) =>
        (plan.lessons.get(id + ":" + (data.locale ?? "vi")) ?? [])
          .filter(({ shellLocale }) => shellLocale === locale)
          .map(({ path }) => ({
            id,
            path,
            title: module.lessons.find((item) => item.path === path)?.title,
          })),
      );
      assert.equal(links.length, lessonIds.length);
      assert.ok(links.every(({ title }) => title));
      return [locale, { chapter: module.path + "quiz/", links }];
    }),
  );
  return {
    sourceMode,
    assessment,
    documents,
    questions,
    selections,
    siteLessons,
    lessonIds,
    sources: sourcePaths.map((path) => ({
      path,
      sha256: sha256(reader.read(candidate, path)),
    })),
  };
}

// This allowlist applies equally to the authored base and translated unit.
function presentation({ content, options }) {
  return {
    content,
    options: options.map(({ id, content }) => ({ id, content })),
  };
}

export function takingQuestion(question) {
  const { id, lessonId, type, difficulty, version, translations } = question;
  const en = translations?.en;
  return {
    id,
    lessonId,
    type,
    difficulty,
    version,
    ...presentation(question),
    translations: en
      ? {
          en: {
            ...presentation(en),
            translatedFromVersion: en.translatedFromVersion,
          },
        }
      : null,
  };
}

export function createPreviewRpc(data) {
  const { questions, selections, assessment, lessonIds } = data;
  assert.ok(PREVIEW_PROFILES.has(assessment.moduleId));
  const scope = { scopeType: "MODULE", scopeId: assessment.moduleId };
  const gradeAssessment = {
    purpose: assessment.purpose,
    scopeId: assessment.moduleId,
    version: assessment.version,
  };
  const grouped = lessonIds.map((lessonId) => ({
    scopeId: lessonId,
    count: questions.filter((item) => item.lessonId === lessonId).length,
  }));
  const calls = { summary: 0, bank: 0, grade: 0 };
  let afterId = null;
  let complete = false;
  let submitAllowed = false;
  return {
    calls,
    allowSubmit() {
      assert.ok(complete && calls.grade === 0);
      submitAllowed = true;
    },
    answer(call, args) {
      if (call === "get_question_bank_summary") {
        assert.deepEqual(args, { p_scope: scope });
        calls.summary++;
        return questionBankSummarySchema.parse({
          questionBankRevision: revision,
          total: questions.length,
          groups: grouped,
          assessment: {
            version: assessment.version,
            questionCount: assessment.count,
            lessonIds,
          },
        });
      }
      if (call === "get_published_questions") {
        assert.ok(calls.summary > 0 && !complete && !submitAllowed);
        const { p_limit: limit } = args;
        assert.ok(Number.isInteger(limit) && limit > 0 && limit <= 100);
        assert.deepEqual(args, {
          p_scope: scope,
          p_cursor:
            afterId === null
              ? null
              : { afterId, scope, questionBankRevision: revision },
          p_limit: limit,
        });
        const remaining = questions.filter(
          ({ id }) => afterId === null || id > afterId,
        );
        const page = remaining.slice(0, limit);
        afterId = page.at(-1)?.id;
        complete = remaining.length <= limit;
        calls.bank++;
        return questionBankPageSchema.parse({
          questionBankRevision: revision,
          questions: page.map(takingQuestion),
          nextCursor: complete
            ? null
            : { afterId, scope, questionBankRevision: revision },
        });
      }
      assert.equal(
        call,
        "grade_quiz",
        "Only isolated preview RPCs are permitted.",
      );
      assert.ok(
        submitAllowed && calls.grade === 0,
        "Unapproved or repeated fixture grading.",
      );
      assert.deepEqual(args, {
        p_assessment: gradeAssessment,
        p_questions: selections.map(({ id, version, selectedAnswerIds }) => ({
          questionId: id,
          questionVersion: version,
          selectedAnswerIds,
        })),
      });
      calls.grade++;
      const questionResults = selections.map((question) => {
        const { content, options, references, translations } = question;
        const selectedAnswerIds = question.selectedAnswerIds;
        return {
          questionId: question.id,
          questionVersion: question.version,
          lessonId: question.lessonId,
          content,
          options,
          references,
          translations,
          selectedAnswerIds,
          correctAnswerIds: question.correctAnswers,
          isCorrect: isExactSelection(
            question.correctAnswers,
            selectedAnswerIds,
          ),
          explanation: question.explanation,
        };
      });
      const correctAnswers = questionResults.filter(
        ({ isCorrect }) => isCorrect,
      ).length;
      return guestGradeResultSchema.parse({
        totalQuestions: questionResults.length,
        correctAnswers,
        incorrectAnswers: questionResults.length - correctAnswers,
        score: (100 * correctAnswers) / questionResults.length,
        questionResults,
      });
    },
  };
}
