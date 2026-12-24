import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { sha256 } from "./scope.mjs";
import { validOverviewIndexing, validTop, validReflow } from "./artifact.mjs";
import { t } from "../../../src/i18n/messages.ts";

export const viewports = [
  [1440, 900, "light"],
  [390, 844, "dark"],
];

export async function proof(path) {
  return { file: basename(path), sha256: sha256(await readFile(path)) };
}

export async function resetPageTop(page) {
  const top = await page.evaluate(async () => {
    await document.fonts.ready;
    const beforeY = window.scrollY;
    window.scrollTo({ left: 0, top: 0, behavior: "instant" });
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    const header = document.querySelector(".shell-header");
    return {
      beforeY,
      x: window.scrollX,
      y: window.scrollY,
      headerTop: header?.getBoundingClientRect().top,
      headerHeight: header?.getBoundingClientRect().height,
    };
  });
  assert.ok(
    validTop(top),
    "Full-page capture did not start at the page top with the header in place.",
  );
  return top;
}

export async function captureTopPage(page, path) {
  const top = await resetPageTop(page);
  await page.screenshot({ path, fullPage: true });
  return { fullPage: await proof(path), top };
}

export async function captureExpandedDisclosure(page, card, path) {
  await resetPageTop(page);
  const { rect, documentWidth, documentHeight, open, positive } =
    await card.evaluate((element) => {
      const { left, top, right, bottom, width, height } =
        element.getBoundingClientRect();
      const x = Math.floor(left + window.scrollX);
      const y = Math.floor(top + window.scrollY);
      return {
        open: element.localName === "details" && element.open,
        positive: width > 0 && height > 0,
        rect: {
          x,
          y,
          width: Math.ceil(right + window.scrollX) - x,
          height: Math.ceil(bottom + window.scrollY) - y,
        },
        documentWidth: Math.max(
          document.documentElement.scrollWidth,
          document.documentElement.offsetWidth,
          document.documentElement.clientWidth,
          document.body.scrollWidth,
          document.body.offsetWidth,
          document.body.clientWidth,
        ),
        documentHeight: Math.max(
          document.documentElement.scrollHeight,
          document.documentElement.offsetHeight,
          document.documentElement.clientHeight,
          document.body.scrollHeight,
          document.body.offsetHeight,
          document.body.clientHeight,
        ),
      };
    });
  assert.ok(open, "Capture requires the actual open disclosure.");
  assert.ok(
    positive &&
      Object.values(rect).every(Number.isSafeInteger) &&
      rect.x >= 0 &&
      rect.y >= 0 &&
      rect.width > 0 &&
      rect.height > 0 &&
      rect.x + rect.width <= documentWidth &&
      rect.y + rect.height <= documentHeight,
    "Disclosure capture bounds must fit the full document.",
  );
  const png = await page.screenshot({
    path,
    fullPage: true,
    clip: rect,
    scale: "css",
  });
  assert.ok(
    png.length >= 24 &&
      png.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" &&
      png.toString("ascii", 12, 16) === "IHDR" &&
      png.readUInt32BE(16) === rect.width &&
      png.readUInt32BE(20) === rect.height,
    "Disclosure PNG dimensions must match its full document bounds.",
  );
  return { ...(await proof(path)), clip: rect };
}

export async function isolate(context, url) {
  await context.route("**/*", (route) =>
    route
      .request()
      .url()
      .startsWith(url + "/")
      ? route.continue()
      : route.abort(),
  );
}

export function expectedTimestampHeaders(source) {
  const disclosure =
    source.match(/<details\b[^>]*>([\s\S]*?)<\/details>/iu)?.[1] ?? "";
  const header =
    /^[ \t]*(?:\*\*|<p><strong>)((?:[01]\d|2[0-3]):[0-5]\d(?:[ \t]+[^*<>\r\n]+)?)(?:\*\*|<\/strong><\/p>)[ \t]*$/gmu;
  return [...disclosure.matchAll(header)].map(([, label]) => ({
    label: label.trim(),
    token: label.slice(0, 5),
  }));
}

export function overviewFallback(overview) {
  return overview.locale === overview.shellLocale
    ? null
    : t("learningInVietnamese", overview.shellLocale);
}

