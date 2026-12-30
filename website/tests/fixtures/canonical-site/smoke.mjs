import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile, rm, glob } from "node:fs/promises";
import { join } from "node:path";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import { readCanonicalSources } from "../../../scripts/content/canonical-input.mjs";
import { chromium } from "playwright";
import {
  absent,
  chapter,
  interactive,
  reading,
  seedCanonicalFixture,
  seedExplicitCollision,
  seedMisplacedCanonical,
  seedReservedCollision,
  sentinels,
  topic,
} from "./catalog.mjs";

async function rawTableGeometry(page) {
  const table = page.locator(".lesson-body.learning-content table");
  await table.waitFor();
  await page.evaluate(() => document.fonts.ready);
  return table.evaluate((node) => {
    const article = node.closest(".lesson-body.learning-content");
    return {
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      article: article.clientWidth,
      table: node.getBoundingClientRect().width,
      codeFragments: node.querySelector("code").getClientRects().length,
    };
  });
}

async function matrixGeometry(region) {
  await region.waitFor();
  return region.evaluate((node) => {
    const table = node.querySelector("table");
    const style = getComputedStyle(table);
    return {
      rootFont: parseFloat(getComputedStyle(document.documentElement).fontSize),
      minWidth: parseFloat(style.minInlineSize),
      layout: style.tableLayout,
      width: node.clientWidth,
      scrollWidth: node.scrollWidth,
      codeWhitespace: [...table.querySelectorAll("code")].map(
        (code) => getComputedStyle(code).whiteSpace,
      ),
      codeFragments: [...table.querySelectorAll("code")].map(
        (code) => code.getClientRects().length,
      ),
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
    };
  });
}

async function assertLocalKeyboardScroll(page, region) {
  assert.equal(await region.getAttribute("tabindex"), "0");
  await region.focus();
  assert.ok(await region.evaluate((node) => node === document.activeElement));
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(() => document.activeElement.scrollLeft > 0);
  assert.ok(
    await region.evaluate(
      (node) =>
        node.matches(":focus-visible") &&
        getComputedStyle(node).outlineStyle !== "none" &&
        window.scrollX === 0,
    ),
  );
}

const { checkout, build, openPreview, sourceRevision, env, dispose } =
  await createStaticFixture("canonical");

