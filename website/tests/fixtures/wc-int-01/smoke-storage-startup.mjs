import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import {
  DATA_DATABASE_NAME,
  DATA_DATABASE_STORES_V1,
} from "../../../src/features/data-core/local/dataDatabaseSchema.ts";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import { paths, seedFullCatalog } from "./full-catalog.mjs";

const id = (end) => "00000000-0000-4000-8000-" + String(end).padStart(12, "0");
const guest = id(1);
const generation = id(2);
const bookmark = {
  targetType: "LESSON",
  targetId: "stable-second",
  createdAt: 1_765_584_000_000,
};
const incompatibleDraft = {
  ownerKey: "guest:" + guest,
  draftKey: "legacy-draft",
  updatedAt: bookmark.createdAt,
  payload: "private-fixture-data-must-not-appear-in-the-ui",
};
const dexie = createRequire(import.meta.url).resolve("dexie/dist/dexie.js");
const fixture = await createStaticFixture("wc-storage-startup");
fixture.env.PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
fixture.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_disposable_storage_fixture";
let browser;
let server;
try {
  const root = await fixture.checkout("site", { authoredContent: false });
  await seedFullCatalog(root);
  fixture.build(root);
  const preview = await fixture.openPreview(root);
  server = preview.server;
  browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM,
  });
  const origin = preview.url;
  const newContext = async () => {
    const context = await browser.newContext();
    context.setDefaultTimeout(12_000);
    await context.route("http://127.0.0.1:54321/**", (route) => route.abort());
    return context;
  };
  const shellNotice = (page) => page.locator("[data-runtime-blocked]");
  const storageIssue = (page, reason) =>
    shellNotice(page).locator(
      `[data-runtime-storage-issue="${reason}"]:visible`,
    );
  const lessonStatus = (page) =>
    page.locator("[data-runtime-lesson-status]:visible", {
      hasText: "Đang học",
    });

  async function seedLegacy(context, kind) {
    const page = await context.newPage();
    // Hold the seed tab on the same loopback origin without starting its app.
    await page.route("**/*", (route) =>
      route.request().resourceType() === "script"
        ? route.abort()
        : route.continue(),
    );
    assert.equal((await page.goto(origin + "/"))?.status(), 200);
    await page.addScriptTag({ path: dexie });
    await page.evaluate(
      async ({ name, schema, guest, generation, bookmark, draft, kind }) => {
        const db = new window.Dexie(name);
        db.version(1).stores(schema);
        await db.open();
        await db.table("metadata").bulkPut([
          { key: "schemaVersion", value: 1 },
          { key: "activeOwner", value: "guest:" + guest },
          { key: "guestId", value: guest },
          { key: "dataGeneration", value: generation },
        ]);
        await db.table("guestBookmarks").put(bookmark);
        if (kind === "incompatible") await db.table("quizDrafts").put(draft);
        db.close();
        if (kind === "older-tab") {
          // A native connection models an older tab that doesn't close itself.
          window.legacyDb = await new Promise((resolve, reject) => {
            const request = indexedDB.open(name);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
          });
        }
      },
      {
        name: DATA_DATABASE_NAME,
        schema: DATA_DATABASE_STORES_V1,
        guest,
        generation,
        bookmark,
        draft: incompatibleDraft,
        kind,
      },
    );
    return page;
  }

  async function storedState(page) {
    return page.evaluate(
      (name) =>
        new Promise((resolve, reject) => {
          const request = indexedDB.open(name);
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction(
              ["metadata", "quizDrafts", "guestBookmarks"],
              "readonly",
            );
            const meta = tx.objectStore("metadata").getAll();
            const drafts = tx.objectStore("quizDrafts").getAll();
            const bookmarks = tx.objectStore("guestBookmarks").getAll();
            tx.oncomplete = () => {
              db.close();
              resolve({
                metadata: Object.fromEntries(
                  meta.result.map(({ key, value }) => [key, value]),
                ),
                drafts: drafts.result,
                bookmarks: bookmarks.result,
              });
            };
            tx.onabort = () => {
              db.close();
              reject(tx.error);
            };
          };
        }),
      DATA_DATABASE_NAME,
    );
  }

  {
    const context = await newContext();
    await seedLegacy(context, "incompatible");
    const page = await context.newPage();
    assert.equal((await page.goto(origin + paths.enLesson))?.status(), 200);
    const issue = storageIssue(page, "incompatible-data");
    await issue.waitFor();
    assert.match(await issue.innerText(), /has been preserved/);
    assert.doesNotMatch(
      await issue.innerText(),
      /reload|legacy-draft|private-fixture-data/,
    );
    await page.locator("main h1").waitFor();
    const stored = await storedState(page);
    assert.equal(stored.metadata.schemaVersion, 1);
    assert.equal(stored.metadata.dataGeneration, generation);
    assert.equal(stored.metadata.activeOwner, "guest:" + guest);
    assert.deepEqual(stored.drafts, [incompatibleDraft]);
    assert.deepEqual(stored.bookmarks, [bookmark]);
    assert.equal(
      await page.locator("[data-runtime-lesson]:visible").count(),
      0,
    );
    const providerWrites = [];
    await context.route("http://127.0.0.1:54321/**", async (route) => {
      if (route.request().url().includes("/auth/v1/token"))
        providerWrites.push("unexpected-login");
      return route.abort();
    });
    assert.equal((await page.goto(origin + "/en/login/"))?.status(), 200);
    await storageIssue(page, "incompatible-data").waitFor();
    await page.locator("#auth-email").fill("preserved-fixture@example.test");
    await page.locator("#auth-password").fill("disposable-fixture-password");
    await page.locator("[data-auth-submit]").click();
    const feedback = page.locator("[data-auth-feedback]:visible");
    await feedback.waitFor();
    assert.match(await feedback.innerText(), /has been preserved/);
    assert.doesNotMatch(await feedback.innerText(), /reload/);
    assert.deepEqual(providerWrites, []);
    assert.deepEqual(await storedState(page), stored);
    await context.close();
    console.log(
      "PASS incompatible legacy data preserves v1 owner/draft/bookmark with distinct English guidance",
    );
  }
  {
    const context = await newContext();
    const oldTab = await seedLegacy(context, "older-tab");
    const page = await context.newPage();
    assert.equal((await page.goto(origin + paths.viLesson))?.status(), 200);
    const issue = storageIssue(page, "older-tab");
    await issue.waitFor();
    assert.match(await issue.innerText(), /tự tiếp tục/);
    await page.locator("main h1").waitFor();
    assert.equal(
      await page.locator("[data-runtime-lesson]:visible").count(),
      0,
    );
    await oldTab.close();
    await shellNotice(page).waitFor({ state: "hidden" });
    await lessonStatus(page).waitFor();
    const stored = await storedState(page);
    assert.equal(stored.metadata.schemaVersion, 2);
    assert.notEqual(stored.metadata.dataGeneration, generation);
    assert.equal(stored.metadata.activeOwner, "guest:" + guest);
    assert.deepEqual(stored.bookmarks, [bookmark]);
    await context.close();
    console.log(
      "PASS closing old tab resumes the same application session and preserves compatible data",
    );
  }
  {
    const context = await newContext();
    await context.addInitScript((name) => {
      const open = IDBFactory.prototype.open;
      IDBFactory.prototype.open = function (...args) {
        if (args[0] === name)
          throw new DOMException(
            "private-browser-error-sentinel",
            "SecurityError",
          );
        return open.apply(this, args);
      };
    }, DATA_DATABASE_NAME);
    const page = await context.newPage();
    assert.equal((await page.goto(origin + paths.viLesson))?.status(), 200);
    const issue = storageIssue(page, "unavailable");
    await issue.waitFor();
    assert.match(await issue.innerText(), /quyền lưu dữ liệu/);
    assert.doesNotMatch(await issue.innerText(), /sentinel|đóng các tab/);
    await page.locator("main h1").waitFor();
    await context.close();
    console.log(
      "PASS generic storage failure leaves lesson readable and does not leak errors",
    );
  }
  {
    const context = await newContext();
    await context.addInitScript(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name === "metadata" && args[0]?.key === "activeOwner")
          throw new DOMException(
            "owner-state-error-sentinel",
            "QuotaExceededError",
          );
        return put.apply(this, args);
      };
    });
    const page = await context.newPage();
    assert.equal((await page.goto(origin + paths.viLesson))?.status(), 200);
    const issue = storageIssue(page, "unavailable");
    await issue.waitFor();
    assert.doesNotMatch(await issue.innerText(), /owner-state-error-sentinel/);
    await page.locator("main h1").waitFor();
    assert.equal(
      await page.locator("[data-runtime-lesson]:visible").count(),
      0,
    );
    assert.deepEqual((await storedState(page)).metadata, { schemaVersion: 2 });
    await context.close();
    console.log(
      "PASS ownership bootstrap storage failure preserves initialized DB and exposes only safe guidance",
    );
  }
  {
    const context = await newContext();
    const page = await context.newPage();
    assert.equal((await page.goto(origin + paths.viLesson))?.status(), 200);
    await lessonStatus(page).waitFor();
    assert.equal(await shellNotice(page).isVisible(), false);
    assert.equal((await storedState(page)).metadata.schemaVersion, 2);
    await context.close();
    console.log("PASS fresh startup opens a lesson with no storage warning");
  }
} finally {
  await browser?.close();
  server?.kill();
  await fixture.dispose();
}
