import assert from "node:assert/strict";
import { PENDING_LIMIT } from "../../../src/features/data-core/sync/retryPolicy.ts";
import { DATA_DATABASE_NAME } from "../../../src/features/data-core/local/dataDatabaseSchema.ts";
import { paths } from "./full-catalog.mjs";

export const accountLessonFixtureBackend = "http://127.0.0.1:54321";
export const accountLessonFixtureKey =
  "sb_publishable_disposable_lesson_fixture";
const user = {
  id: "945a9c40-9453-4ad4-88c4-105073cadda3",
  aud: "authenticated",
  email: "lesson-fixture@example.test",
  user_metadata: { display_name: "Lesson fixture" },
  app_metadata: {},
  created_at: new Date().toISOString(),
};
const start = Date.now();
const fillerPrefix = "00000000-0000-4000-8000-00000000";
const blockers = Array.from({ length: PENDING_LIMIT }, (_, i) => ({
  operationId: fillerPrefix + String(i).padStart(4, "0"),
  userId: user.id,
  operationType: "OPEN_LESSON",
  schemaVersion: 2,
  status: "FAILED",
  payload: { lessonId: "stable-second" },
  retryCount: 0,
  createdAt: start + i - 10_000,
  updatedAt: start + i - 10_000,
  nextRetryAt: null,
  lastErrorCode: "VALIDATION_ERROR",
}));

function session() {
  const encode = (value) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const expires = Math.floor(Date.now() / 1000) + 3600;
  return {
    access_token: `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, exp: expires })}.fixture`,
    refresh_token: "disposable-lesson-fixture",
    expires_in: 3600,
    expires_at: expires,
    token_type: "bearer",
    user,
  };
}

function queue(page, writes = {}) {
  return page.evaluate(
    ({ name, puts = [], deletes = [] }) =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open(name);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction(
            ["metadata", "pendingOperations"],
            "readwrite",
          );
          const table = tx.objectStore("pendingOperations");
          for (const row of puts) table.add(row);
          for (const id of deletes) table.delete(id);
          const owner = tx.objectStore("metadata").get("activeOwner");
          const rows = table.getAll();
          tx.oncomplete = () => {
            db.close();
            resolve({ owner: owner.result?.value, rows: rows.result });
          };
          tx.onabort = () => {
            db.close();
            reject(tx.error);
          };
        };
      }),
    { name: DATA_DATABASE_NAME, ...writes },
  );
}

