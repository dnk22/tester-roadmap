import { fillObservationReport } from "../practice/fillObservationReport.mjs";
import assert from "node:assert/strict";
import { appendFile, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import {
  createStaticFixture,
  isolateInjectedBrowserPort,
} from "../staticBuildFixture.mjs";
import {
  seedPracticeFixture,
  firstPath,
  secondPath,
  bothPath,
} from "../practice-catalog/catalog.mjs";
import { reading, interactive, chapter } from "../canonical-site/catalog.mjs";
const isolated = await createStaticFixture("practice-integration");
const site = await isolated.checkout("site", { authoredContent: false });
try {
  seedPracticeFixture(site);
  async function replaceDefinition(id, values) {
    const file = join(site, "src/content/practices", id + ".json");
    const original = JSON.parse(await readFile(file, "utf8"));
    await writeFile(file, JSON.stringify({ ...original, ...values }));
  }
  const observation = JSON.parse(
    await readFile(
      new URL(
        "../../../src/content/practices/n01-system-observation.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const { title, description, objectives, context, tasks, estimatedMinutes } =
    observation;
  await replaceDefinition("stable-practice-a", {
    title,
    description,
    objectives,
    context,
    tasks,
    estimatedMinutes,
    engineVersion: 2,
    version: 2,
    config: { topics: ["os", "cpu", "ram", "storage"], offerNotes: true },
  });
  await replaceDefinition("stable-practice-b", {
    type: "SIMULATOR",
    componentKey: "boundary-values",
    assessmentMethod: "AUTOMATIC",
    config: { minimum: 18, maximum: 60, technique: "three-value" },
  });
  await replaceDefinition("stable-practice-both", {
    type: "TESTING_SANDBOX",
    componentKey: "registration-report",
    assessmentMethod: "SELF_ASSESSMENT",
    config: {
      minimumAliasLength: 3,
      maximumAliasLength: 12,
      minimumAge: 18,
      maximumAge: 60,
      defects: ["reject-upper-age"],
    },
  });
  await isolateInjectedBrowserPort(site);
  await mkdir(join(site, "src/fixtures/practice-integration"), {
    recursive: true,
  });
  await cp(
    new URL("./bootstrap.ts", import.meta.url),
    join(site, "src/fixtures/practice-integration/bootstrap.ts"),
  );
  const template =
    '<script>import "../../fixtures/practice-integration/bootstrap.ts";</script>';
  await appendFile(
    join(site, "src/pages/practice/[...slug].astro"),
    "\n" + template + "\n",
  );
  await appendFile(
    join(site, "src/pages/en/[...path].astro"),
    "\n" + template + "\n",
  );
  isolated.build(site);
  const preview = await isolated.openPreview(site);
  const browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const errors = [];
    const page = await browser.newPage({
      viewport: { width: 1440, height: 950 },
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("request", (request) => {
      if (
        !request.url().startsWith(preview.url + "/") ||
        !["GET", "HEAD"].includes(request.method())
      )
        errors.push("Unexpected Guest network action: " + request.url());
    });
    const button = (name) => page.getByRole("button", { name, exact: true });
    const field = (name) => page.getByRole("textbox", { name, exact: true });
    const title = (label) =>
      page.locator(".practice-result").getByText(label, { exact: true });
    const ready = () =>
      page.locator("body[data-practice-fixture-ready='1']").waitFor();
    const workspace = () => page.locator(".practice-workspace").waitFor();
    async function table(store) {
      return page.evaluate(
        (name) =>
          new Promise((resolve, reject) => {
            const connect = indexedDB.open("testerlab-data");
            connect.onerror = () => reject(connect.error);
            connect.onsuccess = () => {
              const db = connect.result;
              const query = db
                .transaction(name, "readonly")
                .objectStore(name)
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
        store,
      );
    }
    async function waitStored(store, key, value) {
      await page.waitForFunction(
        ({ store, key, value }) =>
          new Promise((resolve) => {
            const open = indexedDB.open("testerlab-data");
            open.onsuccess = () => {
              const db = open.result;
              const read = db
                .transaction(store, "readonly")
                .objectStore(store)
                .getAll();
              read.onsuccess = () => {
                db.close();
                resolve(read.result.some((row) => row[key] === value));
              };
              read.onerror = () => {
                db.close();
                resolve(false);
              };
            };
            open.onerror = () => resolve(false);
          }),
        { store, key, value },
      );
    }

    await page.goto(preview.url + reading);
    const lessonRelated = page.getByRole("region", {
      name: "Thực hành liên quan",
    });
    await lessonRelated.waitFor();
    assert.deepEqual(
      await lessonRelated
        .getByRole("link")
        .evaluateAll((items) => items.map((link) => link.pathname)),
      [firstPath, bothPath],
    );
    await page.goto(preview.url + interactive);
    assert.deepEqual(
      await lessonRelated
        .getByRole("link")
        .evaluateAll((items) => items.map((link) => link.pathname)),
      [secondPath, bothPath],
    );
    await page.goto(preview.url + chapter + "unlinked/");
    assert.equal(await lessonRelated.count(), 0);

    const plain = await browser.newPage({ javaScriptEnabled: false });
    await plain.goto(preview.url + firstPath);
    await plain
      .getByRole("heading", { name: "Mục tiêu thực hành", exact: true })
      .waitFor();
    assert.equal(await plain.locator(".practice-workspace").count(), 0);
    await plain.close();

    await page.goto(preview.url + firstPath);
    await ready();
    await workspace();
    await waitStored(
      "guestPracticeProgress",
      "practiceId",
      "stable-practice-a",
    );
    assert.equal(
      (await table("guestPracticeProgress"))[0].completionStatus,
      "IN_PROGRESS",
    );
    assert.deepEqual(await table("guestPracticeAttempts"), []);
    assert.ok(await button("Hoàn thành không lưu").isDisabled());
    await fillObservationReport(page, "Ghi chú tổng hợp từ fixture cục bộ");
    await button("Lưu ghi chú và hoàn thành").click();
    await page.getByText("Đã lưu tư liệu.", { exact: true }).waitFor();
    await title("Không chấm điểm").waitFor();
    await title("Đã hoàn thành lượt này.").waitFor();
    if (process.env.PRACTICE_VISUAL_DIR) {
      await mkdir(process.env.PRACTICE_VISUAL_DIR, { recursive: true });
      await page.screenshot({
        path: join(process.env.PRACTICE_VISUAL_DIR, "Practice-N01-ket-qua.jpg"),
        fullPage: true,
        type: "jpeg",
      });
    }

    await button("Đánh dấu bài thực hành").click();
    await page
      .getByRole("button", { name: "Đánh dấu bài thực hành", pressed: true })
      .waitFor();
    await button("Đặt lại").click();
    assert.equal((await table("guestArtifacts")).length, 1);
    await page.reload();
    await ready();
    await workspace();
    assert.equal(
      (await table("guestPracticeProgress"))[0].completionStatus,
      "COMPLETED",
    );
    await page
      .getByRole("tab", { name: "Tư liệu đã lưu", exact: true })
      .click();
    await button("Phiếu quan sát hệ thống").click();
    await page.getByText(/Ghi chú tổng hợp từ fixture cục bộ/).waitFor();
    await button("Xóa tư liệu này").click();
    await page.getByText("Đã xóa tư liệu.", { exact: true }).waitFor();
    assert.equal((await table("guestArtifacts")).length, 0);
    assert.equal((await table("guestPracticeAttempts")).length, 1);

    const visualDir = process.env.PRACTICE_VISUAL_DIR;
    if (visualDir) await mkdir(visualDir, { recursive: true });
    for (const colorScheme of ["light", "dark"]) {
      const responsive = await browser.newContext({ colorScheme });
      try {
        const check = await responsive.newPage();
        for (const width of [320, 390, 768, 1024, 1440]) {
          await check.setViewportSize({ width, height: 850 });
          await check.goto(preview.url + firstPath);
          await check.locator(".practice-workspace").waitFor();
          await check.locator(`html[data-theme="${colorScheme}"]`).waitFor();
          assert.equal(await check.locator("main h1").count(), 1);
          assert.ok(
            await check.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
          assert.ok(
            await check
              .getByRole("button", { name: "Hoàn thành không lưu" })
              .isDisabled(),
          );
          if (
            visualDir &&
            ((width === 1440 && colorScheme === "light") ||
              (width === 390 && colorScheme === "dark"))
          ) {
            await check.screenshot({
              path: join(visualDir, `Practice-N01-${colorScheme}-${width}.jpg`),
              fullPage: true,
              type: "jpeg",
            });
          }
        }
        if (colorScheme === "light") {
          const os = check.getByRole("textbox", {
            name: "Hệ điều hành (Bắt buộc)",
            exact: true,
          });
          await os.fill("Windows 11");
          await check.reload();
          await check.waitForFunction(() =>
            Array.from(
              document.querySelectorAll(".practice-workspace input"),
            ).some((input) => input.value === "Windows 11"),
          );
          assert.equal(await os.inputValue(), "Windows 11");
          const device = check.getByRole("radio", {
            name: "Quan sát thủ công trên thiết bị",
            exact: true,
          });
          check.once("dialog", (dialog) => void dialog.dismiss());
          await device.click();
          assert.equal(await os.inputValue(), "Windows 11");
          check.once("dialog", (dialog) => void dialog.accept());
          await device.click();
          assert.equal(await os.inputValue(), "");
          await fillObservationReport(check, "Ảnh hiện ngay, không thấy lỗi");
          await check
            .getByRole("button", { name: "Hoàn thành không lưu", exact: true })
            .click();
          await check
            .locator(".practice-result")
            .getByText("Đã hoàn thành lượt này.", { exact: true })
            .waitFor();
          await check
            .getByRole("tab", { name: "Tư liệu đã lưu", exact: true })
            .click();
          assert.equal(
            await check
              .getByRole("button", {
                name: "Phiếu quan sát hệ thống",
                exact: true,
              })
              .count(),
            0,
          );
        }
      } finally {
        await responsive.close();
      }
    }

    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(preview.url + secondPath);
    await ready();
    await workspace();
    await page.getByRole("checkbox", { name: "18", exact: true }).check();
    await button("Nộp bài").click();
    await title("Chưa đạt yêu cầu").waitFor();
    await title("Đã hoàn thành lượt này.").waitFor();
    await page
      .locator(".practice-result")
      .getByText("Còn thiếu: 17, 19, 59, 60, 61.", { exact: true })
      .waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const boundary = (await table("guestPracticeProgress")).find(
      ({ practiceId }) => practiceId === "stable-practice-b",
    );
    assert.equal(boundary.completionStatus, "COMPLETED");
    assert.equal(boundary.latestAssessmentResult, "FAILED");
    const historyTab = page.getByRole("tab", {
      name: "Lịch sử thực hành",
      exact: true,
    });
    await historyTab.focus();
    await historyTab.press("ArrowRight");
    assert.equal(
      await page
        .getByRole("tab", { name: "Tư liệu đã lưu" })
        .evaluate((el) => el === document.activeElement),
      true,
    );
    assert.equal(await page.getByRole("tab", { selected: true }).count(), 0);
    await page.keyboard.press("Home");
    await page.keyboard.press("Enter");
    await page
      .getByRole("tab", { name: "Lịch sử thực hành", selected: true })
      .waitFor();
    await button("Xem kết quả").click();
    await page
      .locator(".practice-records")
      .getByText("Còn thiếu: 17, 19, 59, 60, 61.", { exact: true })
      .waitFor();
    await page
      .locator(".practice-records")
      .getByText("Đã hoàn thành bài thực hành · Chưa đạt yêu cầu", {
        exact: true,
      })
      .waitFor();

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(preview.url + bothPath);
    await ready();
    await workspace();
    const tasks = await page.locator(".practice-task-panel").boundingBox();
    const activity = await page.locator(".practice-activity").boundingBox();
    assert.ok(tasks && activity && tasks.x + tasks.width < activity.x);
    assert.equal(
      await page
        .getByText("Ghi nhận trạng thái thử nghiệm", { exact: true })
        .count(),
      1,
    ); // one owner, including after hydration
    assert.equal(
      await page
        .getByText("Ghi nhận trạng thái thử nghiệm", { exact: true })
        .filter({ visible: true })
        .count(),
      1,
    );
    await field("Bí danh giả lập").fill("fixture-only");
    await field("Tuổi giả lập").fill("60");
    await button("Chạy dữ liệu thử").click();
    const inputs = [
      ["Tiêu đề lỗi", "Từ chối đầu mút"],
      ["Các bước tái hiện (mỗi bước một dòng)", "Nhập bí danh\nNhập tuổi 60"],
      ["Kết quả mong đợi", "Chấp nhận tuổi tối đa"],
      ["Kết quả thực tế", "Từ chối trong fixture"],
    ];
    for (const [label, value] of inputs) await field(label).fill(value);
    await button("Lưu báo cáo").click();
    await page.getByText("Đã lưu tư liệu.", { exact: true }).waitFor();
    const allChecks = await page
      .locator(".practice-workspace")
      .getByRole("checkbox")
      .all();
    for (const checkbox of allChecks) await checkbox.check();
    await button("Xác nhận tự đánh giá").click();
    await title("Đã tự đánh giá").waitFor();
    await button("Đặt lại").click();
    await page.reload();
    await ready();
    await workspace();
    assert.equal((await table("guestArtifacts")).length, 1);
    assert.equal((await table("guestPracticeAttempts")).length, 3);
    await page.setViewportSize({ width: 320, height: 740 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await field("Bí danh giả lập").fill("saved-one");
    await waitStored("practiceDrafts", "practiceId", "stable-practice-both");
    const saved = (await table("practiceDrafts")).find(
      ({ practiceId }) => practiceId === "stable-practice-both",
    );
    if (!(await page.locator("#site-account").isVisible()))
      await page.locator(".account-dropdown > [data-dropdown-trigger]").click();
    await page.getByRole("button", { name: "Ngôn ngữ", exact: true }).click();
    await page.locator('a[data-select-locale="en"]').click();
    await page.waitForURL(preview.url + "/en" + bothPath);
    await ready();
    await workspace();
    assert.equal(await field("Synthetic alias").inputValue(), "saved-one");
    assert.equal(
      (await table("practiceDrafts")).find(
        ({ practiceId }) => practiceId === "stable-practice-both",
      ).updatedAt,
      saved.updatedAt,
    );
    await page.evaluate(async () => {
      await new Promise((resolve, reject) => {
        const open = indexedDB.open("testerlab-data");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction("practiceDrafts", "readwrite");
          const store = tx.objectStore("practiceDrafts");
          const read = store.getAll();
          read.onsuccess = () => {
            const row = read.result.find(
              ({ practiceId }) => practiceId === "stable-practice-both",
            );
            store.put({ ...row, practiceVersion: 99 });
          };
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => {
            db.close();
            reject(tx.error);
          };
        };
      });
    });
    await page.goto(preview.url + bothPath);
    await ready();
    await page
      .getByText("Bản nháp không tương thích với phiên bản này.", {
        exact: true,
      })
      .waitFor();
    assert.equal(await page.locator(".practice-workspace").count(), 0);
    await button("Bắt đầu bản nháp mới").click();
    await workspace();
    assert.equal(await field("Bí danh giả lập").inputValue(), "");
    assert.equal((await table("guestArtifacts")).length, 1);
    assert.equal((await table("guestPracticeAttempts")).length, 3);
    assert.deepEqual(errors, []);

    const accountContext = await browser.newContext({
      viewport: { width: 320, height: 740 },
    });
    await accountContext.addInitScript(() =>
      localStorage.setItem("practice-fixture-account", "1"),
    );
    const account = await accountContext.newPage();
    account.on("pageerror", (error) => errors.push(String(error)));
    const serverUid = "00000000-0000-4000-8000-000000000397";
    const activeId = "stable-practice-b";
    const once = new Date().toISOString();
    let open = 0,
      sent = 0,
      progress,
      confirmedAttempt;
    const openedIds = [];
    const submittedWire = [];
    function databaseProgress(value) {
      return Object.fromEntries(
        Object.entries(value).map(([key, entry]) => [
          key.replace(/[A-Z]/g, (letter) => "_" + letter.toLowerCase()),
          entry,
        ]),
      );
    }
    await account.route(preview.url + "/rest/v1/**", async (route) => {
      const url = new URL(route.request().url());
      const name = url.pathname.split("/").at(-1);
      const body =
        route.request().method() === "POST"
          ? route.request().postDataJSON()
          : null;
      if (name === "open_practice") {
        open++;
        openedIds.push(body.p_operation_id);
        if (open === 1)
          return route.fulfill({
            status: 500,
            json: {
              code: "XX000",
              message: "Isolated first-open transport failure",
            },
          });
        assert.equal(body.p_practice_id, activeId);
        assert.equal(body.p_expected_content_digest, "2".repeat(64));
        progress ??= {
          practiceId: activeId,
          completionStatus: "IN_PROGRESS",
          latestAssessmentResult: "NOT_ASSESSED",
          attemptCount: 0,
          passedCount: 0,
          failedCount: 0,
          startedAt: once,
          completedAt: null,
          lastAttemptedAt: null,
          updatedAt: once,
        };
        return route.fulfill({ json: progress });
      }
      if (["practice_progress", "bookmarks"].includes(name)) {
        assert.equal(url.searchParams.get("user_id"), "eq." + serverUid);
        if (name === "practice_progress")
          assert.equal(url.searchParams.get("practice_id"), "eq." + activeId);
        return route.fulfill({
          json:
            name === "practice_progress" && progress
              ? [databaseProgress(progress)]
              : [],
        });
      }
      if (name === "submit_practice") {
        sent++;
        submittedWire.push(body);
        assert.equal(body.p_practice_id, activeId);
        assert.equal(body.p_practice_version, 1);
        assert.equal(body.p_engine_version, 1);
        assert.deepEqual(body.p_submission, { values: [18] });
        const at = new Date().toISOString();
        progress = {
          ...progress,
          completionStatus: "COMPLETED",
          latestAssessmentResult: "FAILED",
          attemptCount: 1,
          failedCount: 1,
          completedAt: at,
          lastAttemptedAt: at,
          updatedAt: at,
        };
        const reply = {
          attemptId: body.p_attempt_id,
          practiceId: activeId,
          completionStatus: "COMPLETED",
          assessmentResult: "FAILED",
          score: null,
          resultSummary: {
            componentKey: "boundary-values",
            engineVersion: 1,
            selected: [18],
            expected: [17, 18, 19, 59, 60, 61],
            missing: [17, 19, 59, 60, 61],
            extra: [],
          },
          submittedAt: at,
          practiceProgress: progress,
        };
        const { attemptId, practiceProgress: _progress, ...facts } = reply;
        confirmedAttempt = {
          ...facts,
          id: attemptId,
          practiceVersion: 1,
          engineVersion: 1,
          startedAt: body.p_started_at,
        };
        return route.fulfill({ json: reply });
      }
      if (name === "get_practice_attempt_detail") {
        if (confirmedAttempt?.id === body.p_attempt_id)
          return route.fulfill({ json: confirmedAttempt });
        return route.fulfill({
          status: 400,
          json: { code: "P0001", message: "NOT_FOUND" },
        });
      }
      assert.fail("Unexpected Account route " + name);
    });
    const accountReady = async () => {
      await account.locator("body[data-practice-fixture-ready='1']").waitFor();
      await account.locator(".practice-workspace").waitFor();
    };
    await account.goto(preview.url + secondPath);
    await accountReady();
    await account
      .getByText("Chưa ghi nhận được lần mở bài.", { exact: true })
      .waitFor();
    await account.getByRole("button", { name: "Đọc lại", exact: true }).click();
    await account
      .locator("[data-confirmed-practice-status=IN_PROGRESS]")
      .waitFor();
    await account.getByRole("checkbox", { name: "18", exact: true }).check();
    await account.evaluate(() =>
      localStorage.setItem("practice-fixture-offline", "1"),
    );
    await account.getByRole("button", { name: "Nộp bài", exact: true }).click();
    await account.getByText("Đang chờ đồng bộ", { exact: false }).waitFor();
    const pendingRows = await account.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const open = indexedDB.open("testerlab-data");
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const db = open.result;
            const read = db
              .transaction("pendingOperations", "readonly")
              .objectStore("pendingOperations")
              .getAll();
            read.onsuccess = () => {
              db.close();
              resolve(read.result);
            };
            read.onerror = () => {
              db.close();
              reject(read.error);
            };
          };
        }),
    );
    assert.equal(pendingRows.length, 1);
    assert.equal(sent, 0);
    assert.equal(
      await account
        .locator("[data-confirmed-practice-status=COMPLETED]")
        .count(),
      0,
    );
    await account.reload();
    await account.locator("body[data-practice-fixture-ready='1']").waitFor();
    await account.getByText("Đang chờ đồng bộ", { exact: false }).waitFor();
    assert.equal(await account.locator(".practice-result").count(), 0);
    await account.evaluate(() => {
      localStorage.removeItem("practice-fixture-offline");
      // Another tab's coordinator can lose its page-local confirmation event.
      localStorage.setItem("practice-fixture-silent-ack", "1");
      document.dispatchEvent(new Event("practice-fixture-online"));
    });
    await account
      .locator(".practice-result")
      .getByText("Chưa đạt yêu cầu", { exact: true })
      .waitFor();
    await account
      .locator("[data-confirmed-practice-status=COMPLETED]")
      .waitFor();
    assert.equal(sent, 1);
    assert.equal(submittedWire[0].p_attempt_id, pendingRows[0].operationId);
    assert.equal(open, 3);
    assert.equal(openedIds[0], openedIds[1]);
    assert.notEqual(openedIds[1], openedIds[2]);
    assert.deepEqual(errors, []);
    await accountContext.close();

    console.log(
      "PASS native Practice routes, exact lesson links, no-JS, Guest open, Standard/Split, all three real IndexedDB submit paths, failed-but-completed, notes/reports/bookmark/retention, explicit delete, compatible locale/stale restart and 320px. Account real durable queue with simulated loopback acknowledgement, no pending completion.",
    );
  } finally {
    await browser.close();
    preview.server.kill();
  }
} finally {
  await isolated.dispose();
}
