import assert from "node:assert/strict";
import { chromium, expect } from "playwright/test";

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

async function checkIncompleteSubmit(page) {
  const submit = action(page, "Nộp bài");
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveAccessibleDescription(
    "Trả lời tất cả câu hỏi để nộp bài.",
  );
  assert.equal(
    await workspace(page).locator(".quiz-footer-validation").count(),
    0,
  );
  const reason = await submit.getAttribute("aria-describedby");
  assert.equal(
    await page.evaluate((id) => document.getElementById(id)?.hidden, reason),
    true,
  );
}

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
  page.setDefaultTimeout(12_000);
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
    await heading(page, "Ôn tập kiến thức").waitFor();
    assert.equal(await workspace(page).locator(".quiz-position").count(), 1);
    await checkIncompleteSubmit(page);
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
    await page.getByLabel("Fixture locale", { exact: true }).selectOption("en");
    await heading(page, "Knowledge review").waitFor();
    assert.equal(await option(page, "three").isChecked(), true);
    await expect(action(page, "Submit quiz")).toBeEnabled();
    await expect(action(page, "Submit quiz")).not.toHaveAttribute(
      "aria-describedby",
    );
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
    assert.equal(await workspace(page).locator(".quiz-position").count(), 10);
    const panel = workspace(page).locator(".quiz-navigator");
    await panel.waitFor();
    assert.ok(
      (await panel.boundingBox()).x >
        (await workspace(page).locator(".quiz-main").boundingBox()).x,
    );
    for (let i = 1; i <= 10; i++) {
      if (i > 1) await pos(panel, i).press("Enter");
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
    const submitBox = await action(page, "Nộp bài").boundingBox();
    await action(page, "Nộp bài").evaluate((element) => {
      element.click();
      element.click();
    });
    await workspace(page)
      .getByRole("status")
      .getByText("Đang nộp bài…")
      .waitFor();
    assert.equal(await action(page, "Nộp bài").isDisabled(), true);
    const failedSubmit = page
      .locator('[data-sonner-toast][data-type="error"]')
      .filter({ hasText: "Chưa nộp được bài." });
    await expect(failedSubmit).toHaveCount(1);
    assert.deepEqual(await action(page, "Nộp bài").boundingBox(), submitBox);
    assert.equal(await workspace(page).getByRole("alert").count(), 0);
    assert.equal(
      await page.locator("[data-fixture-submissions]").textContent(),
      "Fixture submissions: 1",
    );
    assert.equal(await option(page, "two").isChecked(), true);
    await action(page, "Nộp bài").click();
    await heading(page, "Kết quả bài kiểm tra").waitFor();
    await workspace(page).getByText("Chính xác.", { exact: true }).waitFor();
    assert.equal(
      await page.locator("[data-fixture-submissions]").textContent(),
      "Fixture submissions: 2",
    );
    await action(page, "Làm lượt mới").click();
    await page
      .locator('[data-sonner-toast][data-type="error"]')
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
    if (!(await page.locator("#site-account").isVisible()))
      await page.locator(".account-dropdown > [data-dropdown-trigger]").click();
    await page.getByRole("button", { name: "Giao diện", exact: true }).click();
    await page.locator('[data-select-theme="dark"]').click();
    await page.locator('html[data-theme="dark"]').waitFor();
    const panel = page.locator(".qw-popup .tl-dropdown-panel");
    await page.locator(".qw-popup button.tl-dropdown-trigger").press("Space");
    await pos(panel, 11).press("Enter");
    await heading(page, "Câu 11 / 11").waitFor();
    assert.ok(await panel.isHidden());
    await option(page, "three").check();
    await page.getByRole("button", { name: "Remount fixture" }).click();
    await heading(page, "Câu 11 / 11").waitFor();
    assert.equal(await option(page, "three").isChecked(), true);
    await page.getByLabel("Fixture locale", { exact: true }).selectOption("en");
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
    const panel = page.locator(".qw-popup .tl-dropdown-panel");
    await page.locator(".qw-popup button.tl-dropdown-trigger").press("Enter");
    assert.equal(await panel.locator(".quiz-position").count(), 200);
    await pos(panel, 200).press("Enter");
    await heading(page, "Câu 200 / 200").waitFor();
    assert.equal(await action(page, "Câu tiếp").isDisabled(), true);
    assert.equal(await action(page, "Nộp bài").isDisabled(), true);
    await option(page, "one").check();
    await action(page, "Câu trước").press("Enter");
    await heading(page, "Câu 199 / 200").waitFor();
    await page.locator(".qw-popup button.tl-dropdown-trigger").press("Enter");
    assert.match(
      await pos(panel, 200).getAttribute("aria-label"),
      /Đã trả lời/,
    );
    await checkWidth(page);
    assert.deepEqual(failures, []);
    await page.close();
  }
  for (const scenario of ["five", "thirty", "fifty"]) {
    const { page, failures } = await open(scenario, 1440);
    for (const width of [1440, 1024, 1008, 1007, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 850 });
      const mobile = width < 1008;
      const trigger = page.locator(".qw-popup .tl-dropdown-trigger");
      await trigger.waitFor({ state: mobile ? "visible" : "hidden" });
      await checkWidth(page);
      const desktop = page.locator(".qw-layout>.quiz-navigator");
      if (mobile) {
        await trigger.click();
        await page.locator(".qw-popup .quiz-navigator").waitFor();
      } else {
        await desktop.waitFor();
        assert.equal((await desktop.boundingBox()).width, 300);
      }
      const buttons = page.locator(".quiz-position");
      assert.equal(
        await buttons.count(),
        { five: 5, thirty: 30, fifty: 50 }[scenario],
      );
      await buttons.last().click();
      await action(page, "Đánh dấu câu hỏi").click();
      if (mobile) await trigger.click();
      await buttons.last().locator("svg").waitFor();
      assert.equal(await buttons.last().getAttribute("aria-current"), "step");
      if (process.env.QUIZ_VISUAL_DIR)
        await page.screenshot({
          animations: "disabled",
          path:
            process.env.QUIZ_VISUAL_DIR +
            "/" +
            scenario +
            "-" +
            width +
            "-map.png",
        });
      if (mobile) {
        await page.keyboard.press("Escape");
        await page
          .locator(".qw-popup .quiz-navigator")
          .waitFor({ state: "hidden" });
      }
      await checkWidth(page);
      assert.equal(
        await page
          .locator(".tl-action-bar")
          .evaluate((el) => getComputedStyle(el).position === "fixed"),
        width < 1008,
      );
      if (process.env.QUIZ_VISUAL_DIR)
        await page.screenshot({
          animations: "disabled",
          path:
            process.env.QUIZ_VISUAL_DIR + "/" + scenario + "-" + width + ".png",
        });
      await action(page, "Đánh dấu câu hỏi").click();
    }
    assert.deepEqual(failures, []);
    await page.close();
  }
  {
    const { page, failures } = await open("fifty", 390);
    const trigger = page.locator(".qw-popup .tl-dropdown-trigger");
    const panel = page.locator(".qw-popup .tl-dropdown-panel");
    await checkIncompleteSubmit(page);
    await trigger.press("Enter");
    await pos(panel, 50).press("Enter");
    await heading(page, "Câu 50 / 50").waitFor();
    await trigger.press("Enter");
    await panel.waitFor();
    // Resize while the map is open; the active cell must stay within its own
    // scroller, and neither it nor the panel may cover the fixed actions.
    for (const [width, height] of [
      [320, 400],
      [390, 450],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      const geometry = await page.waitForFunction(() => {
        const panel = document.querySelector(".qw-popup .tl-dropdown-panel");
        const cell = panel?.querySelector("[aria-current=step]");
        const list = panel?.querySelector(".quiz-positions");
        const bar = document.querySelector(".qw-standard .tl-action-bar");
        if (!panel || !cell || !list || !bar) return;
        const bounds = panel.getBoundingClientRect();
        const footerTop = bar.getBoundingClientRect().top;
        const viewport = list.getBoundingClientRect();
        const active = cell.getBoundingClientRect();
        if (
          getComputedStyle(bar).position === "fixed" &&
          bounds.bottom <= footerTop - 7 &&
          active.top >= viewport.top - 1 &&
          active.bottom <= viewport.bottom + 1 &&
          viewport.bottom <= bounds.bottom &&
          list.scrollHeight > list.clientHeight
        )
          return {
            panelBottom: bounds.bottom,
            footerTop,
            listHeight: viewport.height,
          };
      });
      console.log(width + "x" + height, await geometry.jsonValue());
      if (process.env.QUIZ_VISUAL_DIR)
        await page.screenshot({
          animations: "disabled",
          path:
            process.env.QUIZ_VISUAL_DIR +
            "/fifty-" +
            width +
            "x" +
            height +
            "-map.png",
        });
    }
    await pos(panel, 49).press("Enter");
    await heading(page, "Câu 49 / 50").waitFor();
    assert.ok(await panel.isHidden());
    assert.equal(
      await heading(page, "Câu 49 / 50").evaluate(
        (el) => el === document.activeElement,
      ),
      true,
    );
    assert.deepEqual(failures, []);
    await page.close();
  }
  console.log(
    "Quiz fixtures: 1/5/10/11/30/50/200, 1440/1024/1008/1007/768/390/320px, right/toolbar popup navigation, keyboard/focus, controlled restore, VI/EN/fallback, theme, Markdown, bookmark, guard/error/result/retry passed.",
  );
} finally {
  await browser.close();
}
