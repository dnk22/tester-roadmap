import assert from "node:assert/strict";
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import {
  reading,
  interactive,
  seedCanonicalFixture,
} from "../canonical-site/catalog.mjs";
import { readPdfInputs } from "../../../scripts/pdf/read-inputs.mjs";
import { renderNodePdf } from "../../../src/features/pdf/adapters/node/render.ts";

const fixture = fileURLToPath(new URL("./", import.meta.url));
const captureDir = process.env.TESTERLAB_PDF_EVIDENCE_DIR;
const exampleMarker = "Tài liệu kiểm thử PDF — Tiếng Việt";
const resource = "/lesson-summary-data/stable-first/vi-v1.json";
const pdfRequests = (path) =>
  /\/lesson-summary-data\/|\.ttf(?:\?|$)|\/_astro\/render\.[^/]+\.js/u.test(
    path,
  );
const env = await createStaticFixture("pdf");
let browser;
let server;

try {
  const site = await env.checkout("site", { authoredContent: false });
  seedCanonicalFixture(site);
  const s = join(
    site,
    "src/content/summaries/stable-topic-id/stable-chapter-id",
  );
  await mkdir(s, { recursive: true });
  const markdown = (await readFile(join(fixture, "summary.vi.md"), "utf8"))
    .replace("lessonId: fixture-pdf-sample", "lessonId: stable-first")
    .replace("domainId: fixture", "domainId: stable-topic-id")
    .replace("moduleId: fixture-pdf", "moduleId: stable-chapter-id")
    .replace("slug: sample", "slug: reading");
  const source = join(s, "reading.vi.md");
  await writeFile(source, markdown);
  await writeFile(
    join(s, "reading.en.md"),
    markdown
      .replace("locale: vi", "locale: en")
      .replace("version: 1", "version: 2"),
  );
  for (const asset of ["diagram.svg", "sample.png", "sample.jpg"])
    await cp(join(fixture, asset), join(s, asset));
  env.build(site);
  const entries = await readdir(join(site, "dist"), { recursive: true });
  assert.ok(!entries.some((entry) => /\.pdf$/iu.test(entry)));
  assert.ok(!entries.some((entry) => entry.includes("fixture-pdf-sample")));
  assert.deepEqual(
    entries.filter((entry) =>
      /lesson-summary-data\/[^/]+\/[^/]+\.json$/u.test(entry),
    ),
    [resource.slice(1)],
  );
  for (const filename of entries.filter((entry) => entry.endsWith(".html"))) {
    assert.ok(
      !(await readFile(join(site, "dist", filename), "utf8")).includes(
        exampleMarker,
      ),
      filename,
    );
  }

  const preview = await env.openPreview(site);
  server = preview.server;
  const binary = process.env.TESTERLAB_PDF_CHROMIUM_MODULE
    ? await (
        await import(process.env.TESTERLAB_PDF_CHROMIUM_MODULE)
      ).default.executablePath()
    : process.env.SMOKE_CHROMIUM;
  browser = await chromium.launch({ executablePath: binary });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const base = preview.url;
  const seen = [];
  page.on("request", (request) => seen.push(request.url()));
  await page.route("**/*", (route) =>
    route
      .request()
      .url()
      .startsWith(base + "/")
      ? route.continue()
      : route.abort(),
  );
  await page.goto(base + reading, { waitUntil: "networkidle" });
  const button = page.getByRole("button", { name: "Tải PDF", exact: true });
  assert.ok(await button.isEnabled());
  const pdfAlignment = await button.evaluate((node) => {
    const midpoint = (element) => {
      const { top, height } = element.getBoundingClientRect();
      return top + height / 2;
    };
    return [...node.children].every(
      (element) => Math.abs(midpoint(element) - midpoint(node)) <= 1,
    );
  });
  assert.ok(pdfAlignment, "PDF icons and label share a vertical center");
  const metadata = page.locator(".lesson-metadata");
  if (await metadata.count()) {
    assert.ok(
      await metadata.evaluate((node) =>
        [...node.querySelectorAll("dd")].every(
          (item) =>
            item.title.length > 0 &&
            item.title === item.previousElementSibling?.textContent?.trim(),
        ),
      ),
      "Metadata tooltips match localized field labels",
    );
    assert.ok(
      await metadata.evaluate((node) => {
        const items = [...node.querySelectorAll("dd")];
        const center = (element) => {
          const { top, height } = element.getBoundingClientRect();
          return top + height / 2;
        };
        const pdf = document.querySelector("lesson-pdf-download button");
        return items.every(
          (item) =>
            getComputedStyle(item).paddingInlineStart === "0px" &&
            Math.abs(center(item) - center(pdf)) <= 1,
        );
      }),
      "Metadata and PDF share a vertical center without Markdown indentation",
    );
  }
  assert.equal(
    await page.locator("[data-runtime-lesson-status]").getAttribute("title"),
    "Trạng thái học tập",
  );
  assert.equal(await page.locator("main h1").count(), 1);
  assert.equal(await page.locator(".lesson-header h1#_top").count(), 1);
  assert.equal(
    await page.locator(".lesson-header lesson-pdf-download").count(),
    1,
  );
  assert.equal(
    seen.filter(pdfRequests).length,
    0,
    "No PDF resources on initial page",
  );
  assert.equal((await page.request.get(base + resource)).status(), 200);
  assert.equal(
    (
      await page.request.get(base + resource.replace("vi-v1", "en-v2"))
    ).status(),
    404,
  );

  const run = async () => {
    const start = performance.now();
    const result = page.waitForEvent("download");
    await button.focus();
    await button.press("Enter");
    const download = await result;
    assert.equal(download.suggestedFilename(), "reading.vi.v1.pdf");
    const bytes = await readFile(await download.path());
    return { bytes, elapsed: Math.round(performance.now() - start) };
  };
  const inspector = await page.context().newCDPSession(page);
  const heap = async () =>
    Math.round((await inspector.send("Runtime.getHeapUsage")).usedSize / 1024);
  const heapBeforeKiB = await heap();
  const cold = await run();
  assert.ok(cold.bytes.subarray(0, 8).toString().startsWith("%PDF-"));
  const warm = await run();
  const heapAfterKiB = await heap();
  const nodeInput = (await readPdfInputs(join(site, "src"))).find(
    (entry) => entry.lessonId === "stable-first" && entry.locale === "vi",
  );
  assert.deepEqual(nodeInput?.hierarchy, [
    "Chủ đề kỹ thuật",
    "Chương kỹ thuật",
  ]);
  const node = await renderNodePdf(nodeInput);
  const pages = (bytes) =>
    bytes.toString("latin1").match(/\/Type \/Page\b/gu)?.length;
  assert.equal(pages(cold.bytes), pages(node));
  assert.equal(pages(warm.bytes), pages(node));
  assert.ok(pages(node) >= 3);
  assert.match(cold.bytes.toString("latin1"), /\/Subtype \/Link/u);
  assert.ok(seen.some((url) => url.endsWith(resource)));
  assert.ok(seen.some((url) => url.endsWith(".ttf")));
  if (captureDir) {
    await mkdir(captureDir, { recursive: true });
    await writeFile(join(captureDir, "node.pdf"), node);
    await writeFile(join(captureDir, "browser.pdf"), cold.bytes);
  }
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(base + "/en" + reading, { waitUntil: "networkidle" });
  const fallback = page.getByRole("button", {
    name: "Download Vietnamese PDF",
  });
  assert.ok(await fallback.isEnabled());
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.route(base + resource, (route) => route.fulfill({ status: 503 }));
  await fallback.click();
  await page
    .getByRole("status")
    .filter({ hasText: "Unable to create the PDF." })
    .waitFor();
  assert.ok(await fallback.isEnabled());
  await page.goto(base + interactive, { waitUntil: "networkidle" });
  const unavailable = page.getByRole("button", {
    name: "Tải PDF",
    exact: true,
  });
  assert.ok(await unavailable.isDisabled());
  assert.equal(
    await unavailable.getAttribute("aria-describedby"),
    "lesson-pdf-unavailable",
  );
  assert.equal(
    (await page.locator("#lesson-pdf-unavailable").textContent())?.trim(),
    "Bản tóm tắt PDF chưa có cho phiên bản này.",
  );
  console.log(
    JSON.stringify({
      nodeBytes: node.length,
      browserBytes: cold.bytes.length,
      pages: pages(node),
      coldMs: cold.elapsed,
      warmMs: warm.elapsed,
      heapBeforeKiB,
      heapAfterKiB,
      lazy: true,
      mobileLayoutWidth: 320,
    }),
  );
} finally {
  await browser?.close();
  server?.kill();
  await env.dispose();
}