export async function runAccountLessonOpen(
  browser,
  origin,
  contentDigest,
  peerMode = false,
) {
  const context = await browser.newContext();
  context.setDefaultTimeout(12_000);
  try {
    const sent = [];
    let confirmed = false;
    const replyGate = Promise.withResolvers();
    const seenOpen = Promise.withResolvers();
    const unexpected = [];
    await context.route("**/*", async (route) => {
      const request = route.request();
      const { origin: endpoint, pathname } = new URL(request.url());
      if (endpoint === origin) return route.continue();
      if (endpoint !== accountLessonFixtureBackend) {
        unexpected.push(endpoint + pathname);
        return route.abort();
      }
      const headers = {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET, POST, OPTIONS",
        "access-control-allow-headers":
          request.headers()["access-control-request-headers"] || "*",
      };
      if (request.method() === "OPTIONS")
        return route.fulfill({ status: 204, headers });
      if (pathname === "/auth/v1/token")
        return route.fulfill({ json: session(), headers });
      if (pathname === "/auth/v1/user")
        return route.fulfill({ json: user, headers });
      if (pathname === "/rest/v1/bookmarks")
        return route.fulfill({ json: [], headers });
      if (pathname === "/rest/v1/rpc/get_content_registry_state")
        return route.fulfill({
          headers,
          json: { schemaVersion: 1, contentDigest, questionBankRevision: "1" },
        });
      if (pathname === "/rest/v1/rpc/get_bootstrap")
        return route.fulfill({ status: 503, json: {}, headers });
      if (pathname === "/rest/v1/rpc/get_lesson_status_map")
        return route.fulfill({
          json: confirmed ? { "stable-first": "IN_PROGRESS" } : {},
          headers,
        });
      if (pathname === "/rest/v1/rpc/open_lesson") {
        const input = request.postDataJSON();
        sent.push(input);
        seenOpen.resolve({ input, sender: request.frame().page() });
        await replyGate.promise;
        confirmed = true;
        return route.fulfill({
          headers,
          json: {
            lessonId: "stable-first",
            status: "IN_PROGRESS",
            startedAt: new Date(start).toISOString(),
            completedAt: null,
            lastAccessedAt: new Date(start).toISOString(),
            updatedAt: new Date(start).toISOString(),
          },
        });
      }
      unexpected.push(endpoint + pathname);
      return route.abort();
    });
    await context.addInitScript(() => {
      if (new URL(location.href).searchParams.has("fixture-silent-owner")) {
        Object.defineProperty(window, "BroadcastChannel", { value: undefined });
        Object.defineProperty(navigator, "onLine", { get: () => false });
      }
      window.accountLessonOperationIds = [];
      const get = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function (key) {
        if (
          this.name === "pendingOperations" &&
          this.transaction.mode === "readwrite"
        )
          window.accountLessonOperationIds.push(key);
        return get.call(this, key);
      };
    });
    const page = await context.newPage();
    assert.equal((await page.goto(origin + "/login/"))?.status(), 200);
    await page.locator("#auth-email").fill(user.email);
    await page.locator("#auth-password").fill("disposable-fixture-password");
    await page.locator("[data-auth-submit]").click();
    await page.waitForURL(origin + "/");
    const seeded = await queue(page, { puts: blockers });
    assert.equal(seeded.owner, "account:" + user.id);
    assert.equal(seeded.rows.length, PENDING_LIMIT);

    const path =
      origin + paths.viLesson + (peerMode ? "?fixture-silent-owner=1" : "");
    assert.equal((await page.goto(path))?.status(), 200);
    const result = page.locator("[data-runtime-lesson-status]");
    const failed = page.locator(
      '[data-runtime-lesson-open-state="not-admitted"]:visible',
    );
    const pending = page.locator(
      '[data-runtime-lesson-open-state="pending"]:visible',
    );
    await failed.waitFor();
    await result.filter({ hasText: "Chưa bắt đầu" }).waitFor();
    assert.equal(await pending.count(), 0);
    assert.equal(sent.length, 0);
    const firstId = await page.evaluate(
      () => window.accountLessonOperationIds[0],
    );
    assert.match(firstId, /^[a-f0-9-]{36}$/);
    assert.ok(
      !(await queue(page)).rows.some((row) => row.operationId === firstId),
    );

    await queue(page, { deletes: [blockers.at(-1).operationId] });
    await page.locator("[data-runtime-lesson-open-retry]:visible").click();
    await pending.waitFor();
    await failed.waitFor({ state: "hidden" });
    assert.equal(await result.innerText(), "Chưa bắt đầu");
    const stored = (await queue(page)).rows.find(
      (row) => row.operationId === firstId,
    );
    assert.equal(stored?.status, "PENDING");
    assert.deepEqual(stored?.payload, { lessonId: "stable-first" });
    assert.equal(sent.length, 0);

    await queue(page, {
      deletes: blockers.slice(0, -1).map((row) => row.operationId),
    });
    const sendingTab = peerMode ? await context.newPage() : page;
    if (peerMode)
      assert.equal((await sendingTab.goto(origin + "/"))?.status(), 200);
    else await page.evaluate(() => window.dispatchEvent(new Event("online")));
    const { input, sender } = await Promise.race([
      seenOpen.promise,
      new Promise((_, reject) => {
        const timer = setTimeout(
          () => reject(Error("No exact Account lesson operation was sent.")),
          6_000,
        );
        timer.unref();
        void seenOpen.promise.then(() => clearTimeout(timer));
      }),
    ]);
    assert.equal(sender, sendingTab);
    assert.equal(input.p_operation_id, firstId);
    assert.equal(input.p_lesson_id, "stable-first");
    assert.equal(await pending.count(), 1);
    assert.equal(await result.innerText(), "Chưa bắt đầu");
    replyGate.resolve();
    if (peerMode) {
      // No delivery signal to the admitting page; don't infer exact success
      // from the now-observed server lesson status.
      for (let retry = 0; retry < 60; retry++) {
        if ((await queue(page)).rows.length === 0) break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      assert.deepEqual((await queue(page)).rows, []);
      await page.evaluate(() => window.dispatchEvent(new Event("focus")));
      await page
        .locator('[data-runtime-lesson-open-state="unverified"]:visible')
        .waitFor();
      await page.locator("[data-runtime-lesson-open-retry]:visible").waitFor();
    }
    await pending.waitFor({ state: "hidden" });
    await result.filter({ hasText: "Đang học" }).waitFor();
    assert.deepEqual((await queue(page)).rows, []);
    assert.equal(sent.length, 1);
    assert.deepEqual(unexpected, []);
    console.log(
      peerMode
        ? "PASS peer confirmation without a broadcast clears stale durable-pending wording, keeps the exact operation unverified and does not resend"
        : "PASS Account full FIFO prevents admission, exact-ID retry persists a pending operation, and its acknowledgement clears pending",
    );
  } finally {
    await context.close();
  }
}
