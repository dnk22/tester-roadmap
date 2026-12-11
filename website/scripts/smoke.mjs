import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const origin = process.env.SMOKE_URL || "http://127.0.0.1:4321";
const screenshots = process.env.SMOKE_SCREENSHOTS;
const paths = [
  "/",
  "/learn/",
  "/learn/demo/",
  "/learn/demo-markdown/",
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

if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
});

try {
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
    async function shot(name) {
      if (!screenshots) return;
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await page.screenshot({
        path: join(screenshots, `${device.name}-${name}.png`),
        fullPage: true,
        animations: "disabled",
      });
    }

    for (const path of paths) {
      await go(path);
      const id = path.split("/")[1];
      const nav = page.getByRole("navigation", { name: "Khu vực website" });
      assert.equal(await nav.getByRole("link").count(), 3);
      if (!id) continue;
      const selected = await nav.locator("[aria-current]").textContent();
      assert.equal(selected?.trim(), sections[id], path);
      const sidebar = page.getByRole("navigation", {
        name: "Điều hướng khu vực",
      });
      const toggle = sidebar.getByRole("button", { name: "Mục lục khu vực" });
      if (device.isMobile) await toggle.click();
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
      if (device.isMobile) await toggle.click();
      const refresh = await page.reload({ waitUntil: "networkidle" });
      assert.equal(refresh?.status(), 200, path);
      assert.equal(new URL(page.url()).pathname, path);
    }

    await go("/learn/");
    assert.equal(await page.locator("main [id^='phase-']").count(), 12);
    assert.equal(await page.locator("main .level-card").count(), 5);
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
    await page.locator("astro-island:not([ssr])").waitFor();
    await page.getByRole("button", { name: "Xem phản hồi mẫu" }).click();
    await page
      .getByText("Phản hồi mô phỏng: 200 OK", { exact: false })
      .waitFor();
    await shot("learn");

    const header = page.getByRole("navigation", { name: "Khu vực website" });
    await header.getByRole("link", { name: "Ôn tập" }).click();
    assert.equal(new URL(page.url()).pathname, "/review/demo/");
    await page.locator("astro-island:not([ssr])").waitFor();
    await page
      .getByRole("radio", { name: "Chỉ cần thấy status 200." })
      .press("Space");
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await page.getByText("Chưa đúng.", { exact: false }).waitFor();
    await page.getByRole("button", { name: "Làm lại câu hỏi" }).click();
    await page
      .getByRole("radio", {
        name: "So sánh dữ liệu phản hồi với kết quả mong đợi.",
      })
      .check();
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await page.getByText("Chính xác.", { exact: false }).waitFor();
    await shot("review");

    await page.getByRole("link", { name: "Luyện tập liên quan" }).click();
    assert.equal(new URL(page.url()).pathname, "/practice/demo/");
    await page.locator("astro-island:not([ssr])").waitFor();
    const quantity = page.getByRole("textbox", { name: "Số lượng mô phỏng" });
    await quantity.fill("0");
    await quantity.press("Enter");
    await page.getByText("Từ chối:", { exact: false }).waitFor();
    await quantity.fill("1");
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await page.getByText("Chấp nhận:", { exact: false }).waitFor();
    await shot("practice");
    await page.getByRole("button", { name: "Đặt lại" }).click();
    assert.equal(await quantity.inputValue(), "");
    await page.getByText("Chưa chạy mô phỏng.").waitFor();

    const headerTheme = page.locator("header starlight-theme-select select");
    if (device.isMobile)
      await page.getByRole("button", { name: "Mục lục khu vực" }).click();
    const toggleTheme = device.isMobile
      ? page.locator("sl-sidebar-pane starlight-theme-select select")
      : headerTheme;
    await toggleTheme.selectOption("dark");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${device.name} dark overflow`,
    );
    await shot("practice-dark");
    if (device.isMobile)
      await page.getByRole("button", { name: "Mục lục khu vực" }).click();
    await toggleTheme.selectOption("auto");
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    assert.deepEqual(errors, []);
    console.log(
      `${device.name}: ${paths.length} URLs, 7 section refreshes, sidebar, TOC, two images, reference, hydration ×3, quiz, workspace/reset, theme and zero runtime errors.`,
    );
    await context.close();
  }
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJs.newPage();
  await noJsPage.goto(new URL("/learn/demo/", origin).href);
  await noJsPage
    .getByRole("heading", { name: "Tình huống minh họa" })
    .waitFor();
  await noJsPage.getByRole("link", { name: "Overview of HTTP" }).waitFor();
  console.log("No-JavaScript Learn reading and reference: pass.");
  await noJs.close();
} finally {
  await browser.close();
}