try {
  const seeded = await checkout("seeded", { authoredContent: false });
  seedCanonicalFixture(seeded);
  const digest = build(seeded);
  assert.ok(digest);
  execFileSync(
    process.execPath,
    [
      "scripts/content/generate-manifest.mjs",
      "--source-revision",
      sourceRevision,
    ],
    { cwd: seeded, env, encoding: "utf8" },
  );
  const manifest = JSON.parse(
    await readFile(
      join(seeded, "test-results/content-manifest/manifest.json"),
      "utf8",
    ),
  );
  assert.equal(
    manifest.contentDigest,
    digest,
    "the release CLI and Astro must use the same authored metadata",
  );
  assert.deepEqual(manifest.lessons.map(({ status }) => status).sort(), [
    "archived",
    "published",
    "published",
  ]);
  const authored = await readCanonicalSources(join(seeded, "src"));
  assert.deepEqual(
    authored.content
      .map(({ data }) => data)
      .filter(({ kind }) => kind === "lesson")
      .map(({ status }) => status)
      .sort(),
    ["archived", "draft", "published", "published"],
  );
  const files = [];
  for await (const p of glob("**/*", {
    cwd: join(seeded, "dist"),
    withFileTypes: true,
  })) {
    if (!p.isFile()) continue;
    const file = join(p.parentPath, p.name);
    files.push(file);
    assert.ok(!sentinels.some((sentinel) => file.includes(sentinel)));
    if (/\.(html|js|svg|css|json)$/u.test(file)) {
      const output = await readFile(file, "utf8");
      for (const sentinel of sentinels)
        assert.ok(!output.includes(sentinel), sentinel + " in build " + file);
    }
  }
  for (const path of [
    "/",
    "/learn/",
    topic,
    chapter,
    reading,
    interactive,
    chapter + "quiz/",
    "/quizzes/",
    "/generic-only/",
  ])
    assert.ok(
      files.includes(join(seeded, "dist", path, "index.html")),
      "Missing actual emitted " + path,
    );
  for (const path of absent)
    assert.ok(
      !files.includes(join(seeded, "dist", path, "index.html")),
      "Unexpected emitted " + path,
    );

  const { url, server } = await openPreview(seeded);
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: process.env.SMOKE_CHROMIUM,
    });
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await page.goto(url + "/");
    assert.deepEqual(
      await page
        .locator("[data-primary-learning-actions] a")
        .evaluateAll((items) => items.map((a) => a.getAttribute("href"))),
      ["/learn/", "/quizzes/", "/practice/"],
    );
    assert.equal(
      await page.locator("[data-canonical-resume]").getAttribute("href"),
      "/learn/",
    );
    assert.equal(
      await page
        .getByRole("link", { name: "Xem lộ trình", exact: true })
        .count(),
      0,
    );
    assert.equal(
      await page.getByText("Playground", { exact: true }).count(),
      0,
    );
    const sidebar = page.getByRole("navigation", {
      name: "Điều hướng khu vực",
    });
    assert.equal((await page.goto(url + reading)).status(), 200);
    await page.getByRole("heading", { name: "Điều kiện thử nghiệm" }).waitFor();
    const wideRaw = await rawTableGeometry(page);
    assert.ok(
      wideRaw.document <= wideRaw.viewport &&
        wideRaw.table <= wideRaw.article + 1,
      "Raw table fits the article on desktop: " + JSON.stringify(wideRaw),
    );
    const toolbar = page.locator(".content-toolbar");
    const breadcrumbs = toolbar.locator('nav[data-ui-aria="breadcrumb"]');
    assert.equal(await breadcrumbs.count(), 1);
    const fullBreadcrumb = breadcrumbs.locator("[data-breadcrumb-full]");
    assert.equal(
      await fullBreadcrumb.locator("a").first().getAttribute("href"),
      "/learn/",
    );
    assert.equal(
      await fullBreadcrumb.locator("a").last().getAttribute("href"),
      chapter,
    );
    assert.equal(
      await fullBreadcrumb.locator('[aria-current="page"]').count(),
      1,
    );
    assert.equal(await page.locator(".lesson-layout .crumbs").count(), 0);
    assert.equal(
      await toolbar.evaluate((node) => node.getBoundingClientRect().height),
      48,
    );
    assert.equal(
      await toolbar
        .locator("[data-toggle-left]")
        .evaluate((node) => node.getBoundingClientRect().width),
      38,
    );
    const toc = page.locator("#content-panel .context-body");
    const topLink = toc.locator("ul:not(li ul) > li > a").first();
    await topLink.waitFor();
    assert.equal(
      await topLink.evaluate((node) => getComputedStyle(node).borderLeftWidth),
      "1px",
    );
    const nestedLink = toc.locator("ul ul a").first();
    if (await nestedLink.count()) {
      assert.equal(
        await nestedLink.evaluate(
          (node) => getComputedStyle(node).borderLeftWidth,
        ),
        "0px",
      );
    }
    assert.equal(
      await page
        .getByRole("link", { name: "Xem mốc MDX" })
        .getAttribute("href"),
      interactive + "#fixture-anchor",
    );
    assert.equal(
      await page.getByText("Không xuất bản", { exact: true }).count(),
      0,
    );
    assert.equal(
      await sidebar.getByRole("link").first().getAttribute("href"),
      "/learn/",
    );
    assert.equal(await sidebar.locator("details[open]").count(), 2);
    const moduleSummary = sidebar
      .locator('details:has(a[aria-current="page"]) > summary')
      .last();
    await moduleSummary.click();
    assert.equal(await sidebar.locator("details[open]").count(), 1);
    // Native disclosure state changes immediately; only presentation animates.
    await moduleSummary.focus();
    await page.keyboard.press("Enter");
    assert.equal(await sidebar.locator("details[open]").count(), 2);
    assert.equal(
      await sidebar.locator('a[data-sidebar-icon="home"]').getAttribute("href"),
      "/learn/",
    );
    const activeLesson = sidebar.locator('a[aria-current="page"]');
    assert.equal(
      await activeLesson.getAttribute("data-sidebar-icon"),
      "document",
    );
    assert.notEqual(
      await activeLesson.evaluate(
        (node) => getComputedStyle(node, "::before").maskImage,
      ),
      "none",
    );
    assert.equal(
      await activeLesson.evaluate((node) => getComputedStyle(node).boxShadow),
      "none",
    );
    assert.notEqual(
      await sidebar
        .locator("summary")
        .first()
        .evaluate((node) => getComputedStyle(node, "::before").maskImage),
      "none",
    );
    assert.equal(
      await sidebar.locator('[aria-current="page"]').getAttribute("href"),
      reading,
    );
    assert.equal(
      await page.locator('main a[rel="next"]').getAttribute("href"),
      interactive,
    );
    assert.equal(await page.locator("[data-demo-data]").count(), 0);
    await page.keyboard.press("Control+k");
    const dialog = page.locator("site-search dialog");
    await dialog.waitFor({ state: "visible" });
    await dialog.locator("input").fill("readablekernelfixture");
    await dialog
      .getByRole("link", { name: /Ví dụ đọc tài liệu/ })
      .first()
      .waitFor();
    await dialog.locator("input").fill("draftkernelfixture");
    await dialog
      .locator(".pagefind-ui__message")
      .filter({ hasText: /draftkernelfixture/u })
      .waitFor();
    assert.equal(await dialog.locator(".pagefind-ui__result").count(), 0);
    await page.keyboard.press("Escape");
    for (const p of absent)
      assert.equal((await page.goto(url + p)).status(), 404, p);
    const noJs = await browser.newPage({ javaScriptEnabled: false });
    noJs.setDefaultTimeout(8000);
    assert.equal((await noJs.goto(url + interactive)).status(), 200);
    await noJs.getByRole("heading", { name: "Đọc MDX" }).waitFor();
    await noJs.getByText("Native MDX works without scripts.").waitFor();
    await noJs.getByText("Automated check", { exact: true }).waitFor();
    assert.equal(
      await noJs.locator('main a[rel="next"]').getAttribute("href"),
      chapter + "quiz/",
    );
    await noJs.close();
    const mobile = await browser.newPage({
      viewport: { width: 320, height: 700 },
      isMobile: true,
      hasTouch: true,
    });
    await mobile.goto(url + reading);
    const narrowRaw = await rawTableGeometry(mobile);
    assert.ok(
      narrowRaw.document <= narrowRaw.viewport &&
        narrowRaw.table <= narrowRaw.article + 1 &&
        narrowRaw.codeFragments > 1,
      "Raw table wraps long inline code without page overflow: " +
        JSON.stringify(narrowRaw),
    );
    const mobileBreadcrumb = mobile.locator("[data-adaptive-breadcrumb]");
    await mobileBreadcrumb
      .locator("[data-breadcrumb-compact]")
      .waitFor({ state: "visible" });
    const more = mobileBreadcrumb.getByRole("button", {
      name: "Hiển thị đầy đủ đường dẫn",
    });
    const contentBefore = await mobile.locator("main").boundingBox();
    const toolbarBefore = await mobile
      .locator(".content-toolbar")
      .boundingBox();
    await more.click();
    const popup = mobile.locator("#learning-breadcrumb-overflow");
    await popup.waitFor();
    assert.equal(await popup.locator("a").last().getAttribute("href"), chapter);
    assert.equal(await popup.locator('[aria-current="page"]').count(), 1);
    const popupWidth = await popup.evaluate(
      (node) => node.getBoundingClientRect().width,
    );
    assert.equal(popupWidth, await mobile.evaluate(() => innerWidth - 24));
    assert.deepEqual(await mobile.locator("main").boundingBox(), contentBefore);
    assert.deepEqual(
      await mobile.locator(".content-toolbar").boundingBox(),
      toolbarBefore,
    );
    await mobile.keyboard.press("Escape");
    await popup.waitFor({ state: "hidden" });
    assert.ok(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(
      await mobile.locator(".brand-group [data-open-menu]").count(),
      0,
    );
    assert.equal(await mobile.locator("starlight-toc").count(), 1);
    const tocTrigger = mobile.locator(".mobile-toc > [data-dropdown-trigger]");
    await tocTrigger.click();
    const tocPopup = mobile.locator("#mobile-toc");
    await tocPopup.waitFor();
    assert.ok(await tocPopup.locator("starlight-toc a").count());
    assert.deepEqual(await mobile.locator("main").boundingBox(), contentBefore);
    await mobile.keyboard.press("Escape");
    await tocPopup.waitFor({ state: "hidden" });
    await tocTrigger.click();
    await tocPopup.locator("starlight-toc a").last().click();
    await tocPopup.waitFor({ state: "hidden" });
    await mobile.getByRole("button", { name: "Mở menu" }).click();
    const drawer = mobile.getByRole("dialog", { name: "Điều hướng TesterLab" });
    await drawer.waitFor();
    assert.equal(
      await drawer.locator('[aria-current="page"]').getAttribute("href"),
      reading,
    );
    await mobile.keyboard.press("Escape");
    await drawer.waitFor({ state: "hidden" });
    await mobile.goto(url + interactive);
    await mobile.evaluate(() => document.fonts.ready);
    const regular = mobile.getByRole("region", {
      name: "Bảng so sánh thông thường",
    });
    const compact = mobile.getByRole("region", {
      name: "Bảng so sánh địa chỉ",
    });
    const standardMatrix = await matrixGeometry(regular);
    assert.ok(
      standardMatrix.minWidth === 44 * standardMatrix.rootFont &&
        standardMatrix.layout === "fixed" &&
        standardMatrix.scrollWidth > standardMatrix.width &&
        standardMatrix.codeWhitespace.every((value) => value !== "nowrap") &&
        standardMatrix.document <= standardMatrix.viewport,
      "Default matrix retains readable local scrolling: " +
        JSON.stringify(standardMatrix),
    );
    const compactMatrix = await matrixGeometry(compact);
    assert.ok(
      compactMatrix.minWidth === 32 * compactMatrix.rootFont &&
        compactMatrix.layout === "auto" &&
        compactMatrix.scrollWidth > compactMatrix.width &&
        compactMatrix.scrollWidth < standardMatrix.scrollWidth &&
        compactMatrix.codeWhitespace.length === 2 &&
        compactMatrix.codeWhitespace.every((value) => value === "nowrap") &&
        compactMatrix.codeFragments.every((count) => count === 1) &&
        compactMatrix.document <= compactMatrix.viewport,
      "Opt-in compact matrix keeps domain identifiers intact: " +
        JSON.stringify(compactMatrix),
    );
    await assertLocalKeyboardScroll(mobile, regular);
    await assertLocalKeyboardScroll(mobile, compact);
  } finally {
    await browser?.close();
    server.kill();
  }
  await rm(seeded, { recursive: true, force: true });
  const collision = await checkout("collision", { authoredContent: false });
  seedCanonicalFixture(collision);
  seedReservedCollision(collision);
  build(
    collision,
    /Route collision at \/learn\/sample-topic\/sample-chapter\/unreleased\//u,
  );
  await rm(collision, { recursive: true, force: true });
  const explicit = await checkout("explicit", { authoredContent: false });
  seedCanonicalFixture(explicit);
  seedExplicitCollision(explicit);
  build(
    explicit,
    /Route collision at \/learn\/sample-topic\/sample-chapter\/historical\//u,
  );
  await rm(explicit, { recursive: true, force: true });
  const misplaced = await checkout("misplaced", { authoredContent: false });
  seedMisplacedCanonical(misplaced);
  build(
    misplaced,
    /Canonical learning docs must use an underscore-prefixed filename/u,
  );
  console.log(
    "PASS native published Markdown/MDX route/link parity; canonical sidebar desktop/mobile; no-JS; Pagefind and no unpublished body/asset/island; generic/required URL collision and misplaced metadata fail closed.",
  );
} finally {
  await dispose();
}
