import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { chromium } from "playwright";
import { sha256 } from "./scope.mjs";
import {
  learnerStateBindings,
  learnerTextLimitation,
  requiresCentralP27,
  requiresLearnerText,
} from "./artifact.mjs";
import { representationSelectors } from "./inspect.mjs";
import {
  assertRuntimeFamilyOwners,
  capturedLessonId,
  descriptorsAtWidth,
  familyDescriptors,
  familyIdentity,
  isF04Kind,
  lessonProfile,
  mandatoryWidths,
  nativeSelector,
  primaryCapture,
  validFamilyProof,
} from "./f04-family-contract.mjs";
import { checkExplorerDefault, verifyExplorer } from "./explorer-proof.mjs";
import {
  checkDecisionTableDefault,
  verifyDecisionTable,
} from "./decision-table-proof.mjs";
import {
  checkStateTransitionDefault,
  verifyStateTransition,
} from "./state-transition-proof.mjs";
import { checkCoverageDefault, verifyCoverage } from "./coverage-proof.mjs";
import {
  checkDecisionDefault,
  isDecisionKind,
  verifyDecision,
} from "./decision-proof.mjs";
import { t } from "../../../src/i18n/messages.ts";
import {
  captureOverview,
  captureCentralP27,
  captureExpandedDisclosure,
  captureTopPage,
  expectedTimestampHeaders,
  measureReflow,
  overviewFallback,
  isolate,
  proof,
  reflow320,
  resetPageTop,
  verifyDisclosureKeyboard,
  viewports,
  visibleLearnerText,
} from "./preview.mjs";

const bodySelector = ".lesson-body.learning-content";

async function visit(page, url, route, contentLocale, shellLocale, rendered) {
  const response = await page.goto(url + route, { waitUntil: "load" });
  assert.equal(response?.status(), 200, route);
  assert.equal(response.url(), url + route);
  const html = page.locator("html");
  assert.equal(await html.getAttribute("lang"), shellLocale);
  const body = page.locator(bodySelector);
  assert.equal(await body.count(), 1);
  assert.equal(await body.getAttribute("lang"), contentLocale);
  if (rendered) await assertRuntimeFamilyOwners(body, rendered.interactions);
  return body;
}

async function perceivable(locator) {
  return (
    (await locator.isVisible()) &&
    locator.evaluate((element) => {
      const { width, height } = element.getBoundingClientRect();
      if (width <= 1 || height <= 1) return false;
      let opacity = 1;
      for (let node = element; node; node = node.parentElement) {
        if (
          node.hidden ||
          node.inert ||
          node.getAttribute("aria-hidden") === "true"
        )
          return false;
        opacity *= Number(getComputedStyle(node).opacity);
      }
      return opacity > 0.01;
    })
  );
}

export async function verifyRepresentations(
  body,
  representations,
  interactions = [],
) {
  for (const item of representations) {
    const selector = representationSelectors[item.kind];
    if (!selector) continue; // Registered islands are exercised separately.
    const locator = body
      .locator(nativeSelector(selector, interactions))
      .nth(item.ordinal);
    assert.ok(
      await perceivable(locator),
      `${item.kind} is not perceivable in ${item.section}.`,
    );
    if (item.kind !== "image") continue;
    await locator.scrollIntoViewIfNeeded();
    await locator.evaluate(async (element) => {
      await element.decode();
    });
    assert.ok(
      await locator.evaluate((image) => {
        if (image.naturalWidth < 48 || image.naturalHeight < 32) return false;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 16;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return false;
        ctx.drawImage(image, 0, 0, 16, 16);
        const pixels = ctx.getImageData(0, 0, 16, 16).data;
        return pixels.some((channel, index) => channel !== pixels[index % 4]);
      }),
      "Representation is an empty, flat, or undersized image.",
    );
  }
}

