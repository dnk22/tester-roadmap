import assert from "node:assert/strict";
import { b03Assets, expectedDefault } from "./f04-family-contract.mjs";
import {
  activate,
  captureScene,
  checkedValue,
  checkpointRecorder,
  choose,
  click,
  input,
  measureFamilyLayout,
  paperProof,
  part,
  ratio,
  recordAsset,
  text,
  unique,
  visible,
} from "./f04-proof-runtime.mjs";
import { isolate } from "./preview.mjs";
const states = ["P", "D", "C", "X"];
const events = {
  pay: "Thanh toán thành công",
  cancel: "Hủy đơn",
  receive: "Nhận hàng",
};
const external = [
  "GUARD-REASON",
  "CASE-WORKED",
  "COVERAGE-WORKED",
  "GUARD-COVERAGE",
];

const WIDE_MIN = 790;
const tiers = b03Assets["b03-order"];

// Actual decoded geometry is the proof; readiness/request attributes only
// select when to inspect it. A matching rectangle alone cannot identify the
// image bytes, intrinsic aspect ratio or the coordinate space of SVG marks.
async function graphGeometry(root, requested, displayed = requested) {
  const graph = root.locator(
    `[data-f04-part="model-graph"][data-b03-requested-tier="${requested}"][data-b03-geometry-ready="true"]`,
  );
  await unique(graph);
  const img = graph.locator(
    `[data-f04-part="graph-image"][data-tier="${displayed}"]`,
  );
  await visible(img);
  await img.evaluate(async (image) => {
    const source = image.currentSrc;
    await image.decode();
    if (image.currentSrc !== source)
      throw new Error("B03 source changed during actual DOM decode.");
  });
  const actual = await graph.evaluate((figure) => {
    const image = figure.querySelector('[data-f04-part="graph-image"]');
    const overlay = figure.querySelector('[data-f04-part="graph-overlay"]');
    const region = figure.closest('[data-f04-part="graph-region"]');
    const box = (el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return { x, y, width, height };
    };
    const painted = (el) =>
      getComputedStyle(el).visibility === "visible" &&
      getComputedStyle(el).display !== "none" &&
      Number(getComputedStyle(el).opacity) > 0 &&
      !el.closest("[hidden]") &&
      el.getBoundingClientRect().width > 0 &&
      el.getBoundingClientRect().height > 0;
    const view = overlay.viewBox.baseVal;
    return {
      source: image.currentSrc,
      origin: figure.ownerDocument.location.origin,
      complete: image.complete,
      tier: image.dataset.tier,
      natural: [image.naturalWidth, image.naturalHeight],
      requested: figure.getAttribute("data-b03-requested-tier"),
      ready: figure.getAttribute("data-b03-geometry-ready"),
      image: box(image),
      overlay: box(overlay),
      imagePainted: painted(image),
      overlayPainted: painted(overlay),
      viewBox: [view.x, view.y, view.width, view.height],
      regionWidth: region.getBoundingClientRect().width,
      activeMarks: [...overlay.querySelectorAll('[data-f04-mark="active"]')]
        .filter((node) =>
          node instanceof SVGPathElement
            ? painted(overlay) &&
              getComputedStyle(node).visibility === "visible" &&
              node.getTotalLength() > 0
            : painted(node),
        )
        .map((node) => node.getAttribute("data-f04-key"))
        .sort(),
    };
  });
  const expected = tiers[displayed];
  const url = new URL(actual.source);
  assert.equal(url.origin, actual.origin);
  assert.match(
    url.pathname,
    new RegExp("/b03-order-" + displayed + "(?:\\.[^/]+)?\\.svg$", "u"),
  );
  assert.equal(actual.complete, true);
  assert.equal(actual.requested, requested);
  assert.equal(actual.ready, "true");
  assert.equal(actual.tier, displayed);
  assert.deepEqual(actual.natural, [expected.width, expected.height]);
  assert.deepEqual(actual.viewBox, [0, 0, expected.width, expected.height]);
  assert.ok(
    actual.imagePainted && actual.overlayPainted,
    "A verified B03 graph must display the decoded image and matching marks.",
  );
  assert.ok(actual.image.width > 0 && actual.image.height > 0);
  assert.ok(
    actual.image.width <= actual.regionWidth + 1,
    "B03 decoded image must fit the actual graph region.",
  );
  assert.ok(
    Math.abs(
      actual.image.height -
        (actual.image.width * expected.height) / expected.width,
    ) <= 2,
    "B03 painted image aspect ratio differs from the decoded original.",
  );
  assert.ok(
    ["x", "y", "width", "height"].every(
      (key) => Math.abs(actual.image[key] - actual.overlay[key]) <= 2,
    ),
    "B03 marked SVG must align to the actual decoded image.",
  );
  return {
    requested,
    displayed,
    source: url.pathname,
    natural: actual.natural,
    viewBox: actual.viewBox,
    regionWidth: actual.regionWidth,
    imageWidth: actual.image.width,
    imageHeight: actual.image.height,
    activeMarks: actual.activeMarks,
  };
}
async function settledGraph(root) {
  const region = await visible(part(root, "graph-region"));
  const width = await region.evaluate((el) => el.getBoundingClientRect().width);
  const requested = width >= WIDE_MIN ? "wide" : "compact";
  return graphGeometry(root, requested);
}

