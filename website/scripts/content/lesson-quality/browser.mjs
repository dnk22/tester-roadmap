import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { sha256 } from "./scope.mjs";

const bodySelector = ".lesson-body.learning-content";

async function visit(page, url, route, contentLocale, shellLocale) {
  const response = await page.goto(url + route, { waitUntil: "load" });
  assert.equal(response?.status(), 200, route);
  const html = page.locator("html");
  assert.equal(await html.getAttribute("lang"), shellLocale);
  const body = page.locator(bodySelector);
  assert.equal(await body.count(), 1);
  assert.equal(await body.getAttribute("lang"), contentLocale);
  return body;
}

async function verifyDetails(item, context) {
  const { body, page, stem, mobile, noJs, url, route, rendered } = context;
  const card = body.locator("details").nth(item.ordinal);
  const summary = card.locator(":scope > summary");
  assert.equal(await summary.isVisible(), true);
  assert.equal(await card.getAttribute("open"), null);
  assert.equal(await card.isEnabled(), true);
  const answer = card
    .locator(":scope > :not(summary)")
    .filter({ visible: true });
  assert.equal(await answer.count(), 0);
  if (mobile) {
    await summary.tap();
  } else {
    await summary.focus();
    assert.equal(
      await summary.evaluate((el) => el === document.activeElement),
      true,
    );
    await page.keyboard.press("Enter");
  }
  assert.notEqual(await card.getAttribute("open"), null);
  assert.ok(await answer.count());
  assert.match((await answer.allTextContents()).join(" "), /\p{L}|\p{N}/u);
  await card.screenshot({ path: stem + "-revealed.png" });
  if (mobile) await summary.tap();
  else await page.keyboard.press("Space");
  assert.equal(await card.getAttribute("open"), null);
  const noScriptCard = (
    await visit(noJs, url, route, rendered.locale, rendered.shellLocale)
  )
    .locator("details")
    .nth(item.ordinal);
  await noScriptCard.locator(":scope > summary").click();
  assert.notEqual(await noScriptCard.getAttribute("open"), null);
}

async function verifyIsland(item, context) {
  const { body, page, stem, noJs, url, route, rendered, mobile } = context;
  const card = body.locator(".learning-interactive").nth(item.ordinal);
  const fallback = (
    await visit(noJs, url, route, rendered.locale, rendered.shellLocale)
  )
    .locator(".learning-interactive")
    .nth(item.ordinal);
  assert.ok(await fallback.isVisible());
  await card.scrollIntoViewIfNeeded();
  if (item.kind === "StepFlow") {
    assert.ok((await fallback.locator("ol li").count()) >= 2);
    const feedback = card.locator('[aria-live="polite"]');
    const controls = card.getByRole("button");
    await feedback.waitFor();
    assert.equal(await controls.count(), 2);
    const [previous, next] = await controls.all();
    assert.equal(await previous.getAttribute("aria-disabled"), "true");
    const initial = await feedback.innerText();
    if (mobile) await next.tap();
    else {
      await next.focus();
      await page.keyboard.press("Enter");
    }
    assert.notEqual(await feedback.innerText(), initial);
    await card.screenshot({ path: stem + "-next.png" });
    let count = 0;
    while (await next.isEnabled()) {
      assert.ok(++count <= 12, "StepFlow failed to reach declared boundary");
      const before = await feedback.innerText();
      await next.click();
      assert.notEqual(await feedback.innerText(), before);
    }
    await previous.click();
    assert.equal(await next.isEnabled(), true);
    await next.click();
    assert.notEqual(await feedback.innerText(), initial);
    return initial;
  } else {
    assert.match(await fallback.innerText(), /\bGiB\b/u);
    assert.equal(await fallback.getByRole("slider").count(), 0);
    const slider = card.getByRole("slider");
    await slider.waitFor();
    const feedback = card.getByRole("status");
    const initial = await slider.inputValue();
    await slider.focus();
    await page.keyboard.press("Home");
    const low = await feedback.innerText();
    await page.keyboard.press("End");
    assert.notEqual(await feedback.innerText(), low);
    await card.screenshot({ path: stem + "-above-capacity.png" });
    await card.getByRole("button").click();
    assert.equal(await slider.inputValue(), initial);
    await slider.focus();
    await page.keyboard.press(
      initial === (await slider.getAttribute("max")) ? "Home" : "End",
    );
    assert.notEqual(await slider.inputValue(), initial);
    return initial;
  }
}