async function revealAncestors(body, ids, mobile = false, interactions = []) {
  for (const ordinal of ids ?? []) {
    const disclosure = body
      .locator(nativeSelector("details", interactions))
      .nth(ordinal);
    if ((await disclosure.getAttribute("open")) !== null) continue;
    const summary = disclosure.locator(":scope > summary");
    if (mobile) await summary.tap();
    else await summary.click();
  }
}

async function revealedFeedback(card) {
  return card.evaluate((details) => {
    if (!details.open) return "";
    const { ownerDocument } = details;
    const walker = ownerDocument.createTreeWalker(
      details,
      NodeFilter.SHOW_TEXT,
    );
    const range = ownerDocument.createRange();
    const parts = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent.trim();
      const parent = node.parentElement;
      if (
        !text ||
        !parent ||
        parent.closest(
          "summary,script,style,template,noscript,details:not([open]),[hidden],[inert],[aria-hidden='true']",
        ) ||
        getComputedStyle(parent).visibility !== "visible"
      )
        continue;
      // The enclosing answer may be visible while all of its actual text
      // is inside an opacity-zero child. Measure each text range instead.
      let opacity = 1;
      for (let element = parent; element; element = element.parentElement)
        opacity *= Number(getComputedStyle(element).opacity);
      if (opacity <= 0.01) continue;
      range.selectNodeContents(node);
      if (
        Array.from(range.getClientRects()).some(
          ({ width, height }) => width > 0 && height > 0,
        )
      )
        parts.push(text);
    }
    return parts.join(" ");
  });
}

async function verifyDetails(item, context) {
  const { body, page, stem, mobile, noJs, url, route, rendered } = context;
  await assertRuntimeFamilyOwners(body, rendered.interactions);
  const detailsSelector = nativeSelector("details", rendered.interactions);
  const card = body.locator(detailsSelector).nth(item.ordinal);
  const summary = card.locator(":scope > summary");
  await revealAncestors(body, item.revealBy, mobile, rendered.interactions);
  assert.equal(await perceivable(summary), true);
  assert.equal(await card.getAttribute("open"), null);
  assert.equal(await card.isEnabled(), true);
  assert.equal(await revealedFeedback(card), "");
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
  const withScripts = /\p{L}|\p{N}/u.test(await revealedFeedback(card));
  const noScriptBody = await visit(
    noJs,
    url,
    route,
    rendered.locale,
    rendered.shellLocale,
    rendered,
  );
  await revealAncestors(
    noScriptBody,
    item.revealBy,
    false,
    rendered.interactions,
  );
  const noScriptCard = noScriptBody.locator(detailsSelector).nth(item.ordinal);
  const noScriptSummary = noScriptCard.locator(":scope > summary");
  assert.equal(
    await noScriptSummary.innerText(),
    await summary.innerText(),
    "Native disclosure resolves differently with and without hydration.",
  );
  await noScriptSummary.click();
  assert.notEqual(await noScriptCard.getAttribute("open"), null);
  const withoutScripts = /\p{L}|\p{N}/u.test(
    await revealedFeedback(noScriptCard),
  );
  assert.ok(
    withScripts && withoutScripts,
    `Revealed feedback is visually hidden or absent (with scripts=${withScripts}, without scripts=${withoutScripts}).`,
  );

  await verifyRepresentations(
    body,
    rendered.representations.filter(
      ({ revealBy }) => revealBy?.at(-1) === item.ordinal,
    ),
    rendered.interactions,
  );
  if (context.recordFeedback) await context.recordFeedback(card);
  const capture = await captureExpandedDisclosure(
    page,
    card,
    stem + "-revealed.png",
  );
  if (mobile) await summary.tap();
  else await page.keyboard.press("Space");
  assert.equal(await card.getAttribute("open"), null);
  return capture;
}