export async function captureOverview(browser, url, expected, output, result) {
  const { id, path, title, locale, shellLocale, lessons } = expected;
  for (const [width, height, theme] of viewports) {
    const state = { width, height, theme, outcome: "FAIL" };
    result.browser.push(state);
    const context = await browser.newContext({
      viewport: { width, height },
      colorScheme: theme,
      hasTouch: width < 500,
    });
    try {
      await isolate(context, url);
      const page = await context.newPage();
      const response = await page.goto(url + path, { waitUntil: "load" });
      assert.equal(response?.status(), 200);
      assert.equal(response.url(), url + path);
      assert.equal(
        await page.locator("html").getAttribute("lang"),
        shellLocale,
      );
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        theme,
      );
      const robotsMeta = page.locator('meta[name="robots"]');
      assert.ok(
        (await robotsMeta.count()) <= 1,
        "Ambiguous Overview robots policy.",
      );
      const robots = (await robotsMeta.count())
        ? await robotsMeta.getAttribute("content")
        : null;
      const draftMarkers = await page.locator("[data-content-draft]").count();
      assert.ok(
        validOverviewIndexing(expected, { robots, draftMarkers }),
        "Overview build did not honor its exact publication/locale policy.",
      );
      const overview = page.locator(".learning-overview");
      const heading = overview.getByRole("heading", {
        level: 1,
        name: title,
        exact: true,
      });
      assert.equal(await heading.isVisible(), true);
      assert.equal(
        await overview.locator(".overview-body").getAttribute("lang"),
        locale,
      );
      assert.equal(await heading.getAttribute("lang"), locale);
      const fallback = overview.locator(".lesson-fallback");
      const expectedFallback = overviewFallback(expected);
      let fallbackLabel = null;
      if (expectedFallback === null) assert.equal(await fallback.count(), 0);
      else {
        assert.equal(await fallback.isVisible(), true);
        fallbackLabel = (await fallback.innerText()).trim();
        assert.equal(fallbackLabel, expectedFallback);
      }
      const list = overview
        .locator("section")
        .filter({ has: page.locator("#module-lesson-list") });
      const links = list.getByRole("link");
      assert.ok(
        lessons.length > 0,
        "Module Overview has no expected canonical lessons.",
      );
      assert.equal(await links.count(), lessons.length);
      const observed = [];
      for (const [index, lesson] of lessons.entries()) {
        const link = links.nth(index);
        assert.equal(await link.isVisible(), true);
        const path = await link.getAttribute("href");
        const title = await link.getAttribute("aria-label");
        assert.deepEqual({ path, title }, lesson);
        const response = await page.request.get(url + path, {
          maxRedirects: 0,
        });
        assert.equal(response.url(), url + path);
        assert.equal(response.status(), 200);
        observed.push({
          path,
          title,
          status: response.status(),
          responsePath: new URL(response.url()).pathname,
        });
        await response.dispose();
      }
      Object.assign(state, {
        title: (await heading.innerText()).trim(),
        robots,
        draftMarkers,
        locale: await overview.locator(".overview-body").getAttribute("lang"),
        shellLocale: await page.locator("html").getAttribute("lang"),
        fallbackLabel,
        status: response.status(),
        responsePath: new URL(response.url()).pathname,
        links: observed,
        reflow: await measureReflow(overview, width),
        responseSha256: sha256(await response.body()),
        ...(await captureTopPage(
          page,
          join(output, `${id}-overview-${shellLocale}-${width}-${theme}.png`),
        )),
        outcome: "PASS",
      });
    } catch (error) {
      state.error = error.message;
    } finally {
      await context.close();
    }
  }
}

export async function measureReflow(body, width, cardOrdinal = null) {
  const measured = await body.evaluate(async (article, ordinal) => {
    await document.fonts.ready;
    const bounds = (element) => {
      const { left, right, width } = element.getBoundingClientRect();
      return {
        left,
        right,
        width,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      };
    };
    const visible = (element) =>
      element.getClientRects().length > 0 &&
      !element.closest("details:not([open])") &&
      getComputedStyle(element).visibility === "visible";
    const card =
      ordinal === null ? null : article.querySelectorAll("details")[ordinal];
    return {
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      lesson: bounds(article),
      figures: [...article.querySelectorAll("figure")]
        .filter(visible)
        .map((figure) => {
          const image = figure.querySelector("img");
          return { ...bounds(figure), image: image ? bounds(image) : null };
        }),
      card: card?.open ? bounds(card) : null,
    };
  }, cardOrdinal);
  assert.ok(
    validReflow(measured, width, cardOrdinal !== null),
    width +
      "px overflow or clipped Figure/disclosure: " +
      JSON.stringify(measured),
  );
  return measured;
}

