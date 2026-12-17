import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import { seedBilingual } from "./catalog.mjs";

async function checkPasswordToggles(page, count, show, hide) {
  const toggles = page.locator("[data-password-toggle]");
  assert.equal(await toggles.count(), count);
  const hidden = page.getByRole("button", {
    name: show,
    exact: true,
    pressed: false,
  });
  assert.equal(await hidden.count(), count);
  for (const toggle of await toggles.all()) {
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-label"), hide);
    assert.equal(await toggle.getAttribute("aria-pressed"), "true");
    assert.equal(await hidden.count(), count - 1);
    await toggle.click();
    assert.equal(await hidden.count(), count);
  }
}

const fixture = await createStaticFixture("routed-auth");
const backend = "https://testerlabtesting.supabase.co";
fixture.env.PUBLIC_SUPABASE_URL = backend;
fixture.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_disposable_locale_test";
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
    const context = await browser.newContext({
      viewport: { width: 390, height: 840 },
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    let logins = 0,
      logouts = 0;
    const user = {
      id: "945a9c40-9453-4ad4-88c4-105073cadda3",
      aud: "authenticated",
      email: "localized-fixture@example.test",
      user_metadata: { display_name: "Locale Fixture" },
      app_metadata: {},
      created_at: new Date().toISOString(),
    };
    function session() {
      const encode = (value) =>
        Buffer.from(JSON.stringify(value)).toString("base64url");
      const expiration = Math.floor(Date.now() / 1000) + 3600;
      return {
        access_token: `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, exp: expiration })}.fixture`,
        refresh_token: "disposable-localized-fixture",
        expires_in: 3600,
        expires_at: expiration,
        token_type: "bearer",
        user,
      };
    }
    await context.route("**/*", async (route) => {
      const request = route.request(),
        url = new URL(request.url());
      if (url.origin === preview.url) return route.continue();
      if (url.origin !== backend) {
        errors.push("Unexpected network request: " + url.origin + url.pathname);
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
      if (url.pathname === "/auth/v1/token") {
        logins++;
        assert.equal(request.postDataJSON().email, user.email);
        return route.fulfill({ json: session(), headers });
      }
      if (url.pathname === "/auth/v1/logout") {
        logouts++;
        return route.fulfill({ status: 204, headers });
      }
      if (url.pathname === "/auth/v1/user")
        return route.fulfill({ json: user, headers });
      if (url.pathname.startsWith("/rest/v1/"))
        return route.fulfill({ json: [], headers });
      errors.push("Unexpected mock endpoint: " + url.pathname);
      return route.abort();
    });
    const go = (path) => page.goto(preview.url + path);
    for (const [prefix, show, hide] of [
      ["", "Hiện mật khẩu", "Ẩn mật khẩu"],
      ["/en", "Show password", "Hide password"],
    ]) {
      await go(prefix + "/login/");
      await checkPasswordToggles(page, 1, show, hide);
      await go(prefix + "/register/");
      await checkPasswordToggles(page, 2, show, hide);
    }
    const loginPath = "/en/login/?returnTo=" + encodeURIComponent("/practice/");
    await go(loginPath);
    await page.locator("#auth-email").fill(user.email);
    await page.locator("#auth-password").fill("isolated-mock-password");
    await page.locator("[data-auth-submit]").click();
    await page.waitForURL(preview.url + "/en/practice/");
    await go(
      "/en/login/?returnTo=" +
        encodeURIComponent("/quizzes/?lesson=stable-first"),
    );
    await page.waitForURL(
      preview.url +
        "/en/quizzes/?domain=stable-topic-id&module=stable-chapter-id&lesson=stable-first",
    );
    await go("/en/login/?returnTo=" + encodeURIComponent("/en/register/"));
    await page.waitForURL(preview.url + "/en/");
    await page.getByRole("button", { name: "Account", exact: true }).click();
    // Sign-out reloads the current URL. waitForURL alone can resolve before it.
    await Promise.all([
      page.waitForEvent(
        "framenavigated",
        (frame) =>
          frame === page.mainFrame() && frame.url() === preview.url + "/en/",
      ),
      page.getByRole("button", { name: "Sign out", exact: true }).click(),
    ]);
    await page.getByRole("button", { name: "Account", exact: true }).click();
    const account = page.locator("#site-account:popover-open");
    await account.getByRole("link", { name: "Sign in", exact: true }).waitFor();
    assert.equal(logins, 1);
    assert.equal(logouts, 1);
    assert.deepEqual(errors, []);
    console.log(
      "PASS real browser SDK over intercepted disposable Auth responses: EN sign-in, exact localized return, already-signed-in return, blocking an auth loop, and EN sign-out.",
    );
  } finally {
    await browser.close();
    preview.server.kill();
  }
} finally {
  await fixture.dispose();
}
