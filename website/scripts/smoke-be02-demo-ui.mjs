import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.TESTERLAB_LOCAL_ACCEPTANCE_ORIGIN;
const alternate = process.env.TESTERLAB_LOCAL_ALTERNATE_ORIGIN;
assert.match(origin ?? "", /^http:\/\/127\.0\.0\.1:\d{4,5}$/);
assert.equal(alternate, origin.replace("127.0.0.1", "localhost"));

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  args: ["--no-sandbox"],
});
const guestKey = "testerlab.guest.v1";
const legacy = {
  schemaVersion: 1,
  guestId: crypto.randomUUID(),
  events: [
    {
      eventId: crypto.randomUUID(),
      id: "demo-request-response",
      kind: "lesson-completed",
      at: new Date().toISOString(),
    },
  ],
};
const selector = (name) => `[data-${name}]`;
const withPreview = async (page, section) => {
  const root = page.locator(`[data-be02-preview="${section}"]`);
  await root.waitFor();
  await root.locator("button").first().waitFor();
  return root;
};
const waitForText = (locator, value) =>
  locator.getByText(value, { exact: true }).waitFor();
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  const platformRequests = [];
  page.on("request", (request) => {
    if (
      ["/auth/v1/", "/rest/v1/"].some((path) =>
        new URL(request.url()).pathname.startsWith(path),
      )
    )
      platformRequests.push(request.url());
  });
  const marker = "be02-local-seed-once";
  await page.addInitScript(
    ({ origin, guestKey, legacy, marker }) => {
      if (location.origin === origin && !sessionStorage.getItem(marker)) {
        localStorage.setItem(guestKey, JSON.stringify(legacy));
        sessionStorage.setItem(marker, "1");
      }
    },
    { origin, guestKey, legacy, marker },
  );

  await page.goto(`${origin}/learn/demo/`);
  const learn = await withPreview(page, "learn");
  await waitForText(learn, "IN_PROGRESS");
  assert.equal(
    await page.evaluate((key) => localStorage.getItem(key), guestKey),
    null,
  );
  await page.reload();
  await waitForText(learn, "IN_PROGRESS");
  assert.equal(
    await page.evaluate((key) => localStorage.getItem(key), guestKey),
    null,
  );
  assert.equal(
    await page.locator(selector("be02-legacy-demo")).isVisible(),
    false,
  );

  await page.goto(`${origin}/progress/`);
  const progress = await withPreview(page, "progress");
  await progress.locator(selector("demo-official")).waitFor();
  assert.equal(
    await progress.locator(selector("demo-quiz-count")).textContent(),
    "0",
  );
  assert.equal(
    await progress.locator(selector("demo-official")).textContent(),
    "0",
  );

  await page.goto(`${origin}/review/demo/`);
  const review = await withPreview(page, "review");
  await review.locator('[value="compare-body"]').check();
  await review
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await waitForText(review, "Đã lưu tiến độ trên trình duyệt.");

  await page.goto(`${origin}/learn/demo/`);
  await waitForText(learn, "IN_PROGRESS");
  await learn.locator('[value="compare-body"]').check();
  await learn
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await waitForText(learn, "COMPLETED");
  await learn.locator(selector("demo-bookmark")).click();
  await learn.locator('[data-demo-bookmark][aria-pressed="true"]').waitFor();

  await page.goto(`${origin}/practice/demo/`);
  const practice = await withPreview(page, "practice");
  await practice.locator('input[inputmode="numeric"]').fill("0");
  await practice.getByRole("button", { name: "Kiểm tra", exact: true }).click();
  await waitForText(practice, "Đã lưu tiến độ trên trình duyệt.");
  await practice.locator('input[inputmode="numeric"]').fill("5");
  await practice.getByRole("button", { name: "Kiểm tra", exact: true }).click();
  await waitForText(practice, "Đã lưu tiến độ trên trình duyệt.");
  await practice.getByRole("button", { name: "Đặt lại", exact: true }).click();
  assert.equal(
    await practice.locator('input[inputmode="numeric"]').inputValue(),
    "",
  );
  await practice
    .getByRole("textbox", { name: "Nội dung ghi chú Demo" })
    .fill("Disposable UI fixture");
  await practice.getByRole("button", { name: "Lưu ghi chú Demo" }).click();
  await practice
    .locator(selector("demo-artifacts"))
    .getByRole("listitem")
    .waitFor();

  await page.goto(`${origin}/progress/`);
  await progress
    .locator(selector("demo-artifacts"))
    .getByRole("listitem")
    .waitFor();
  assert.equal(
    await progress.locator(selector("demo-quiz-count")).textContent(),
    "2",
  );
  assert.equal(
    await progress.locator(selector("demo-practice-count")).textContent(),
    "2",
  );
  assert.equal(
    await progress.locator(selector("demo-official")).textContent(),
    "0",
  );
  assert.equal(
    await progress
      .locator(selector("demo-quizzes"))
      .getByRole("listitem")
      .count(),
    2,
  );
  assert.equal(
    await progress
      .locator(selector("demo-practices"))
      .getByRole("listitem")
      .count(),
    2,
  );
  await progress.getByRole("button", { name: "Xóa ghi chú Demo" }).click();
  await progress
    .locator(selector("demo-artifacts"))
    .getByRole("listitem")
    .waitFor({ state: "detached" });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  assert.deepEqual(platformRequests, []);

  // The same build served from an unapproved host still uses the old Guest
  // path and never runs the cutover. Use a separate origin, not a query flag.
  await page.goto(`${origin}/register/`);
  const importCopy = page.locator("[data-auth-import-copy]");
  await importCopy.locator('[data-ui-text="previewImportTitle"]').waitFor();
  assert.match(await importCopy.textContent(), /tài khoản mới một lần/);
  await page.goto(`${alternate}/register/`);
  await importCopy.locator('[data-ui-text="importNote"]').waitFor();
  assert.equal(
    await importCopy.locator('[data-ui-text="previewImportTitle"]').count(),
    0,
  );
  await page.goto(`${alternate}/learn/demo/`);
  await page.locator("[data-lesson-completion]").waitFor();
  await page.waitForFunction(
    (key) => localStorage.getItem(key) !== null,
    guestKey,
  );
  assert.equal(await page.locator(selector("be02-preview")).count(), 0);
  assert.equal(
    await page.locator(selector("be02-legacy-demo")).isVisible(),
    true,
  );
  const another = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const corrupt = await another.newPage();
  await corrupt.addInitScript(
    (key) => localStorage.setItem(key, "invalid fixture"),
    guestKey,
  );
  await corrupt.goto(`${origin}/learn/demo/`);
  const blocked = await withPreview(corrupt, "learn");
  await waitForText(
    blocked,
    "Chưa xác minh được phiên hoặc dữ liệu học. Tải lại để thử lại.",
  );
  assert.equal(
    await corrupt.evaluate((key) => localStorage.getItem(key), guestKey),
    "invalid fixture",
  );
  assert.equal(await blocked.locator('[value="compare-body"]').count(), 0);
  console.log(
    "BE-02 isolated UI: legacy cutover, quiz rule, practice, artifacts, history, demo isolation, alias fence and malformed source passed.",
  );
} finally {
  await browser.close();
}
