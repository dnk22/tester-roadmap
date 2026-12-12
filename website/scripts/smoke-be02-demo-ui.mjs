import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.SMOKE_URL || "http://127.0.0.1:4321";
const url = new URL(origin);
assert.ok(["127.0.0.1", "localhost"].includes(url.hostname));
const alternate = origin.replace(
  url.hostname,
  url.hostname === "localhost" ? "127.0.0.1" : "localhost",
);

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
const dataPanel = async (page, section) => {
  const root = page.locator(`[data-demo-data="${section}"]`);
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
        localStorage.setItem("testerlab.locale", "vi");
        sessionStorage.setItem(marker, "1");
      }
    },
    { origin, guestKey, legacy, marker },
  );

  await page.goto(`${origin}/learn/demo/`);
  const learn = await dataPanel(page, "learn");
  await waitForText(learn, "IN_PROGRESS");
  const oldFixture = JSON.stringify(legacy);
  assert.equal(
    await page.evaluate((key) => localStorage.getItem(key), guestKey),
    oldFixture,
  );
  const guestId = await page.evaluate(async () => {
    const request = indexedDB.open("testerlab-data");
    const db = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const get = db
        .transaction("metadata")
        .objectStore("metadata")
        .get("guestId");
      return await new Promise((resolve, reject) => {
        get.onsuccess = () => resolve(get.result.value);
        get.onerror = () => reject(get.error);
      });
    } finally {
      db.close();
    }
  });
  assert.notEqual(guestId, legacy.guestId);

  await page.goto(`${origin}/progress/`);
  const progress = await dataPanel(page, "progress");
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
  const review = await dataPanel(page, "review");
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
  await page.reload();
  await waitForText(learn, "COMPLETED");
  await learn.locator('[data-demo-bookmark][aria-pressed="true"]').waitFor();

  await page.goto(`${origin}/practice/demo/`);
  const practice = await dataPanel(page, "practice");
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

  for (const host of [origin, alternate]) {
    await page.goto(`${host}/register/`);
    const importCopy = page.locator("[data-auth-import-copy]");
    await importCopy.locator('[data-ui-text="importTitle"]').waitFor();
    assert.match(await importCopy.textContent(), /tài khoản mới một lần/);
    assert.ok(await page.locator("[data-auth-submit]").isDisabled());
    await page.goto(`${host}/learn/demo/`);
    assert.equal(await page.locator('[data-demo-data="learn"]').count(), 1);
    await dataPanel(page, "learn");
    await page.locator("[data-demo-lesson-status]").waitFor();
  }
  assert.deepEqual(platformRequests, []);
  console.log(
    "Data Core Guest UI: same runtime on both loopback hosts, legacy ignored, quiz/practice, reload, bookmarks, artifacts and no account traffic passed.",
  );
} finally {
  await browser.close();
}
