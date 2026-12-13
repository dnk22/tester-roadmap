import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.QUIZ_SMOKE_URL ?? "http://127.0.0.1:4385";
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
});

const workspace = (page) => page.locator(".quiz-workspace");
const heading = (page, name) =>
  workspace(page).getByRole("heading", { name, exact: true });
const action = (page, name) =>
  workspace(page).getByRole("button", { name, exact: true });
const option = (page, id) => workspace(page).locator(`input[value="${id}"]`);
const carousel = (page) => workspace(page).locator(".quiz-carousel");
const pos = (scope, index) =>
  scope.getByRole("button", {
    name: new RegExp(`(?:Chuyển tới câu|Go to question) ${index}:`),
  });

async function checkWidth(page) {
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
}

async function open(scenario, width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme: "light",
  });
  const failures = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") failures.push(message.text());
  });
  const response = await page.goto(`${origin}/__fixtures/quiz/${scenario}/`, {
    waitUntil: "networkidle",
  });
  assert.equal(response?.status(), 200);
  assert.equal(
    await page.locator('meta[name="robots"]').getAttribute("content"),
    "noindex",
  );
  assert.equal(await page.locator("[data-pagefind-body]").count(), 0);
  await page.evaluate(() => document.fonts.ready);
  await checkWidth(page);
  return { page, failures };
}

