import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.PRACTICE_SMOKE_URL ?? "http://127.0.0.1:4387";
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
});
const action = (scope, name) =>
  scope.getByRole("button", { name, exact: true });
const field = (scope, name) =>
  scope.getByRole("textbox", { name, exact: true });
const checkbox = (scope, name) =>
  scope.getByRole("checkbox", { name, exact: true });
const result = (scope, text) =>
  scope.locator(".practice-result").getByText(text, { exact: true });

async function open(scenario, width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme: "light",
  });
  page.setDefaultTimeout(8000);
  const faults = [];
  page.on("pageerror", (error) => faults.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") faults.push(message.text());
  });
  page.on("request", (request) => {
    if (
      !["GET", "HEAD"].includes(request.method()) ||
      !request.url().startsWith(origin + "/")
    )
      faults.push("Unexpected nonlocal or mutating request: " + request.url());
  });
  const response = await page.goto(
    `${origin}/__fixtures/practice-feature/${scenario}/`,
    { waitUntil: "networkidle" },
  );
  assert.equal(response?.status(), 200);
  assert.equal(
    await page.locator('meta[name="robots"]').getAttribute("content"),
    "noindex",
  );
  assert.equal(await page.locator("[data-pagefind-body]").count(), 0);
  const workspaces = page.locator(".practice-workspace");
  await workspaces.first().waitFor();
  const check = async () => {
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${scenario} overflow at ${width}`,
    );
    assert.deepEqual(faults, []);
  };
  await check();
  return { page, workspaces, check };
}

async function selectValues(scope, values) {
  for (const value of values) await checkbox(scope, String(value)).check();
}

try {
  {
    const { page, workspaces: scope, check } = await open("observation", 1440);
    assert.ok(await action(scope, "Xác nhận đã quan sát").isDisabled());
    const checks = scope.getByRole("checkbox");
    assert.equal(await checks.count(), 4);
    await checks.first().press("Space");
    assert.ok(await checks.first().isChecked());
    assert.ok(await action(scope, "Xác nhận đã quan sát").isDisabled());
    for (const item of (await checks.all()).slice(1)) await item.check();
    await action(scope, "Xác nhận đã quan sát").press("Enter");
    await result(scope, "Không chấm điểm").waitFor();
    await result(scope, "Đã hoàn thành lượt này.").waitFor();
    const note = field(scope, "Ghi chú (không bắt buộc)");
    assert.ok(await action(scope, "Gửi bản nháp ghi chú").isDisabled());
    await note.fill("Đã quan sát mức sử dụng giả lập.");
    await action(scope, "Gửi bản nháp ghi chú").click();
    await page
      .locator("[data-artifact-draft=NOTE]")
      .getByText(/Không lưu dữ liệu/)
      .waitFor();
    await action(scope, "Đặt lại").click();
    assert.equal(await scope.locator("input:checked").count(), 0);
    assert.equal(await note.inputValue(), "");
    assert.equal(await scope.locator(".practice-result").count(), 0);
    await check();
    await page.close();
  }
  {
    const {
      page,
      workspaces: scope,
      check,
    } = await open("observation-no-notes", 320);
    assert.equal(await scope.getByRole("checkbox").count(), 1);
    assert.equal(await action(scope, "Gửi bản nháp ghi chú").count(), 0);
    await scope.getByRole("checkbox").check();
    await action(scope, "Xác nhận đã quan sát").click();
    await result(scope, "Không chấm điểm").waitFor();
    await check();
    await page.close();
  }
  {
    const { page, workspaces: scope, check } = await open("boundary", 390);
    await scope
      .getByText("Khoảng hợp lệ từ 18 đến 60, gồm cả hai đầu mút.", {
        exact: true,
      })
      .waitFor();
    assert.ok(await action(scope, "Nộp bài").isDisabled());
    await checkbox(scope, "18").press("Space");
    await action(scope, "Nộp bài").click();
    await result(scope, "Chưa đạt yêu cầu").waitFor();
    await result(scope, "Còn thiếu: 17, 19, 59, 60, 61.").waitFor();
    await action(scope, "Đặt lại").click();
    await selectValues(scope, [17, 18, 19, 59, 60, 61]);
    await page.getByRole("button", { name: "Ngôn ngữ", exact: true }).click();
    await page.locator("[data-select-locale=en]").click();
    await scope
      .getByRole("heading", {
        name: "Demo · Boundary Value Simulator",
        exact: true,
      })
      .waitFor();
    assert.equal(await scope.locator("input:checked").count(), 6);
    await action(scope, "Submit practice").click();
    await result(scope, "Passed").waitFor();
    await result(scope, "Expected values: 17, 18, 19, 59, 60, 61.").waitFor();
    await page.getByRole("button", { name: "Theme", exact: true }).click();
    await page.locator("[data-select-theme=dark]").click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await check();
    await page.close();
  }
  {
    const { page, workspaces: scope, check } = await open("boundary-alt", 1440);
    await selectValues(scope, [-5, -4, -3, 3, 4, 5]);
    await action(scope, "Nộp bài").click();
    await result(scope, "Đạt yêu cầu").waitFor();
    await check();
    await page.close();
  }
  for (const width of [1440, 320]) {
    const {
      page,
      workspaces: scope,
      check,
    } = await open("registration", width);
    const tasks = await scope.locator(".practice-task-panel").boundingBox();
    const activity = await scope.locator(".practice-activity").boundingBox();
    assert.ok(tasks && activity);
    assert.ok(
      width === 1440
        ? tasks.x + tasks.width < activity.x
        : tasks.y + tasks.height < activity.y,
    );
    const alias = field(scope, "Bí danh giả lập");
    const age = field(scope, "Tuổi giả lập");
    assert.ok(await action(scope, "Gửi bản nháp báo cáo").isDisabled());
    assert.ok(await action(scope, "Xác nhận tự đánh giá").isDisabled());
    await action(scope, "Chạy dữ liệu thử").click();
    await scope.getByRole("alert").waitFor();
    await alias.fill("ab");
    await age.fill("20");
    await action(scope, "Chạy dữ liệu thử").click();
    assert.deepEqual(await scope.locator("dd").allTextContents(), [
      "Từ chối vì độ dài bí danh",
      "Chấp nhận",
    ]);
    await alias.fill("tester-demo");
    await age.fill("60");
    await action(scope, "Chạy dữ liệu thử").click();
    assert.deepEqual(await scope.locator("dd").allTextContents(), [
      "Chấp nhận",
      "Từ chối vì không đúng khoảng tuổi",
    ]);
    const report = [
      ["Tiêu đề lỗi", "Từ chối tuổi tối đa"],
      [
        "Các bước tái hiện (mỗi bước một dòng)",
        "Nhập bí danh giả\nNhập tuổi 60",
      ],
      ["Kết quả mong đợi", "Chấp nhận tuổi 60"],
      ["Kết quả thực tế", "Mô phỏng từ chối tuổi 60"],
    ];
    for (const [label, value] of report) await field(scope, label).fill(value);
    assert.ok(await action(scope, "Xác nhận tự đánh giá").isDisabled());
    await action(scope, "Gửi bản nháp báo cáo").click();
    await page
      .locator("[data-artifact-draft=BUG_REPORT]")
      .getByText(/Không lưu dữ liệu/)
      .waitFor();
    const confirm = action(scope, "Xác nhận tự đánh giá");
    const run = action(scope, "Chạy dữ liệu thử");
    const acknowledge = async () => {
      for (const item of await scope.getByRole("checkbox").all())
        await item.check();
    };
    const assertReviewCleared = async () => {
      assert.equal(await scope.locator("input:checked").count(), 0);
      assert.equal(await scope.locator(".practice-result").count(), 0);
      assert.ok(await confirm.isDisabled());
    };
    const assertDraft = async () => {
      for (const [label, value] of report)
        assert.equal(await field(scope, label).inputValue(), value);
      assert.ok(await action(scope, "Gửi bản nháp báo cáo").isEnabled());
    };
    const confirmReview = async () => {
      await acknowledge();
      await confirm.press("Enter");
      await result(scope, "Đã tự đánh giá").waitFor();
    };

    await confirmReview();
    await run.click(); // Same input still starts a fresh review.
    await assertReviewCleared();
    await assertDraft();
    await confirmReview();

    await alias.fill("tester-updated");
    await assertReviewCleared();
    assert.equal(await scope.locator("dd").count(), 0);
    await assertDraft();
    await run.click();
    await assertReviewCleared();
    await confirmReview();

    await age.fill("abc");
    await assertReviewCleared();
    await acknowledge();
    assert.ok(await confirm.isDisabled());
    await run.click();
    await scope.getByRole("alert").waitFor();
    await assertReviewCleared();
    await assertDraft();
    await age.fill("58");
    await run.click();
    await assertReviewCleared();
    await confirmReview();

    await field(scope, "Kết quả thực tế").fill("Mô phỏng báo lỗi khoảng tuổi");
    await assertReviewCleared();
    await confirmReview();
    await action(scope, "Đặt lại").click();
    assert.equal(await alias.inputValue(), "");
    assert.equal(await age.inputValue(), "");
    for (const [label] of report)
      assert.equal(await field(scope, label).inputValue(), "");
    await assertReviewCleared();
    await check();
    await page.close();
  }
  {
    const { page, workspaces, check } = await open("twins", 768);
    assert.equal(await workspaces.count(), 2);
    const first = workspaces.nth(0);
    const second = workspaces.nth(1);
    await selectValues(first, [18]);
    assert.equal(await second.locator("input:checked").count(), 0);
    await selectValues(second, [17]);
    await action(first, "Đặt lại").click();
    assert.equal(await second.locator("input:checked").count(), 1);
    await check();
    await page.close();
  }
  console.log(
    "All three practice features passed on desktop/mobile, including alternate config, model feedback, registration review invalidation and draft retention, keyboard, reset, isolation, locale, theme and callback without storage.",
  );
} finally {
  await browser.close();
}