export async function reflow320(body, cardOrdinal = null) {
  return measureReflow(body, 320, cardOrdinal);
}

async function disclosureAX(client, ordinal, name, expanded) {
  const { root } = await client.send("DOM.getDocument");
  const { nodeIds } = await client.send("DOM.querySelectorAll", {
    nodeId: root.nodeId,
    selector: ".lesson-body.learning-content details",
  });
  const { node } = await client.send("DOM.describeNode", {
    nodeId: nodeIds[ordinal],
  });
  const { nodeId: summaryId } = await client.send("DOM.querySelector", {
    nodeId: nodeIds[ordinal],
    selector: ":scope > summary",
  });
  const { node: summary } = await client.send("DOM.describeNode", {
    nodeId: summaryId,
  });
  const { nodes } = await client.send("Accessibility.getFullAXTree");
  const card = nodes.find(
    ({ backendDOMNodeId }) => backendDOMNodeId === node.backendNodeId,
  );
  const control = nodes.find(
    ({ backendDOMNodeId, ignored }) =>
      !ignored && backendDOMNodeId === summary.backendNodeId,
  );
  assert.ok(
    card && control,
    "Native disclosure is missing from the Chromium AX tree.",
  );
  const role = control.role?.value;
  const actualName = control.name?.value;
  const actualExpanded = control.properties?.find(
    ({ name }) => name === "expanded",
  )?.value?.value;
  assert.ok(
    ["DisclosureTriangle", "DisclosureTriangleGrouped", "button"].includes(
      role,
    ),
    "Unexpected Chromium AX disclosure role: " + role,
  );
  assert.equal(actualName, name, "Chromium AX disclosure has the wrong name.");
  assert.equal(
    actualExpanded,
    expanded,
    "Chromium AX disclosure expanded state is incorrect.",
  );
  const byId = new Map(nodes.map((entry) => [entry.nodeId, entry]));
  const feedback = [];
  function visit(entry) {
    if (entry.nodeId === control.nodeId) return;
    if (
      !entry.ignored &&
      entry.role?.value === "StaticText" &&
      /\p{L}|\p{N}/u.test(entry.name?.value ?? "")
    )
      feedback.push(entry.name.value.trim());
    for (const id of entry.childIds ?? []) {
      const child = byId.get(id);
      if (child) visit(child);
    }
  }
  visit(card);
  assert.equal(
    feedback.length > 0,
    expanded,
    "Disclosure feedback visibility in the Chromium AX tree is incorrect.",
  );
  return { role, name: actualName, expanded: actualExpanded, feedback };
}

async function measureTimestamps(card) {
  return card.evaluate((details) => {
    const walker = document.createTreeWalker(details, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const observations = [];
    const headers = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (
        node.parentElement.closest(
          "summary, details:not([open]), [hidden], [inert], [aria-hidden='true']",
        )
      )
        continue;
      let opacity = 1;
      for (
        let element = node.parentElement;
        element;
        element = element.parentElement
      )
        opacity *= Number(getComputedStyle(element).opacity);
      const visible =
        getComputedStyle(node.parentElement).visibility === "visible" &&
        opacity > 0.01;
      for (const match of node.textContent.matchAll(
        /\b(?:[01]\d|2[0-3]):[0-5]\d\b/gu,
      )) {
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const rects = [...range.getClientRects()].filter(
          (rect) => rect.width && rect.height,
        );
        const [{ left, right, width } = {}] = rects;
        const observation = {
          token: match[0],
          rects: rects.length,
          left,
          right,
          width,
          intact:
            visible &&
            rects.length === 1 &&
            left >= 0 &&
            right <= window.innerWidth,
        };
        observations.push(observation);
        const strong = node.parentElement;
        if (
          match.index === 0 &&
          strong.tagName === "STRONG" &&
          strong.parentElement.tagName === "P" &&
          strong.parentElement.textContent.trim() === strong.textContent.trim()
        ) {
          headers.push({ ...observation, label: strong.textContent.trim() });
        }
      }
    }
    return { timestamps: observations, headers };
  });
}

