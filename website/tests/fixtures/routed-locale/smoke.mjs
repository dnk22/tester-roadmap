import assert from "node:assert/strict";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import {
  seedBilingual,
  featured,
  fallback,
  englishMarker,
  vietnameseMarker,
  staleMarker,
} from "./catalog.mjs";
import {
  firstPath,
  secondPath,
  bothPath,
  nonePath,
} from "../practice-catalog/catalog.mjs";
const fixture = await createStaticFixture("routed-locale");
const root = await fixture.checkout("site", { authoredContent: false });
try {
  await seedBilingual(root);
  fixture.build(root);
  const preview = await fixture.openPreview(root);
  const browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const errors = [];
    const context = await browser.newContext({
      viewport: { width: 1280, height: 850 },
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript(() => {
      if (!localStorage.getItem("testerlab.locale"))
        localStorage.setItem("testerlab.locale", "vi");
    });
    const html = page.locator("html");
    const xpath = (loc, path) =>
      page.goto(preview.url + (loc === "en" ? "/en" : "") + path);
    await xpath("en", featured);
    assert.equal(await html.getAttribute("lang"), "en");
    assert.equal(
      await page.locator("h1#_top").innerText(),
      "Translated evidence",
    );
    assert.equal(await page.locator(".lesson-body").getAttribute("lang"), "en");
    await page.getByText(englishMarker, { exact: true }).waitFor();
    assert.equal(
      await page.evaluate(() => localStorage.getItem("testerlab.locale")),
      "vi",
    );
    const relatedInEnglish = () =>
      page
        .locator("[data-canonical-related-practice] a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    assert.deepEqual(
      (await relatedInEnglish()).sort(),
      ["/en" + firstPath, "/en" + bothPath].sort(),
    );
    assert.equal(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
      "/en" + featured,
    );
    assert.equal(
      await page
        .locator('link[rel="alternate"][hreflang="vi"]')
        .getAttribute("href"),
      featured,
    );
    assert.equal(
      await page
        .locator('link[rel="alternate"][hreflang="en"]')
        .getAttribute("href"),
      "/en" + featured,
    );

    const search = async (term) =>
      page.evaluate(async (word) => {
        const mod = await import("/pagefind/pagefind.js");
        await mod.init();
        return await Promise.all(
          (await mod.search(word)).results.map((entry) => entry.data()),
        );
      }, term);
    // Pagefind may rank an unrelated fuzzy match. Inspect the returned
    // URL, title and actual snippet for the excluded source.
    for (const marker of [
      staleMarker,
      "draftpracticefixture",
      "archivedpracticefixture",
    ])
      for (const { url, meta, plain_excerpt } of await search(marker)) {
        assert.doesNotMatch(url, /\/practice\/(stock-draft|historical)\//u);
        assert.ok(![meta?.title, plain_excerpt].join(" ").includes(marker));
      }
    const enResult = await search(englishMarker);
    assert.ok(
      enResult.some(
        ({ url, excerpt }) =>
          url === "/en" + featured && excerpt?.includes(englishMarker),
      ),
    );
    assert.ok(
      !enResult.some(({ url }) => url === featured || url === "/en" + fallback),
    );

    await xpath("en", fallback);
    assert.equal(await html.getAttribute("lang"), "en");
    assert.deepEqual(
      (await relatedInEnglish()).sort(),
      ["/en" + secondPath, "/en" + bothPath].sort(),
    );
    assert.equal(await page.locator(".lesson-body").getAttribute("lang"), "vi");
    await page
      .getByText("Native MDX works without scripts.", { exact: true })
      .waitFor();
    assert.equal(await page.locator("h1#_top").getAttribute("lang"), "vi");
    assert.equal(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
      fallback,
    );
    assert.equal(
      await page.locator('meta[name="robots"]').getAttribute("content"),
      "noindex,follow",
    );
    assert.equal(await page.locator("[data-pagefind-body]").count(), 0);
    assert.equal(
      await page.locator('link[rel="alternate"][hreflang="en"]').count(),
      0,
    );
    assert.ok(!(await page.locator("body").innerText()).includes(staleMarker));

    // Storage changes do not move or translate an already open routed page.
    const peer = await page.context().newPage();
    await peer.goto(preview.url + "/en/");
    await peer.evaluate(() => localStorage.setItem("testerlab.locale", "en"));
    assert.ok(new URL(page.url()).pathname.startsWith("/en/"));
    await xpath("vi", featured);
    assert.equal(
      await page.evaluate(() => localStorage.getItem("testerlab.locale")),
      "en",
    );
    assert.equal(await html.getAttribute("lang"), "vi");
    await page.getByText(vietnameseMarker, { exact: true }).waitFor();
    const vi = await search(vietnameseMarker);
    assert.ok(
      vi.some(
        ({ url, excerpt }) =>
          url === featured && excerpt?.includes(vietnameseMarker),
      ),
    );
    assert.ok(!vi.some(({ url }) => url.startsWith("/en/")));
    await peer.close();

    const openAccount = async () => {
      if (!(await page.locator("#site-account").isVisible()))
        await page
          .locator(".account-dropdown > [data-dropdown-trigger]")
          .click();
    };
    const openLanguage = async (label) => {
      await openAccount();
      await page.getByRole("button", { name: label, exact: true }).click();
    };
    const language = async (label, code) => {
      await openLanguage(label);
      await page.locator(`a[data-select-locale="${code}"]`).click();
    };
    const scoped =
      "?domain=stable-topic-id&module=stable-chapter-id&lesson=stable-first";
    await page.goto(preview.url + "/quizzes/?lesson=stable-first");
    await openLanguage("Ngôn ngữ");
    const secondTab = context.waitForEvent("page");
    await page
      .locator('a[data-select-locale="en"]')
      .click({ modifiers: ["ControlOrMeta"] });
    const opened = await secondTab;
    await opened.waitForURL(preview.url + "/en/quizzes/" + scoped);
    await opened.close();
    if (!(await page.locator('a[data-select-locale="en"]').isVisible()))
      await openLanguage("Ngôn ngữ");
    await page.locator('a[data-select-locale="en"]').click();
    await page.waitForURL(preview.url + "/en/quizzes/" + scoped);
    assert.equal(await html.getAttribute("lang"), "en");
    await page.goto(
      preview.url + "/en/quizzes/?lesson=stable-first&lesson=unknown",
    );
    await language("Language", "vi");
    await page
      .getByText(
        "Could not switch language. Reload your draft and try again.",
        { exact: true },
      )
      .waitFor();
    assert.match(
      page.url(),
      /\/en\/quizzes\/\?lesson=stable-first&lesson=unknown$/u,
    );

    await page.goto(preview.url + "/en" + featured + "#shared-spot");
    await language("Language", "vi");
    await page.waitForURL(preview.url + featured); // the translated anchor does not exist in VI
    await page.goto(preview.url + "/en" + fallback + "#fixture-anchor");
    await language("Language", "vi");
    await page.waitForURL(preview.url + fallback + "#fixture-anchor"); // fallback uses the same native headings

    await page.goto(preview.url + "/en" + nonePath + "#practice-related");
    await language("Language", "vi");
    await page.waitForURL(preview.url + nonePath);

    const safeReturn = "/en/quizzes/" + scoped;
    function assertScopedLoginReturn() {
      const at = new URL(page.url());
      const pending = at.searchParams.get("returnTo");
      assert.ok(pending, at.href);
      const target = new URL(pending, at.origin);
      assert.equal(target.origin, at.origin);
      assert.equal(target.pathname, "/en/quizzes/");
      assert.equal(target.searchParams.get("lesson"), "stable-first");
    }
    await page.goto(preview.url + "/en/quizzes/");
    await openAccount();
    await page.locator("[data-account-guest] a").waitFor();
    await page.evaluate(
      (query) => history.pushState(null, "", query),
      "?lesson=stable-first",
    );
    await page.locator("[data-account-guest] a").click();
    await page.waitForURL((url) => url.pathname === "/en/login/");
    assertScopedLoginReturn();
    await page.setViewportSize({ width: 390, height: 840 });
    await page.goto(preview.url + "/en/quizzes/");
    await page.evaluate(
      (query) => history.pushState(null, "", query),
      "?lesson=stable-first",
    );
    await page.getByRole("button", { name: "Open menu", exact: true }).click();
    const mobileDrawer = page.getByRole("dialog");
    assert.equal(await mobileDrawer.locator(".drawer-footer").count(), 0);
    assert.equal(await mobileDrawer.locator("[data-login-return]").count(), 0);
    await page.keyboard.press("Escape");
    await mobileDrawer.waitFor({ state: "hidden" });
    await openAccount();
    await page.locator("[data-account-guest] a").click();
    await page.waitForURL((url) => url.pathname === "/en/login/");
    assertScopedLoginReturn();
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.goto(
      preview.url +
        "/en/login/?returnTo=" +
        encodeURIComponent("/quizzes/?lesson=stable-first"),
    );
    assert.equal(await page.locator("h1#_top").count(), 1);
    await page.getByRole("link", { name: "Sign up", exact: true }).click();
    await page.waitForURL(
      (url) =>
        url.pathname === "/en/register/" &&
        url.searchParams.get("returnTo") === safeReturn,
    );
    await page.goto(
      preview.url +
        "/en/login/?returnTo=" +
        encodeURIComponent("/en/register/"),
    );
    const alternate = page.locator(".auth-switch a");
    assert.equal(await alternate.getAttribute("href"), "/en/register/");
    assert.equal(
      await page.locator(".continue-guest").getAttribute("href"),
      "/en/learn/",
    );

    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(preview.url + "/en/practice/");
    await page.waitForURL(preview.url + "/en" + firstPath);
    await page.getByRole("button", { name: "Open menu", exact: true }).click();
    const drawer = page.getByRole("dialog", { name: "TesterLab navigation" });
    assert.equal(
      await drawer
        .getByRole("link", { name: "Practice", exact: true })
        .first()
        .getAttribute("href"),
      "/en/practice/",
    );
    await page.keyboard.press("Escape");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const missing = await page.goto(preview.url + "/en/unknown-native-page/");
    assert.equal(missing.status(), 404);
    await page
      .getByText("This page may have moved or the address may be incorrect.", {
        exact: false,
      })
      .waitFor();
    await page.goto(preview.url + "/en/404/");
    assert.equal(await html.getAttribute("lang"), "en");
    const plain = await browser.newPage({ javaScriptEnabled: false });
    await plain.goto(preview.url + "/en" + featured);
    await plain.getByText(englishMarker, { exact: true }).waitFor();
    assert.equal(await plain.locator("html").getAttribute("lang"), "en");
    await plain.close();
    for (const path of [
      "getting-started",
      "learn/demo",
      "learn/demo-markdown",
      "review/demo",
      "practice/demo",
    ]) {
      for (const language of ["", "/en"]) {
        assert.equal(
          (await page.goto(preview.url + language + "/" + path + "/")).status(),
          404,
          path,
        );
        await assert.rejects(
          readFile(
            join(
              root,
              "dist",
              language === "" ? "." : "en",
              path,
              "index.html",
            ),
          ),
          { code: "ENOENT" },
        );
      }
    }
    const index = JSON.parse(
      await readFile(join(root, "dist/pagefind/pagefind-entry.json"), "utf8"),
    );
    assert.ok(index.languages.en && index.languages.vi);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    preview.server.kill();
  }
  await rm(root, { recursive: true, force: true });
  const collision = await fixture.checkout("collision", {
    authoredContent: false,
  });
  const conflicting = join(collision, "src/content/docs/en/quizzes");
  await mkdir(conflicting, { recursive: true });
  await writeFile(
    join(conflicting, "index.md"),
    "---\ntitle: Conflicting quizzes page\n---\n",
  );
  fixture.build(collision, /Route collision at \/en\/quizzes\//u);
  console.log(
    "PASS native VI/EN routes, exact headings, whole fallback/lang/canonical/noindex, actual bilingual Pagefind search, no-JS, stable scoped locale links/auth returns, native 404, mobile and English shell route ownership.",
  );
} finally {
  await fixture.dispose();
}