// Observe the real in-document picture at rendering frames and after relevant
// DOM mutations. No source/geometry assignment, mock dimensions, or CSS
// override is performed by this observer.
async function monitorGeometry(root) {
  return root.evaluateHandle((element) => {
    let frames = 0,
      observations = 0,
      pendingHidden = 0,
      raf;
    let requireCompact = false;
    const failures = [];
    const observe = (type) => {
      observations++;
      if (type === "frame") frames++;
      const figure = element.querySelector('[data-f04-part="model-graph"]');
      if (!figure) return;
      const image = figure.querySelector('[data-f04-part="graph-image"]');
      const overlay = figure.querySelector('[data-f04-part="graph-overlay"]');
      if (!image || !overlay) {
        if (failures.length < 12)
          failures.push("Graph DOM disappeared during resize.");
        return;
      }
      const visible = (el) => {
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return (
          style.display !== "none" &&
          style.visibility === "visible" &&
          Number(style.opacity) > 0 &&
          !el.closest("[hidden]") &&
          rect.width > 0 &&
          rect.height > 0
        );
      };
      const imageRect = image.getBoundingClientRect();
      const overlayRect = overlay.getBoundingClientRect();
      const view = overlay.viewBox.baseVal;
      const natural = [image.naturalWidth, image.naturalHeight];
      const tier =
        natural[0] === 288 && natural[1] === 490
          ? "compact"
          : natural[0] === 900 && natural[1] === 308
            ? "wide"
            : null;
      const source = image.currentSrc;
      const imageVisible = visible(image);
      const marksVisible =
        visible(overlay) &&
        [...overlay.querySelectorAll('[data-f04-mark="active"]')].some(
          (node) =>
            node instanceof SVGPathElement
              ? getComputedStyle(node).visibility === "visible" &&
                node.getTotalLength() > 0
              : visible(node),
        );
      const ready = figure.getAttribute("data-b03-geometry-ready") === "true";
      const aspect =
        tier &&
        Math.abs(
          imageRect.height - (imageRect.width * natural[1]) / natural[0],
        ) <= 2;
      const aligned =
        image.complete &&
        tier &&
        image.dataset.tier === tier &&
        source.includes("/b03-order-" + tier) &&
        new URL(source, figure.ownerDocument.location.href).origin ===
          figure.ownerDocument.location.origin &&
        imageVisible &&
        visible(overlay) &&
        aspect &&
        view.x === 0 &&
        view.y === 0 &&
        view.width === natural[0] &&
        view.height === natural[1] &&
        ["x", "y", "width", "height"].every(
          (key) => Math.abs(imageRect[key] - overlayRect[key]) <= 2,
        );
      if (!marksVisible && !ready) pendingHidden++;
      // A hidden, not-ready overlay is permitted during an actual DOM image
      // swap. A ready/visible mark with mismatched image or aspect never is.
      if (
        (requireCompact && image.dataset.tier !== "compact") ||
        ((marksVisible || ready) && !aligned) ||
        (imageVisible && image.complete && tier && !aspect)
      ) {
        if (failures.length < 12)
          failures.push({
            type,
            ready,
            marksVisible,
            imageVisible,
            tier,
            source: source.split("/").at(-1),
            requested: figure.getAttribute("data-b03-requested-tier"),
            natural,
            viewBox: [view.x, view.y, view.width, view.height],
            image: [imageRect.width, imageRect.height],
            overlay: [overlayRect.width, overlayRect.height],
          });
      }
    };
    const tick = () => {
      observe("frame");
      raf = requestAnimationFrame(tick);
    };
    const observer = new MutationObserver(() => observe("mutation"));
    observer.observe(element, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "src",
        "viewBox",
        "style",
        "class",
        "data-tier",
        "data-b03-geometry-ready",
        "data-b03-requested-tier",
        "data-f04-mark",
      ],
    });
    raf = requestAnimationFrame(tick);
    return {
      expectCompact(value) {
        requireCompact = value;
        observe("stale-window");
      },
      stop() {
        cancelAnimationFrame(raf);
        observer.disconnect();
        return { frames, observations, pendingHidden, failures };
      },
    };
  });
}