export async function verifyDisclosureKeyboard(
  page,
  body,
  ordinal,
  stem,
  result,
  expectedHeaders,
) {
  const card = body.locator("details").nth(ordinal);
  const summary = card.locator(":scope > summary");
  const name = (await summary.innerText()).trim().replace(/\s+/gu, " ");
  const siblings = () =>
    card.evaluate((target) =>
      [...target.closest(".lesson-body").querySelectorAll("details")]
        .filter(
          (other) =>
            other !== target &&
            !other.contains(target) &&
            !target.contains(other),
        )
        .map((other) => other.open),
    );
  const active = () =>
    summary.evaluate((target) => target === document.activeElement);
  assert.ok(
    await page.evaluate(() => document.activeElement === document.body),
    "Keyboard witness must start from a fresh route.",
  );
  const before = await siblings();
  const client = await page.context().newCDPSession(page);
  try {
    await client.send("Accessibility.enable");
    let tabs = 0;
    while (!(await active())) {
      assert.ok(
        ++tabs <= 160,
        "Native disclosure was not reachable by sequential Tab.",
      );
      await page.keyboard.press("Tab");
    }
    const outline = await summary.evaluate((target) => {
      const { outlineWidth, outlineStyle, outlineColor } =
        getComputedStyle(target);
      const { left, right, top, bottom } = target.getBoundingClientRect();
      const hit = document.elementFromPoint(
        (left + right) / 2,
        (top + bottom) / 2,
      );
      return {
        focusVisible: target.matches(":focus-visible"),
        unobscured: target.contains(hit),
        outlineWidth,
        outlineStyle,
        outlineColor,
      };
    });
    Object.assign(result, {
      ordinal,
      name,
      tabs,
      outline,
      siblingCount: before.length,
    });
    assert.ok(
      tabs > 0 &&
        outline.focusVisible &&
        outline.unobscured &&
        parseFloat(outline.outlineWidth) > 0 &&
        !["none", "hidden"].includes(outline.outlineStyle) &&
        !["transparent", "rgba(0, 0, 0, 0)"].includes(outline.outlineColor),
      "Sequential Tab did not visibly outline the exact disclosure.",
    );
    const focusPath = stem + "-focus.png";
    await page.screenshot({ path: focusPath });
    result.focusCapture = await proof(focusPath);
    result.ax = {};
    result.ax.closed = await disclosureAX(client, ordinal, name, false);
    assert.equal(await card.getAttribute("open"), null);
    await page.keyboard.press("Enter");
    assert.notEqual(await card.getAttribute("open"), null);
    assert.equal(await active(), true);
    assert.deepEqual(await siblings(), before);
    result.ax.opened = await disclosureAX(client, ordinal, name, true);
    result.revealedReflow = await reflow320(body, ordinal);
    const { timestamps, headers } = await measureTimestamps(card);
    result.timestamps = timestamps;
    result.timestampHeaders = headers;
    if (timestamps.length > 0 || expectedHeaders.length > 0) {
      const revealedPath = stem + "-timestamp-feedback.png";
      await card.screenshot({ path: revealedPath });
      result.revealedCapture = await proof(revealedPath);
    }
    await page.keyboard.press("Space");
    assert.equal(await card.getAttribute("open"), null);
    assert.equal(await active(), true);
    assert.deepEqual(await siblings(), before);
    result.ax.reclosed = await disclosureAX(client, ordinal, name, false);
    await page.keyboard.press("Tab");
    const next = await page.evaluate(() => {
      const current = document.activeElement;
      return current && current !== document.body
        ? current.tagName.toLowerCase()
        : null;
    });
    assert.ok(
      next && !(await active()),
      "Tab did not leave the disclosure for the next focus target.",
    );
    await page.keyboard.press("Shift+Tab");
    assert.equal(await active(), true);
    assert.deepEqual(await siblings(), before);
    Object.assign(result, {
      next,
      siblingsUnchanged: true,
      focusRetainedOnEnterAndSpace: true,
      shiftTabRestored: true,
    });
    assert.ok(
      timestamps.every(({ intact }) => intact) &&
        headers.every(({ intact }) => intact),
      "Revealed timestamp wraps or overflows at 320px.",
    );
    assert.deepEqual(
      headers.map(({ token, label }) => ({ token, label })),
      expectedHeaders,
      "Rendered timing headers do not match the exact source disclosure.",
    );
  } finally {
    await client.detach();
  }
}
