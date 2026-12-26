import assert from "node:assert/strict";
import {
  coverageAssets,
  expectedDefault,
  isFamilyLayoutWidth,
} from "./f04-family-contract.mjs";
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
const external = ["CFG-WORKED", "B02-COMPARISON", "EXPERIENCE-ZERO"];
const sorted = (values) => [...values].sort();
const ids = (value, prefix) => [
  ...new Set(value.match(new RegExp("\\b" + prefix + "[1-5]\\b", "gu")) ?? []),
];
async function alignedCoverageOverlay(root) {
  const image = await part(root, "graph-image").boundingBox();
  const overlay = await root.locator("svg.coverage-overlay").boundingBox();
  assert.ok(
    image &&
      overlay &&
      ["x", "y", "width", "height"].every(
        (key) => Math.abs(image[key] - overlay[key]) <= 2,
      ),
    "Coverage overlay must align to the actual selected graph image.",
  );
}
async function graphAsset(page, root, width, live) {
  const graph = await unique(part(root, "coverage-graph"));
  if (live) {
    await root
      .locator(
        '[data-f04-part="coverage-graph"]:is([data-geometry="compact"],[data-geometry="wide"])',
      )
      .waitFor();
  }
  assert.equal(await graph.locator("img").count(), 1);
  const image = part(root, "graph-image");
  const region = graph.locator("xpath=..");
  const asset = await recordAsset(
    page,
    image,
    region,
    coverageAssets,
    width,
    240,
    live ? 744 : 0,
  );
  if (live) {
    assert.equal(await graph.getAttribute("data-geometry"), asset.tier);
    assert.equal(asset.tier, asset.containerWidth >= 744 ? "wide" : "compact");
    await alignedCoverageOverlay(root);
  }
  return asset;
}
async function currentMarks(root, current) {
  const graph = await unique(part(root, "coverage-graph"));
  const activeEdges = await graph
    .locator('path[data-f04-mark="active"][data-f04-key]')
    .evaluateAll((els) =>
      els
        .map((el) => el.getAttribute("data-f04-key"))
        .filter((key) => /^E[1-5]$/u.test(key)),
    );
  const activeStatements = await part(root, "code")
    .locator('span[data-f04-mark="active"]')
    .evaluateAll((els) =>
      els.map((el) => ({
        key: el.getAttribute("data-f04-key"),
        text: el.innerText,
        visible: el.getBoundingClientRect().width > 0,
      })),
    );
  assert.ok(
    activeStatements.every((s) => s.visible && /\p{L}|\p{N}/u.test(s.text)),
  );
  assert.deepEqual(sorted(activeEdges), sorted(current?.path ?? []));
  assert.equal(new Set(activeEdges).size, activeEdges.length);
  assert.deepEqual(
    sorted(activeStatements.map((s) => s.key)),
    sorted(current?.statements ?? []),
  );
  await alignedCoverageOverlay(root);
}
export async function coverageSnapshot(root) {
  const mode = await checkedValue(root, "mode", ["single", "compare"]);
  const currentCounts = [
    await ratio(part(root, "current-statement-count")),
    await ratio(part(root, "current-edge-count")),
  ];
  const suiteCounts =
    mode === "compare"
      ? [
          await ratio(part(root, "suite-statement-count")),
          await ratio(part(root, "suite-edge-count")),
        ]
      : null;
  if (mode === "single")
    assert.equal(await part(root, "suite-statement-count").count(), 0);
  let current = null;
  const marker = part(root, "current-path");
  if (await marker.count()) {
    const path = [];
    for (const li of await marker.locator("li").all()) {
      const keys = ids(await text(li), "E");
      assert.equal(keys.length, 1);
      path.push(keys[0]);
    }
    const statements = await part(root, "code")
      .locator('span[data-f04-mark="active"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-f04-key")));
    const feeText = await text(part(root, "current-fee"));
    const fee = feeText.match(/\b(?:0|30)\b/u)?.[0];
    assert.ok(fee !== undefined);
    const missing = ids(await text(part(root, "current-missing")), "E");
    assert.ok(path.length && statements.length && missing.length);
    assert.deepEqual(
      ids(await text(part(root, "current-statements")), "S"),
      statements,
    );
    assert.deepEqual(ids(await text(part(root, "current-edges")), "E"), path);
    current = { path, statements, missing, fee: Number(fee) };
  } else {
    assert.equal(await part(root, "current-fee").count(), 0);
    assert.equal(await part(root, "current-missing").count(), 0);
  }
  let suiteItems = null;
  if (mode === "compare") {
    const actualStatements = part(root, "suite-statements"),
      actualEdges = part(root, "suite-edges");
    suiteItems = [
      (await actualStatements.count())
        ? ids(await text(actualStatements), "S")
        : [],
      (await actualEdges.count()) ? ids(await text(actualEdges), "E") : [],
    ];
  }
  await currentMarks(root, current);
  return { mode, current, currentCounts, suiteCounts, suiteItems };
}
export async function checkCoverageDefault(card, item, mobile) {
  const root = await activate(card, "membership", mobile);
  const result = await coverageSnapshot(root);
  assert.deepEqual(result, expectedDefault(item.family.variant));
  return result;
}
export async function verifyCoverage(card, fallback, context) {
  const noJs = await paperProof(fallback, context, external, "skip-capture");
  const paper = await captureScene(
    context,
    "paper",
    part(noJs.root, "coverage-graph"),
    { noJs: true },
  );
  const root = await activate(card, "membership", context.mobile);
  const assets = {
    paper: await graphAsset(context.noJs, noJs.root, context.width, false),
    live: await graphAsset(context.page, root, context.width, true),
  };
  const step = checkpointRecorder("shipping-fee-fragment-v1");
  const record = (name) => step.read(name, () => coverageSnapshot(root));
  const select = (name, key) => choose(root, name, key, context.mobile);
  const button = (name) => click(root, name, context.mobile);
  async function commit(member, edge, s2) {
    await select("membership", member);
    await select("predicted-edge", edge);
    await select("predicted-s2", s2);
    await button("commit");
  }
  await record("default");
  await select("membership", "T");
  const pending = await visible(part(root, "commit"));
  assert.ok(
    (await pending.isDisabled()) ||
      (await pending.getAttribute("aria-disabled")) === "true",
  );
  await pending.focus();
  await pending.press("Enter");
  await record("partial");
  await commit("T", "E3", "no");
  await record("single-t");
  await button("clear-current");
  assert.ok(
    await (
      await input(root, "membership", "T")
    ).evaluate((el) => el === document.activeElement),
  );
  await record("clear-single");
  await select("mode", "compare");
  await record("compare");
  await commit("T", "E2", "yes");
  await record("t");
  await select("membership", "F");
  await select("predicted-edge", "E3");
  await record("pending");
  await commit("F", "E2", "yes");
  await record("t-f");
  const scene = isFamilyLayoutWidth(context.width) ? "layout" : "commit";
  const capture = await captureScene(
    context,
    scene,
    part(root, "coverage-graph"),
  );
  await commit("F", "E3", "no");
  await record("repeat-f");
  await button("clear-current");
  assert.ok(
    await (
      await input(root, "membership", "T")
    ).evaluate((el) => el === document.activeElement),
  );
  await record("clear-current");
  const guard = await input(root, "mode", "single");
  await guard.focus();
  await guard.press("Space");
  await record("guard-retains-compare");
  const guardReason = await text(part(root, "status"));
  await button("clear-all");
  await record("reset");
  await select("mode", "compare");
  await record("compare-again");
  await commit("F", "E3", "no");
  await record("f");
  await commit("T", "E2", "yes");
  await record("f-t");
  await button("clear-all");
  assert.ok(
    await (
      await input(root, "mode", "single")
    ).evaluate((el) => el === document.activeElement),
  );
  await record("reset-again");
  return {
    observed: {
      checkpoints: step.complete(),
      paper: noJs.paper,
      layout: await measureFamilyLayout(root),
      assets,
      notes: { guardReason },
      reload: null,
    },
    captures: isFamilyLayoutWidth(context.width) ? [capture] : [capture, paper],
  };
}
