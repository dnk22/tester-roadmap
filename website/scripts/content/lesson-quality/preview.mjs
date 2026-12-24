import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { sha256 } from "./scope.mjs";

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
    top.x === 0 &&
      top.y === 0 &&
      Math.abs(top.headerTop) < 1 &&
      top.headerHeight > 0,
    "Full-page capture did not start at the page top with the header in place.",
  );
  return top;
}

export async function captureTopPage(page, path) {
  const top = await resetPageTop(page);
  await page.screenshot({ path, fullPage: true });
  return { fullPage: await proof(path), top };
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
      assert.equal(await page.locator("[data-content-draft]").count(), 1);
      const robots = await page
        .locator('meta[name="robots"]')
        .getAttribute("content");
      assert.equal(robots, "noindex,nofollow");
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
        observed.push({ path, title });
      }
      Object.assign(state, {
        title: (await heading.innerText()).trim(),
        robots,
        links: observed,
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

export async function reflow320(body) {
  const measured = await body.evaluate(async (article) => {
    await document.fonts.ready;
    const bounds = ({ left, right, width }) => ({ left, right, width });
    const visible = (element) =>
      element.getClientRects().length > 0 &&
      !element.closest("details:not([open])") &&
      getComputedStyle(element).visibility === "visible";
    return {
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      lesson: bounds(article.getBoundingClientRect()),
      figures: [...article.querySelectorAll("figure")]
        .filter(visible)
        .map((figure) => {
          const image = figure.querySelector("img");
          return {
            ...bounds(figure.getBoundingClientRect()),
            image: image ? bounds(image.getBoundingClientRect()) : null,
          };
        }),
    };
  });
  const contained = ({ left, right, width }) =>
    left >= -1 && right <= measured.viewport + 1 && width > 0;
  assert.ok(
    measured.viewport === 320 &&
      measured.document <= 321 &&
      contained(measured.lesson) &&
      measured.figures.every(
        (figure) =>
          contained(figure) && (!figure.image || contained(figure.image)),
      ),
    "320px overflow or clipped Figure: " + JSON.stringify(measured),
  );
  return measured;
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
        observations.push({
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
        });
      }
    }
    return observations;
  });
}

export async function verifyDisclosureKeyboard(
  page,
  body,
  ordinal,
  stem,
  result,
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
    const timestamps = await measureTimestamps(card);
    result.timestamps = timestamps;
    if (timestamps.length) {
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
      timestamps.every(({ intact }) => intact),
      "Revealed timestamp wraps or overflows at 320px.",
    );
  } finally {
    await client.detach();
  }
}
