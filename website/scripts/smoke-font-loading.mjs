import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const origin = process.env.SMOKE_URL ?? "http://127.0.0.1:4321";
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM || undefined,
  args: ["--no-sandbox"],
});

try {
  for (const [path, width] of [
    ["/learn/", 390],
    ["/en/learn/", 1440],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height: 850 },
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(() => {
        const shifts = [];
        window.fontSmokeShifts = shifts;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            if (!entry.hadRecentInput)
              shifts.push({ value: entry.value, time: entry.startTime });
        }).observe({ type: "layout-shift", buffered: true });
      });

      let fontRequests = 0;
      let releaseFonts;
      const gate = new Promise((resolve) => {
        releaseFonts = resolve;
      });
      await page.route("**/*", async (route) => {
        if (route.request().resourceType() !== "font") return route.continue();
        fontRequests++;
        assert.equal(new URL(route.request().url()).origin, origin);
        await gate;
        return route.continue();
      });
      try {
        await page.goto(origin + path, { waitUntil: "domcontentloaded" });
        const title = page.locator("main h1");
        await title.waitFor({ state: "visible" });
        for (let retry = 0; !fontRequests && retry < 50; retry++)
          await delay(20);
        assert.ok(fontRequests > 0, "Expected self-hosted font requests");
        const before = await page.evaluate(() => {
          const title = document.querySelector("main h1");
          return {
            text: title.textContent.trim(),
            font: getComputedStyle(title).fontFamily,
            overflow: document.documentElement.scrollWidth > innerWidth,
            status: document.fonts.status,
          };
        });
        assert.ok(before.text);
        assert.match(before.font, /Be Vietnam Pro/iu);
        assert.equal(before.overflow, false);
        assert.equal(before.status, "loading");
        const preloads = await page
          .locator('head link[rel="preload"][as="font"]')
          .evaluateAll((links) =>
            links.map((link) => ({
              href: link.href,
              crossOrigin: link.crossOrigin,
            })),
          );
        assert.ok(preloads.length >= 1 && preloads.length <= 4);
        for (const preload of preloads) {
          assert.equal(new URL(preload.href).origin, origin);
          assert.equal(preload.crossOrigin, "anonymous");
        }
        const styles = await page.locator("head style").allTextContents();
        assert.ok(styles.some((css) => /size-adjust\s*:/u.test(css)));
      } finally {
        releaseFonts();
      }
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      const result = await page.evaluate(() => ({
        loaded: [...document.fonts].some(
          (face) =>
            face.status === "loaded" && /Be Vietnam Pro/iu.test(face.family),
        ),
        shiftSum: window.fontSmokeShifts.reduce(
          (sum, entry) => sum + entry.value,
          0,
        ),
        overflow: document.documentElement.scrollWidth > innerWidth,
      }));
      assert.ok(result.loaded, "Expected the real web font to load");
      assert.equal(result.overflow, false);
      // Conservative sum of all observed shifts, not only font-attributed
      // shifts or the official maximum CLS session window.
      assert.ok(result.shiftSum <= 0.1, JSON.stringify(result));
      console.log("PASS delayed font loading", path, width, result);
    } finally {
      await context.close();
    }
  }

  const context = await browser.newContext({
    viewport: { width: 390, height: 850 },
  });
  try {
    const page = await context.newPage();
    let blocked = 0;
    await page.route("**/*", (route) => {
      if (route.request().resourceType() !== "font") return route.continue();
      blocked++;
      return route.abort();
    });
    await page.goto(origin + "/learn/");
    await page.evaluate(() => document.fonts.ready);
    assert.ok(blocked > 0);
    assert.ok(await page.locator("main h1").isVisible());
    assert.ok(await page.locator("main h1").innerText());
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log("PASS blocked fonts: readable Vietnamese fallback");
  } finally {
    await context.close();
  }
} finally {
  await browser.close();
}
