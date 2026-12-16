import assert from "node:assert/strict";
import { cp, appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import {
  createStaticFixture,
  isolateInjectedBrowserPort,
} from "../staticBuildFixture.mjs";
import {
  seedCanonicalFixture,
  chapter,
  reading,
} from "../canonical-site/catalog.mjs";

const development = process.argv.includes("--dev");
const fixture = await createStaticFixture("quiz-integration");
const options = [
  { id: "a", content: "Đáp án fixture **A**" },
  { id: "b", content: "Đáp án fixture B" },
];
const lessonIds = ["stable-first", "stable-second"];
const questions = Array.from({ length: 12 }, (_, index) => ({
  id: "fixture-question-" + String(index).padStart(2, "0"),
  lessonId: lessonIds[index < 6 ? 0 : 1],
  type: "SINGLE_CHOICE",
  difficulty: "beginner",
  version: 1,
  content: "Câu hỏi **định dạng** " + index,
  options,
  translations: null,
}));
let gradeCalls = 0;
let gradeGate;
let bankCalls = 0;
let version = "1";
let catalogOffline = false;
let retiredQuestion;
const byScope = ({ scopeType, scopeId }) =>
  questions.filter(
    ({ id, lessonId }) =>
      id !== retiredQuestion &&
      (scopeType !== "LESSON" || lessonId === scopeId),
  );
const root = await fixture.checkout("site", { authoredContent: false });
try {
  seedCanonicalFixture(root);
  await isolateInjectedBrowserPort(root);
  await mkdir(join(root, "src/fixtures/quiz-integration"), { recursive: true });
  await cp(
    new URL("./bootstrap.ts", import.meta.url),
    join(root, "src/fixtures/quiz-integration/bootstrap.ts"),
  );
  for (const [relative, importFrom] of [
    [
      "learn/[...canonical].astro",
      "../../fixtures/quiz-integration/bootstrap.ts",
    ],
    ["quizzes/workspace.astro", "../../fixtures/quiz-integration/bootstrap.ts"],
    ["quizzes.astro", "../fixtures/quiz-integration/bootstrap.ts"],
    ["en/[...path].astro", "../../fixtures/quiz-integration/bootstrap.ts"],
    ["progress.astro", "../fixtures/quiz-integration/bootstrap.ts"],
  ])
    await appendFile(
      join(root, "src/pages", relative),
      '\n<script>import "' + importFrom + '";</script>\n',
    );
  if (!development) fixture.build(root);
  const preview = development
    ? await fixture.openDev(root)
    : await fixture.openPreview(root);
  const browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const guest = await browser.newContext({
      viewport: { width: 390, height: 840 },
      hasTouch: true,
    });
    const page = await guest.newPage();
    const errors = [];
    page.setDefaultTimeout(12000);
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.route(preview.url + "/rest/v1/rpc/**", async (route) => {
      const call = new URL(route.request().url()).pathname.split("/").at(-1);
      const body = route.request().postDataJSON();
      assert.notEqual(call, "get_content_registry_state");
      assert.ok(
        !Object.keys(body).some((key) => key.startsWith("p_expected_")),
      );
      if (catalogOffline && call === "get_question_bank_summary")
        return route.abort("failed");
      let payload;
      if (call === "get_published_questions") {
        bankCalls++;
        payload = {
          questionBankRevision: version,
          questions: byScope(body.p_scope),
          nextCursor: null,
        };
      } else if (call === "get_question_bank_summary") {
        const { scopeType } = body.p_scope;
        const items = byScope(body.p_scope);
        payload = {
          questionBankRevision: version,
          total: items.length,
          assessment:
            scopeType === "LESSON"
              ? {
                  version: 1,
                  questionCount: 1,
                  lessonIds: [body.p_scope.scopeId],
                }
              : scopeType === "MODULE"
                ? { version: 1, questionCount: 2, lessonIds }
                : null,
          groups:
            scopeType === "GLOBAL"
              ? [{ scopeId: "stable-topic-id", count: items.length }]
              : scopeType === "DOMAIN"
                ? [{ scopeId: "stable-chapter-id", count: items.length }]
                : scopeType === "MODULE"
                  ? lessonIds.map((lessonId) => ({
                      scopeId: lessonId,
                      count: items.filter((item) => item.lessonId === lessonId)
                        .length,
                    }))
                  : [],
        };
      } else if (call === "grade_quiz") {
        if (
          body.p_questions.some(
            ({ questionId }) => questionId === retiredQuestion,
          )
        )
          return route.fulfill({
            status: 400,
            json: { code: "P0001", message: "CONTENT_NOT_FOUND" },
          });
        gradeCalls++;
        if (gradeGate) await gradeGate;
        const questionResults = body.p_questions.map((requested) => {
          const seed = questions.find(({ id }) => id === requested.questionId);
          assert.ok(seed);
          assert.deepEqual(Object.keys(requested).sort(), [
            "questionId",
            "questionVersion",
            "selectedAnswerIds",
          ]);
          return {
            ...requested,
            lessonId: seed.lessonId,
            content: seed.content,
            options,
            correctAnswerIds: ["a"],
            isCorrect: requested.selectedAnswerIds.join() === "a",
            explanation: "**Đã xác nhận** fixture",
            references: [
              {
                title: "Fixture lesson",
                url:
                  seed.lessonId === "stable-first"
                    ? reading
                    : chapter + "interactive/",
                type: "internal",
                provider: "TesterLab",
                language: "vi",
                access: "free",
                importance: "recommended",
              },
              {
                title: "Fixture documentation",
                url: "https://example.com/documentation",
                type: "documentation",
                provider: "Fixture",
                language: "en",
                access: "free",
                importance: "recommended",
              },
            ],
            translations: null,
          };
        });
        const correctAnswers = questionResults.filter(
          ({ isCorrect }) => isCorrect,
        ).length;
        payload = {
          totalQuestions: questionResults.length,
          correctAnswers,
          incorrectAnswers: questionResults.length - correctAnswers,
          score: (100 * correctAnswers) / questionResults.length,
          questionResults,
        };
      } else {
        assert.fail("Unexpected RPC " + call);
      }
      await route.fulfill({ json: payload });
    });
    const ready = async () => {
      await page.locator('body[data-fixture-ready="1"]').waitFor();
      const lesson = page.locator("[data-canonical-lesson-quiz]");
      if (await lesson.count()) await lesson.scrollIntoViewIfNeeded();
    };
    const switchLocale = async (source, target, path) => {
      if (!(await page.locator("#site-account").isVisible()))
        await page
          .locator(".account-dropdown > [data-dropdown-trigger]")
          .click();
      await page.getByRole("button", { name: source, exact: true }).click();
      await page.locator(`a[data-select-locale="${target}"]`).click();
      await page.waitForURL(preview.url + path);
      await ready();
    };
    const start = async () => {
      const lesson = page.locator("[data-canonical-lesson-quiz]");
      if (await lesson.count()) await lesson.scrollIntoViewIfNeeded();
      await page
        .getByRole("button", { name: "Bắt đầu kiểm tra", exact: true })
        .click();
    };
    const submit = () =>
      page.getByRole("button", { name: "Nộp bài", exact: true }).click();
    const frozenGeometry = (target) =>
      target.locator(".quiz-workspace").evaluate((workspace) => {
        const frame = workspace.getBoundingClientRect();
        return [".quiz-question-header", ".quiz-footer-actions"].map(
          (selector) => {
            const box = workspace
              .querySelector(selector)
              .getBoundingClientRect();
            return [
              box.left,
              box.top - frame.top,
              box.width,
              box.height,
              frame.height,
            ];
          },
        );
      });
    const quizzed = () =>
      page.getByRole("heading", { name: "Kết quả bài kiểm tra" }).waitFor();
    const pick = (id = "a") =>
      page.locator('.quiz-option input[value="' + id + '"]').check();
    const table = (target, name) =>
      target.evaluate(
        (store) =>
          new Promise((resolve, reject) => {
            const request = indexedDB.open("testerlab-data");
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
              const db = request.result;
              const query = db
                .transaction(store, "readonly")
                .objectStore(store)
                .getAll();
              query.onerror = () => {
                db.close();
                reject(query.error);
              };
              query.onsuccess = () => {
                db.close();
                resolve(query.result);
              };
            };
          }),
        name,
      );
    await page.goto(preview.url + reading);
    await ready();
    assert.equal(bankCalls, 0);
    const lessonBox = page.locator(".lesson-quiz-integration");
    await lessonBox.locator(".lesson-quiz-start").waitFor();
    assert.equal(await lessonBox.count(), 1);
    assert.equal(
      await page.locator(".lesson-layout").evaluate((layout) => {
        const quiz = layout.querySelector("[data-canonical-lesson-quiz]");
        const practice = layout.querySelector(
          "[data-canonical-related-practice]",
        );
        const navigation = layout.querySelector(".lesson-nav");
        return (
          !!quiz &&
          !!practice &&
          !!navigation &&
          !!(
            quiz.compareDocumentPosition(practice) &
            Node.DOCUMENT_POSITION_FOLLOWING
          ) &&
          !!(
            practice.compareDocumentPosition(navigation) &
            Node.DOCUMENT_POSITION_FOLLOWING
          )
        );
      }),
      true,
    );
    assert.equal(
      await lessonBox
        .getByRole("link", { name: "Ôn thêm", exact: true })
        .count(),
      0,
    );
    const startHeight = (await lessonBox.boundingBox()).height;
    assert.ok(startHeight >= 288);
    await start();
    await page.locator(".quiz-question-header").waitFor();
    assert.equal(await lessonBox.locator(".lesson-quiz-navigator").count(), 1);
    assert.equal(await lessonBox.locator(".quiz-nav-slot").count(), 0);
    assert.equal(
      await lessonBox.locator(".quiz-footer .quiz-carousel").count(),
      1,
    );
    assert.equal(await lessonBox.locator(".quiz-compact-position").count(), 1);
    assert.equal(
      await lessonBox
        .getByRole("link", { name: "Ôn thêm", exact: true })
        .count(),
      0,
    );
    assert.equal(
      await page
        .locator(".quiz-main .quiz-markdown strong")
        .first()
        .innerText(),
      "định dạng",
    );
    await pick();
    await lessonBox
      .locator('.quiz-compact-position[data-status="answered"]')
      .waitFor();
    assert.doesNotMatch(
      await lessonBox.locator(".quiz-compact-position").innerText(),
      /✓/u,
    );
    assert.equal(
      await lessonBox.locator(".quiz-footer-actions .quiz-carousel").count(),
      1,
    );
    await page.evaluate(() => localStorage.setItem("fixture-offline", "1"));
    await submit();
    await page.getByRole("button", { name: "Thử nộp lại" }).waitFor();
    assert.equal(gradeCalls, 0);
    await lessonBox
      .getByText("Câu trả lời đã lưu. Kết nối mạng để thử nộp lại.")
      .waitFor();
    assert.equal(await lessonBox.getByRole("alert").count(), 0);
    assert.deepEqual(await table(page, "guestLessonProgress"), []);
    const frozen = (await table(page, "quizDrafts")).find(
      ({ purpose }) => purpose === "LESSON_QUIZ",
    );
    await switchLocale("Ngôn ngữ", "en", "/en" + reading);
    await page
      .getByRole("button", { name: "Retry submission", exact: true })
      .waitFor();
    const pendingAgain = (await table(page, "quizDrafts")).find(
      ({ draftKey }) => draftKey === frozen.draftKey,
    );
    assert.equal(pendingAgain.attemptId, frozen.attemptId);
    assert.equal(pendingAgain.submissionLocale, "vi");
    assert.equal(gradeCalls, 0);
    await switchLocale("Language", "vi", reading);
    await page
      .getByRole("button", { name: "Thử nộp lại", exact: true })
      .waitFor();
    assert.equal(
      await page.locator("body").getAttribute("data-fixture-confirmed"),
      null,
    );
    await page.reload();
    await ready();
    await page
      .getByRole("button", { name: "Tiếp tục lượt đã lưu", exact: true })
      .click();
    await page.getByRole("button", { name: "Thử nộp lại" }).waitFor();
    await page.locator('.quiz-option input[value="a"]:checked').waitFor();
    assert.equal(
      await page.locator('.quiz-option input[value="a"]').isDisabled(),
      true,
    );
    await page.evaluate(() => localStorage.removeItem("fixture-offline"));
    let releaseGrade;
    gradeGate = new Promise((resolve) => {
      releaseGrade = resolve;
    });
    const pendingGuest = await frozenGeometry(page);
    try {
      await page.getByRole("button", { name: "Thử nộp lại" }).click();
      await lessonBox.locator(".quiz-submit-overlay").waitFor();
      assert.deepEqual(await frozenGeometry(page), pendingGuest);
      await lessonBox
        .locator(".quiz-attempt-state [aria-busy=true] [data-button-spinner]")
        .waitFor();
      assert.equal(
        await lessonBox.locator(".quiz-layout").getAttribute("inert"),
        "",
      );
    } finally {
      releaseGrade();
      gradeGate = undefined;
    }
    await quizzed();
    assert.equal(await lessonBox.locator(".quiz-submit-overlay").count(), 0);
    assert.equal(gradeCalls, 1);
    const moreLesson = lessonBox.getByRole("link", {
      name: "Ôn thêm",
      exact: true,
    });
    assert.equal(await moreLesson.count(), 1);
    assert.equal(
      await moreLesson.getAttribute("href"),
      "/quizzes/?domain=stable-topic-id&module=stable-chapter-id&lesson=stable-first",
    );
    assert.equal(
      await lessonBox
        .locator(".quiz-footer-actions .quiz-primary-actions a")
        .count(),
      1,
    );
    assert.equal(
      await lessonBox.locator(".quiz-header .quiz-result-badge").count(),
      1,
    );
    assert.equal(
      await lessonBox
        .locator('.quiz-compact-position[data-status="correct"]')
        .count(),
      1,
    );
    assert.equal(
      await lessonBox
        .locator('.quiz-option[data-feedback="correct"] > .quiz-option-status')
        .count(),
      1,
    );
    await lessonBox.locator(".quiz-review-lesson a").waitFor();
    assert.equal(
      await lessonBox.locator(".quiz-review-lesson a").innerText(),
      "stable-first",
    );
    assert.equal(await lessonBox.locator(".quiz-review-lesson a").count(), 1);
    assert.equal(
      await lessonBox.locator(".quiz-feedback-references a").count(),
      1,
    );
    assert.equal(
      await lessonBox
        .locator(".quiz-feedback-badge")
        .evaluateAll((badges) =>
          badges.every(
            (badge) => getComputedStyle(badge).borderTopWidth === "0px",
          ),
        ),
      true,
    );
    assert.equal(
      await lessonBox
        .locator(
          '.lesson-reference-row[href="https://example.com/documentation"]',
        )
        .count(),
      1,
    );
    assert.equal(
      await lessonBox.locator('[data-feedback="correct"]').count(),
      1,
    );
    assert.equal(
      (await table(page, "guestLessonProgress"))[0]?.status,
      "COMPLETED",
    );
    assert.equal(
      await page.locator("body").getAttribute("data-fixture-confirmed"),
      "1",
    );
    await page.locator(".quiz-review-lesson a").waitFor();
    const bookmark = page.getByRole("button", { name: "Đánh dấu câu hỏi" });
    await bookmark.click();
    await page
      .locator('button[aria-pressed="true"]')
      .filter({ hasText: "Đánh dấu câu hỏi" })
      .waitFor();

    await page.goto(preview.url + chapter + "quiz/");
    await ready();
    await start();
    await pick();
    await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
    await pick();
    await submit();
    await quizzed();
    assert.equal(gradeCalls, 2);
    assert.equal(
      await page
        .getByRole("link", { name: "Ôn thêm", exact: true })
        .getAttribute("href"),
      "/quizzes/?domain=stable-topic-id&module=stable-chapter-id",
    );

    await page.goto(preview.url + "/quizzes/");
    await ready();
    async function backToSetup() {
      await page
        .getByRole("button", { name: "Về bộ lọc ôn tập", exact: true })
        .click();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Có", exact: true })
        .click();
      await page.locator(".quiz-catalog").waitFor();
      await ready();
    }
    const mode = (value) =>
      page.locator(`input[name="mode"][value="${value}"]`);
    const count = page.locator('input[name="count"][value="5"]');
    const customStart = page.getByRole("button", {
      name: "Bắt đầu ôn tập",
      exact: true,
    });
    async function five(customMode, expectedIds) {
      await mode(customMode).check();
      await count.check();
      await customStart.click();
      await page.locator(".quiz-question-header").waitFor();
      const draft = (await table(page, "quizDrafts")).find(
        ({ mode, purpose, scope }) =>
          mode === customMode &&
          purpose === "CUSTOM_QUIZ" &&
          scope.scopeType === "GLOBAL",
      );
      assert.equal(draft?.questions.length, 5);
      if (expectedIds)
        assert.ok(
          draft.questions.every(({ questionId }) =>
            expectedIds.includes(questionId),
          ),
        );
      await backToSetup();
    }
    const capture = async (name) => {
      const dir = process.env.QUIZ_VISUAL_DIR;
      if (!dir) return;
      await mkdir(dir, { recursive: true });
      await page.screenshot({
        animations: "disabled",
        path: join(dir, name + ".png"),
      });
    };
    await page.locator(".qs-counts").waitFor();
    assert.equal(
      await page.locator('input[name="count"]:checked').inputValue(),
      "10",
    );
    for (const width of [320, 390, 768, 1007, 1008, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1020 });
      await page.waitForFunction(() => document.fonts.status === "loaded");
      const layout = await page.evaluate(() => {
        const bounds = (selector) =>
          document.querySelector(selector).getBoundingClientRect();
        return {
          width: bounds(".quiz-catalog").width,
          summary: bounds(".qs-summary").width,
          fixed:
            getComputedStyle(document.querySelector(".qs-action")).position ===
            "fixed",
          overflow: document.documentElement.scrollWidth > innerWidth,
          toolbar: bounds(".content-toolbar").height > 0,
        };
      });
      assert.equal(layout.fixed, layout.width < 960);
      if (!layout.fixed) assert.equal(layout.summary, 320);
      assert.equal(layout.toolbar, width < 1024);
      assert.equal(layout.overflow, false);
      assert.equal(
        await page
          .locator("#starlight__sidebar, #content-panel, .catalog-topics")
          .count(),
        0,
      );
      assert.equal(await page.locator("main h1").count(), 1);
      assert.equal(await page.locator(".qs-action button").count(), 1);
      await capture("setup-" + width);
    }
    await page.setViewportSize({ width: 390, height: 840 });
    const topic = page.getByRole("combobox", { name: "Chủ đề", exact: true });
    await topic.click();
    const topics = page.getByRole("listbox", { name: "Chủ đề", exact: true });
    await topics.waitFor();
    await capture("setup-scope-open");
    const availableTopic = topics.getByRole("option", { selected: false });
    const chosenTopic = await availableTopic.innerText();
    await availableTopic.click();
    assert.equal(new URL(page.url()).search, "");
    await customStart.click();
    await page.locator(".quiz-question-header").waitFor();
    const activeTopic = new URL(page.url());
    assert.equal(activeTopic.pathname, "/quizzes/workspace/");
    assert.equal(activeTopic.searchParams.get("domain"), "stable-topic-id");
    assert.equal(activeTopic.searchParams.get("mode"), "RANDOM");
    assert.ok(activeTopic.searchParams.get("attempt"));
    await pick();
    const returnAction = page.getByRole("button", {
      name: "Về bộ lọc ôn tập",
      exact: true,
    });
    await returnAction.tap();
    const leave = page.getByRole("dialog");
    await leave.waitFor();
    assert.equal(await leave.getByRole("button").count(), 2);
    await capture("return-vi-light-390");
    await page.keyboard.press("Escape");
    assert.ok(
      await returnAction.evaluate((el) => el === document.activeElement),
    );
    await returnAction.click();
    await leave.getByRole("button", { name: "Không", exact: true }).tap();
    assert.equal(page.url(), activeTopic.href);
    assert.equal(await page.locator(".quiz-option input:checked").count(), 1);
    const mapButton = page.locator(".qw-popup .tl-dropdown-trigger");
    await mapButton.tap();
    await page.locator(".qw-popup .quiz-position").first().waitFor();
    await page.locator(".qw-popup .quiz-position").nth(1).tap();
    assert.ok(
      await page
        .locator(".quiz-question-header h3")
        .evaluate((el) => el === document.activeElement),
    );
    await mapButton.tap();
    await page.locator(".qw-popup .quiz-position").first().tap();
    await mapButton.tap();
    await page.locator(".content-toolbar [data-open-menu]").tap();
    await page.getByRole("dialog", { name: "Điều hướng TesterLab" }).waitFor();
    assert.ok(await page.locator(".qw-popup .quiz-navigator").isHidden());
    await page.keyboard.press("Escape");
    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });
    await capture("custom-vi-light-390");
    await page.setViewportSize({ width: 1440, height: 940 });
    await page.locator(".qw-layout>.quiz-navigator").waitFor();
    await capture("custom-vi-light-1440");
    await page.setViewportSize({ width: 390, height: 840 });
    await page.evaluate(() => {
      location.hash = "_top";
    });
    await page.goBack();
    await page.locator(".quiz-option input:checked").waitFor();
    await page.goBack();
    await page.locator(".qs-saved").waitFor();
    assert.equal(new URL(page.url()).search, "?domain=stable-topic-id");
    await page.goForward();
    await page.locator(".quiz-option input:checked").waitFor();
    assert.equal(page.url(), activeTopic.href);
    await page.goBack();
    await page.locator(".qs-saved").waitFor();
    await page.goBack();
    await page.locator(".qs-counts").waitFor();
    assert.equal(new URL(page.url()).search, "");
    await page.goForward();
    await page.locator(".qs-saved").waitFor();
    assert.equal(await topic.innerText(), chosenTopic);
    await topic.click();
    await topics.waitFor();
    assert.equal(
      await topics.getByRole("option", { selected: true }).innerText(),
      chosenTopic,
    );
    await topic.press("Escape");
    await page.goBack();
    await page.locator(".qs-counts").waitFor();
    await five("RANDOM");
    const newSession = page.getByRole("button", {
      name: "Làm lượt mới",
      exact: true,
    });
    await newSession.click();
    const modal = page.getByRole("dialog");
    await modal.waitFor();
    await capture("setup-replace");
    await page.keyboard.press("Tab");
    assert.ok(
      await modal.evaluate((el) => el.contains(document.activeElement)),
    );
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Escape");
    await modal.waitFor({ state: "hidden" });
    assert.ok(await newSession.evaluate((el) => el === document.activeElement));
    const customId = async () =>
      (await table(page, "quizDrafts")).find(
        (d) =>
          d.purpose === "CUSTOM_QUIZ" &&
          d.mode === "RANDOM" &&
          d.scope.scopeType === "GLOBAL",
      )?.attemptId;
    const original = await customId();
    assert.ok(original);
    await newSession.click();
    await modal.getByRole("button", { name: "Làm lượt mới" }).click();
    await page.locator(".quiz-question-header").waitFor();
    assert.ok(await customId());
    assert.notEqual(await customId(), original);
    assert.equal(await page.locator(".quiz-catalog").count(), 0);
    await backToSetup();
    const answered = (await table(page, "guestQuestionProgress")).map(
      ({ questionId }) => questionId,
    );
    await five(
      "UNANSWERED",
      questions.map(({ id }) => id).filter((id) => !answered.includes(id)),
    );
    await mode("ALL").check();
    await customStart.click();
    await pick("b");
    await backToSetup();
    catalogOffline = true;
    await page.reload();
    await ready();
    await mode("ALL").check();
    await page.getByText(/Chưa đọc được số câu hỏi/).waitFor();
    assert.ok(await newSession.isDisabled());
    await page
      .getByRole("button", { name: "Tiếp tục lượt đã lưu", exact: false })
      .click();
    await page.locator('.quiz-option input[value="b"]:checked').waitFor();
    const savedCustom = (await table(page, "quizDrafts")).find(
      ({ mode }) => mode === "ALL",
    );
    const allPath =
      "/quizzes/workspace/?mode=ALL&attempt=" + savedCustom.attemptId;
    await switchLocale("Ngôn ngữ", "en", "/en" + allPath);
    await page.locator('.quiz-option input[value="b"]:checked').waitFor();
    const restored = (await table(page, "quizDrafts")).find(
      ({ draftKey }) => draftKey === savedCustom.draftKey,
    );
    assert.equal(restored.attemptId, savedCustom.attemptId);
    assert.deepEqual(restored.questions, savedCustom.questions);
    await page.evaluate(
      () => (document.documentElement.dataset.theme = "dark"),
    );
    await capture("custom-en-dark-390");
    await page.setViewportSize({ width: 1440, height: 940 });
    await page.locator(".qw-layout>.quiz-navigator").waitFor();
    await capture("custom-en-dark-1440");
    await page.setViewportSize({ width: 390, height: 840 });
    await switchLocale("Language", "vi", allPath);
    await page.locator('.quiz-option input[value="b"]:checked').waitFor();

    // Reopening the exact language path with a different filter may not
    // restore the old Global assignment under a scoped catalog route.
    const otherScope =
      "/en/quizzes/?domain=stable-topic-id&module=stable-chapter-id&lesson=stable-first";
    await page.evaluate(
      ({ target, draft }) => {
        sessionStorage.setItem(
          "testerlab.quiz-locale-resume",
          JSON.stringify({
            target,
            generation: "00000000-0000-4000-8000-000000000102",
            attemptId: draft.attemptId,
            identity: {
              purpose: draft.purpose,
              scope: draft.scope,
              mode: draft.mode,
            },
            expires: Date.now() + 60_000,
          }),
        );
      },
      { target: otherScope, draft: restored },
    );
    await page.goto(preview.url + otherScope);
    await ready();
    await page.getByRole("group", { name: "Quiz mode", exact: true }).waitFor();
    assert.equal(await page.locator(".quiz-question-header").count(), 0);
    await page.goto(preview.url + "/quizzes/");
    await ready();
    await mode("ALL").check();
    await page
      .getByRole("button", { name: "Tiếp tục lượt đã lưu", exact: false })
      .click();
    await page.locator('.quiz-option input[value="b"]:checked').waitFor();
    catalogOffline = false;
    const currentBookmark = page.getByRole("button", {
      name: "Đánh dấu câu hỏi",
      exact: true,
    });
    for (let i = 0; i < questions.length; i++) {
      if (i > 0) {
        await page
          .getByRole("button", { name: "Câu tiếp", exact: true })
          .click();
        await pick(i < 6 ? "b" : "a");
      }
      if (i < 6) {
        await currentBookmark.waitFor();
        if ((await currentBookmark.getAttribute("aria-pressed")) !== "true")
          await currentBookmark.click();
        await page
          .locator('button[aria-pressed="true"]')
          .filter({ hasText: "Đánh dấu câu hỏi" })
          .waitFor();
      }
    }
    await submit();
    await quizzed();
    assert.equal(gradeCalls, 3);
    await capture("result-vi-light-390");
    await page.keyboard.press("Escape");
    await page
      .locator(".qw-popup .quiz-navigator")
      .waitFor({ state: "hidden" });
    await page.locator(".quiz-carousel button").first().click();
    assert.ok(await page.locator(".qw-popup .quiz-navigator").isHidden());
    await capture("review-vi-light-390");
    await page.setViewportSize({ width: 1440, height: 940 });
    await page.locator(".qw-layout>.quiz-navigator").waitFor();
    await page.evaluate(() => window.scrollTo(0, 0));
    await capture("review-vi-light-1440");
    await page.setViewportSize({ width: 390, height: 840 });
    await page.reload();
    await ready();
    await quizzed();
    assert.equal(new URL(page.url()).pathname, "/quizzes/workspace/");
    assert.equal(gradeCalls, 3);
    assert.ok(await page.locator(".quiz-option input").first().isDisabled());
    await page.keyboard.press("Escape");
    await backToSetup();
    const incorrect = (await table(page, "guestQuestionProgress"))
      .filter(({ lastResult }) => lastResult === "INCORRECT")
      .map(({ questionId }) => questionId);
    await five("INCORRECT", incorrect);
    await five(
      "BOOKMARKED",
      (await table(page, "guestBookmarks")).map(({ targetId }) => targetId),
    );

    await page.goto(preview.url + "/progress/");
    await ready();
    await page.locator("#confirmed-history-title").scrollIntoViewIfNeeded();
    await page
      .getByRole("button", { name: "Lịch sử bài kiểm tra", exact: true })
      .click();
    const details = page.getByRole("button", {
      name: "Xem kết quả",
      exact: true,
    });
    await details.nth(2).waitFor();
    assert.equal(await details.count(), 3);
    await details.last().click();
    await page.locator(".quiz-review-lesson a").waitFor();
    assert.deepEqual(errors, []);
    await page.goto(preview.url + reading);
    await ready();
    await start();
    await pick();
    const beforeRetire = (await table(page, "quizDrafts")).find(
      ({ purpose }) => purpose === "LESSON_QUIZ",
    );
    retiredQuestion = beforeRetire.questions[0].questionId;
    version = "2";
    await submit();
    const restart = page.getByRole("button", {
      name: "Làm lượt mới",
      exact: true,
    });
    await restart.waitFor();
    assert.equal(
      await page.getByRole("heading", { name: "Kết quả bài kiểm tra" }).count(),
      0,
    );
    await restart.click();
    let afterRetire;
    for (let retry = 0; retry < 100; retry++) {
      const row = (await table(page, "quizDrafts")).find(
        ({ draftKey }) => draftKey === beforeRetire.draftKey,
      );
      if (row && row.attemptId !== beforeRetire.attemptId) {
        afterRetire = row;
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.ok(
      afterRetire,
      "The exact Lesson draft key did not receive a new attempt after restart.",
    );
    assert.notEqual(afterRetire.questions[0].questionId, retiredQuestion);
    // An earlier attempt may be replaced before the localized destination
    // mounts. The one-shot navigation hint must not restore the new draft or
    // sample any question. This models the lost tab/document snapshot.
    const bankBeforeStale = bankCalls;
    const previousScope = frozen.scope;
    await page.evaluate(
      ({ target, previous, previousScope }) => {
        sessionStorage.setItem(
          "testerlab.quiz-locale-resume",
          JSON.stringify({
            target,
            generation: "00000000-0000-4000-8000-000000000102",
            attemptId: previous,
            identity: {
              purpose: "LESSON_QUIZ",
              scope: previousScope,
              mode: "RANDOM",
            },
            expires: Date.now() + 60_000,
          }),
        );
      },
      {
        target: "/en" + reading,
        previous: beforeRetire.attemptId,
        previousScope,
      },
    );
    await page.goto(preview.url + "/en" + reading);
    await ready();
    await page.locator("[data-canonical-lesson-quiz]").scrollIntoViewIfNeeded();
    await page
      .getByRole("alert")
      .filter({ hasText: "The draft changed elsewhere." })
      .waitFor();
    assert.equal(await page.locator(".quiz-question-header").count(), 0);
    assert.equal(bankCalls, bankBeforeStale);
    assert.equal(
      (await table(page, "quizDrafts")).find(
        ({ draftKey }) => draftKey === afterRetire.draftKey,
      ).attemptId,
      afterRetire.attemptId,
    );

    const url = preview.url + "/quizzes/workspace/?";
    const wrong = "00000000-0000-4000-8000-000000000011";
    const beforeDenied = await table(page, "quizDrafts");
    for (const query of [
      "mode=RANDOM&attempt=malformed",
      "domain=unknown&mode=ALL",
      "mode=ALL&attempt=" + wrong,
      "mode=ALL&attempt=" + activeTopic.searchParams.get("attempt"),
      "mode=RANDOM&attempt=" + original,
      "mode=ALL&attempt=" + afterRetire.attemptId,
      "lesson=stable-first&mode=ALL&attempt=" + savedCustom.attemptId,
    ]) {
      await page.goto(url + query);
      await ready();
      await page.getByText(/Không thể mở lượt ôn tập này/).waitFor();
      assert.equal(
        await page.locator(".quiz-option,.quiz-catalog,.quiz-feedback").count(),
        0,
      );
    }
    assert.equal(bankCalls, bankBeforeStale);
    assert.deepEqual(await table(page, "quizDrafts"), beforeDenied);
    assert.equal(gradeCalls, 3);
    await page.goto(url + "lesson=stable-first");
    await ready();
    await count.check();
    await page.reload();
    await ready();
    await count.check();
    assert.deepEqual(await table(page, "quizDrafts"), beforeDenied);
    await customStart.evaluate((el) => {
      if (!(el instanceof HTMLButtonElement)) throw new Error("Expected Start");
      el.click();
      el.click();
    });
    await page.locator(".quiz-question-header").waitFor();
    const live = new URL(page.url());
    const exact = live.searchParams.get("attempt");
    assert.ok(exact);
    assert.equal(
      (await table(page, "quizDrafts")).length,
      beforeDenied.length + 1,
    );
    const peer = await guest.newPage();
    await peer.goto(live.href);
    await peer.locator(".quiz-option input").first().check();
    await peer.waitForFunction(async (id) => {
      const db = await new Promise((resolve) => {
        const r = indexedDB.open("testerlab-data");
        r.onsuccess = () => resolve(r.result);
      });
      const row = await new Promise((resolve) => {
        const r = db
          .transaction("quizDrafts")
          .objectStore("quizDrafts")
          .getAll();
        r.onsuccess = () => resolve(r.result.find((d) => d.attemptId === id));
      });
      db.close();
      return Object.keys(row.answers).length > 0;
    }, exact);
    await returnAction.click();
    await leave.getByRole("button", { name: "Có", exact: true }).click();
    await leave.getByRole("alert").waitFor();
    assert.equal(page.url(), live.href);
    await capture("conflict-vi-light-390");
    await leave.getByRole("button", { name: "Không", exact: true }).click();
    await peer.close();
    await page.reload();
    await ready();
    await page.locator(".quiz-option input:checked").waitFor();
    await backToSetup();
    assert.equal(
      new URL(page.url()).search,
      "?domain=stable-topic-id&module=stable-chapter-id&lesson=stable-first",
    );
    await page.goto(preview.url + allPath);
    await quizzed();
    await page.keyboard.press("Escape");
    await page
      .getByRole("button", { name: "Làm lượt mới", exact: true })
      .click();
    await customStart.waitFor();
    assert.ok(!new URL(page.url()).searchParams.has("attempt"));
    await customStart.click();
    await page.locator(".quiz-question-header").waitFor();
    assert.notEqual(
      new URL(page.url()).searchParams.get("attempt"),
      savedCustom.attemptId,
    );
    assert.equal(gradeCalls, 3);
    const replay = new URL(page.url());
    const replayDraft = (await table(page, "quizDrafts")).find(
      (row) => row.attemptId === replay.searchParams.get("attempt"),
    );
    assert.ok(replayDraft);
    const bankBeforeExpiry = bankCalls;
    await page.clock.setFixedTime(new Date(replayDraft.expiresAt + 1));
    await page.reload();
    await page.getByText("Lượt này không còn hiệu lực.").waitFor();
    assert.equal(await page.locator(".quiz-option").count(), 0);
    assert.equal(bankCalls, bankBeforeExpiry);
    // Expiry during an edit is a durable lock, even after a double Reload.
    await page.clock.setFixedTime(new Date(afterRetire.expiresAt - 60000));
    await page.goto(preview.url + reading);
    await ready();
    await lessonBox.scrollIntoViewIfNeeded();
    await lessonBox
      .getByRole("button", { name: "Tiếp tục lượt đã lưu" })
      .click();
    const firstAnswer = lessonBox.locator(".quiz-option input").first();
    await firstAnswer.waitFor({ state: "attached" });
    await page.clock.setFixedTime(new Date(afterRetire.expiresAt + 1));
    await firstAnswer.check();
    const readAgain = lessonBox.getByRole("button", {
      name: "Đọc lại bản nháp",
    });
    await readAgain.evaluate((button) => {
      if (!(button instanceof HTMLButtonElement))
        throw new Error("Draft recovery must remain a native button.");
      button.click();
      button.click();
    });
    await readAgain.waitFor({ state: "detached" });
    const ended = lessonBox.getByText("Lượt này không còn hiệu lực.");
    assert.ok(await ended.isVisible());
    assert.ok(await firstAnswer.isDisabled());
    assert.ok(await restart.isEnabled());
    // A network error on replacement must not unlock the expired EDITING
    // assignment, lose the only recovery action, or allocate another draft.
    await page.clock.setFixedTime(new Date(afterRetire.expiresAt + 1));
    await page.goto(preview.url + reading);
    await ready();
    await lessonBox.scrollIntoViewIfNeeded();
    await lessonBox
      .getByRole("button", { name: "Tiếp tục lượt đã lưu" })
      .click();
    await ended.waitFor();
    await page.evaluate(() => localStorage.setItem("fixture-offline", "1"));
    await restart.click();
    await page
      .locator('[data-sonner-toast][data-type="error"]')
      .filter({ hasText: "Cần kết nối mạng" })
      .waitFor();
    assert.ok(await ended.isVisible());
    assert.ok(await restart.isEnabled());
    assert.ok(
      await lessonBox.locator(".quiz-option input").first().isDisabled(),
    );
    assert.equal(
      (await table(page, "quizDrafts")).find(
        (row) => row.draftKey === afterRetire.draftKey,
      )?.attemptId,
      afterRetire.attemptId,
    );
    assert.equal(bankCalls, bankBeforeExpiry);
    await page.evaluate(() => localStorage.removeItem("fixture-offline"));
    const accountContext = await browser.newContext({
      viewport: { width: 320, height: 720 },
    });
    await accountContext.addInitScript(() =>
      localStorage.setItem("fixture-account", "1"),
    );
    const account = await accountContext.newPage();
    account.on("pageerror", (error) => errors.push(String(error)));
    let fixed;
    let creation = 0;
    let rejectedCustomId;
    let customFixed;
    let restore = 0;
    let submitted = 0;
    const accountGate = Promise.withResolvers();
    await account.route(preview.url + "/rest/v1/**", async (route) => {
      const path = new URL(route.request().url());
      const call = path.pathname.split("/").at(-1);
      const body =
        route.request().method() === "POST"
          ? route.request().postDataJSON()
          : null;
      let reply;
      assert.notEqual(call, "get_content_registry_state");
      assert.ok(
        !Object.keys(body ?? {}).some((key) => key.startsWith("p_expected_")),
      );
      if (
        call === "get_question_bank_summary" &&
        body.p_scope.scopeType === "GLOBAL"
      ) {
        const total = rejectedCustomId ? 6 : 12;
        reply = {
          total,
          questionBankRevision: rejectedCustomId ? "2" : "1",
          assessment: null,
          groups: [{ scopeId: "stable-topic-id", count: total }],
        };
      } else if (call === "get_question_bank_summary") {
        assert.deepEqual(body, {
          p_scope: { scopeType: "LESSON", scopeId: "stable-first" },
        });
        reply = {
          questionBankRevision: "1",
          total: byScope(body.p_scope).length,
          groups: [],
          assessment: {
            version: 1,
            questionCount: 1,
            lessonIds: ["stable-first"],
          },
        };
      } else if (
        call === "create_quiz_assignment" &&
        body.p_request.purpose === "CUSTOM_QUIZ"
      ) {
        assert.equal(body.p_request.mode, "RANDOM");
        if (body.p_request.count === 10) {
          rejectedCustomId = body.p_attempt_id;
          return route.fulfill({
            status: 400,
            json: { code: "P0001", message: "INSUFFICIENT_QUESTIONS" },
          });
        }
        assert.equal(body.p_request.count, 5);
        assert.ok(rejectedCustomId && body.p_attempt_id !== rejectedCustomId);
        customFixed = {
          ...fixed,
          attemptId: body.p_attempt_id,
          purpose: "CUSTOM_QUIZ",
          scope: { scopeType: "GLOBAL", scopeId: "global" },
          assessmentVersion: null,
          questions: questions.slice(0, 5).map((q) => ({
            ...fixed.questions[0],
            questionId: q.id,
            content: q.content,
          })),
        };
        reply = customFixed;
      } else if (call === "create_quiz_assignment") {
        creation++;
        assert.equal(creation, 1);
        assert.deepEqual(body.p_request, {
          purpose: "LESSON_QUIZ",
          lessonId: "stable-first",
          assessmentVersion: 1,
        });
        const now = Date.now();
        const q = questions[0];
        fixed = {
          attemptId: body.p_attempt_id,
          purpose: "LESSON_QUIZ",
          scope: { scopeType: "LESSON", scopeId: q.lessonId },
          mode: "RANDOM",
          assessmentVersion: 1,
          questions: [
            {
              questionId: q.id,
              questionVersion: q.version,
              lessonId: q.lessonId,
              type: q.type,
              content: q.content,
              options: q.options,
              translations: null,
            },
          ],
          createdAt: new Date(now).toISOString(),
          expiresAt: new Date(now + 7 * 86400000).toISOString(),
        };
        return route.abort("failed");
      } else if (call === "get_quiz_assignment") {
        if (body.p_attempt_id === rejectedCustomId)
          return route.fulfill({
            status: 400,
            json: { code: "P0001", message: "NOT_FOUND" },
          });
        if (body.p_attempt_id === customFixed?.attemptId)
          return route.fulfill({ json: customFixed });
        restore++;
        if (body.p_attempt_id === replayDraft.attemptId)
          return route.fulfill({
            status: 400,
            json: { code: "P0001", message: "ASSIGNMENT_REVOKED" },
          });
        assert.equal(body.p_attempt_id, fixed.attemptId);
        reply = fixed;
      } else if (call === "question_progress" || call === "bookmarks") {
        assert.equal(
          path.searchParams.get("user_id"),
          "eq.00000000-0000-4000-8000-000000000101",
        );
        reply = [];
      } else if (call === "submit_quiz") {
        submitted++;
        await accountGate.promise;
        assert.equal(body.p_attempt_id, fixed.attemptId);
        assert.deepEqual(body.p_answers, [
          { questionId: questions[0].id, selectedAnswerIds: ["a"] },
        ]);
        reply = {
          attemptId: fixed.attemptId,
          submittedAt: new Date().toISOString(),
          passed: true,
          totalQuestions: 1,
          correctAnswers: 1,
          incorrectAnswers: 0,
          score: 100,
          questionResults: [
            {
              ...fixed.questions[0],
              selectedAnswerIds: ["a"],
              correctAnswerIds: ["a"],
              isCorrect: true,
              explanation: "Kết quả tài khoản fixture.",
              references: [],
            },
          ],
        };
        delete reply.questionResults[0].type;
      } else if (call === "get_quiz_attempt_detail") {
        return route.fulfill({
          status: 400,
          json: { code: "P0001", message: "NOT_FOUND" },
        });
      } else {
        assert.fail("Unexpected Account call: " + call);
      }
      await route.fulfill({ json: reply });
    });
    const accountReady = async () => {
      await account.locator('body[data-fixture-ready="1"]').waitFor();
      await account
        .locator("[data-canonical-lesson-quiz]")
        .scrollIntoViewIfNeeded();
    };
    const startAccount = () =>
      account
        .getByRole("button", { name: "Bắt đầu kiểm tra", exact: true })
        .click();
    await account.goto(preview.url + reading);
    await accountReady();
    await startAccount();
    await account
      .locator('[data-sonner-toast][data-type="error"]')
      .filter({ hasText: "Cần kết nối mạng" })
      .waitFor();
    await account.reload();
    await accountReady();
    await startAccount();
    await account.locator('.quiz-option input[value="a"]').check();
    assert.equal(restore, 1);
    assert.equal(
      (await table(account, "quizDrafts")).some(({ draftKey }) =>
        draftKey.startsWith("@create:"),
      ),
      false,
    );
    await account.evaluate(() => localStorage.setItem("fixture-offline", "1"));
    await account.getByRole("button", { name: "Nộp bài", exact: true }).click();
    await account.getByText("Đang chờ xác nhận.", { exact: false }).waitFor();
    assert.equal(submitted, 0);
    assert.equal(
      await account.locator("body").getAttribute("data-fixture-confirmed"),
      null,
    );
    await account.reload();
    await accountReady();
    await account
      .getByRole("button", { name: "Tiếp tục lượt đã lưu", exact: true })
      .click();
    await account.locator('.quiz-option input[value="a"]:checked').waitFor();
    assert.equal(
      await account.locator('.quiz-option input[value="a"]').isDisabled(),
      true,
    );
    const pendingAccount = await frozenGeometry(account);
    try {
      await account.evaluate(() => {
        localStorage.removeItem("fixture-offline");
        document.dispatchEvent(new Event("fixture-online"));
      });
      await account.locator(".quiz-submit-overlay").waitFor();
      assert.deepEqual(await frozenGeometry(account), pendingAccount);
    } finally {
      accountGate.resolve();
    }
    await account
      .getByRole("heading", { name: "Kết quả bài kiểm tra" })
      .waitFor();
    assert.equal(submitted, 1);
    assert.equal(await account.locator(".quiz-review-lesson a").count(), 1);
    assert.equal(await account.locator(".quiz-feedback-references").count(), 0);
    assert.equal(
      await account.locator("body").getAttribute("data-fixture-confirmed"),
      "1",
    );
    assert.equal(
      await account.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    // A matching local account draft must not bypass an online revocation.
    await account.evaluate(async (draft) => {
      const db = await new Promise((resolve) => {
        const r = indexedDB.open("testerlab-data");
        r.onsuccess = () => resolve(r.result);
      });
      await new Promise((resolve, reject) => {
        const tx = db.transaction(["quizDrafts", "metadata"], "readwrite");
        const owner = tx.objectStore("metadata").get("activeOwner");
        owner.onsuccess = () =>
          tx
            .objectStore("quizDrafts")
            .put({ ...draft, ownerKey: owner.result.value });
        tx.oncomplete = resolve;
        tx.onerror = reject;
      });
      db.close();
    }, replayDraft);
    await account.goto(replay.href);
    await account.getByText("Lượt này không còn hiệu lực.").waitFor();
    assert.equal(await account.locator(".quiz-option").count(), 0);
    assert.equal(creation, 1);
    assert.equal(restore, 2);
    assert.equal(submitted, 1);
    const startCustom = account.getByRole("button", {
      name: "Bắt đầu ôn tập",
      exact: true,
    });
    const openGlobal = async () => {
      await account.goto(preview.url + "/quizzes/workspace/?mode=RANDOM");
      await account.locator('body[data-fixture-ready="1"]').waitFor();
    };
    await openGlobal();
    await account.locator('input[name="count"][value="10"]').check();
    await startCustom.click();
    await account
      .getByText("Không đủ câu hỏi cho số câu đã chọn.", { exact: true })
      .first()
      .waitFor();
    assert.ok(rejectedCustomId);
    assert.equal(
      (await table(account, "quizDrafts")).some(
        ({ request }) => request?.attemptId === rejectedCustomId,
      ),
      false,
    );
    await openGlobal();
    await account.locator('input[name="count"][value="5"]').check();
    await startCustom.click();
    await account.locator('.quiz-option input[value="a"]').first().waitFor();
    assert.ok(customFixed && customFixed.questions.length === 5);
    assert.notEqual(customFixed.attemptId, rejectedCustomId);
    assert.deepEqual(errors, []);
    await accountContext.close();

    console.log(
      "PASS " +
        (development ? "dev" : "preview") +
        ": three canonical Quiz purposes, existing Markdown, real IndexedDB Guest draft/offline/commit, bookmark and bounded history; Account lost create ACK uses same ID after reload, immutable offline queue/reload confirmed replay, and lower-count retry after a definitive Account rejection (simulated loopback wire).",
    );
  } finally {
    await browser.close();
    preview.server.kill();
  }
} finally {
  await fixture.dispose();
}