function orderedUnique(values) {
  return [...new Set(values)].sort();
}
async function marks(root, trace, current) {
  const geometry = await settledGraph(root);
  const graph = await unique(part(root, "model-graph"));
  const matrix = await unique(part(root, "model-matrix"));
  assert.equal(await graph.locator("img").count(), 1);
  const cells = await matrix.locator("[data-b03-cell]").all();
  assert.equal(cells.length, 12);
  const visited = orderedUnique(trace.flatMap((row) => [row.from, row.to]));
  const edges = orderedUnique(trace.map((row) => row.edge).filter(Boolean));
  const attempted = orderedUnique(trace.map((row) => row.cell));
  const actualStates = await graph
    .locator('[data-state-id][data-visited="true"]')
    .evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-state-id")).sort(),
    );
  const actualCurrent = await graph
    .locator('[data-state-id][data-current="true"]')
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-state-id")));
  const actualEdges = await graph
    .locator('[data-edge-id][data-f04-mark="active"]')
    .evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-edge-id")).sort(),
    );
  const actualCells = await matrix
    .locator('[data-b03-cell][data-f04-mark="active"]')
    .evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-b03-cell")).sort(),
    );
  assert.deepEqual(actualStates, visited);
  assert.deepEqual(actualCurrent, [current]);
  assert.deepEqual(actualEdges, edges);
  assert.deepEqual(actualCells, attempted);
  assert.deepEqual(
    geometry.activeMarks,
    orderedUnique([current, ...visited, ...edges]),
    "The actual decoded overlay must show precisely the case marks.",
  );
  const latest = trace.at(-1);
  const latestCells = matrix.locator('[data-b03-cell][data-latest="true"]');
  if (latest) {
    const cell = await unique(latestCells);
    assert.equal(await cell.getAttribute("data-b03-cell"), latest.cell);
    assert.match(
      await text(cell),
      latest.outcome === "rejected" ? /từ chối|không/iu : /đi qua|chấp nhận/iu,
    );
    const latestEdges = graph.locator('[data-edge-id][data-latest="true"]');
    if (latest.edge)
      assert.equal(
        await (await unique(latestEdges)).getAttribute("data-edge-id"),
        latest.edge,
      );
    else
      assert.equal(
        await latestEdges.count(),
        0,
        "Rejected event invented a graph edge.",
      );
    assert.ok(await text(part(root, "latest")));
  } else {
    assert.equal(await latestCells.count(), 0);
    assert.equal(
      await graph.locator('[data-edge-id][data-latest="true"]').count(),
      0,
    );
  }
}
async function rowData(locator) {
  const row = {};
  for (const key of ["from", "event", "to", "outcome", "cell"])
    row[key] = await locator.getAttribute("data-" + key);
  row.edge = (await locator.getAttribute("data-edge")) || null;
  const visibleText = await text(locator);
  assert.ok(
    states.includes(row.from) &&
      states.includes(row.to) &&
      Object.hasOwn(events, row.event),
  );
  assert.ok(
    visibleText.includes(events[row.event]) &&
      new RegExp("\\b" + row.from + "\\b", "u").test(visibleText) &&
      new RegExp("\\b" + row.to + "\\b", "u").test(visibleText),
    "Actual trace must show the observed input and state.",
  );
  assert.match(
    visibleText,
    row.outcome === "accepted"
      ? /chấp nhận|hợp lệ/iu
      : /từ chối|không hợp lệ/iu,
  );
  const target = { "P:pay": "D", "P:cancel": "X", "D:receive": "C" }[
    row.from + ":" + row.event
  ];
  assert.equal(row.cell, row.from + ":" + row.event);
  assert.equal(row.to, target ?? row.from);
  assert.equal(row.outcome, target ? "accepted" : "rejected");
  assert.equal(row.edge, target ? "edge-" + row.from + "-" + row.event : null);
  return row;
}
async function coverageItems(root, scope) {
  const section = await unique(part(root, scope + "-coverage"));
  const result = [];
  for (const criterion of ["states", "edges", "cells"]) {
    const region = section.locator(`[data-coverage="${criterion}"]`);
    const actual = await text(region.locator("p").nth(1));
    const list = actual.slice(actual.indexOf(":") + 1).trim();
    const pieces = list.split(";").map((x) => x.trim());
    const values = [];
    for (const value of pieces) {
      const state = value.match(/^[PDCX]\b/u)?.[0];
      const event = value.match(/\b(pay|cancel|receive)\b/u)?.[0];
      if (!state) {
        assert.match(value, /chưa|không|trống/iu);
        continue;
      }
      if (criterion === "states") values.push(state);
      else {
        assert.ok(event);
        values.push(
          criterion === "edges"
            ? "edge-" + state + "-" + event
            : state + ":" + event,
        );
      }
    }
    assert.equal(new Set(values).size, values.length);
    result.push(values);
  }
  return result;
}
export async function stateTransitionSnapshot(root) {
  const mode = await checkedValue(root, "mode", ["single", "suite"]);
  const currentText = await text(part(root, "current-state"));
  const state = currentText.match(/\b[PDCX]\b/u)?.[0];
  assert.ok(state, "Current state is not readable.");
  const trace = [];
  for (const row of await part(root, "trace-row").all())
    trace.push(await rowData(row));
  const caseCounts = await Promise.all(
    ["state", "edge", "cell"].map((key) =>
      ratio(part(root, "case-" + key + "-count")),
    ),
  );
  const suiteCounts =
    mode === "suite"
      ? await Promise.all(
          ["state", "edge", "cell"].map((key) =>
            ratio(part(root, "suite-" + key + "-count")),
          ),
        )
      : null;
  const single = await input(root, "mode", "single"),
    suite = await input(root, "mode", "suite");
  const locked = await single.isDisabled();
  assert.equal(await suite.isDisabled(), locked);
  const draft = (
    await Promise.all([
      checkedValue(root, "event", Object.keys(events), true),
      checkedValue(root, "acceptance", ["yes", "no"], true),
      checkedValue(root, "destination", states, true),
    ])
  ).filter(Boolean);
  if (mode === "single")
    assert.equal(await part(root, "suite-state-count").count(), 0);
  const caseItems = await coverageItems(root, "case");
  const suiteItems =
    mode === "suite" ? await coverageItems(root, "suite") : null;
  await marks(root, trace, state);
  return {
    mode,
    state,
    trace,
    caseCounts,
    caseItems,
    suiteCounts,
    suiteItems,
    locked,
    draft,
  };
}
async function references(page, canonical, width) {
  if (!canonical) return [];
  const result = [];
  for (const key of ["b03-order", "draft-preview"]) {
    const img = page.locator(`img[data-f04-reference="${key}"]`);
    const container = img.locator("xpath=ancestor::figure[1]");
    result.push(
      await recordAsset(
        page,
        img,
        container,
        b03Assets[key],
        width,
        272,
        key === "b03-order" ? 790 : 550,
      ),
    );
  }
  return result;
}
async function liveAsset(page, root, width) {
  await settledGraph(root);
  const img = part(root, "graph-image");
  const asset = await recordAsset(
    page,
    img,
    part(root, "graph-region"),
    b03Assets["b03-order"],
    width,
    272,
    790,
  );
  assert.equal(await img.getAttribute("data-tier"), asset.tier);
  assert.equal(asset.tier, asset.containerWidth >= 790 ? "wide" : "compact");
  return asset;
}
export async function checkStateTransitionDefault(card, item, mobile) {
  const root = await activate(card, "event", mobile);
  const observed = await stateTransitionSnapshot(root);
  assert.deepEqual(observed, expectedDefault(item.family.variant));
  return observed;
}
export async function verifyStateTransition(card, fallback, context) {
  // Capture the no-JS blank paper log, not an unrelated external example.
  const evidence = await paperProof(
    fallback,
    context,
    external,
    "skip-capture",
  );
  const paper = await captureScene(
    context,
    "no-js",
    part(evidence.root, "paper"),
    { noJs: true },
  );
  const root = await activate(card, "event", context.mobile);
  const steps = checkpointRecorder("b03-order");
  const record = (name) =>
    steps.read(name, () => stateTransitionSnapshot(root));
  const button = (name) => click(root, name, context.mobile);
  const select = (name, key) => choose(root, name, key, context.mobile);
  async function complete(event, acceptance, to) {
    await select("event", event);
    await select("acceptance", acceptance);
    await select("destination", to);
    await button("commit");
  }
  await record("default");
  const before = await captureScene(
    context,
    "before",
    part(root, "model-graph"),
  );
  const assets = {
    live: await liveAsset(context.page, root, context.width),
    paper: await recordAsset(
      context.noJs,
      part(evidence.root, "graph-image"),
      part(evidence.root, "graph-region"),
      b03Assets["b03-order"],
      context.width,
      272,
      790,
    ),
    referencesLive: await references(
      context.page,
      context.canonical,
      context.width,
    ),
    referencesPaper: await references(
      context.noJs,
      context.canonical,
      context.width,
    ),
  };
  await select("mode", "suite");
  await record("suite");
  await select("event", "pay");
  const commitControl = await visible(part(root, "commit"));
  assert.ok(
    (await commitControl.isDisabled()) ||
      (await commitControl.getAttribute("aria-disabled")) === "true",
  );
  await commitControl.focus();
  await commitControl.press("Enter");
  await record("partial");
  await complete("pay", "no", "P");
  const consumed = await visible(part(root, "commit"));
  assert.equal(await consumed.getAttribute("aria-disabled"), "true");
  await consumed.focus();
  await consumed.press("Enter");
  await record("valid");
  const validReason = await text(part(root, "latest"));
  const valid = await captureScene(context, "valid", part(root, "model-graph"));
  await complete("receive", "yes", "C");
  await record("case-a");
  await button("new-case");
  await record("new-a");
  assert.match(
    await text(part(root, "status")),
    /nhật ký hiện tại trống.*Test Coverage của cả bộ vẫn giữ nguyên/u,
  );
  await complete("cancel", "yes", "X");
  await record("case-b");
  await button("new-case");
  await record("new-b");
  await complete("receive", "yes", "D");
  await record("rejected");
  const rejectedReason = await text(part(root, "latest"));
  const rejected = await captureScene(
    context,
    "rejected",
    part(root, "latest"),
  );
  await complete("receive", "no", "P");
  await record("repeat");
  await button("clear-all");
  if (!context.mobile)
    assert.ok(
      await part(root, "clear-all").evaluate(
        (el) => el === document.activeElement,
      ),
    );
  await record("reset");
  assert.match(
    await text(part(root, "status")),
    /Đã xóa nhật ký hiện tại.*chế độ quay về Một Test Case/u,
  );
  return {
    observed: {
      checkpoints: steps.complete(),
      paper: evidence.paper,
      layout: await measureFamilyLayout(root),
      assets,
      notes: { validReason, rejectedReason },
      reload: null,
    },
    captures: [before, valid, rejected, paper],
  };
}

