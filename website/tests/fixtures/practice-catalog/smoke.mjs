import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { glob, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { readCanonicalSources } from "../../../scripts/content/canonical-input.mjs";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import {
  firstPath,
  secondPath,
  bothPath,
  nonePath,
  forbidden,
  sentinels,
  seedPracticeFixture,
  seedGenericConflict,
  seedLegacyConflict,
  seedOrphanNamespace,
  seedPublicConflict,
  seedEngineConflict,
} from "./catalog.mjs";

const fixture = await createStaticFixture("practice-catalog");
try {
  const copy = await fixture.checkout("seeded", { authoredContent: false });
  // Observation v1 is history-only. Exercise an active Standard engine with panel guidance.
  seedPracticeFixture(copy, {
    type: "SIMULATOR",
    componentKey: "boundary-values",
    assessmentMethod: "AUTOMATIC",
    config: { minimum: 18, maximum: 60, technique: "three-value" },
  });
  const digest = fixture.build(copy);
  execFileSync(
    process.execPath,
    [
      "scripts/content/generate-manifest.mjs",
      "--source-revision",
      fixture.sourceRevision,
    ],
    {
      cwd: copy,
      env: fixture.env,
      encoding: "utf8",
    },
  );
  const manifest = JSON.parse(
    await readFile(
      join(copy, "test-results/content-manifest/manifest.json"),
      "utf8",
    ),
  );
  assert.equal(manifest.contentDigest, digest);
  assert.deepEqual(manifest.practices.map(({ status }) => status).sort(), [
    "archived",
    "published",
    "published",
    "published",
    "published",
  ]);
  const authored = await readCanonicalSources(join(copy, "src"));
  assert.deepEqual(authored.practices.map(({ data }) => data.status).sort(), [
    "archived",
    "draft",
    "published",
    "published",
    "published",
    "published",
  ]);
  const files = [];
  for await (const item of glob("**/*", {
    cwd: join(copy, "dist"),
    withFileTypes: true,
  })) {
    if (!item.isFile()) continue;
    const path = join(item.parentPath, item.name);
    files.push(path);
    if (/\.(html|js|json)$/u.test(path)) {
      const contents = await readFile(path, "utf8");
      assert.ok(
        !sentinels.some((s) => contents.includes(s)),
        "Draft or archived Practice leaked",
      );
    }
  }
  for (const path of [firstPath, secondPath, bothPath, nonePath])
    assert.ok(files.includes(join(copy, "dist", path, "index.html")), path);
  for (const path of forbidden)
    assert.ok(!files.includes(join(copy, "dist", path, "index.html")), path);

  const { url, server } = await fixture.openPreview(copy);
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: process.env.SMOKE_CHROMIUM,
    });
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    page.setDefaultTimeout(8000);
    // Catalog is temporarily bypassed. Preserve scope validation and the
    // canonical first eligible exercise in both locales.
    for (const [query, target] of [
      ["", firstPath],
      ["?lesson=stable-first", firstPath],
      ["?lesson=stable-second", secondPath],
      ["?domain=stable-topic-id&module=stable-chapter-id", firstPath],
    ]) {
      await page.goto(url + "/practice/" + query);
      await page.waitForURL(url + target);
      assert.equal(await page.locator(".practice-catalog").count(), 0);
    }
    await page.goto(url + "/en/practice/?lesson=stable-second");
    await page.waitForURL(url + "/en" + secondPath);

    await page.goto(url + "/practice/?lesson=stable-unlinked");
    await page.getByText(/Không có bài thực hành liên kết/).waitFor();
    assert.equal(await page.locator(".practice-card-list a").count(), 0);
    for (const query of [
      "?domain=empty-topic&lesson=stable-first",
      "?lesson=stable-first&lesson=stable-first",
      "?lesson=stable-draft",
    ]) {
      await page.goto(url + "/practice/" + query);
      await page.getByText(/Bộ lọc không hợp lệ/).waitFor();
      assert.equal(new URL(page.url()).search, query);
    }
    await page.getByRole("link", { name: "Xóa bộ lọc" }).click();
    await page.waitForURL(url + firstPath);

    await page.goto(url + firstPath);
    assert.equal(
      await page
        .getByRole("link", { name: "Ví dụ đọc tài liệu" })
        .getAttribute("href"),
      "/learn/sample-topic/sample-chapter/reading/",
    );
    await page.locator(".practice-workspace").waitFor();
    assert.equal(await page.locator("[data-demo-data], iframe").count(), 0);
    const sidebar = page.getByRole("navigation", {
      name: "Điều hướng khu vực",
    });
    assert.equal(
      await sidebar.getByRole("link").first().getAttribute("href"),
      firstPath,
    );
    assert.equal(await sidebar.locator('a[href="/practice/"]').count(), 0);
    assert.equal(await sidebar.locator("details[open]").count(), 2);
    assert.equal(
      await sidebar.locator('[aria-current="page"]').getAttribute("href"),
      firstPath,
    );
    for (const path of forbidden)
      assert.equal((await page.goto(url + path)).status(), 404, path);
    await page.goto(url + firstPath);
    await page.keyboard.press("Control+k");
    const search = page.locator("site-search dialog");
    await search.waitFor({ state: "visible" });
    await search.locator("input").fill("Ghi nhận trạng thái");
    await search
      .getByRole("link", { name: /Thực hành A/ })
      .first()
      .waitFor();
    const searchResults = await page.evaluate(async () => {
      const index = await import("/pagefind/pagefind.js");
      await index.init();
      const found = [];
      for (const term of ["archivedpracticefixture", "draftpracticefixture"]) {
        const { results } = await index.search(term);
        for (const result of results) {
          const page = await result.data();
          found.push({
            url: page.url,
            title: page.meta.title,
            excerpt: page.excerpt,
          });
        }
      }
      return found;
    });
    // A fuzzy result can point to an unrelated published page. Look at the
    // emitted URL and text, not the approximate engine's total result count.
    for (const result of searchResults) {
      assert.ok(!forbidden.includes(new URL(result.url, url).pathname));
      assert.ok(
        !sentinels.some((sentinel) =>
          JSON.stringify(result).includes(sentinel),
        ),
      );
    }
    await page.keyboard.press("Escape");
    const readable = await browser.newPage({ javaScriptEnabled: false });
    readable.setDefaultTimeout(8000);
    await readable.goto(url + firstPath);
    await readable.getByRole("heading", { name: "Thực hành A" }).waitFor();
    await readable
      .getByText("Ghi nhận trạng thái thử nghiệm", { exact: true })
      .waitFor();
    assert.ok(
      await readable
        .getByRole("link", { name: "Tài liệu đọc thêm" })
        .getAttribute("href"),
    );
    await readable.close();

    const mobile = await browser.newPage({
      viewport: { width: 320, height: 740 },
      isMobile: true,
      hasTouch: true,
    });
    await mobile.goto(url + firstPath);
    assert.ok(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const menu = mobile.getByRole("button", { name: "Mở menu" });
    await menu.click();
    const drawer = mobile.getByRole("dialog", { name: "Điều hướng TesterLab" });
    await drawer.waitFor();
    assert.equal(
      await drawer.locator('[aria-current="page"]').getAttribute("href"),
      firstPath,
    );
    await mobile.keyboard.press("Escape");
    await drawer.waitFor({ state: "hidden" });
    assert.ok(await menu.evaluate((el) => document.activeElement === el));

    assert.equal((await page.goto(url + "/practice/demo/")).status(), 404);
  } finally {
    await browser?.close();
    server.kill();
  }
  await rm(copy, { recursive: true, force: true });
  for (const [name, seed, error] of [
    [
      "generic",
      seedGenericConflict,
      /Route collision at \/practice\/historical\//u,
    ],
    [
      "orphan",
      seedOrphanNamespace,
      /Unexpected route in Practice namespace: \/practice\/orphan\//u,
    ],
    [
      "public",
      seedPublicConflict,
      /Route collision at \/practice\/stock-draft\//u,
    ],
    ["legacy", seedLegacyConflict, /Route collision at \/practice\/demo\//u],
    ["engine", seedEngineConflict, /unsupported-engine\.json.*engine/iu],
  ]) {
    const invalid = await fixture.checkout(name, { authoredContent: false });
    seedPracticeFixture(invalid);
    seed(invalid);
    fixture.build(invalid, error);
    await rm(invalid, { recursive: true, force: true });
  }
  console.log(
    "PASS Practice published-only catalog/detail, exact explicit related lessons and valid-empty, shared filters and history, hidden/unknown routes, strict build collisions/engine validation, active Guest workspace, retired legacy path and 320px/no-JS.",
  );
} finally {
  await fixture.dispose();
}
