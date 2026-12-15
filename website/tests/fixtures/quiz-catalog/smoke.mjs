import assert from "node:assert/strict";
import { cp, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createStaticFixture } from "../staticBuildFixture.mjs";

const fixture = await createStaticFixture("quiz-catalog");
try {
  const root = await fixture.checkout("website");
  const files = fileURLToPath(new URL(".", import.meta.url));
  const localFixtures = join(root, "tests/fixtures/quiz-catalog");
  await mkdir(localFixtures, { recursive: true });
  for (const file of ["QuizCatalogFixture.tsx", "QuizzesFixture.astro"])
    await cp(join(files, file), join(localFixtures, file));
  await writeFile(
    join(root, "src/pages/quizzes.astro"),
    '---\nimport Fixture from "../../tests/fixtures/quiz-catalog/QuizzesFixture.astro";\n---\n<Fixture />\n',
  );
  fixture.build(root);
  const { url, server } = await fixture.openPreview(root);
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: process.env.SMOKE_CHROMIUM,
    });
    const page = await browser.newPage({
      viewport: { width: 1280, height: 860 },
    });
    page.setDefaultTimeout(8000);
    const control = (method, arg) =>
      page.evaluate(
        ([method, arg]) => window.quizCatalogFixture[method](arg),
        [method, arg],
      );
    const reading = page.getByRole("status");
    const start = page.getByRole("button", { name: "Bắt đầu ôn tập" });
    const mode = (value) =>
      page.locator(`input[name="mode"][value="${value}"]`);
    const count = page.locator('input[name="count"]:checked');
    const ready = () => page.waitForFunction(() => window.quizCatalogFixture);
    const waitCount = (value) =>
      reading.getByText(String(value), { exact: true }).waitFor();

    await page.goto(url + "/");
    await page.goto(url + "/quizzes/?lesson=l-one");
    await ready();
    await waitCount(12);
    assert.equal(
      new URL(page.url()).search,
      "?domain=d-one&module=m-one&lesson=l-one",
    );
    assert.ok(
      (await control("requests")).every(
        ({ scope }) =>
          scope.scopeType === "LESSON" && scope.scopeId === "l-one",
      ),
    );
    assert.equal((await control("starts")).length, 0);
    await page.goBack();
    assert.equal(
      new URL(page.url()).pathname,
      "/",
      "child-only normalization must replace rather than add a history entry",
    );

    for (const search of [
      "?domain=d-one&d%6fmain=d-one",
      "?lesson=",
      "?lesson=archived",
      "?domain=d-two&lesson=l-one",
      "?module=m-two&lesson=l-one",
    ]) {
      await page.goto(url + "/quizzes/" + search);
      await ready();
      await reading.getByText(/Bộ lọc không hợp lệ/).waitFor();
      assert.deepEqual(await control("requests"), []);
      assert.deepEqual(await control("starts"), []);
      assert.equal(new URL(page.url()).search, search);
      assert.ok(await start.isDisabled());
    }

    await page.getByRole("button", { name: "Đặt lại" }).click();
    await waitCount(205);
    assert.deepEqual(
      (await control("requests")).map(({ scope }) => scope),
      [{ scopeType: "GLOBAL", scopeId: "global" }],
    );
    assert.equal(new URL(page.url()).search, "?module=m-two&lesson=l-one");
    await start.click();
    assert.equal(new URL(page.url()).search, "");
    await page.getByLabel("Chủ đề", { exact: true }).selectOption("d-one");
    assert.equal(new URL(page.url()).search, "");
    await start.click();
    await waitCount(12);
    assert.equal(new URL(page.url()).search, "?domain=d-one");
    await page.goBack();
    await waitCount(205);
    await page.goForward();
    await waitCount(12);
    assert.equal(new URL(page.url()).search, "?domain=d-one");

    await page.getByLabel("Chương", { exact: true }).selectOption("m-one");
    await page.getByLabel("Bài học", { exact: true }).selectOption("l-one");
    await waitCount(12);
    await control("hold");
    await mode("BOOKMARKED").check();
    await page.waitForFunction(() => window.quizCatalogFixture.pending());
    assert.ok(await start.isDisabled());
    await page.getByLabel("Chủ đề", { exact: true }).selectOption("d-two");
    await waitCount(7);
    assert.equal(new URL(page.url()).search, "?domain=d-one");
    assert.equal(await control("aborted"), true);
    await control("release");
    await waitCount(7);
    assert.equal(await reading.getByText("1", { exact: true }).count(), 0);

    await control("hold");
    await mode("INCORRECT").check();
    await page.waitForFunction(() => window.quizCatalogFixture.pending());
    await control("swap");
    await waitCount(3);
    assert.equal(await control("aborted"), true);
    await control("release");
    await waitCount(3);
    assert.equal(await count.inputValue(), "ALL");
    assert.equal(await page.locator(".qs-counts label").count(), 1);
    await start.click();
    assert.equal(new URL(page.url()).search, "?domain=d-two");
    assert.deepEqual((await control("starts")).at(-1), {
      purpose: "CUSTOM_QUIZ",
      scope: { scopeType: "DOMAIN", scopeId: "d-two" },
      mode: "INCORRECT",
      count: "ALL",
      revision: "9007199254740994",
    });

    await mode("UNANSWERED").check();
    await waitCount(17);
    await control("fail", "CONTENT_VERSION_MISMATCH");
    await reading.getByText(/Ngân hàng câu hỏi đã thay đổi/).waitFor();
    assert.ok(await start.isDisabled());
    assert.equal(await reading.getByText("17", { exact: true }).count(), 0);
    await control("fail", "CONTENT_NOT_READY");
    await reading.getByText(/Nội dung chưa đồng bộ/).waitFor();
    assert.ok(await start.isDisabled());
    await control("fail", undefined);
    await page.getByLabel("Chương", { exact: true }).selectOption("m-two");
    await page.getByLabel("Bài học", { exact: true }).selectOption("l-three");
    await mode("BOOKMARKED").check();
    await reading.getByText(/Không có câu hỏi phù hợp/).waitFor();
    await waitCount(0);
    assert.ok(await start.isDisabled());
    assert.equal(await page.locator(".qs-counts").count(), 0);
    const trigger = page.locator(".qs-trigger");
    await trigger.hover();
    await trigger.focus();
    assert.match(
      await trigger.evaluate(
        (element) =>
          document.getElementById(element.getAttribute("aria-describedby"))
            .textContent,
      ),
      /Không có câu hỏi phù hợp/,
    );
    await page.keyboard.press("Enter");
    await page
      .locator(".catalog-form")
      .evaluate((form) => form.requestSubmit());
    assert.equal((await control("starts")).length, 3);
    await mode("ALL").check();
    await page.getByRole("button", { name: "Đặt lại" }).click();
    await waitCount(206);
    await reading.getByText(/tối đa 200 câu khác nhau/).waitFor();
    assert.equal(await count.inputValue(), "ALL");
    assert.equal(await page.locator(".qs-counts label").count(), 1);
    await start.click();
    const starts = await control("starts");
    assert.equal(
      starts.length,
      4,
      "start is never executed by URL, history, mode or refresh",
    );
    assert.deepEqual(starts[3].scope, {
      scopeType: "GLOBAL",
      scopeId: "global",
    });
    assert.equal(starts[3].count, "ALL");

    await mode("RANDOM").check();
    for (const value of [80, 48, 24, 8, 3, 0, 200, 201]) {
      await control("available", value);
      await waitCount(value);
      const marks = [5, 10, 20, 30, 50].filter((n) => n <= value).map(String);
      if (value) marks.push("ALL");
      assert.deepEqual(
        await page
          .locator(".qs-counts input")
          .evaluateAll((nodes) => nodes.map((n) => n.value)),
        marks,
      );
      if (value === 80)
        await page.locator('input[name="count"][value="50"]').check();
      if ([48, 24, 8, 3].includes(value))
        assert.equal(await count.inputValue(), "ALL");
      assert.equal(await start.isDisabled(), value === 0);
    }
    await control("fail", "NETWORK_ERROR");
    await reading.getByText(/Chưa đọc được/).waitFor();
    assert.equal(await page.locator(".qs-counts").count(), 0);
    assert.ok(await start.isDisabled());
    await page.getByRole("button", { name: "Đọc lại" }).click();
    await control("fail", undefined);
    await waitCount(201);
    await page.getByLabel("Chủ đề", { exact: true }).selectOption("d-two");
    await page.goto(url + "/learn/");
    await page.goBack();
    await ready();
    await waitCount(205);
    assert.equal(
      await page.getByLabel("Chủ đề", { exact: true }).inputValue(),
      "",
    );
    const mobile = await browser.newPage({
      viewport: { width: 320, height: 740 },
      isMobile: true,
      hasTouch: true,
    });
    await mobile.goto(url + "/quizzes/");
    await mobile
      .getByRole("status")
      .getByText("205", { exact: true })
      .waitFor();
    assert.ok(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await mobile.keyboard.press("Tab");
    assert.ok(
      await mobile.evaluate(() => document.activeElement?.tagName !== "BODY"),
    );
    console.log(
      "PASS Quiz Catalog normalized direct lesson URL, duplicate/archived/mismatched no-request, Back/Forward, cascades, stale group/owner fencing, five modes, bounded ALL, explicit start, and 320px Chromium.",
    );
  } finally {
    await browser?.close();
    server.kill();
  }
} finally {
  await fixture.dispose();
}