async function verifyIsland(item, context) {
  const { body, page, stem, noJs, url, route, rendered, mobile } = context;
  await assertRuntimeFamilyOwners(body, rendered.interactions);
  const card = body.locator(".learning-interactive").nth(item.ordinal);
  await revealAncestors(body, item.revealBy, mobile, rendered.interactions);
  const noScriptBody = await visit(
    noJs,
    url,
    route,
    rendered.locale,
    rendered.shellLocale,
    rendered,
  );
  await revealAncestors(
    noScriptBody,
    item.revealBy,
    false,
    rendered.interactions,
  );
  const fallback = noScriptBody
    .locator(".learning-interactive")
    .nth(item.ordinal);
  assert.ok(await perceivable(fallback));
  assert.ok(await perceivable(card));
  if (isF04Kind(item.kind)) {
    const familyContext = {
      ...context,
      item,
      canonical: context.canonical === true,
    };
    const result = await familyVerifier[item.kind](
      card,
      fallback,
      familyContext,
    );
    const f04Proof = {
      proofVersion: 1,
      identity: familyIdentity(item, context.index, rendered),
      ...result,
    };
    return { f04Proof, capture: primaryCapture(f04Proof) };
  }
  await card.scrollIntoViewIfNeeded();
  if (isDecisionKind(item.kind))
    return verifyDecision(item, card, fallback, { stem, mobile });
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
    const screenshot = stem + "-next.png";
    await card.screenshot({ path: screenshot });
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
    return { initial, capture: await proof(screenshot) };
  } else {
    assert.equal(item.kind, "RangeSimulator");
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
    const screenshot = stem + "-above-capacity.png";
    await card.screenshot({ path: screenshot });
    await card.getByRole("button").click();
    assert.equal(await slider.inputValue(), initial);
    await slider.focus();
    await page.keyboard.press(
      initial === (await slider.getAttribute("max")) ? "Home" : "End",
    );
    assert.notEqual(await slider.inputValue(), initial);
    return { initial, capture: await proof(screenshot) };
  }
}

const familyVerifier = {
  PartitionBoundaryExplorer: verifyExplorer,
  DecisionTableBuilder: verifyDecisionTable,
  StateTransitionSimulator: verifyStateTransition,
  CodeCoverageVisualizer: verifyCoverage,
};
const familyDefault = {
  PartitionBoundaryExplorer: checkExplorerDefault,
  DecisionTableBuilder: checkDecisionTableDefault,
  StateTransitionSimulator: checkStateTransitionDefault,
  CodeCoverageVisualizer: checkCoverageDefault,
};
async function captureFamilyWidths(
  browser,
  url,
  unit,
  rendered,
  prefix,
  descriptors,
  canonical,
) {
  const plan = mandatoryWidths(descriptors, unit.status);
  if (!plan.length) return;
  rendered.f04Widths = [];
  for (const [width, height, theme] of plan) {
    const mobile = width < 1024;
    const options = {
      viewport: { width, height },
      colorScheme: theme,
      hasTouch: mobile,
    };
    const context = await browser.newContext(options);
    const noJsContext = await browser.newContext({
      ...options,
      javaScriptEnabled: false,
    });
    const state = {
      width,
      height,
      theme,
      shellLocale: rendered.shellLocale,
      outcome: "FAIL",
      interactions: [],
    };
    rendered.f04Widths.push(state);
    try {
      await isolate(context, url);
      await isolate(noJsContext, url);
      const page = await context.newPage(),
        noJs = await noJsContext.newPage();
      const { route, locale, shellLocale } = rendered;
      const body = await visit(page, url, route, locale, shellLocale, rendered);
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        theme,
      );
      state.reflow = await measureReflow(
        body,
        width,
        null,
        nativeSelector("details", rendered.interactions),
      );
      await verifyRepresentations(
        body,
        rendered.representations.filter(({ revealBy }) => !revealBy?.length),
        rendered.interactions,
      );
      const requested = descriptorsAtWidth(descriptors, width);
      for (const { item, index } of requested) {
        const observed = await verifyIsland(item, {
          body,
          page,
          noJs,
          url,
          route,
          rendered,
          mobile,
          width,
          height,
          theme,
          index,
          canonical,
          stem: prefix + "-" + width + "-" + theme + "-interaction-" + index,
        });
        state.interactions.push({
          index,
          kind: item.kind,
          f04Proof: observed.f04Proof,
        });
      }
      await page.reload();
      await assertRuntimeFamilyOwners(body, rendered.interactions);
      for (const [position, { item, index }] of requested.entries()) {
        await revealAncestors(
          body,
          item.revealBy,
          mobile,
          rendered.interactions,
        );
        const widget = body.locator(".learning-interactive").nth(item.ordinal);
        const witness = state.interactions[position];
        assert.equal(witness.index, index);
        witness.f04Proof.observed.reload = await familyDefault[item.kind](
          widget,
          item,
          mobile,
        );
        assert.ok(
          validFamilyProof(
            witness.f04Proof,
            { item, index },
            rendered,
            width,
            basename(prefix) +
              "-" +
              width +
              "-" +
              theme +
              "-interaction-" +
              index,
            canonical,
          ),
          "Invalid produced F04 width evidence for " +
            item.family.blockId +
            " at " +
            width +
            "px.",
        );
      }
      state.outcome = "PASS";
    } catch (error) {
      state.error = error.message;
      unit.issues.push(
        "CP-QG08: " +
          rendered.route +
          " at required F04 " +
          width +
          "px " +
          theme +
          ": " +
          error.message,
      );
    } finally {
      await context.close();
      await noJsContext.close();
    }
  }
}

