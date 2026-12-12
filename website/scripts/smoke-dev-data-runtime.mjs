import assert from "node:assert/strict";
import { chromium } from "playwright";

// Runs a locally served build against the approved disposable Hosted DEV project only.
// The caller supplies a uniquely reserved fixture email and removes only that account.
const origin = new URL(process.env.SMOKE_URL ?? "http://127.0.0.1:4387").origin;
const dev = "https://chqshdbntttxzrahlcma.supabase.co";
const email = process.env.SMOKE_DEV_EMAIL;
assert.ok(["127.0.0.1", "localhost"].includes(new URL(origin).hostname));
assert.match(email ?? "", /^be0210-[a-z0-9-]+@example\.com$/);
const password = `Smoke-${crypto.randomUUID()}!`;

const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
});
const calls = [];
const unexpected = [];
const errors = [];
const transport = [];
let offline = false;
const forward = process.env.SMOKE_FORWARD_DEV === "1";
await context.route("**/*", async (route) => {
  const request = route.request();
  const url = new URL(request.url());
  if (url.origin === origin) return route.continue();
  if (url.origin === dev && /^\/(auth|rest)\/v1\//.test(url.pathname)) {
    if (offline) return route.abort("internetdisconnected");
    if (request.method() !== "OPTIONS") calls.push(url.pathname);
    if (!forward) return route.continue();

    // In a restricted test runner, use the runner's trusted HTTPS proxy.
    // Requests, sessions and responses still come from Hosted DEV, not fixtures.
    try {
      const headers = await request.allHeaders();
      delete headers["content-length"];
      delete headers.host;
      const response = await fetch(url, {
        method: request.method(),
        headers,
        body: request.postDataBuffer() ?? undefined,
        redirect: "manual",
      });
      transport.push([request.method(), url.pathname, response.status]);
      const forwarded = Object.fromEntries(response.headers);
      delete forwarded["content-encoding"];
      delete forwarded["content-length"];
      const body = Buffer.from(await response.arrayBuffer());
      return route.fulfill({
        status: response.status,
        headers: forwarded,
        body,
      });
    } catch (error) {
      transport.push([
        request.method(),
        url.pathname,
        error.cause?.code ?? error.name,
      ]);
      return route.abort("failed");
    }
  }
  unexpected.push(url.origin + url.pathname);
  return route.abort();
});

const page = await context.newPage();
const peer = await context.newPage();
for (const tab of [page, peer])
  tab.on("pageerror", (error) => errors.push(error.message));
const panel = (tab, area) => tab.locator(`[data-demo-data="${area}"]`);
const go = (tab, path) => tab.goto(origin + path);
const openPanel = async (tab, path, area) => {
  await go(tab, path);
  const root = panel(tab, area);
  await root.locator("button").first().waitFor();
  return root;
};
const waitText = (tab, selector, text) =>
  tab.locator(selector).filter({ hasText: text }).waitFor();
const waitRpc = (method) =>
  page.waitForResponse(
    (resp) => resp.url() === `${dev}/rest/v1/rpc/${method}` && resp.ok(),
  );

async function signOut() {
  await page.getByRole("button", { name: "Tài khoản" }).click();
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
  await page.waitForURL(origin + "/");
  await page.getByRole("link", { name: "Đăng nhập", exact: true }).waitFor();
}

