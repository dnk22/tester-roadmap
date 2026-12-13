import assert from "node:assert/strict";
import { chromium } from "playwright";
import { smokeInitialPanels } from "./smoke-panel.mjs";

const origin = process.env.SMOKE_URL || "http://127.0.0.1:4321";
const paths = [
  "/",
  "/roadmap/",
  "/progress/",
  "/getting-started/",
  "/learn/",
  "/learn/demo/",
  "/learn/demo-markdown/",
  "/quizzes/",
  "/review/",
  "/review/demo/",
  "/practice/",
  "/practice/demo/",
];
const sections = { learn: "Học tập", review: "Ôn tập", practice: "Luyện tập" };
const demos = {
  learn: "Demo · Từ yêu cầu đến phản hồi",
  review: "Demo · Đọc kết quả mô phỏng",
  practice: "Demo · Thử dữ liệu biên",
};

async function assertDashboardProgress(page) {
  const summary = page.getByRole("region", { name: "Tiến độ của bạn" });
  await summary.waitFor();
  for (const name of ["Bài học đã hoàn thành", "Bài thực hành hoàn thành"]) {
    const meter = summary.getByRole("progressbar", { name, exact: true });
    assert.equal(await meter.getAttribute("value"), "0");
  }
  assert.equal(await summary.getByText("0/0", { exact: true }).count(), 2);
  assert.equal(
    await summary
      .getByRole("progressbar", { name: "Câu hỏi đã trả lời", exact: true })
      .count(),
    0,
  );
  await summary.getByText("—", { exact: true }).waitFor();
  assert.deepEqual(
    await page
      .locator("[data-primary-learning-actions] a")
      .evaluateAll((items) => items.map((item) => item.getAttribute("href"))),
    ["/learn/", "/quizzes/", "/practice/"],
  );
  assert.equal(
    await page.locator("[data-canonical-resume]").getAttribute("href"),
    "/learn/",
  );
  assert.equal(
    await page.getByRole("link", { name: "Xem lộ trình", exact: true }).count(),
    0,
  );
  assert.equal(await page.getByText("Playground", { exact: true }).count(), 0);
  assert.equal(
    await summary
      .getByRole("link", { name: "Xem tiến độ", exact: true })
      .getAttribute("href"),
    "/progress/",
  );
  assert.equal(await page.locator("[data-demo-data]").count(), 0);
}

const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
});