async function captureNarrow(browser, url, unit, rendered, prefix) {
  const { route, locale, shellLocale, representations, interactions } =
    rendered;
  const width = 320,
    height = 844,
    theme = "dark";
  const state = { width, height, theme, outcome: "FAIL" };
  rendered.preview320 = state;
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: theme,
    hasTouch: true,
  });
  let noJsContext;
  try {
    await isolate(context, url);
    const page = await context.newPage();
    const body = await visit(
      page,
      url,
      route,
      locale,
      shellLocale,
      unit.mode === "lesson" ? rendered : undefined,
    );
    assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
    await verifyRepresentations(
      body,
      representations.filter(({ revealBy }) => !revealBy?.length),
      interactions,
    );
    state.reflow = await reflow320(
      body,
      null,
      nativeSelector("details", interactions),
    );
    if (requiresCentralP27(unit, rendered))
      state.centralP27 = await captureCentralP27(
        page,
        body,
        prefix + "-320-dark-central-p27.png",
      );
    const item = interactions.find(
      ({ kind, revealBy }) => kind === "details" && !revealBy?.length,
    );
    if (item) {
      await resetPageTop(page);
      state.keyboard = {};
      await verifyDisclosureKeyboard(
        page,
        body,
        item.ordinal,
        prefix + "-320-dark",
        state.keyboard,
        rendered.previewScope.timestampHeaders,
        nativeSelector("details", interactions),
      );
    } else {
      assert.equal(
        rendered.previewScope.timestampHeaders.length,
        0,
        "Source disclosure timing headers have no rendered keyboard target.",
      );
      state.keyboard = {
        notApplicable: "No top-level native disclosure in this lesson.",
      };
    }
    const decisions = interactions
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => isDecisionKind(item.kind));
    if (decisions.length) {
      noJsContext = await browser.newContext({
        viewport: { width, height },
        colorScheme: theme,
        javaScriptEnabled: false,
      });
      await isolate(noJsContext, url);
      const noJs = await noJsContext.newPage();
      state.decisions = [];
      for (const { item, index } of decisions) {
        const { steps } = await verifyIsland(item, {
          body,
          page,
          noJs,
          url,
          route,
          rendered,
          mobile: false,
          stem: prefix + "-320-dark-interaction-" + index,
        });
        state.decisions.push({ index, kind: item.kind, steps });
      }
    }
    state.outcome = "PASS";
  } catch (error) {
    state.error = error.message;
    unit.issues.push(`CP-QG08: ${route} at 320px dark: ${error.message}`);
  } finally {
    await noJsContext?.close();
    await context.close();
  }
}

