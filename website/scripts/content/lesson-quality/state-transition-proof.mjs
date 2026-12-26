import assert from "node:assert/strict";
import { b03Assets, expectedDefault } from "./f04-family-contract.mjs";
import {
  activate,
  captureScene,
  checkedValue,
  checkpointRecorder,
  checkOverlay,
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

function orderedUnique(values) {
  return [...new Set(values)].sort();
}
async function marks(root, trace, current) {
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
  await checkOverlay(root, "graph-image", "graph-overlay");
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
