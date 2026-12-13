import assert from "node:assert/strict";
import { aggregateGuestProgressV2 } from "../../../src/features/data-core/learning/progressV2.ts";
import { paths } from "./full-catalog.mjs";

const chapterId = "wc-second-chapter";
const lessons = ["stable-unlinked", "wc-fourth"];

export async function runGuestChapterJourney({
  page,
  go,
  answer,
  button,
  browserRows,
}) {
  const progress = () => browserRows(page, "guestLessonProgress");
  const passes = () => browserRows(page, "guestModuleQuizPasses");
  const attempts = () => browserRows(page, "guestQuizAttempts");
  const priorProgress = await progress();
  const priorPasses = await passes();
  const scopedCatalog = "/quizzes/?domain=stable-topic-id&module=" + chapterId;
  assert.equal((await go(scopedCatalog))?.status(), 200);
  const count = page.getByLabel("Số câu hỏi", { exact: true });
  await page
    .locator(".quiz-catalog [role=status]")
    .getByText("20", { exact: true })
    .waitFor();
  await count.selectOption("5");
  assert.equal(await count.inputValue(), "5");
  await button("Bắt đầu ôn tập").click();
  await answer(5);
  const custom = (await attempts()).find(
    ({ purpose, scopeId }) =>
      purpose === "CUSTOM_QUIZ" && scopeId === chapterId,
  );
  assert.equal(custom?.totalQuestions, 5);
  assert.deepEqual(await progress(), priorProgress);
  assert.deepEqual(await passes(), priorPasses);

  assert.equal((await go(paths.secondChapter))?.status(), 200);
  await button("Bắt đầu kiểm tra").click();
  await page.locator(".quiz-question-header").waitFor();
  assert.match(
    await page.locator(".quiz-workspace").innerText(),
    /cô lập [34]\./u,
  );
  await answer(10);
  const chapter = (await attempts()).find(
    ({ purpose, scopeId }) =>
      purpose === "MODULE_QUIZ" && scopeId === chapterId,
  );
  assert.equal(chapter?.correctAnswers, 10);
  const pass = (await passes()).find(({ moduleId }) => moduleId === chapterId);
  assert.equal(pass?.assessmentVersion, 1);
  assert.equal(pass?.attemptId, chapter.id);
  assert.ok(
    chapter.answers.some(
      ({ questionSnapshot }) => questionSnapshot.lessonId === lessons[0],
    ),
  );
  assert.ok(
    chapter.answers.some(
      ({ questionSnapshot }) => questionSnapshot.lessonId === lessons[1],
    ),
  );

  async function project(assessmentVersion = 1) {
    // Project the real browser's confirmed rows through the exact production
    // pure aggregate. The UI does not render a separate module count.
    const rows = await progress();
    const confirmed = await passes();
    const facts = aggregateGuestProgressV2(
      {
        scope: { scopeType: "MODULE", scopeId: chapterId },
        lessonIds: lessons,
        modules: [
          { moduleId: chapterId, lessonIds: lessons, assessmentVersion },
        ],
        practiceIds: [],
      },
      {
        lessons: new Map(
          rows.map(({ lessonId, status }) => [lessonId, status]),
        ),
        questions: new Map(),
        practices: new Map(),
        passes: new Map([
          [
            chapterId,
            confirmed
              .filter(({ moduleId }) => moduleId === chapterId)
              .map((row) => row.assessmentVersion),
          ],
        ]),
        retainedDesignatedModules: new Set([chapterId]),
      },
    );
    assert.equal(facts?.kind, "BANK_UNAVAILABLE");
    return facts.partial.learning;
  }
  assert.equal((await project()).passedModuleQuizzes, 1);
  assert.equal((await project()).completedModules, 0);

  async function lessonAttempt(lesson, option = "first") {
    assert.equal((await go(lesson))?.status(), 200);
    await page.locator("[data-canonical-lesson-quiz]").scrollIntoViewIfNeeded();
    await button("Bắt đầu kiểm tra").click();
    await answer(5, option);
  }
  await lessonAttempt(paths.secondModuleLessons[0], "second");
  assert.equal(
    (await progress()).find(({ lessonId }) => lessonId === lessons[0])?.status,
    "IN_PROGRESS",
  );
  assert.ok(
    (await attempts()).some(
      (row) => row.scopeId === lessons[0] && row.correctAnswers === 0,
    ),
  );
  assert.equal((await project()).completedModules, 0);
  await lessonAttempt(paths.secondModuleLessons[0]);
  assert.equal(
    (await progress()).find(({ lessonId }) => lessonId === lessons[0])?.status,
    "COMPLETED",
  );
  assert.equal((await project()).completedModules, 0);
  await lessonAttempt(paths.secondModuleLessons[1]);
  assert.equal((await project()).completedLessons, 2);
  assert.equal((await project()).completedModules, 1);
  assert.equal(
    (await project(2)).completedModules,
    0,
    "An old pass cannot satisfy a new assessment version",
  );
  assert.equal((await go("/progress/"))?.status(), 200);
  await page
    .locator('[data-runtime-metric="metricLessons"] [data-runtime-value]')
    .filter({ hasText: /^3\/4$/u })
    .waitFor();
  console.log(
    "PASS Guest Custom does not complete learning; Chapter scope, pass, lesson FAIL/PASS and module completion are derived from real browser records",
  );
}