async function captureIntermediate(browser, url, unit, rendered, prefix) {
  const { route, locale, shellLocale } = rendered;
  rendered.previewWidths = [];
  for (const width of [768, 1024]) {
    const height = 900;
    const theme = "light";
    const mobile = width < 1024;
    const state = { width, height, theme, outcome: "FAIL" };
    rendered.previewWidths.push(state);
    const context = await browser.newContext({
      viewport: { width, height },
      colorScheme: theme,
      reducedMotion: "reduce",
    });
    try {
      await isolate(context, url);
      const page = await context.newPage();
      const body = await visit(
        page,
        url,
        route,
        locale,
        shellLocale,
        unit.mode === "lesson" ? rendered : undefined,
      );
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        theme,
      );
      await resetPageTop(page);
      state.reflow = await measureReflow(
        body,
        width,
        null,
        nativeSelector("details", rendered.interactions),
      );
      const drawer = page.getByRole("dialog", {
        name: t("drawerTitle", shellLocale),
      });
      const opener = page.locator(".content-toolbar [data-open-menu]");
      const dock = page.locator("[data-sidebar-dock] #starlight__sidebar");
      const screenshot = prefix + "-" + width + "-" + theme + "-layout.png";
      assert.equal(await drawer.count(), 0, "Drawer must start closed.");
      if (mobile) {
        assert.equal(await dock.isVisible(), false);
        await opener.click();
        await drawer.waitFor();
        assert.ok(await drawer.evaluate((dialog) => dialog.matches(":modal")));
        const bounds = await drawer.boundingBox();
        assert.ok(
          bounds &&
            bounds.x >= -1 &&
            bounds.y >= -1 &&
            bounds.width > 0 &&
            bounds.x + bounds.width < width &&
            bounds.y + bounds.height <= height + 1,
          "Open drawer is outside its viewport.",
        );
        assert.ok(await drawer.locator("#starlight__sidebar").isVisible());
        assert.ok(
          await drawer
            .getByRole("button", { name: t("closeMenu", shellLocale) })
            .evaluate((button) => button === document.activeElement),
        );
        await page.screenshot({ path: screenshot });
        await page.keyboard.press("Escape");
        await drawer.waitFor({ state: "hidden" });
        const restored = await page.waitForFunction(() =>
          document.activeElement?.matches(".content-toolbar [data-open-menu]"),
        );
        await restored.dispose();
        state.layout = { kind: "drawer", bounds, escapeRestoresFocus: true };
      } else {
        assert.equal(await opener.isVisible(), false);
        assert.ok(await dock.isVisible());
        const bounds = await dock.boundingBox();
        assert.ok(
          bounds &&
            bounds.x >= -1 &&
            bounds.width > 0 &&
            bounds.x + bounds.width <= state.reflow.lesson.left + 1,
          "Docked navigation overlaps the teaching content.",
        );
        await page.screenshot({ path: screenshot });
        state.layout = { kind: "desktop-dock", bounds };
      }
      state.capture = await proof(screenshot);
      state.outcome = "PASS";
    } catch (error) {
      state.error = error.message;
      unit.issues.push(`CP-QG08: ${route} at ${width}px: ${error.message}`);
    } finally {
      await context.close();
    }
  }
}