try {
  await smokeInitialPanels(browser, origin);
  for (const device of [
    {
      name: "desktop",
      viewport: { width: 1440, height: 900 },
      isMobile: false,
      hasTouch: false,
    },
    {
      name: "mobile",
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    },
    {
      name: "narrow",
      viewport: { width: 320, height: 760 },
      isMobile: true,
      hasTouch: true,
    },
  ]) {
    const context = await browser.newContext({
      viewport: device.viewport,
      isMobile: device.isMobile,
      hasTouch: device.hasTouch,
      colorScheme: "light",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("response", (response) => {
      if (response.status() >= 400 && new URL(response.url()).origin === origin)
        errors.push(`${response.status()} ${response.url()}`);
    });
    async function go(path) {
      const response = await page.goto(new URL(path, origin).href, {
        waitUntil: "networkidle",
      });
      assert.equal(response?.status(), 200, path);
      assert.equal(new URL(page.url()).pathname, path);
      assert.equal(await page.locator("html").getAttribute("lang"), "vi");
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${device.name} overflow: ${path}`,
      );
    }
    const opener = page.getByRole("button", { name: "Mở menu" });
    const drawer = page.getByRole("dialog", { name: "Điều hướng TesterLab" });
    const openNavigation = async () => {
      if (device.isMobile) {
        await opener.click();
        await drawer.waitFor();
      }
      return page.getByRole("navigation", { name: "Khu vực website" });
    };
    const closeNavigation = async () => {
      if (device.isMobile) {
        await page.keyboard.press("Escape");
        await drawer.waitFor({ state: "hidden" });
        assert.ok(
          await opener.evaluate(
            (element) => document.activeElement === element,
          ),
        );
      }
    };

    for (const path of paths) {
      await go(path);
      const id = path.split("/")[1];
      if (path === "/") {
        assert.equal(await page.locator("header .section-links").count(), 0);
        assert.equal(await page.locator("#starlight__sidebar").count(), 0);
        await assertDashboardProgress(page);
        assert.equal(
          await page
            .locator(".content-columns")
            .evaluate((element) =>
              getComputedStyle(element)
                .getPropertyValue("--sl-content-width")
                .trim(),
            ),
          "1440px",
        );
        continue;
      }
      const nav = await openNavigation();
      assert.equal(await nav.getByRole("link").count(), 4);
      if (path === "/learn/" || path === "/quizzes/" || path === "/practice/") {
        assert.equal(
          (await nav.locator("[aria-current]").textContent())?.trim(),
          path === "/learn/"
            ? "Bài học"
            : path === "/quizzes/"
              ? "Ôn tập"
              : "Thực hành",
        );
        const canonical = page.locator("#starlight__sidebar");
        await canonical
          .getByRole("link", { name: "Tổng quan", exact: true })
          .waitFor({ state: "visible" });
        assert.equal(
          await canonical.getByRole("link").count(),
          1,
          "empty published catalog",
        );
        await closeNavigation();
        assert.equal((await page.reload()).status(), 200, path);
        continue;
      }
      if (!(id in sections)) {
        assert.equal(await page.locator("#starlight__sidebar").count(), 0);
        await closeNavigation();
        continue;
      }
      const selected = await nav.locator("[aria-current]").textContent();
      assert.equal(selected?.trim(), sections[id], path);
      const sidebar = page.getByRole("navigation", {
        name: "Điều hướng khu vực",
      });
      await sidebar
        .getByRole("link", { name: new RegExp(demos[id]) })
        .waitFor({ state: "visible" });
      if (id === "learn") {
        await sidebar
          .getByText("Level 1 · Newbie", { exact: true })
          .waitFor({ state: "visible" });
      } else {
        assert.equal(
          await sidebar.getByText("Level 1 · Newbie", { exact: true }).count(),
          0,
        );
      }
      await closeNavigation();
      const refresh = await page.reload({ waitUntil: "networkidle" });
      assert.equal(refresh?.status(), 200, path);
      assert.equal(new URL(page.url()).pathname, path);
    }

    await go("/");
    await page.getByRole("button", { name: "Ngôn ngữ" }).click();
    await page.locator("[data-select-locale=en]").click();
    await page.waitForURL(origin + "/en/");
    await page
      .getByRole("heading", { name: "Learn software testing by doing." })
      .waitFor();
    assert.equal(
      await page.evaluate(() => localStorage.getItem("testerlab.locale")),
      "en",
    );
    await page.reload({ waitUntil: "networkidle" });
    await page
      .getByRole("heading", { name: "Learn software testing by doing." })
      .waitFor();
    await page.getByRole("button", { name: "Language" }).click();
    await page.locator("[data-select-locale=vi]").click();
    await page.waitForURL(origin + "/");
    await page.getByRole("link", { name: "Bắt đầu học" }).click();
    assert.equal(new URL(page.url()).pathname, "/learn/");
    await go("/login/");
    await page
      .getByRole("heading", { name: "Đăng nhập để tiếp tục học" })
      .waitFor();
    assert.ok(await page.locator("[data-auth-submit]").isDisabled());
    assert.ok(await page.locator("#auth-password").isDisabled());
    await page.getByRole("link", { name: "Đăng ký", exact: true }).click();
    assert.equal(new URL(page.url()).pathname, "/register/");
    await page
      .getByRole("heading", { name: "Tạo tài khoản TesterLab" })
      .waitFor();
    await go("/roadmap/");
    assert.equal(await page.locator("main [id^='phase-']").count(), 12);
    assert.equal(await page.locator("main .level-card").count(), 5);
    await go("/404.html");
    await page.getByRole("heading", { name: "Không tìm thấy trang" }).waitFor();
    assert.equal(await page.locator(".content-toolbar").count(), 0);

    await go("/learn/");
    await page
      .getByText("Chưa có chủ đề được xuất bản.", { exact: true })
      .waitFor();
    assert.equal(await page.locator("main .level-card").count(), 0);
    await go("/learn/demo-markdown/");
    await page
      .getByText("Dòng này được render từ Markdown", { exact: false })
      .waitFor();
    await go("/learn/demo/");
    assert.equal(await page.locator("main table").count(), 1);
    assert.match(await page.locator("main pre").textContent(), /"quantity"/);
    assert.equal(await page.locator("main figure img").count(), 2);
    for (const image of await page.locator("main figure img").all()) {
      assert.ok(
        await image.evaluate(async (el) => {
          await el.decode();
          return el.complete && el.naturalWidth > 0 && el.alt.length > 0;
        }),
      );
    }
    const toc = page
      .locator("a[href='#tình-huống-minh-họa'], a[href='#tinh-huong-minh-hoa']")
      .filter({ hasText: "Tình huống minh họa" });
    assert.ok((await toc.count()) > 0, "TOC includes the MDX headings");
    const reference = page.getByRole("link", { name: "Overview of HTTP" });
    assert.equal(
      await reference.getAttribute("href"),
      "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview",
    );
    await page.locator("astro-island:not([ssr])").first().waitFor();
    await page.getByRole("button", { name: "Xem phản hồi mẫu" }).click();
    await page
      .getByText("Phản hồi mô phỏng: 200 OK", { exact: false })
      .waitFor();

    const learnPanel = page.locator('[data-demo-data="learn"]');
    await learnPanel.getByText("IN_PROGRESS", { exact: true }).waitFor();
    await learnPanel.locator('[value="compare-body"]').check();
    await learnPanel.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await learnPanel.getByText("COMPLETED", { exact: true }).waitFor();
    const header = await openNavigation();
    await header.getByRole("link", { name: "Ôn tập" }).click();
    assert.equal(new URL(page.url()).pathname, "/review/demo/");
    await page.locator("astro-island:not([ssr])").first().waitFor();
    await page
      .getByRole("radio", { name: "Chỉ cần thấy status 200." })
      .press("Space");
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await page
      .locator("[data-demo-latest-quiz]")
      .filter({ hasText: "0/1" })
      .waitFor();
    await page.getByRole("button", { name: "Đặt lại", exact: true }).click();
    await page
      .getByRole("radio", {
        name: "So sánh dữ liệu phản hồi với kết quả mong đợi.",
      })
      .check();
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await page
      .locator("[data-demo-latest-quiz]")
      .filter({ hasText: "1/1" })
      .waitFor();
    const right = page.getByRole("button", { name: "Bảng thông tin" });
    const left = page.getByRole("button", { name: "Menu khu vực" });
    if (!device.isMobile) {
      assert.equal(
        await page
          .locator(".sidebar-dock")
          .evaluate((el) => el.getBoundingClientRect().width),
        280,
      );
      assert.equal(
        await page
          .locator(".content-context")
          .evaluate((el) => el.getBoundingClientRect().width),
        220,
      );
      await right.click();
      assert.equal(await right.getAttribute("aria-expanded"), "false");
      await left.click();
      assert.equal(await left.getAttribute("aria-expanded"), "false");
      assert.equal(await right.getAttribute("aria-expanded"), "false");
      await page
        .locator("[data-demo-latest-quiz]")
        .filter({ hasText: "1/1" })
        .waitFor();
      await page.setViewportSize({ width: 1100, height: 860 });
      assert.equal(await right.getAttribute("aria-expanded"), "false");
      await page.setViewportSize({ width: 900, height: 860 });
      await page.getByRole("button", { name: "Mở menu" }).waitFor();
      await page.setViewportSize(device.viewport);
      await left.waitFor();
      assert.equal(await left.getAttribute("aria-expanded"), "false");
      assert.equal(await right.getAttribute("aria-expanded"), "false");
      await left.click();
      await right.click();
    } else {
      const summary = page.locator("#content-panel summary");
      await summary.click();
      await page.getByText("Số câu hỏi", { exact: true }).waitFor();
      await summary.click();
      await page
        .locator("[data-demo-latest-quiz]")
        .filter({ hasText: "1/1" })
        .waitFor();
    }

    await page.getByRole("link", { name: "Luyện tập liên quan" }).click();
    assert.equal(new URL(page.url()).pathname, "/practice/demo/");
    await page.locator("astro-island:not([ssr])").first().waitFor();
    const quantity = page.getByRole("textbox", { name: "Số lượng mô phỏng" });
    await quantity.fill("0");
    await quantity.press("Enter");
    await page
      .locator("[data-demo-latest-practice]")
      .filter({ hasText: "Từ chối" })
      .waitFor();
    await quantity.fill("1");
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await page
      .locator("[data-demo-latest-practice]")
      .filter({ hasText: "Chấp nhận" })
      .waitFor();
    if (!device.isMobile) {
      await right.click();
      assert.equal(await right.getAttribute("aria-expanded"), "false");
      await page
        .locator("[data-demo-latest-practice]")
        .filter({ hasText: "Chấp nhận" })
        .waitFor();
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await right.getAttribute("aria-expanded"), "false");
      await right.click();
      assert.equal(await right.getAttribute("aria-expanded"), "true");
      await quantity.fill("1");
      await quantity.press("Enter");
    }
    await page.getByRole("button", { name: "Đặt lại" }).click();
    assert.equal(await quantity.inputValue(), "");

    const selectTheme = async (value) => {
      await page
        .getByRole("button", { name: "Giao diện", exact: true })
        .click();
      await page.locator(`[data-select-theme="${value}"]`).click();
    };
    await selectTheme("dark");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await selectTheme("light");
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    await selectTheme("auto");
    await page.emulateMedia({ colorScheme: "dark" });
    await page.locator('html[data-theme="dark"]').waitFor();
    await page.emulateMedia({ colorScheme: "light" });
    await page.locator('html[data-theme="light"]').waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );

    if (!device.isMobile) {
      await page.keyboard.press("Control+k");
      const search = page.locator("site-search dialog");
      await search.waitFor({ state: "visible" });
      await search.locator("input").fill("Bài học");
      await search.locator('a[href="/learn/"]').first().waitFor();
      const demoResults = search.locator('a[href*="/demo"]');
      assert.equal(await demoResults.count(), 0);
      await page.keyboard.press("Escape");
      await search.waitFor({ state: "hidden" });
    }
    await go("/progress/");
    await page
      .getByRole("heading", { name: "Hoạt động", exact: true })
      .waitFor();
    await page.getByRole("heading", { name: "Lịch sử", exact: true }).waitFor();
    assert.equal(await page.locator("[data-demo-data]").count(), 0);
    const demoAttempts = await page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const open = indexedDB.open("testerlab-data");
          open.onupgradeneeded = () => open.transaction.abort();
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const db = open.result;
            const tx = db.transaction("guestQuizAttempts", "readonly");
            const count = tx.objectStore("guestQuizAttempts").count();
            tx.oncomplete = () => {
              db.close();
              resolve(count.result);
            };
            tx.onerror = () => {
              db.close();
              reject(tx.error);
            };
          };
        }),
    );
    assert.equal(
      demoAttempts,
      3,
      "legacy Demo remains isolated and persists independently",
    );
    await go("/");
    await assertDashboardProgress(page);
    assert.equal(
      await page.evaluate(() => localStorage.getItem("testerlab.guest.v1")),
      null,
    );
    assert.deepEqual(errors, []);
    console.log(
      `${device.name}: ${paths.length} URLs, legacy/canonical section refreshes, sidebar/drawer, panel collapse, TOC, two images, reference, hydration ×3, quiz, workspace/reset, theme and zero runtime errors.`,
    );
    await context.close();
  }
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJs.newPage();
  await noJsPage.goto(new URL("/", origin).href);
  await assertDashboardProgress(noJsPage);
  await noJsPage.goto(new URL("/learn/demo/", origin).href);
  await noJsPage
    .getByRole("heading", { name: "Tình huống minh họa" })
    .waitFor();
  await noJsPage.getByRole("link", { name: "Overview of HTTP" }).waitFor();
  await noJsPage.goto(new URL("/login/", origin).href);
  assert.ok(await noJsPage.locator("[data-auth-submit]").isDisabled());
  assert.ok(await noJsPage.locator("#auth-password").isDisabled());
  await noJsPage.locator("#auth-email").press("Enter");
  assert.equal(new URL(noJsPage.url()).pathname, "/login/");
  console.log(
    "No-JavaScript Learn reading, reference and disabled auth form: pass.",
  );
  await noJs.close();
} finally {
  await browser.close();
}