try {
  await page.addInitScript(() => {
    const legacy = "be0210-legacy-unreadable";
    localStorage.setItem("testerlab.guest.v1", legacy);
  });
  const quiz = await openPanel(page, "/learn/demo/", "learn");
  await waitText(quiz, "[data-demo-lesson-status]", /^IN_PROGRESS$/);
  await quiz.locator('[value="compare-body"]').check();
  await quiz
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await waitText(quiz, "[data-demo-lesson-status]", /^COMPLETED$/);
  const peerProgress = await openPanel(peer, "/progress/", "progress");
  await waitText(peerProgress, "[data-demo-quiz-count]", /^1$/);
  assert.equal(calls.filter((p) => p.startsWith("/rest/v1/")).length, 0);
  console.log(
    "Guest wrote a lesson and quiz to IndexedDB; peer sees it, no Data API use.",
  );

  await go(page, "/register/?returnTo=%2Fprogress%2F");
  await page.locator("#auth-name").fill("BE-02.10 smoke fixture");
  await page.locator("#auth-email").fill(email);
  await page.locator("#auth-password").fill(password);
  await page.locator("#auth-confirmation").fill(password);
  const imported = waitRpc("import_guest_data");
  await page.locator("[data-auth-submit]").click();
  assert.equal((await (await imported).json()).status, "IMPORTED");
  await page.waitForURL(origin + "/progress/");
  const progress = panel(page, "progress");
  await waitText(progress, "[data-demo-quiz-count]", /^1$/);
  await waitText(peerProgress, "[data-demo-quiz-count]", /^1$/);
  await page.reload();
  await waitText(progress, "[data-demo-quiz-count]", /^1$/);
  assert.equal(calls.filter((p) => p.endsWith("/import_guest_data")).length, 1);
  console.log(
    "Hosted signup imported the IndexedDB snapshot once; account reload persists.",
  );

  const practice = await openPanel(page, "/practice/demo/", "practice");
  await practice.locator('input[inputmode="numeric"]').fill("5");
  const attempt = waitRpc("submit_practice");
  await practice.getByRole("button", { name: "Kiểm tra", exact: true }).click();
  await attempt;
  await practice.getByRole("button", { name: "Tải dữ liệu Demo" }).click();
  await waitText(practice, "[data-demo-latest-practice]", /Chấp nhận/);
  await practice
    .getByRole("textbox", { name: "Nội dung ghi chú Demo" })
    .fill("Disposable account note");
  const artifact = waitRpc("save_artifact");
  await practice.getByRole("button", { name: "Lưu ghi chú Demo" }).click();
  await artifact;

  const bookmark = practice.locator("[data-demo-bookmark]");
  const replay = waitRpc("set_bookmark");
  offline = true;
  await context.setOffline(true);
  try {
    await bookmark.click();
    await practice.getByText(/Đang đồng bộ/).waitFor();
  } finally {
    offline = false;
    await context.setOffline(false);
  }
  // An online event resumes the existing queue; refreshing reads never enqueues a write.
  await replay;
  await practice.getByRole("button", { name: "Tải dữ liệu Demo" }).click();
  await practice.locator('[data-demo-bookmark][aria-pressed="true"]').waitFor();
  console.log(
    "Hosted practice and note persisted; an offline bookmark replayed on reconnect.",
  );

  await peer.reload();
  await waitText(peerProgress, "[data-demo-practice-count]", /^1$/);
  await signOut();
  await waitText(peerProgress, "[data-demo-quiz-count]", /^0$/);
  await waitText(peerProgress, "[data-demo-practice-count]", /^0$/);
  assert.equal(
    await peerProgress.locator("[data-demo-artifacts] li").count(),
    0,
  );

  // A new Guest attempt must not be appended to the existing account on login.
  const review = await openPanel(page, "/review/demo/", "review");
  await review.locator('[value="compare-body"]').check();
  await review
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await waitText(review, "[data-demo-latest-quiz]", /^1\/1$/);
  await go(page, "/login/?returnTo=%2Fprogress%2F");
  await page.locator("#auth-email").fill(email);
  await page.locator("#auth-password").fill(password);
  await page.locator("[data-auth-submit]").click();
  await page.waitForURL(origin + "/progress/");
  await waitText(progress, "[data-demo-quiz-count]", /^1$/);
  await waitText(progress, "[data-demo-practice-count]", /^1$/);
  // The list exposes the note title, never its private body.
  await progress
    .locator("[data-demo-artifacts] li")
    .filter({ hasText: "Ghi chú Demo" })
    .waitFor();
  assert.equal(await progress.getByText("Disposable account note").count(), 0);
  assert.equal(
    calls.filter((path) => path.endsWith("/set_bookmark")).length,
    1,
  );
  assert.equal(calls.filter((p) => p.endsWith("/import_guest_data")).length, 1);
  await signOut();
  assert.deepEqual(unexpected, []);
  assert.deepEqual(errors, []);
  console.log(
    "Existing-account login never imported new Guest data; logout cleared browser data across tabs.",
  );
} catch (error) {
  console.error("DEV smoke request statuses (paths only):", transport);
  const feedback = page.locator("[data-auth-feedback]");
  if (await feedback.count())
    console.error("Auth UI:", await feedback.textContent());
  throw error;
} finally {
  await browser.close();
}