export async function capture(
  url,
  report,
  output,
  overviews = [],
  lessonSources = new Map(),
) {
  const witnessedShells = new Set();
  for (const unit of report.units)
    for (const rendered of unit.rendered) {
      const overview = overviews.find(({ lessons }) =>
        lessons.some(({ path }) => path === rendered.route),
      );
      if (!overview) continue;
      const source = lessonSources.get(unit.key);
      assert.equal(
        typeof source,
        "string",
        "Missing exact lesson source for supplemental preview scope.",
      );
      const intermediate =
        overview.status === "published" &&
        !witnessedShells.has(rendered.shellLocale);
      if (intermediate) witnessedShells.add(rendered.shellLocale);
      rendered.previewScope = {
        ...(intermediate ? { intermediate } : {}),
        overview,
        timestampHeaders: expectedTimestampHeaders(source),
        fallbackLabel: overviewFallback(overview),
      };
    }
  const browser = await chromium.launch();
  const downloads = new Map();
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
        let descriptors, canonical;
        try {
          const lessonId = capturedLessonId(unit, rendered);
          descriptors = familyDescriptors(lessonId, interactions, unit.mode);
          canonical = Boolean(lessonProfile(lessonId));
        } catch (error) {
          unit.issues.push("CP-QG04/10: " + route + ": " + error.message);
          continue;
        }
        for (const [width, height, theme] of viewports) {
          const mobile = width < 500;
          const options = {
            viewport: { width, height },
            colorScheme: theme,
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
              await isolate(browserContext, url);
            const page = await context.newPage();
            const noJs = await noJsContext.newPage();
            const body = await visit(
              page,
              url,
              route,
              locale,
              shellLocale,
              unit.mode === "lesson" ? rendered : undefined,
            );
            const theme = await page.locator("html").getAttribute("data-theme");
            assert.equal(theme, options.colorScheme);
            assert.ok(
              await page.evaluate(
                () =>
                  document.documentElement.scrollWidth <= window.innerWidth + 1,
              ),
              "Page-wide horizontal overflow at " + route,
            );
            await verifyRepresentations(
              body,
              representations.filter(({ revealBy }) => !revealBy?.length),
              interactions,
            );
            const stem = prefix + "-" + width + "-" + options.colorScheme;
            const learnerStates =
              width === 1440 && requiresLearnerText(unit, rendered)
                ? [
                    {
                      id: "default",
                      text: await visibleLearnerText(
                        body,
                        false,
                        [],
                        nativeSelector("details", interactions),
                      ),
                    },
                  ]
                : null;
            Object.assign(state, await captureTopPage(page, stem + ".png"));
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
                index,
                width,
                height,
                theme,
                canonical,
              };
              if (learnerStates) {
                assert.equal(
                  item.kind,
                  "details",
                  "Learner text witness requires native disclosure states.",
                );
                test.recordFeedback = async (card) => {
                  learnerStates.push({
                    id: "details:" + item.ordinal,
                    text: await visibleLearnerText(
                      card,
                      true,
                      item.revealBy ?? [],
                      nativeSelector("details", interactions),
                    ),
                  });
                };
              }
              let capture;
              let decisionSteps;
              let f04Proof;
              if (item.kind === "details")
                capture = await verifyDetails(item, test);
              else {
                const observed = await verifyIsland(item, test);
                capture = observed.capture;
                decisionSteps = observed.steps;
                f04Proof = observed.f04Proof;
                resets.push({
                  ...item,
                  index,
                  initial: observed.initial,
                  f04Proof,
                });
              }
              state.interactions.push({
                kind: item.kind,
                section: item.section,
                result: "PASS",
                capture,
                ...(decisionSteps ? { steps: decisionSteps } : {}),
                ...(f04Proof ? { f04Proof } : {}),
              });
            }
            if (interactions.length) {
              await page.reload();
              await assertRuntimeFamilyOwners(body, interactions);
              for (const item of interactions.filter(
                ({ kind, revealBy }) => kind === "details" && !revealBy?.length,
              ))
                assert.equal(
                  await body
                    .locator(nativeSelector("details", interactions))
                    .nth(item.ordinal)
                    .getAttribute("open"),
                  null,
                );
              for (const item of resets) {
                const { ordinal, kind, index, initial, revealBy, f04Proof } =
                  item;
                await revealAncestors(body, revealBy, mobile, interactions);
                const widget = body
                  .locator(".learning-interactive")
                  .nth(ordinal);
                await widget.scrollIntoViewIfNeeded();
                if (isF04Kind(kind)) {
                  f04Proof.observed.reload = await familyDefault[kind](
                    widget,
                    item,
                    mobile,
                  );
                  assert.ok(
                    validFamilyProof(
                      f04Proof,
                      { item, index },
                      rendered,
                      width,
                      basename(stem) + "-interaction-" + index,
                      canonical,
                    ),
                    "Invalid produced F04 regular evidence for " +
                      item.family.blockId +
                      " at " +
                      width +
                      "px.",
                  );
                } else if (isDecisionKind(kind)) {
                  await checkDecisionDefault(widget, initial);
                } else if (kind === "StepFlow") {
                  const live = widget.locator('[aria-live="polite"]');
                  await live.waitFor();
                  assert.equal(await live.innerText(), initial);
                } else {
                  const slider = widget.getByRole("slider");
                  await slider.waitFor();
                  assert.equal(await slider.inputValue(), initial);
                }
              }
            }
            if (!mobile && unit.summary) {
              const pdf = page.locator("lesson-pdf-download");
              assert.equal(
                await pdf.getAttribute("data-resource"),
                unit.summaryResource,
                "Lesson PDF resource must match exact selected Summary locale and version.",
              );
              const label = t(
                shellLocale === "en" && unit.summaryResource.includes("/vi-v")
                  ? "lessonPdfDownloadVI"
                  : "lessonPdfDownload",
                shellLocale,
              );
              const button = pdf.getByRole("button", {
                name: label,
                exact: true,
              });
              assert.equal(
                await button.count(),
                1,
                "Incorrect PDF label or fallback explanation.",
              );
              assert.equal(await button.isEnabled(), true);
              if (!downloads.has(unit.summaryResource)) {
                const [download] = await Promise.all([
                  page.waitForEvent("download", { timeout: 20000 }),
                  button.click(),
                ]);
                const save = prefix + ".pdf";
                await download.saveAs(save);
                const bytes = await readFile(save);
                assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
                const payload = await page.request.get(
                  url + unit.summaryResource,
                );
                assert.equal(payload.status(), 200);
                downloads.set(unit.summaryResource, {
                  result: "DOWNLOADED",
                  file: basename(save),
                  sha256: sha256(bytes),
                  resourceSha256: sha256(await payload.body()),
                });
              }
              unit.pdf = downloads.get(unit.summaryResource);
              rendered.pdf = {
                resource: unit.summaryResource,
                resourceSha256: unit.pdf.resourceSha256,
              };
            }
            if (learnerStates) {
              const states = learnerStateBindings(
                unit,
                rendered,
                state,
                routeIndex,
              );
              assert.deepEqual(
                learnerStates.map(({ id }) => id),
                states.map(({ id }) => id),
              );
              assert.ok(
                learnerStates.every(({ text }) => /\p{L}|\p{N}/u.test(text)),
              );
              const bytes = Buffer.from(
                JSON.stringify({
                  limitation: learnerTextLimitation,
                  states: learnerStates,
                }) + "\n",
              );
              assert.ok(
                bytes.length <= 256 * 1024,
                "Learner text witness too large.",
              );
              const file = prefix + "-learner.json";
              await writeFile(file, bytes);
              rendered.learnerText = {
                file: basename(file),
                sha256: sha256(bytes),
                bytes: bytes.length,
                route,
                renderSha256: rendered.sha256,
                locale,
                shellLocale,
                width,
                height,
                theme,
                states,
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
        await captureFamilyWidths(
          browser,
          url,
          unit,
          rendered,
          prefix,
          descriptors,
          canonical,
        );
        if (rendered.previewScope)
          await captureNarrow(browser, url, unit, rendered, prefix);
        if (rendered.previewScope?.intermediate)
          await captureIntermediate(browser, url, unit, rendered, prefix);
      }
    }
    for (const overview of overviews) {
      const result = { ...overview, browser: [] };
      report.overviews.push(result);
      await captureOverview(browser, url, overview, output, result);
    }
  } finally {
    await browser.close();
  }
}
