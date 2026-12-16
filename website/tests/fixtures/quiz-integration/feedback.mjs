import assert from "node:assert/strict";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, expect } from "playwright/test";
import { createStaticFixture } from "../staticBuildFixture.mjs";

// Only the disposable checkout has probes. Never add test routes or controls
// to the production shell. Hold the real host chunk until the Astro client
// script has already published to the same service used by both islands.
const fixture = await createStaticFixture("feedback");
try {
  const root = await fixture.checkout("site");
  const probes = join(root, "src/fixtures/quiz-integration");
  await mkdir(probes, { recursive: true });
  await cp(
    new URL("./FeedbackProbe.tsx", import.meta.url),
    join(probes, "FeedbackProbe.tsx"),
  );
  const shell = join(root, "src/components/layout/ShellFrame.astro");
  const source = await readFile(shell, "utf8");
  await writeFile(
    shell,
    source
      .replace(
        "---\n",
        `---
import FeedbackProbe from "../../fixtures/quiz-integration/FeedbackProbe.tsx";
`,
      )
      .replace(
        "<div data-toast-host",
        `
  {bare && <>
    <FeedbackProbe kind="success" client:only="react" />
    <FeedbackProbe kind="error" client:only="react" />
  </>}
  <script>
    import { notify } from "../ui/notify.ts";
    if (location.pathname === "/en/login/") {
      notify.warning("Early probe", "early");
      notify.warning("Early probe", "early");
      document.addEventListener("retry-probe", () => {
        notify.dismiss("error");
        setTimeout(() => notify.error("Probe error", "error"), 85);
      });
      document.documentElement.dataset.early = "sent";
    }
  </script>
  <div data-toast-host`,
      ),
  );
  fixture.build(root);
  const { url, server } = await fixture.openPreview(root);
  const browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 600 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const host = page.locator("section[data-react-aria-top-layer]");
    const cards = page.locator("[data-sonner-toast]");
    const stack = page.locator("[data-sonner-toaster]");
    const gate = Promise.withResolvers();
    await page.route(/\/toastRuntime\..+\.js$/u, async (route) => {
      await gate.promise;
      await route.continue();
    });
    try {
      await page.goto(url + "/en/login/", { waitUntil: "commit" });
      await page.locator('html[data-early="sent"]').waitFor();
      assert.equal(await host.count(), 0);
    } finally {
      gate.resolve();
    }
    await expect(host).toHaveCount(1);
    await expect(host).toHaveAttribute("aria-live", "polite");
    await expect(host).toHaveAccessibleName("Notifications (Alt + T)");
    await expect(cards).toHaveCount(1);
    await expect(cards).toContainText("Early probe");
    await expect(stack).toHaveCount(1);
    await expect(
      cards.getByRole("button", { name: "Dismiss notification" }),
    ).toHaveCount(1);
    await cards.getByRole("button").click();
    await expect(cards).toHaveCount(0);
    for (const kind of ["success", "error"]) {
      const probe = page.locator('[data-probe="' + kind + '"]');
      await probe.focus();
      const before = await probe.boundingBox();
      await probe.press("Enter");
      await probe.press("Enter");
      await expect(cards.filter({ hasText: "Probe " + kind })).toHaveCount(1);
      await expect(probe).toBeFocused();
      assert.deepEqual(await probe.boundingBox(), before);
    }
    await expect(cards).toHaveCount(2);
    await expect(stack).toHaveCount(1);
    for (const theme of ["dark", "light"]) {
      await page.evaluate(
        (value) => (document.documentElement.dataset.theme = value),
        theme,
      );
      await expect(stack).toHaveAttribute("data-sonner-theme", theme);
    }
    const front = cards.first();
    await expect(front).toBeVisible();
    const { x, width } = await front.boundingBox();
    assert.ok(x >= 0 && x + width <= 320);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.evaluate(() => document.dispatchEvent(new Event("retry-probe")));
    // Wait beyond the old card's exit animation: it must not remove the new failure.
    await page.waitForTimeout(500);
    const repeated = cards.filter({ hasText: "Probe error" });
    await expect(repeated).toHaveCount(1);
    await expect(repeated).toBeVisible();
    await repeated.getByRole("button").click();
    await expect(repeated).toHaveCount(0);
    await page.keyboard.press("Alt+t");
    await expect(stack).toBeFocused();
    await page.goto(url + "/register/");
    await expect(host).toHaveCount(0);
    await expect(cards).toHaveCount(0);
    await page.locator('[data-probe="error"]').click();
    await expect(host).toHaveAccessibleName("Thông báo (Alt + T)");
    await expect(
      cards.getByRole("button", { name: "Đóng thông báo" }),
    ).toHaveCount(1);
    const dismiss = cards.getByRole("button", { name: "Đóng thông báo" });
    await dismiss.focus();
    // Longer than the previous 10s timeout. Ordinary keyboard focus must
    // not disappear merely because the user is reading the error.
    await page.waitForTimeout(10500);
    await expect(dismiss).toBeFocused();

    // The shared host must use layout geometry, not a Quiz-specific offset.
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.evaluate(() => {
      const marker = document.createElement("div");
      marker.dataset.toastAvoidEnd = "";
      marker.style.cssText =
        "position:fixed;top:0;right:0;width:280px;height:120px";
      document.body.append(marker);
      window.dispatchEvent(new Event("resize"));
    });
    const marker = page.locator("[data-toast-avoid-end]");
    await expect
      .poll(async () => {
        const toast = await cards.first().boundingBox();
        const protectedArea = await marker.boundingBox();
        return (
          !!toast &&
          !!protectedArea &&
          toast.x + toast.width <= protectedArea.x
        );
      })
      .toBe(true);
    await page.goto(url + "/");
    await expect(page.locator("[data-toast-host]")).toHaveCount(1);
    await expect(host).toHaveCount(0);
    await expect(cards).toHaveCount(0);
    assert.ok(
      await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .every(
            (entry) =>
              !/toastRuntime|mountToastHost|ToastHost|sonner/i.test(entry.name),
          ),
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS feedback: pre-hydration Astro event, two React islands, single Sonner host, VI/EN bare and home, app theme, dedup, dismissal, focus and narrow width.",
    );
  } finally {
    await browser.close();
    server.kill();
  }
} finally {
  await fixture.dispose();
}