export async function capture(url, report, output) {
  const browser = await chromium.launch();
  try {
    for (const unit of report.units) {
      for (const [routeIndex, rendered] of unit.rendered.entries()) {
        const { route, locale, shellLocale, interactions, representations } =
          rendered;
        const prefix = join(
          output,
          unit.key.replace(":", "-") + "-" + routeIndex,
        );
        rendered.browser = [];
        for (const [width, height, dark] of [
          [1440, 900, false],
          [390, 844, true],
        ]) {
          const mobile = width < 500;
          const options = {
            viewport: { width, height },
            colorScheme: dark ? "dark" : "light",
            hasTouch: mobile,
            acceptDownloads: true,
          };
          const context = await browser.newContext(options);
          const noJsContext = await browser.newContext({
            ...options,
            javaScriptEnabled: false,
          });
          const state = {
            width,
            height,
            theme: options.colorScheme,
            shellLocale,
            outcome: "FAIL",
            interactions: [],
          };
          rendered.browser.push(state);
          try {
            for (const browserContext of [context, noJsContext])
              await browserContext.route("**/*", (request) =>
                request
                  .request()
                  .url()
                  .startsWith(url + "/")
                  ? request.continue()
                  : request.abort(),
              );
            const page = await context.newPage();
            const noJs = await noJsContext.newPage();
            const body = await visit(page, url, route, locale, shellLocale);
            const theme = await page.locator("html").getAttribute("data-theme");
            assert.equal(theme, options.colorScheme);
            assert.ok(
              await page.evaluate(
                () =>
                  document.documentElement.scrollWidth <= window.innerWidth + 1,
              ),
              "Page-wide horizontal overflow at " + route,
            );
            for (const image of representations.filter(
              ({ kind }) => kind === "image",
            )) {
              const locator = body.locator("img").nth(image.ordinal);
              await locator.scrollIntoViewIfNeeded();
              await locator.evaluate(async (element) => {
                await element.decode();
              });
              assert.equal(await locator.isVisible(), true);
              assert.ok(
                await locator.evaluate(
                  (element) =>
                    element.naturalWidth >= 48 && element.naturalHeight >= 32,
                ),
              );
            }
            const stem = prefix + "-" + width + "-" + options.colorScheme;
            await page.screenshot({ path: stem + ".png", fullPage: true });
            const resets = [];
            for (const [index, item] of interactions.entries()) {
              const test = {
                body,
                page,
                stem: stem + "-interaction-" + index,
                noJs,
                mobile,
                url,
                route,
                rendered,
              };
              if (item.kind === "details") await verifyDetails(item, test);
              else
                resets.push({
                  ...item,
                  initial: await verifyIsland(item, test),
                });
              state.interactions.push({
                kind: item.kind,
                section: item.section,
                result: "PASS",
              });
            }
            if (interactions.length) {
              await page.reload();
              for (const { ordinal, kind, initial } of resets) {
                const widget = body
                  .locator(".learning-interactive")
                  .nth(ordinal);
                await widget.scrollIntoViewIfNeeded();
                if (kind === "StepFlow") {
                  const live = widget.locator('[aria-live="polite"]');
                  await live.waitFor();
                  assert.equal(await live.innerText(), initial);
                } else {
                  const slider = widget.getByRole("slider");
                  await slider.waitFor();
                  assert.equal(await slider.inputValue(), initial);
                }
              }
              for (const item of interactions.filter(
                ({ kind }) => kind === "details",
              ))
                assert.equal(
                  await body
                    .locator("details")
                    .nth(item.ordinal)
                    .getAttribute("open"),
                  null,
                );
            }
            if (!mobile && unit.summary && !unit.pdf) {
              const pdf = page.locator("lesson-pdf-download");
              assert.equal(
                await pdf.getAttribute("data-resource"),
                unit.summaryResource,
                "Lesson PDF resource must match exact selected Summary locale and version.",
              );
              const button = pdf.locator("button");
              assert.equal(
                await button.count(),
                1,
                "Selected Summary has no PDF control at " + route,
              );
              const [download] = await Promise.all([
                page.waitForEvent("download", { timeout: 20000 }),
                button.click(),
              ]);
              const save = prefix + ".pdf";
              await download.saveAs(save);
              const bytes = await readFile(save);
              assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
              unit.pdf = {
                result: "DOWNLOADED",
                file: save.slice(output.length + 1),
                sha256: sha256(bytes),
              };
            }
            state.outcome = "PASS";
          } catch (error) {
            state.error = error.message;
            unit.issues.push(
              `CP-QG08: ${route} at ${width}px ${options.colorScheme}: ${error.message}`,
            );
          } finally {
            await context.close();
            await noJsContext.close();
          }
        }
      }
    }
  } finally {
    await browser.close();
  }
}
