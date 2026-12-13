import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.PRACTICE_SMOKE_URL ?? "http://127.0.0.1:4387";
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
});

const saved = (page) =>
  page.locator("[data-fixture-draft-saved=true]").waitFor();
const count = (page, value) =>
  page.locator(`[data-fixture-attempts="${value}"]`).waitFor();
const choice = (page, name) =>
  page.getByRole("checkbox", { name, exact: true });
const action = (page, name) => page.getByRole("button", { name, exact: true });
const field = (page, name) => page.getByRole("textbox", { name, exact: true });
async function exercise(scenario, width, sample, outcome, submitName) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (!request.url().startsWith(origin + "/") || request.method() !== "GET")
        errors.push("Unexpected request: " + request.url());
    });
    const response = await page.goto(
      origin + "/__fixtures/practice-feature/persist-" + scenario + "/",
    );
    assert.equal(response?.status(), 200);
    await saved(page);
    assert.equal(await page.locator(".practice-result").count(), 0);
    await sample(page);
    await saved(page);
    await page.reload();
    await saved(page);
    assert.equal(await page.locator(".practice-result").count(), 0);
    await count(page, 0);
    await action(page, submitName).click();
    await page
      .locator(".practice-result")
      .getByText(outcome, { exact: true })
      .waitFor();
    await count(page, 1);
    await action(page, "Đặt lại").click();
    await saved(page);
    assert.equal(await page.locator(".practice-result").count(), 0);
    await count(page, 1);
    await page.reload();
    await saved(page);
    await count(page, 1);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
try {
  await exercise(
    "observation",
    1440,
    async (page) => {
      for (const item of await page.getByRole("checkbox").all())
        await item.check();
    },
    "Không chấm điểm",
    "Xác nhận đã quan sát",
  );
  await exercise(
    "boundary",
    390,
    async (page) => {
      await choice(page, "18").check();
    },
    "Chưa đạt yêu cầu",
    "Nộp bài",
  );
  await exercise(
    "registration",
    390,
    async (page) => {
      await field(page, "Bí danh giả lập").fill("ab");
      await field(page, "Tuổi giả lập").fill("20");
      await action(page, "Chạy dữ liệu thử").click();
      for (const [label, value] of [
        ["Tiêu đề lỗi", "Kết quả mô phỏng"],
        ["Các bước tái hiện (mỗi bước một dòng)", "Nhập bí danh giả\nGửi"],
        ["Kết quả mong đợi", "Từ chối"],
        ["Kết quả thực tế", "Chấp nhận"],
      ])
        await field(page, label).fill(value);
      for (const item of await page.getByRole("checkbox").all())
        await item.check();
    },
    "Đã tự đánh giá",
    "Xác nhận tự đánh giá",
  );
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    try {
      await page.goto(
        origin + "/__fixtures/practice-feature/persist-boundary/",
      );
      await saved(page);
      await choice(page, "18").check();
      await saved(page);
      assert.ok(await action(page, "Nộp bài").isEnabled());
      // Another writer advances the exact local draft after this tab read it.
      await page.evaluate(
        () =>
          new Promise((resolve, reject) => {
            const request = indexedDB.open("testerlab-data");
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
              const db = request.result;
              const tx = db.transaction("practiceDrafts", "readwrite");
              const store = tx.objectStore("practiceDrafts");
              const rows = store.getAll();
              rows.onsuccess = () => {
                const draft = rows.result.find(
                  (row) => row.practiceId === "demo-feature-persist-boundary",
                );
                if (!draft) {
                  tx.abort();
                  return;
                }
                store.put({ ...draft, updatedAt: draft.updatedAt + 10 });
              };
              tx.oncomplete = () => {
                db.close();
                resolve();
              };
              tx.onabort = () => {
                db.close();
                reject(tx.error ?? new Error("missing draft"));
              };
            };
          }),
      );
      await choice(page, "19").check();
      await page
        .getByRole("alert")
        .getByText(/Chưa thể lưu/)
        .waitFor();
      assert.ok(await action(page, "Nộp bài").isDisabled());
      await count(page, 0);
      assert.equal(await page.locator(".practice-result").count(), 0);
    } finally {
      await context.close();
    }
  }
  console.log(
    "PASS actual three Practice UI forms → IndexedDB draft restore → confirmed Guest attempt → reset + retained history.",
  );
} finally {
  await browser.close();
}