try {
  {
    const { page, failures } = await open("single", 1440);
    await heading(page, "Kiểm tra kiến thức").waitFor();
    assert.equal(await carousel(page).locator(".quiz-position").count(), 1);
    assert.equal(await action(page, "Nộp bài").isDisabled(), true);
    assert.equal(await workspace(page).getByText("Giải thích mẫu").count(), 0);
    assert.equal(await workspace(page).locator("table").count(), 1);
    assert.equal(
      await workspace(page).locator("pre code").textContent(),
      "Trạng thái: mẫu\n",
    );
    const image = workspace(page).getByRole("img", {
      name: "Biểu tượng TesterLab",
    });
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((element) => element.decode());
    assert.equal(
      await workspace(page)
        .getByRole("link", { name: "danh mục Quiz (fixture)" })
        .getAttribute("href"),
      "/quizzes/",
    );
    assert.equal(
      await workspace(page).locator(".quiz-markdown span[data-marker]").count(),
      0,
    );
    const mark = action(page, "Đánh dấu câu hỏi");
    await mark.press("Enter");
    assert.equal(await mark.getAttribute("aria-pressed"), "true");
    await option(page, "three").press("Space");
    assert.equal(await option(page, "three").isChecked(), true);
    await page.getByRole("button", { name: "Ngôn ngữ", exact: true }).click();
    await page.locator("[data-select-locale=en]").click();
    await heading(page, "Knowledge Check").waitFor();
    assert.equal(await option(page, "three").isChecked(), true);
    await workspace(page).getByText("illustrative", { exact: true }).waitFor();
    await action(page, "Submit quiz").click();
    await heading(page, "Quiz results").waitFor();
    assert.equal(
      await heading(page, "Quiz results").evaluate(
        (element) => element === document.activeElement,
      ),
      true,
    );
    await workspace(page).getByText("Incorrect.", { exact: true }).waitFor();
    assert.equal(
      await workspace(page)
        .getByRole("link", { name: "Demo ôn tập" })
        .getAttribute("href"),
      "/quizzes/",
    );
    assert.equal(await option(page, "three").isDisabled(), true);
    await workspace(page)
      .getByText("Correct answer", { exact: true })
      .waitFor();
    await workspace(page).getByText("Selected", { exact: true }).waitFor();
    await checkWidth(page);
    assert.deepEqual(failures, []);
    await page.close();
  }

  {
    const { page, failures } = await open("ten", 1440);
    assert.equal(await carousel(page).locator(".quiz-position").count(), 10);
    const panel = workspace(page).locator(".quiz-navigator-wide");
    await panel.waitFor();
    assert.ok(
      (await panel.boundingBox()).x <
        (await workspace(page).locator(".quiz-main").boundingBox()).x,
    );
    for (let i = 1; i <= 10; i++) {
      if (i > 1) await pos(carousel(page), i).press("Enter");
      await heading(page, `Câu ${i} / 10`).waitFor();
      if (i > 1)
        assert.equal(
          await heading(page, `Câu ${i} / 10`).evaluate(
            (el) => el === document.activeElement,
          ),
          true,
        );
      await option(page, "one").check();
      if (i === 2) {
        await option(page, "two").check();
        assert.equal(await option(page, "one").isChecked(), true);
      }
    }
    assert.match(await pos(panel, 2).getAttribute("aria-label"), /Đã trả lời/);
    await pos(panel, 2).click();
    assert.equal(await option(page, "one").isChecked(), true);
    assert.equal(await option(page, "two").isChecked(), true);
    assert.equal(
      await workspace(page).getByText("Chính xác.", { exact: true }).count(),
      0,
    );
    await action(page, "Nộp bài").evaluate((element) => {
      element.click();
      element.click();
    });
    await workspace(page)
      .getByRole("status")
      .getByText("Đang nộp bài…")
      .waitFor();
    assert.equal(await action(page, "Nộp bài").isDisabled(), true);
    await workspace(page).getByRole("alert").waitFor();
    assert.equal(
      await page.locator("[data-fixture-submissions]").textContent(),
      "Fixture submissions: 1",
    );
    assert.equal(await option(page, "two").isChecked(), true);
    await action(page, "Thử nộp lại").click();
    await heading(page, "Kết quả bài kiểm tra").waitFor();
    await workspace(page).getByText("Chính xác.", { exact: true }).waitFor();
    assert.equal(
      await page.locator("[data-fixture-submissions]").textContent(),
      "Fixture submissions: 2",
    );
    await action(page, "Làm lượt mới").click();
    await workspace(page)
      .getByRole("alert")
      .getByText("Chưa mở được lượt mới. Kết quả vẫn còn.")
      .waitFor();
    await action(page, "Làm lượt mới").click();
    await heading(page, "Câu 1 / 10").waitFor();
    assert.equal(await option(page, "one").isChecked(), false);
    assert.equal(await action(page, "Nộp bài").isDisabled(), true);
    assert.deepEqual(failures, []);
    await page.close();
  }

  {
    const { page, failures } = await open("compact", 768);
    await heading(page, "Câu 2 / 11").waitFor();
    assert.equal(await carousel(page).locator(".quiz-position").count(), 0);
    assert.equal(await option(page, "two").isChecked(), true);
    await page.getByRole("button", { name: "Giao diện", exact: true }).click();
    await page.locator('[data-select-theme="dark"]').click();
    await page.locator('html[data-theme="dark"]').waitFor();
    const panel = workspace(page).locator(".quiz-navigator-narrow");
    await panel.locator("summary").press("Space");
    await pos(panel, 11).press("Enter");
    await heading(page, "Câu 11 / 11").waitFor();
    assert.equal(await panel.getAttribute("open"), null);
    await option(page, "three").check();
    await page.getByRole("button", { name: "Remount fixture" }).click();
    await heading(page, "Câu 11 / 11").waitFor();
    assert.equal(await option(page, "three").isChecked(), true);
    await page.getByRole("button", { name: "Ngôn ngữ", exact: true }).click();
    await page.locator("[data-select-locale=en]").click();
    await heading(page, "Question 11 / 11").waitFor();
    await workspace(page)
      .getByText("This content is currently available in Vietnamese.", {
        exact: true,
      })
      .first()
      .waitFor();
    assert.equal(await option(page, "three").isChecked(), true);
    await checkWidth(page);
    assert.deepEqual(failures, []);
    await page.close();
  }

  {
    const { page, failures } = await open("cap", 320);
    const panel = workspace(page).locator(".quiz-navigator-narrow");
    await panel.locator("summary").press("Enter");
    assert.equal(await panel.locator(".quiz-position").count(), 200);
    await pos(panel, 200).press("Enter");
    await heading(page, "Câu 200 / 200").waitFor();
    assert.equal(await action(page, "Câu tiếp").isDisabled(), true);
    assert.equal(await action(page, "Nộp bài").isDisabled(), true);
    await option(page, "one").check();
    await action(page, "Câu trước").press("Enter");
    await heading(page, "Câu 199 / 200").waitFor();
    await panel.locator("summary").press("Enter");
    assert.match(
      await pos(panel, 200).getAttribute("aria-label"),
      /Đã trả lời/,
    );
    await checkWidth(page);
    assert.deepEqual(failures, []);
    await page.close();
  }
  console.log(
    "Quiz fixtures: 1/10/11/200, 1440/768/320px, left/disclosure navigation, keyboard/focus, controlled restore, VI/EN/fallback, theme, Markdown, bookmark, guard/error/result/retry passed.",
  );
} finally {
  await browser.close();
}