// Existing isolated fixture only. Use real network routing to hold the incoming
// wide SVG; do not fake an image, replace its bytes or manipulate widget state.
export async function verifyStateTransitionResize(browser, url, route) {
  async function run(cold, stale = false) {
    const initial = cold ? 1000 : 600;
    const context = await browser.newContext({
      viewport: { width: initial, height: 900 },
      colorScheme: "light",
      serviceWorkers: "block",
    });
    let release,
      resolveRequest,
      requestCount = 0,
      monitor;
    let released = false;
    const held = new Promise((resolve) => {
      release = resolve;
    });
    const requested = new Promise((resolve) => {
      resolveRequest = resolve;
    });
    const completed = [];
    const unexpected = [];
    try {
      await isolate(context, url);
      const page = await context.newPage();
      await page.route(
        /\/b03-order-wide(?:\.[^/]+)?\.svg(?:\?.*)?$/u,
        (route) => {
          requestCount++;
          resolveRequest();
          const completion = held
            .then(() => route.continue())
            .catch((error) => {
              // A superseded detached preload may be canceled by the browser.
              if (!/abort|cancel|closed|handled|intercept/i.test(error.message))
                unexpected.push(error.message);
            });
          completed.push(completion);
          return completion;
        },
      );
      const response = await page.goto(url + route, {
        waitUntil: "domcontentloaded",
      });
      assert.equal(response?.status(), 200);
      const card = page.locator(
        '.learning-interactive[data-interactive-id="f04-gallery-b03"]',
      );
      const nativeRoot = await unique(
        card.locator("astro-island > [data-f04-family-root]"),
      );
      monitor = await monitorGeometry(nativeRoot);
      const root = await activate(card, "event", false);
      const samples = [];
      async function frame() {
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
      }
      async function heldWide() {
        let timer;
        try {
          await Promise.race([
            requested,
            new Promise((_, reject) => {
              timer = setTimeout(
                () =>
                  reject(
                    new Error("Actual wide SVG preload request was not held."),
                  ),
                10000,
              );
            }),
          ]);
        } finally {
          clearTimeout(timer);
        }
        assert.ok(requestCount >= 1);
        const read = await graphGeometry(root, "wide", "compact");
        assert.ok(
          read.regionWidth >= WIDE_MIN,
          "Actual 1000px fixture region did not request wide.",
        );
        await frame();
        samples.push({ viewport: 1000, held: true, ...read });
        return read;
      }
      let before;
      if (cold) {
        await heldWide();
      } else {
        const compact = await settledGraph(root);
        assert.equal(compact.displayed, "compact");
        assert.ok(compact.regionWidth < WIDE_MIN);
        // The learner has an actual traversed edge to preserve throughout
        // the transition; all values are local synthetic B03 fixture input.
        await choose(root, "event", "pay", false);
        await choose(root, "acceptance", "yes", false);
        await choose(root, "destination", "D", false);
        await click(root, "commit", false);
        before = await stateTransitionSnapshot(root);
        assert.equal(before.state, "D");
        assert.equal(before.trace.length, 1);
        assert.equal(before.trace[0].edge, "edge-P-pay");
        const ready = await graphGeometry(root, "compact");
        assert.ok(ready.activeMarks.includes("edge-P-pay"));
        samples.push({ viewport: 600, held: false, ...ready });
        await page.setViewportSize({ width: 1000, height: 900 });
        const first = await heldWide();
        assert.deepEqual(first.activeMarks, ready.activeMarks);
        await page.setViewportSize({ width: 600, height: 900 });
        const restored = await graphGeometry(root, "compact");
        assert.ok(restored.regionWidth < WIDE_MIN);
        await frame();
        assert.deepEqual(restored.activeMarks, ready.activeMarks);
        samples.push({ viewport: 600, held: true, ...restored });
        if (stale) {
          await monitor.evaluate((m) => m.expectCompact(true));
          const received = page.waitForResponse((response) => {
            const path = new URL(response.url()).pathname;
            return path.includes("/b03-order-wide") && path.endsWith(".svg");
          });
          released = true;
          release();
          const staleResponse = await received;
          assert.equal(staleResponse.status(), 200);
          assert.equal(await staleResponse.finished(), null);
          await frame();
          await frame();
          const unchanged = await graphGeometry(root, "compact");
          assert.deepEqual(unchanged.activeMarks, ready.activeMarks);
          assert.deepEqual(await stateTransitionSnapshot(root), before);
          samples.push({
            viewport: 600,
            held: false,
            staleRelease: true,
            ...unchanged,
          });
          await monitor.evaluate((m) => m.expectCompact(false));
          await page.setViewportSize({ width: 1000, height: 900 });
        } else {
          await page.setViewportSize({ width: 1000, height: 900 });
          const again = await heldWide();
          assert.deepEqual(again.activeMarks, ready.activeMarks);
        }
      }
      if (!released) {
        released = true;
        release();
      }
      const wide = await graphGeometry(root, "wide");
      const asset = await liveAsset(page, root, 1000);
      assert.equal(asset.tier, "wide");
      await frame();
      const final = await stateTransitionSnapshot(root);
      if (cold) assert.deepEqual(final, expectedDefault("b03-order"));
      else
        assert.deepEqual(
          final,
          before,
          "Rapid art resize changed actual B03 learner state.",
        );
      samples.push({ viewport: 1000, held: false, ...wide });
      const observed = await monitor.evaluate((m) => m.stop());
      await monitor.dispose();
      monitor = undefined;
      assert.ok(
        observed.frames > 0 && observed.observations >= observed.frames,
      );
      assert.deepEqual(
        observed.failures,
        [],
        "B03 displayed inaccurate geometry during actual resize.",
      );
      assert.deepEqual(
        unexpected,
        [],
        "Unexpected failure releasing actual wide source.",
      );
      return { cold, stale, requestCount, samples, observed };
    } finally {
      release();
      if (monitor) {
        try {
          await monitor.evaluate((m) => m.stop());
        } catch {}
        await monitor.dispose();
      }
      await context.close();
      await Promise.allSettled(completed);
    }
  }
  return {
    rapid: await run(false),
    stale: await run(false, true),
    cold: await run(true),
  };
}
