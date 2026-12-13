import assert from "node:assert/strict";
import { glob, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { readCanonicalSources } from "../../../scripts/content/canonical-input.mjs";
import { createStaticFixture } from "../staticBuildFixture.mjs";

const website = fileURLToPath(new URL("../../../", import.meta.url));
const moduleId = "newbie-n01";
const root = "/learn/newbie/";
const chapter = root + "computer-os/";
const sourceDir = "content/docs/learn/newbie/";
const titles = [
  "Máy tính, phần cứng và phần mềm",
  "CPU, RAM và bộ nhớ lưu trữ",
  "Hệ điều hành",
  "Tệp, thư mục và đường dẫn",
  "Chương trình, tiến trình và tài nguyên",
  "Quyền truy cập và môi trường hệ thống",
];

const input = await readCanonicalSources(join(website, "src"));
const entries = input.content.filter(({ source }) =>
  source.startsWith(sourceDir),
);
const lessons = entries
  .filter(({ data }) => data.kind === "lesson")
  .sort((a, b) => a.data.order - b.data.order);
assert.deepEqual(
  lessons.map(({ data }) => data.title),
  titles,
);
assert.equal(entries.length, 8);
assert.ok(
  entries.every(({ data }) => data.status === "draft" && data.locale === "vi"),
);
assert.ok(
  lessons.every(
    ({ data }, i) => data.order === i + 1 && data.moduleId === moduleId,
  ),
);
const articlePaths = [
  root,
  chapter,
  ...lessons.map(({ data }) => chapter + data.slug + "/"),
];
const assets = ["capture-flow", "path-tree"];
const excluded = [...articlePaths, chapter + "quiz/"];
const { checkout, build, openPreview, dispose } =
  await createStaticFixture("n01-lessons");
const output = join(website, "test-results", "n01-lesson-review");

let browser;
let normal;
let review;
try {
  // Run after the ordinary pnpm build; the actual shipped artifact is inspected separately.
  const files = [];
  for await (const path of glob("**/*", { cwd: join(website, "dist") }))
    files.push(path);
  assert.ok(files.includes("index.html"), "Build the normal artifact first.");
  assert.ok(files.some((path) => path.startsWith("pagefind/")));
  for (const file of files) {
    assert.ok(!assets.some((name) => file.includes(name)), file);
    assert.ok(
      !file.includes("learn/newbie/") && !file.startsWith("learn/newbie"),
      file,
    );
    if (!/\.(html|js|css|svg|json)$/u.test(file)) continue;
    const contents = (
      await readFile(join(website, "dist", file), "utf8")
    ).toLowerCase();
    assert.ok(!contents.includes("luồng chụp và lưu một ảnh mẫu"), file);
    assert.ok(
      !contents.includes("quyền truy cập và môi trường hệ thống"),
      file,
    );
    assert.ok(!contents.includes("/learn/newbie/"), file);
  }

  browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM || undefined,
  });
  normal = await openPreview(website);
  const plain = await browser.newPage();
  for (const prefix of ["", "/en"]) {
    for (const path of excluded)
      assert.equal(
        (await plain.goto(normal.url + prefix + path)).status(),
        404,
        prefix + path,
      );
  }
  await plain.goto(normal.url + "/learn/");
  await plain.keyboard.press("Control+k");
  const search = plain.locator("site-search dialog");
  await search.waitFor({ state: "visible" });
  await search.locator("input").fill("quyền truy cập và môi trường hệ thống");
  await search
    .locator(".pagefind-ui__message")
    .filter({ hasText: /quyền truy cập/u })
    .waitFor();
  assert.equal(
    await search
      .locator('.pagefind-ui__result a[href*="/learn/newbie/"]')
      .count(),
    0,
  );
  assert.equal(
    await search
      .getByRole("link", { name: titles.at(-1), exact: true })
      .count(),
    0,
  );
  await plain.close();
  normal.server.kill();
  console.log(
    "PASS N01 draft exclusion: 18 VI/EN URLs, source assets, normal artifact and live local Pagefind.",
  );

  // Only the disposable renderer input is made publishable. No bank, questions,
  // grading claims or corresponding files are added to the working checkout.
  const preview = await checkout("article-review");
  for (const { source } of entries) {
    const path = join(preview, "src", source);
    const text = await readFile(path, "utf8");
    assert.equal(text.match(/^status: ["']?draft["']?$/gmu)?.length, 1, source);
    await writeFile(
      path,
      text.replace(/^status: ["']?draft["']?$/mu, "status: published"),
    );
  }
  const assessmentDir = join(preview, "src", "content", "assessments");
  await mkdir(assessmentDir, { recursive: true });
  for (const { data } of lessons) {
    await writeFile(
      join(assessmentDir, data.id + ".json"),
      JSON.stringify({
        purpose: "LESSON_QUIZ",
        lessonId: data.id,
        version: data.version,
        count: 5,
      }),
    );
  }
  await writeFile(
    join(assessmentDir, moduleId + ".json"),
    JSON.stringify({
      purpose: "MODULE_QUIZ",
      moduleId,
      version: 1,
      count: 10,
    }),
  );
  const digest = build(preview);
  assert.ok(
    digest,
    "Native Astro manifest validation must run in review copy.",
  );
  review = await openPreview(preview);
  await mkdir(output, { recursive: true });

  for (const { width, scheme, js } of [
    { width: 1440, scheme: "light", js: true },
    { width: 768, scheme: "light", js: true },
    { width: 390, scheme: "dark", js: true },
    { width: 320, scheme: "light", js: false },
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme: scheme,
      javaScriptEnabled: js,
      hasTouch: width < 1024,
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    for (const [i, path] of articlePaths.entries()) {
      assert.equal((await page.goto(review.url + path)).status(), 200, path);
      await page.locator("main #_top").waitFor();
      if (i >= 2) {
        const article = page.locator(".lesson-layout");
        assert.equal(await article.getAttribute("lang"), "vi");
        await article
          .getByRole("heading", { name: "Mục tiêu", exact: true })
          .waitFor();
        await article
          .getByRole("heading", { name: "Ghi nhớ", exact: true })
          .waitFor();
        assert.ok(await article.locator(".term-gloss").count());
        assert.ok(
          (await article.locator('section a[href^="https://"]').count()) >= 2,
        );
        const next =
          i + 1 === articlePaths.length
            ? chapter + "quiz/"
            : articlePaths[i + 1];
        assert.equal(
          await article.locator('a[rel="next"]').getAttribute("href"),
          next,
        );
      }
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
        path,
      );
      for (const image of await page.locator(".lesson-body img").all()) {
        assert.ok(await image.getAttribute("alt"));
        await image.evaluate((element) => element.decode());
        assert.ok(
          await image.evaluate(
            (element) =>
              element.naturalWidth > 0 &&
              element.getBoundingClientRect().width <= innerWidth,
          ),
        );
      }
      if (
        (width === 1440 && [1, 2].includes(i)) ||
        (width === 390 && [2, 5].includes(i))
      ) {
        if (scheme === "dark")
          await page.locator('html[data-theme="dark"]').waitFor();
        await page.evaluate(() => document.fonts.ready);
        const target =
          i === 1
            ? page.locator(".learning-overview")
            : page.locator(".lesson-body");
        await target.screenshot({
          path: join(output, width + "-" + scheme + "-" + i + ".png"),
        });
      }
    }
    await page.goto(review.url + chapter);
    for (const path of articlePaths.slice(2))
      assert.equal(
        await page.locator(`.learning-items a[href="${path}"]`).count(),
        1,
      );
    if (js && width === 390) {
      await page.goto(review.url + articlePaths[2]);
      await page.getByRole("button", { name: "Mở menu", exact: true }).click();
      const drawer = page.getByRole("dialog", { name: "Điều hướng TesterLab" });
      await drawer.waitFor();
      assert.equal(
        await drawer.locator('[aria-current="page"]').getAttribute("href"),
        articlePaths[2],
      );
      await page.keyboard.press("Escape");
      await drawer.waitFor({ state: "hidden" });
    }
    await page.goto(review.url + "/en" + articlePaths[2]);
    assert.equal(await page.locator("html").getAttribute("lang"), "en");
    assert.equal(await page.locator(".lesson-body").getAttribute("lang"), "vi");
    await page
      .locator(".lesson-body")
      .getByRole("heading", { name: "Mục tiêu", exact: true })
      .waitFor();
    assert.deepEqual(errors, []);
    await page.close();
    console.log(
      `PASS N01 native article review: ${width}px, ${scheme}, JS ${js ? "on" : "off"}, 8 pages + VI fallback.`,
    );
  }
  console.log(
    "Quiz and Practice were not tested; review-only assessment metadata has no bank or grading.",
  );
} finally {
  await browser?.close();
  normal?.server.kill();
  review?.server.kill();
  await dispose();
}
