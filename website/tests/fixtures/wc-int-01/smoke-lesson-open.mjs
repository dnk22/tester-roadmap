import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import { paths, seedFullCatalog } from "./full-catalog.mjs";

import {
  accountLessonFixtureBackend,
  accountLessonFixtureKey,
  runAccountLessonOpen,
} from "./account-lesson-open.mjs";

const fixture = await createStaticFixture("wc-lesson-open");
fixture.env.PUBLIC_SUPABASE_URL = accountLessonFixtureBackend;
fixture.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY = accountLessonFixtureKey;
let browser;
let server;
try {
  const root = await fixture.checkout("site", { authoredContent: false });
  await seedFullCatalog(root);
  const digest = fixture.build(root);
  assert.match(digest, /^[a-f0-9]{64}$/u);
  const preview = await fixture.openPreview(root);
  server = preview.server;
  browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM,
  });
  const context = await browser.newContext();
  context.setDefaultTimeout(12_000);
  await context.route(accountLessonFixtureBackend + "/**", (route) =>
    route.abort(),
  );
  await context.addInitScript(() => {
    const observed = { operationIds: [], failures: 0 };
    window.lessonFixture = observed;
    const get = IDBObjectStore.prototype.get;
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.get = function (key) {
      if (this.name === "guestOperationReceipts")
        observed.operationIds.push(key);
      return get.call(this, key);
    };
    IDBObjectStore.prototype.add = function (...args) {
      if (
        this.name === "guestLessonProgress" &&
        args[0]?.lessonId === "stable-first" &&
        !observed.failures
      ) {
        observed.failures++;
        throw new DOMException(
          "disposable-fixture-failure",
          "QuotaExceededError",
        );
      }
      return add.apply(this, args);
    };
  });
  const page = await context.newPage();
  assert.equal((await page.goto(preview.url + paths.viLesson))?.status(), 200);
  const status = page.locator("[data-runtime-lesson-status]");
  await status.filter({ hasText: "Chưa bắt đầu" }).waitFor();
  assert.equal(await page.evaluate(() => window.lessonFixture.failures), 1);

  const failed = page.locator(
    '[data-runtime-lesson-open-state="not-admitted"]:visible',
  );
  await failed.waitFor();
  assert.match(await failed.innerText(), /Chưa ghi nhận/);
  const retry = page.locator("[data-runtime-lesson-open-retry]:visible");
  await retry.click();
  await status.filter({ hasText: "Đang học" }).waitFor();
  await failed.waitFor({ state: "hidden" });
  const observed = await page.evaluate(() => window.lessonFixture);
  assert.equal(observed.operationIds.length, 2);
  assert.equal(observed.operationIds[0], observed.operationIds[1]);
  console.log(
    "PASS Guest storage failure, visible same-ID retry and truthful confirmed progress",
  );
  await page.evaluate(() => {
    const lesson = document.querySelector("[data-runtime-lesson]");
    const changes = new MutationObserver((records) => {
      if (records.some((record) => record.oldValue === null)) {
        window.lessonFixture.sawOwnerDrop = true;
        changes.disconnect();
      }
    });
    changes.observe(lesson, {
      attributeFilter: ["hidden"],
      attributeOldValue: true,
    });
    // The peer invalidation is only a signal. Persisted owner and generation
    // stay the same, so the resolved replacement must retain this visit.
    const peer = new BroadcastChannel("testerlab:data-owner:v1");
    peer.postMessage("owner-changed");
    peer.close();
  });
  await page.waitForFunction(() => window.lessonFixture.sawOwnerDrop);
  await status.filter({ hasText: "Đang học" }).waitFor();
  assert.equal(
    await page.evaluate(() => window.lessonFixture.operationIds.length),
    2,
  );
  console.log(
    "PASS same persisted owner and generation resume without a new Lesson Open operation",
  );

  await context.close();
  await runAccountLessonOpen(browser, preview.url, digest);
  await runAccountLessonOpen(browser, preview.url, digest, true);
} finally {
  await browser?.close();
  server?.kill();
  await fixture.dispose();
}
