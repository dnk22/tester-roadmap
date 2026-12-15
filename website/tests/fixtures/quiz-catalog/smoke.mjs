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
    const choose = async (name, option) => {
      await page.getByRole("combobox", { name, exact: true }).click();
      await page
        .getByRole("listbox", { name, exact: true })
        .getByRole("option", { name: option, exact: true })
        .click();
    };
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
    await choose("Chủ đề", "Chủ đề Một");
    assert.equal(new URL(page.url()).search, "");
    await start.click();
    await waitCount(12);
    assert.equal(new URL(page.url()).search, "?domain=d-one");
    await page.goBack();
    await waitCount(205);
    await page.goForward();
    await waitCount(12);
    assert.equal(new URL(page.url()).search, "?domain=d-one");

    await choose("Chương", "Chương Một");
    await choose("Bài học", "Bài Một");
    await waitCount(12);
    await control("hold");
    await mode("BOOKMARKED").check();
    await page.waitForFunction(() => window.quizCatalogFixture.pending());
    assert.ok(await start.isDisabled());
    await choose("Chủ đề", "Chủ đề Hai");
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
    await choose("Chương", "Chương Hai");
    await choose("Bài học", "Bài Ba");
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
    await choose("Chủ đề", "Chủ đề Hai");
    await page.goto(url + "/learn/");
    await page.goBack();
    await ready();
    await waitCount(205);
    assert.equal(
      await page
        .getByRole("combobox", { name: "Chủ đề", exact: true })
        .innerText(),
      "Tất cả",
    );
    const scope = page.getByRole("combobox", { name: "Chủ đề", exact: true });
    assert.equal(await scope.innerText(), "Tất cả");
    const chapter = page.getByRole("combobox", { name: "Chương", exact: true });
    assert.ok(await chapter.isDisabled());
    const list = page.getByRole("listbox", { name: "Chủ đề", exact: true });
    const numStarts = (await control("starts")).length;
    const numReads = (await control("requests")).length;
    await scope.click();
    await list.waitFor();
    assert.equal(await list.getAttribute("data-keyboard-active"), null);
    const selectedOption = list.getByRole("option", { selected: true });
    assert.ok(
      await selectedOption.evaluate((option) => {
        const panel = option.closest('[role="listbox"]');
        const row = option.getBoundingClientRect();
        const bounds = panel.getBoundingClientRect();
        const styles = getComputedStyle(option);
        return (
          Math.abs(row.left - bounds.left - panel.clientLeft) < 1 &&
          Math.abs(row.width - panel.clientWidth) < 1 &&
          styles.outlineStyle === "none" &&
          styles.borderTopLeftRadius === "0px" &&
          getComputedStyle(option.querySelector("svg")).visibility === "visible"
        );
      }),
    );
    await scope.press("Escape");
    await scope.focus();
    await scope.press("Enter");
    await list.waitFor();
    assert.notEqual(await list.getAttribute("data-keyboard-active"), null);
    assert.equal(await scope.getAttribute("aria-expanded"), "true");
    await scope.press("End");
    assert.notEqual(
      await scope.getAttribute("aria-activedescendant"),
      await list.getByRole("option", { selected: true }).getAttribute("id"),
    );
    assert.equal((await control("requests")).length, numReads);
    await scope.press("Escape");
    assert.equal(await scope.getAttribute("aria-expanded"), "false");
    assert.ok(await scope.evaluate((el) => document.activeElement === el));
    await scope.press("c");
    await list.waitFor();
    await scope.press("h");
    await scope.press("Enter");
    assert.equal(await scope.innerText(), "Chủ đề Một");
    assert.ok(await chapter.isEnabled());
    assert.equal(new URL(page.url()).search, "");
    assert.equal((await control("starts")).length, numStarts);
    await scope.press("Space");
    await scope.press("Home");
    await scope.press("Tab");
    assert.equal(await scope.innerText(), "Chủ đề Một");
    assert.ok(await chapter.evaluate((el) => document.activeElement === el));
    await choose("Chủ đề", "Tất cả");
    assert.ok(await chapter.isDisabled());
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
    await mobile.setViewportSize({ width: 320, height: 670 });
    const state = (method, arg) =>
      mobile.evaluate(
        ([method, arg]) => window.selectFixture[method](arg),
        [method, arg],
      );
    await mobile.getByRole("button", { name: "Open Select fixture" }).tap();
    const dialog = mobile.getByRole("dialog", { name: "Select fixture" });
    const select = dialog.getByRole("combobox", { name: "Shared choice" });
    const options = dialog.getByRole("listbox", { name: "Shared choice" });
    assert.equal(await select.getAttribute("aria-describedby"), "sample-help");
    const commits = dialog.locator("[data-commits]");
    assert.equal(await select.innerText(), "Choose a value");
    await select.tap();
    await options.waitFor();
    const selectBox = await select.boundingBox();
    const optionsBox = await options.boundingBox();
    assert.ok(optionsBox.y + optionsBox.height < selectBox.y);
    assert.ok(
      optionsBox.width >= selectBox.width - 1 &&
        optionsBox.x >= 8 &&
        optionsBox.x + optionsBox.width <= 312,
    );
    assert.ok(optionsBox.height < 400 && optionsBox.height > 44);
    const disabledOption = options.getByRole("option", {
      name: "Disabled option",
    });
    assert.ok(await disabledOption.isDisabled());
    const disabledBox = await disabledOption.boundingBox();
    await mobile.touchscreen.tap(
      disabledBox.x + disabledBox.width / 2,
      disabledBox.y + disabledBox.height / 2,
    );
    assert.equal(await commits.innerText(), "0");
    assert.equal(await select.getAttribute("aria-expanded"), "true");
    await select.press("Home");
    await select.press("ArrowDown");
    const active = async () =>
      options
        .getByRole("option", { name: /^Option 1 with/ })
        .getAttribute("id");
    assert.equal(
      await select.getAttribute("aria-activedescendant"),
      await active(),
    );
    await select.press("End");
    assert.ok(await options.evaluate((el) => el.scrollTop > 0));
    assert.ok(
      await options
        .getByRole("option", { name: /^Option 35 with/ })
        .evaluate((el) => {
          const row = el.getBoundingClientRect(),
            list = el.closest('[role="listbox"]').getBoundingClientRect();
          return row.bottom <= list.bottom && row.top >= list.top;
        }),
    );
    await select.press("Escape");
    await options.waitFor({ state: "hidden" });
    assert.ok(await dialog.isVisible());
    assert.ok(await select.evaluate((el) => el === document.activeElement));
    await select.tap();
    await options.getByRole("option", { name: "All", exact: true }).tap();
    assert.equal(await select.innerText(), "All");
    assert.equal(await commits.innerText(), "1");
    await select.tap();
    await options.getByRole("option", { name: "All", exact: true }).tap();
    assert.equal(await commits.innerText(), "1");
    await select.tap();
    await state("lastOnly");
    await options.waitFor({ state: "hidden" });
    assert.equal(await select.innerText(), "Choose a value");
    assert.equal(await commits.innerText(), "1");
    await state("reset");
    await select.tap();
    await state("setDisabled", true);
    await options.waitFor({ state: "hidden" });
    assert.ok(await select.isDisabled());
    await state("setDisabled", false);
    await state("empty");
    assert.ok(await select.isDisabled());
    await state("setValue", "value-2");
    await state("reset");
    assert.match(await select.innerText(), /^Option 3 with/);
    await select.tap();
    await dialog.getByRole("button", { name: "After select" }).tap();
    await options.waitFor({ state: "hidden" });
    assert.equal(await commits.innerText(), "1");
    await dialog.getByRole("button", { name: "Close fixture" }).tap();
    await dialog.waitFor({ state: "hidden" });
    console.log(
      "PASS shared Select controlled contract, modal focus layer, narrow long list flip/scroll/wrap, touch, disabled/empty and dynamic invalidation.",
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
