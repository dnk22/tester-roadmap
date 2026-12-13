import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { readFile, rm, cp, mkdtemp, glob, mkdir } from "node:fs/promises";
import { createServer } from "node:net";
import { constants } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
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

const website = fileURLToPath(new URL("../../../", import.meta.url));
const sourceRevision = execFileSync("git", ["rev-parse", "HEAD"], {
  cwd: website,
  encoding: "utf8",
}).trim();
const scratch = join(website, "test-results");
await mkdir(scratch, { recursive: true });
const temp = await mkdtemp(join(scratch, "canonical-"));
const env = {
  PATH: process.env.PATH,
  HOME: temp,
  ASTRO_TELEMETRY_DISABLED: "1",
  VERCEL_GIT_COMMIT_SHA: sourceRevision,
};
for (const key of ["XDG_CACHE_HOME", "XDG_CONFIG_HOME", "XDG_DATA_HOME"])
  if (process.env[key]) env[key] = process.env[key];

async function checkout(name) {
  const root = join(temp, name);
  await mkdir(root);
  for (const entry of [
    "src",
    "public",
    "scripts",
    "astro.config.mjs",
    "tsconfig.json",
    "package.json",
  ])
    await cp(join(website, entry), join(root, entry), { recursive: true });
  await cp(join(website, "node_modules"), join(root, "node_modules"), {
    recursive: true,
    verbatimSymlinks: true,
    mode: constants.COPYFILE_FICLONE,
    filter: (file) => !/(?:^|\/)(?:\.cache|\.astro)(?:\/|$)/u.test(file),
  });
  return root;
}

function build(root, expectFailure) {
  const status = spawnSync(
    process.execPath,
    [resolve(root, "node_modules/astro/bin/astro.mjs"), "build"],
    {
      cwd: root,
      env,
      encoding: "utf8",
      timeout: 50000,
      maxBuffer: 2 * 1024 * 1024,
    },
  );
  const logs = status.stdout + "\n" + status.stderr;
  if (expectFailure) {
    assert.notEqual(status.status, 0, "Invalid inputs must fail native build");
    assert.match(logs, expectFailure);
  } else {
    assert.equal(status.status, 0, logs);
    assert.match(logs, /Validated \d+ local links and images/u);
    return logs.match(/Canonical manifest digest ([a-f0-9]{64})/u)?.[1];
  }
}

async function openPreview(root) {
  const socket = createServer();
  await new Promise((success, failure) =>
    socket.once("error", failure).listen(0, "127.0.0.1", success),
  );
  const port = socket.address().port;
  await new Promise((success) => socket.close(success));
  const url = "http://127.0.0.1:" + port;
  const server = spawn(
    process.execPath,
    [
      resolve(root, "node_modules/astro/bin/astro.mjs"),
      "preview",
      "--host",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    { cwd: root, env, stdio: "ignore" },
  );
  for (let retry = 0; retry < 40; retry++) {
    try {
      if ((await fetch(url + "/")).ok) return { url, server };
    } catch {}
    if (server.exitCode !== null) break;
    await delay(200);
  }
  server.kill();
  throw new Error("Disposable canonical preview did not start.");
}

try {
  const seeded = await checkout("seeded");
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
    "draft",
    "published",
    "published",
  ]);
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
    assert.ok(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await mobile.getByRole("button", { name: "Mở menu" }).click();
    const drawer = mobile.getByRole("dialog", { name: "Điều hướng TesterLab" });
    await drawer.waitFor();
    assert.equal(
      await drawer.locator('[aria-current="page"]').getAttribute("href"),
      reading,
    );
    await mobile.keyboard.press("Escape");
    await drawer.waitFor({ state: "hidden" });
  } finally {
    await browser?.close();
    server.kill();
  }
  await rm(seeded, { recursive: true, force: true });
  const collision = await checkout("collision");
  seedCanonicalFixture(collision);
  seedReservedCollision(collision);
  build(
    collision,
    /Route collision at \/learn\/sample-topic\/sample-chapter\/unreleased\//u,
  );
  await rm(collision, { recursive: true, force: true });
  const explicit = await checkout("explicit");
  seedCanonicalFixture(explicit);
  seedExplicitCollision(explicit);
  build(
    explicit,
    /Route collision at \/learn\/sample-topic\/sample-chapter\/historical\//u,
  );
  await rm(explicit, { recursive: true, force: true });
  const misplaced = await checkout("misplaced");
  seedMisplacedCanonical(misplaced);
  build(
    misplaced,
    /Canonical learning docs must use an underscore-prefixed filename/u,
  );
  console.log(
    "PASS native published Markdown/MDX route/link parity; canonical sidebar desktop/mobile; no-JS; Pagefind and no unpublished body/asset/island; generic/required URL collision and misplaced metadata fail closed.",
  );
} finally {
  await rm(temp, { recursive: true, force: true });
}
