import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { createStaticFixture } from "../staticBuildFixture.mjs";

const path = "/practice/n01-system-observation/";
const isolated = await createStaticFixture("n01-practice-review");
try {
  const site = await isolated.checkout("site");
  const normalDigest = isolated.build(site);
  assert.match(normalDigest ?? "", /^[a-f0-9]{64}$/u);
  for (const prefix of ["", "en"])
    await assert.rejects(stat(join(site, "dist", prefix, path, "index.html")), {
      code: "ENOENT",
    });

  // Exercise the approved DEV build policy in a local, disposable preview.
  Object.assign(isolated.env, {
    VERCEL: "1",
    VERCEL_ENV: "preview",
    VERCEL_GIT_COMMIT_REF: "dev",
  });
  assert.equal(isolated.build(site), normalDigest);
  const { url, server } = await isolated.openPreview(site);
  try {
    const browser = await chromium.launch({
      executablePath: process.env.SMOKE_CHROMIUM || undefined,
      args: ["--no-sandbox"],
    });
    try {
      const plain = await browser.newPage({ javaScriptEnabled: false });
      await plain.goto(url + path);
      await plain
        .getByRole("heading", { name: "Quan sát hệ thống trước khi kết luận" })
        .waitFor();
      await plain
        .getByText(/Đây là số liệu giả định, không phải số đo thiết bị/u)
        .first()
        .waitFor();
      await plain.close();

      const page = await browser.newPage({
        viewport: { width: 390, height: 840 },
      });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("request", (request) => {
        if (!["GET", "HEAD"].includes(request.method()))
          errors.push("Unexpected mutation: " + request.method());
      });
      assert.equal((await page.goto(url + path)).status(), 200);
      const workspace = page.locator(".practice-workspace");
      const choices = workspace.getByRole("checkbox");
      const confirm = workspace.getByRole("button", {
        name: "Xác nhận đã quan sát",
        exact: true,
      });
      await confirm.waitFor();
      assert.equal(await choices.count(), 4);
      assert.equal(await confirm.isEnabled(), false);
      assert.equal(await workspace.getByRole("textbox").count(), 0);
      assert.equal(await page.locator("[data-practice-connected]").count(), 0);
      assert.equal(
        await page.locator('meta[name="robots"]').getAttribute("content"),
        "noindex,nofollow",
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const lessonLinks = await page
        .locator('main a[href^="/learn/newbie/computer-os/"]')
        .evaluateAll((links) => [
          ...new Set(links.map((link) => link.pathname)),
        ]);
      assert.equal(
        lessonLinks.filter((href) => href !== "/learn/newbie/computer-os/")
          .length,
        6,
      );
      await choices.first().focus();
      await page.keyboard.press("Space");
      assert.equal(await choices.first().isChecked(), true);
      for (let i = 1; i < 3; i++) await choices.nth(i).check();
      assert.equal(await confirm.isEnabled(), false);
      await choices.last().check();
      await confirm.click();
      await workspace.getByText("Không chấm điểm", { exact: true }).waitFor();
      await workspace
        .getByRole("button", { name: "Đặt lại", exact: true })
        .click();
      assert.equal(
        await workspace.locator('input[type="checkbox"]:checked').count(),
        0,
      );
      assert.equal(await confirm.isEnabled(), false);
      await page.reload();
      await confirm.waitFor();
      assert.equal(
        await workspace.locator('input[type="checkbox"]:checked').count(),
        0,
      );
      assert.equal(await confirm.isEnabled(), false);

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ colorScheme: "dark" });
      assert.equal((await page.goto(url + "/en" + path)).status(), 200);
      await page
        .getByText("This content is currently available in Vietnamese.", {
          exact: true,
        })
        .waitFor();
      await page
        .getByRole("button", { name: "Confirm observations" })
        .waitFor();
      assert.equal(await page.locator("[data-practice-connected]").count(), 0);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  } finally {
    server.kill();
  }
  console.log(
    "PASS exact N01 draft practice: artifact exclusion/digest, VI/EN, mobile/desktop, keyboard, confirm and reset without writes.",
  );
} finally {
  await isolated.dispose();
}
