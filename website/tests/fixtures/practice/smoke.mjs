import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.PRACTICE_SMOKE_URL ?? "http://127.0.0.1:4387";
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
});
const workspace = (page) => page.locator(".practice-workspace");
const action = (scope, name) =>
  scope.getByRole("button", { name, exact: true });
const isFocused = (locator) =>
  locator.evaluate((el) => el === document.activeElement);

async function open(scenario, width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme: "light",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  assert.equal(
    (
      await page.goto(`${origin}/__fixtures/practice/${scenario}/`, {
        waitUntil: "networkidle",
      })
    )?.status(),
    200,
  );
  assert.equal(
    await page.locator('meta[name="robots"]').getAttribute("content"),
    "noindex",
  );
  assert.equal(await page.locator("[data-pagefind-body]").count(), 0);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    `${scenario}: overflow at ${width}`,
  );
  return { page, errors };
}

async function changeLocale(page, from, to) {
  await page
    .getByRole("button", {
      name: from === "vi" ? "Ngôn ngữ" : "Language",
      exact: true,
    })
    .click();
  await page.locator(`[data-select-locale=${to}]`).click();
}

try {
  {
    const { page, errors } = await open("standard", 1440);
    const scope = workspace(page);
    const input = scope.getByRole("textbox", { name: "Giá trị thử" });
    const submit = action(scope, "Nộp bài");
    assert.ok(await submit.isDisabled());
    const reference = scope.getByRole("link", {
      name: "Bài thực hành Demo có sẵn",
    });
    assert.equal(
      await reference.getAttribute("href"),
      "/__fixtures/practice/standard/",
    );
    const hint = scope.locator("summary");
    await hint.focus();
    await hint.press("Enter");
    await scope.getByText("Có thể dùng bàn phím.", { exact: true }).waitFor();
    await input.fill("not-pass");
    await submit.press("Enter");
    await scope.getByText("Đang xử lý…", { exact: true }).waitFor();
    assert.equal(await action(scope, "Đặt lại").isDisabled(), true);
    await scope.getByText("Chưa đạt yêu cầu", { exact: true }).waitFor();
    await scope.getByText("Đã hoàn thành lượt này.", { exact: true }).waitFor();
    assert.ok(await isFocused(scope.locator(".practice-result")));
    await changeLocale(page, "vi", "en");
    await scope
      .getByRole("heading", { name: "Demo · Practice layout", exact: true })
      .waitFor();
    assert.equal(
      await scope.getByRole("textbox", { name: "Test value" }).inputValue(),
      "not-pass",
    );
    await action(scope, "Reset").click();
    assert.equal(
      await scope.getByRole("textbox", { name: "Test value" }).inputValue(),
      "",
    );
    assert.ok(
      await isFocused(
        scope.getByRole("heading", { name: "Activity", exact: true }),
      ),
    );
    assert.equal(await scope.locator(".practice-result").count(), 0);
    assert.deepEqual(errors, []);
    await page.close();
  }
  for (const width of [1440, 768, 390, 320]) {
    const { page, errors } = await open("split", width);
    const scope = workspace(page);
    const tasks = await scope.locator(".practice-task-panel").boundingBox();
    const activity = await scope.locator(".practice-activity").boundingBox();
    assert.ok(tasks && activity);
    if (width === 1440)
      assert.ok(
        tasks.x + tasks.width <= activity.x,
        "tasks should be left of activity",
      );
    if (width <= 390)
      assert.ok(
        tasks.y + tasks.height <= activity.y,
        "tasks should stack before activity",
      );

    if (width === 390) {
      await scope.getByRole("textbox", { name: "Giá trị thử" }).fill("fixture");
      await action(scope, "Thử gửi ghi chú").click();
      await scope
        .getByText("Đã gọi callback kiểm thử. Không lưu dữ liệu.", {
          exact: true,
        })
        .waitFor();
      await action(scope, "Nộp bài").click();
      const alert = scope.getByRole("alert");
      await alert.getByText("Chưa xử lý được lượt này. Thử lại nhé.").waitFor();
      assert.ok(await isFocused(alert));
      assert.equal(
        await scope.getByRole("textbox", { name: "Giá trị thử" }).inputValue(),
        "fixture",
      );
      await action(scope, "Nộp bài").click();
      await scope.getByText("Đã tự đánh giá", { exact: true }).waitFor();
      for (const [mode, expected] of [
        ["dark", "dark"],
        ["light", "light"],
        ["auto", "light"],
      ]) {
        await page
          .getByRole("button", { name: "Giao diện", exact: true })
          .click();
        const option = page.locator(`[data-select-theme=${mode}]`);
        await option.click();
        assert.equal(await option.getAttribute("aria-pressed"), "true");
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          expected,
        );
      }
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
  {
    const { page, errors } = await open("unassessed", 390);
    const scope = workspace(page);
    await changeLocale(page, "vi", "en");
    await scope
      .getByText("This practice is currently available in Vietnamese.", {
        exact: true,
      })
      .waitFor();
    assert.equal(
      await scope
        .getByRole("heading", { name: "Demo · Bố cục thực hành", exact: true })
        .getAttribute("lang"),
      "vi",
    );
    await scope.getByRole("textbox", { name: "Test value" }).fill("observe");
    await action(scope, "Submit practice").click();
    await scope.getByText("Not assessed", { exact: true }).waitFor();
    await scope
      .getByText("This attempt is complete.", { exact: true })
      .waitFor();
    assert.deepEqual(errors, []);
    await page.close();
  }
  {
    const { page, errors } = await open("empty", 320);
    const scope = workspace(page);
    await scope
      .getByText("Hoạt động chưa sẵn sàng.", { exact: true })
      .waitFor();
    assert.equal(await scope.getByRole("button").count(), 0);
    assert.equal(
      await scope
        .getByRole("heading", { name: "Tài liệu tham khảo", exact: true })
        .count(),
      0,
    );
    assert.deepEqual(errors, []);
    await page.close();
  }
  {
    const { page, errors } = await open("twins", 768);
    const first = workspace(page).nth(0);
    const second = workspace(page).nth(1);
    assert.equal(await workspace(page).count(), 2);
    const firstInput = first.getByRole("textbox");
    const secondInput = second.getByRole("textbox");
    assert.notEqual(
      await firstInput.getAttribute("id"),
      await secondInput.getAttribute("id"),
    );
    await firstInput.fill("pass");
    await action(first, "Nộp bài").click();
    await first.getByText("Đạt yêu cầu", { exact: true }).waitFor();
    assert.equal(await secondInput.inputValue(), "");
    assert.equal(await second.locator(".practice-result").count(), 0);
    await secondInput.fill("retained");
    await action(first, "Đặt lại").click();
    assert.equal(await secondInput.inputValue(), "retained");
    assert.deepEqual(errors, []);
    await page.close();
  }

  const noJs = await browser.newPage({ javaScriptEnabled: false });
  assert.equal(
    (await noJs.goto(`${origin}/__fixtures/practice/standard/`))?.status(),
    200,
  );
  await workspace(noJs)
    .getByText("Kiểm tra thứ tự và cách hiển thị.", { exact: true })
    .waitFor();
  console.log(
    "Practice workspace: layouts 1440/768/390/320, keyboard/focus, pending/error/retry/result/reset, three methods, artifacts callback only, VI/EN fallback, theme, independent instances and no-JS reading passed.",
  );
} finally {
  await browser.close();
}
