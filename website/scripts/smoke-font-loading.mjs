import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const origin = process.env.SMOKE_URL ?? "http://127.0.0.1:4321";
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM || undefined,
  args: ["--no-sandbox"],
});

function layoutShiftWindow(shifts) {
  let max = 0;
  let total = 0;
  let first = 0;
  let last = 0;
  for (const { value, time } of shifts) {
    if (total === 0 || time - last > 1000 || time - first > 5000) {
      first = time;
      total = 0;
    }
    total += value;
    last = time;
    max = Math.max(max, total);
  }
  return max;
}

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

      const fontRequests = [];
      let releaseFonts;
      const gate = new Promise((resolve) => {
        releaseFonts = resolve;
      });
      await page.route("**/*", async (route) => {
        if (route.request().resourceType() !== "font") return route.continue();
        fontRequests.push(route.request().url());
        assert.equal(new URL(route.request().url()).origin, origin);
        await gate;
        return route.continue();
      });
      try {
        await page.goto(origin + path, { waitUntil: "domcontentloaded" });
        const title = page.locator("main h1");
        await title.waitFor({ state: "visible" });
        for (let retry = 0; !fontRequests.length && retry < 50; retry++)
          await delay(20);
        assert.ok(
          fontRequests.length > 0,
          "Expected self-hosted font requests",
        );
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
        assert.equal(preloads.length, path.startsWith("/en/") ? 1 : 2);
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
        shifts: window.fontSmokeShifts,
        overflow: document.documentElement.scrollWidth > innerWidth,
      }));
      assert.ok(result.loaded, "Expected the real web font to load");
      assert.equal(result.overflow, false);
      assert.equal(new Set(fontRequests).size, fontRequests.length);
      const cls = layoutShiftWindow(result.shifts);
      assert.ok(cls <= 0.1, JSON.stringify(result));
      console.log("PASS delayed font loading", path, width, {
        cls,
        requests: fontRequests.length,
      });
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

  const savedLayout = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  try {
    await savedLayout.addInitScript(() =>
      localStorage.setItem("testerlab.panels.learn.left", "closed"),
    );
    const page = await savedLayout.newPage();
    // Keep the inline bootstraps but prevent the deferred shell bundle from
    // restoring the preference on its own.
    await page.route("**/*", (route) =>
      route.request().resourceType() === "script"
        ? route.abort()
        : route.continue(),
    );
    await page.goto(origin + "/learn/");
    assert.equal(
      await page.locator("[data-shell]").getAttribute("data-left"),
      "closed",
    );
    assert.equal(await page.locator("#starlight__sidebar").isVisible(), false);
    assert.ok(await page.locator("main h1").isVisible());
    console.log(
      "PASS saved desktop layout restored without the deferred shell bundle",
    );
  } finally {
    await savedLayout.close();
  }
} finally {
  await browser.close();
}
