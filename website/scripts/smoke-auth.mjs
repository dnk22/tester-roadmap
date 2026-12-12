import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.SMOKE_URL || "http://127.0.0.1:4321";
const mock = process.env.SMOKE_AUTH_MODE === "mock";
const fixtureUrl = "https://testerlabtesting.supabase.co";
const password = "Local-only-test-35!";
const emailA = `local-a-${Date.now()}@example.test`;
const emailB = `local-b-${Date.now()}@example.test`;

assert.ok(
  ["mock", "local"].includes(process.env.SMOKE_AUTH_MODE),
  "Select mock or local explicitly",
);
assert.ok(
  ["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin).hostname),
  "Only run auth smoke against the local site",
);
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
});

function fixtureSession(user) {
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const encode = (value) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  return {
    access_token: `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, exp: expiresAt })}.fixture`,
    refresh_token: "disposable-browser-fixture",
    expires_in: 3600,
    expires_at: expiresAt,
    token_type: "bearer",
    user,
  };
}

try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const requests = [];
  const users = new Map();
  const blocked = [];
  let omitSignupSession = false;
  let failSignOut = false;
  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin) return route.continue();
    if (
      !mock &&
      ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) &&
      /^\/(auth|rest)\/v1\//.test(url.pathname)
    ) {
      requests.push(url.pathname + url.search);
      return route.continue();
    }
    if (
      !mock ||
      url.origin !== fixtureUrl ||
      !/^\/(auth|rest)\/v1\//.test(url.pathname)
    ) {
      blocked.push(url.origin + url.pathname);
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
    requests.push(url.pathname + url.search);
    const respond = (status, json) => route.fulfill({ status, headers, json });
    const fail = (status, code) =>
      respond(status, {
        error_code: code,
        msg: "fixture-generated provider response",
      });
    if (url.pathname.startsWith("/rest/v1/")) {
      const body = request.postDataJSON();
      if (url.pathname.endsWith("/import_guest_data")) {
        assert.equal(body.p_data.lessonProgress.length <= 1, true);
        return respond(200, {
          importId: body.p_import_id,
          status: "IMPORTED",
          importedAt: new Date().toISOString(),
        });
      }
      if (url.pathname.endsWith("/get_bootstrap"))
        return respond(200, {
          lessonStatusMap: {},
          summary: {
            completedLessons: 0,
            answeredQuestions: 0,
            completedPractices: 0,
            correctAnswers: 0,
            totalAnswers: 0,
          },
          lastAccessedLessonId: null,
          updatedAt: new Date().toISOString(),
        });
      // This fixture exercises auth lifecycles, not remote read-model contracts.
      return respond(200, []);
    }
    const payload = request.postDataJSON();
    switch (url.pathname) {
      case "/auth/v1/signup": {
        if (users.has(payload.email)) return fail(422, "user_already_exists");
        assert.equal(payload.password, password);
        const user = {
          id:
            payload.email === emailA
              ? "94af239b-8e64-4191-9144-253984ff39a4"
              : "58b9712e-259d-48e4-a556-c6dfce00449c",
          aud: "authenticated",
          email: payload.email,
          user_metadata: payload.data,
          app_metadata: {},
          created_at: new Date().toISOString(),
        };
        if (omitSignupSession) return respond(200, { user });
        users.set(user.email, user);
        return respond(200, fixtureSession(user));
      }
      case "/auth/v1/token": {
        const user =
          users.get(payload.email) ??
          (payload.refresh_token ? users.get(emailA) : null);
        if (!user || (!payload.refresh_token && payload.password !== password))
          return fail(400, "invalid_credentials");
        return respond(200, fixtureSession(user));
      }
      case "/auth/v1/logout":
        assert.equal(url.searchParams.get("scope"), "local");
        if (failSignOut) return fail(422, "fixture_logout_failure");
        return route.fulfill({ status: 204, headers });
      default:
        throw new Error(`Unexpected fixture endpoint: ${url.pathname}`);
    }
  });

  const page = await context.newPage();
  const other = await context.newPage();
  const errors = [];
  for (const tab of [page, other])
    tab.on("pageerror", (error) => errors.push(error.message));
  const go = (tab, path) => tab.goto(new URL(path, origin).href);
  const submit = page.locator("[data-auth-submit]");
  const passwordField = page.locator("#auth-password");
  const openAccount = (tab) =>
    tab.getByRole("button", { name: "Tài khoản" }).click();
  const guestLessons = () =>
    page.evaluate(async () => {
      const open = indexedDB.open("testerlab-data");
      const db = await new Promise((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      try {
        const count = db
          .transaction("guestLessonProgress")
          .objectStore("guestLessonProgress")
          .count();
        return await new Promise((resolve, reject) => {
          count.onsuccess = () => resolve(count.result);
          count.onerror = () => reject(count.error);
        });
      } finally {
        db.close();
      }
    });
  async function register(name, email) {
    await page.locator("#auth-name").fill(name);
    await page.locator("#auth-email").fill(email);
    await passwordField.fill(password);
    await page.locator("#auth-confirmation").fill(password);
    await submit.click();
  }
  async function signIn(email, inputPassword) {
    await page.locator("#auth-email").fill(email);
    await passwordField.fill(inputPassword);
    await submit.click();
  }
  async function signOut() {
    await openAccount(page);
    await Promise.all([
      page.waitForEvent("framenavigated", {
        predicate: (frame) => frame === page.mainFrame(),
      }),
      page.getByRole("button", { name: "Đăng xuất" }).click(),
    ]);
    assert.equal(page.url(), origin + "/");
    await page.getByRole("link", { name: "Đăng nhập" }).waitFor();
  }
  await go(page, "/learn/demo/");
  await page
    .locator("[data-demo-lesson-status]")
    .filter({ hasText: /^IN_PROGRESS$/ })
    .waitFor();
  assert.equal(await guestLessons(), 1);
  await go(other, "/progress/");
  await other
    .locator("[data-demo-quiz-count]")
    .filter({ hasText: /^0$/ })
    .waitFor();

  await go(page, "/register/?returnTo=%2Fpractice%2Fdemo%2F");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.getByRole("button", { name: "Hiện mật khẩu" }).first().click();
  assert.equal(await passwordField.getAttribute("type"), "text");
  await page.getByRole("button", { name: "Ẩn mật khẩu" }).first().click();
  if (mock) {
    omitSignupSession = true;
    await register("TesterLab Example A", emailA);
    await page
      .getByRole("status")
      .filter({ hasText: /Chưa nhận được phiên đăng nhập/u })
      .waitFor();
    assert.equal(new URL(page.url()).pathname, "/register/");
    omitSignupSession = false;
  }
  await register("TesterLab Example A", emailA);
  await page.waitForURL(origin + "/practice/demo/");
  await other.getByRole("button", { name: "Tài khoản" }).waitFor();
  assert.equal(await guestLessons(), 0);

  if (mock) {
    // Expire only the SDK's disposable fixture to exercise its refresh path.
    await page.evaluate(() => {
      const key = "sb-testerlabtesting-auth-token";
      const current = JSON.parse(localStorage.getItem(key));
      current.expires_at = 1;
      localStorage.setItem(key, JSON.stringify(current));
    });
  }
  await page.reload();
  const trigger = page.getByRole("button", { name: "Tài khoản" });
  await trigger.waitFor();
  if (mock)
    assert.ok(requests.some((url) => url.includes("grant_type=refresh_token")));
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await page.locator("#site-account:popover-open").waitFor();
  assert.equal(
    await page.locator("[data-account-name]").textContent(),
    "TesterLab Example A",
  );
  assert.equal(
    await page.evaluate(() =>
      document.activeElement?.hasAttribute("data-account-logout"),
    ),
    true,
  );
  await page.keyboard.press("Escape");
  await page.locator("#site-account:popover-open").waitFor({ state: "hidden" });
  assert.equal(
    await trigger.evaluate((element) => document.activeElement === element),
    true,
  );
  await go(page, "/login/");
  await page.waitForURL(origin + "/");
  if (mock) {
    failSignOut = true;
    await openAccount(page);
    await page.getByRole("button", { name: "Đăng xuất" }).click();
    await page
      .getByRole("status")
      .filter({ hasText: /chưa xác nhận thu hồi phiên/u })
      .waitFor();
    await page.getByRole("link", { name: "Đăng nhập" }).waitFor();
    failSignOut = false;
    await go(page, "/login/");
    await signIn(emailA, password);
    await page.waitForURL(origin + "/");
  }
  await signOut();
  await other
    .locator("[data-demo-quiz-count]")
    .filter({ hasText: /^0$/ })
    .waitFor();
  assert.equal(await guestLessons(), 0);

  await go(page, "/register/");
  await register("TesterLab Example A", emailA);
  await page
    .getByRole("status")
    .filter({ hasText: /Không tạo được tài khoản/u })
    .waitFor();
  await go(page, "/login/?returnTo=%2F%2Foutside.test");
  await signIn(emailA, "Invalid-local-password!");
  await page
    .getByRole("status")
    .filter({ hasText: /kiểm tra email và mật khẩu/u })
    .waitFor();
  await signIn(emailA, password);
  await page.waitForURL(origin + "/");
  await signOut();

  await go(page, "/register/");
  await register("TesterLab Example B", emailB);
  await page.waitForURL(origin + "/");
  await openAccount(other);
  assert.equal(
    await other.locator("[data-account-name]").textContent(),
    "TesterLab Example B",
  );
  assert.equal(await guestLessons(), 0);
  await signOut();
  await page.reload();
  await page.getByRole("link", { name: "Đăng nhập" }).waitFor();
  if (mock)
    console.log(
      "Mocked network verified SDK refresh, missing signup session and sign-out failure.",
    );
  assert.equal(await guestLessons(), 0);
  assert.equal(
    requests.filter((url) => url.startsWith("/auth/v1/signup")).length,
    mock ? 4 : 3,
  );
  assert.deepEqual(blocked, []);
  assert.deepEqual(errors, []);
  console.log(
    `${mock ? "Mock transport with real browser SDK" : "Local Supabase"}: signup, duplicate, wrong password, login/logout, reload, account switching and cross-tab updates, mobile keyboard and guest isolation passed.`,
  );
} finally {
  await browser.close();
}
