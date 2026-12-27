import assert from "node:assert/strict";
import { pairKeys, expectedDefault } from "./f04-family-contract.mjs";
import {
  activate,
  absence,
  captureScene,
  checkedValue,
  checkpointRecorder,
  choose,
  click,
  measureFamilyLayout,
  numericList,
  paperProof,
  part,
  ratio,
  realRoot,
  selectedButtons,
  shown,
  text,
  toggle,
  unique,
} from "./f04-proof-runtime.mjs";

const epValues = [-1, 0, 1, 5, 6, 10, 11, 15];
const bvaValues = Array.from({ length: 14 }, (_, i) => i - 1);
function firstControl(variant) {
  return variant === "ep"
    ? "ep-value"
    : variant === "pairs"
      ? "pair-cell"
      : "bva-value";
}
async function axisGroups(locator, keys) {
  const labels = await locator.all();
  assert.equal(labels.length, keys.length);
  const groups = [];
  for (const [i, label] of labels.entries()) {
    const status = await text(label);
    if (/^(Đã chọn đại diện|Represented)$/iu.test(status)) groups.push(keys[i]);
    else assert.match(status, /^(Chưa có đại diện|Not represented)$/iu);
  }
  return groups;
}
export async function explorerSnapshot(root, variant) {
  if (variant === "ep") {
    const selected = (await selectedButtons(root, "ep-value", epValues)).map(
      Number,
    );
    const bands = await root.locator(".pbe-band").all();
    assert.equal(bands.length, 3);
    const groups = [];
    for (const [index, band] of bands.entries()) {
      const treatment = await text(band.locator("p").first());
      assert.match(
        treatment,
        index === 1
          ? /Mong đợi chấp nhận|Expected accept/iu
          : /Mong đợi từ chối|Expected reject/iu,
      );
      const status = await text(band.locator("p").last());
      const values = [...status.replaceAll("−", "-").matchAll(/-?\d+/gu)].map(
        ([n]) => Number(n),
      );
      assert.match(
        status,
        values.length
          ? /Đã chọn đại diện|^Represented/iu
          : /Chưa có đại diện|Not represented/iu,
      );
      groups.push(values);
    }
    return {
      selected,
      coverage: await ratio(part(root, "ep-coverage")),
      groups,
    };
  }
  if (variant === "pairs") {
    const table = await unique(part(root, "pairs-table"));
    assert.equal(await table.locator("caption").count(), 1);
    assert.equal(await table.locator('th[scope="row"]').count(), 3);
    assert.equal(await table.locator('th[scope="col"]').count(), 3);
    assert.equal(await table.locator("td").count(), 6);
    assert.equal(await root.locator("table").count(), 1);
    return {
      selected: await selectedButtons(table, "pair-cell", pairKeys),
      method: await ratio(part(root, "method-coverage")),
      member: await ratio(part(root, "member-coverage")),
      pair: await ratio(part(root, "pair-coverage")),
      methodGroups: await axisGroups(
        table.locator('th[scope="row"] .pbe-axis-state'),
        ["pickup", "courier", "other"],
      ),
      memberGroups: await axisGroups(
        table.locator('th[scope="col"] .pbe-axis-state'),
        ["yes", "no"],
      ),
    };
  }
  assert.equal(variant, "bva");
  const selected = (await selectedButtons(root, "bva-value", bvaValues)).map(
    Number,
  );
  const scope = await checkedValue(root, "bva-scope", ["upper", "both"]);
  const method = await checkedValue(root, "bva-criterion", ["two", "three"]);
  const confirmed = await shown(part(root, "bva-result"));
  if (!confirmed) {
    for (const name of [
      "bva-result",
      "bva-required",
      "bva-missing",
      "bva-extra",
      "bva-coverage",
      "bva-coverage-count",
    ])
      await absence(part(root, name));
  }
  return {
    selected,
    tuple: scope + "/" + method,
    result: confirmed
      ? {
          required: await numericList(part(root, "bva-required")),
          missing: await numericList(part(root, "bva-missing")),
          extra: await numericList(part(root, "bva-extra")),
          coverage: await ratio(
            part(part(root, "bva-coverage"), "bva-coverage-count"),
          ),
        }
      : null,
  };
}
export async function checkExplorerDefault(card, item, mobile) {
  const root = await activate(card, firstControl(item.family.variant), mobile);
  const result = await explorerSnapshot(root, item.family.variant);
  assert.deepEqual(result, expectedDefault(item.family.variant));
  return result;
}
export async function verifyExplorer(card, fallback, context) {
  const variant = context.item.family.variant;
  const fallbackEvidence = await paperProof(fallback, context);
  const before = await unique(realRoot(card));
  const persistent =
    variant === "pairs"
      ? await (await unique(part(before, "pairs-table"))).elementHandle()
      : null;
  const root = await activate(card, firstControl(variant), context.mobile);
  const step = checkpointRecorder(variant);
  const record = (name) =>
    step.read(name, () => explorerSnapshot(root, variant));
  const pick = (name, key) => toggle(root, name, String(key), context.mobile);
  const button = (name) => click(root, name, context.mobile);
  let commit,
    notes = {};
  const tableIdentity = async () => {
    if (!persistent) return;
    assert.equal(
      await persistent.evaluate(
        (el) =>
          el.isConnected &&
          el.closest("[data-f04-family-root]").querySelector("table") === el &&
          !el.closest("[hidden],[inert]"),
      ),
      true,
    );
    assert.equal(await root.locator("table").count(), 1);
  };
  await tableIdentity();
  await record("default");
  if (variant === "ep") {
    await pick("ep-value", 5);
    await record("first");
    await pick("ep-value", 6);
    await record("same-group");
    await pick("ep-value", 15);
    await record("high");
    await pick("ep-value", 0);
    await record("low");
    commit = await captureScene(context, "commit", part(root, "active"));
    await pick("ep-value", 5);
    await record("remove-nonlast");
    await pick("ep-value", 6);
    await record("remove-last");
    await button("ep-outside");
    notes = { outsideReason: await text(part(root, "ep-outside-reason")) };
    assert.match(notes.outsideReason, /1[,.]5/u);
    await record("outside");
  } else if (variant === "pairs") {
    for (const key of ["pickup-yes", "courier-no", "other-yes"])
      await pick("pair-cell", key);
    await record("sample");
    await pick("pair-cell", "courier-yes");
    await record("remaining");
    await pick("pair-cell", "pickup-yes");
    await record("removed");
    for (const key of ["pickup-yes", "pickup-no", "other-no"])
      await pick("pair-cell", key);
    await record("full");
    await tableIdentity();
    commit = await captureScene(
      context,
      "commit",
      part(root, "pairs-table").locator("xpath=.."),
    );
  } else {
    assert.equal(variant, "bva");
    await button("confirm");
    await record("empty-confirm");
    await pick("bva-value", 10);
    await pick("bva-value", 11);
    await record("picked");
    await button("confirm");
    await record("upper-two");
    await absence(part(root, "bva-next-missing"));
    await choose(root, "bva-criterion", "three", context.mobile);
    await record("upper-three-pending");
    await button("confirm");
    await record("upper-three");
    assert.ok(await shown(part(root, "bva-next-missing")));
    await choose(root, "bva-scope", "both", context.mobile);
    await choose(root, "bva-criterion", "two", context.mobile);
    await record("both-two-pending");
    await button("confirm");
    await record("both-two");
    await choose(root, "bva-criterion", "three", context.mobile);
    await record("both-three-pending");
    await button("confirm");
    await record("both-three");
    await pick("bva-value", 5);
    await record("extra");
    commit = await captureScene(context, "commit", part(root, "bva-result"));
    await choose(root, "bva-scope", "upper", context.mobile);
    await choose(root, "bva-criterion", "two", context.mobile);
    await record("revisit");
    for (const key of [10, 11, 5]) await pick("bva-value", key);
    await record("remove-all");
  }
  await button("clear");
  assert.ok(
    await part(root, "prompt").evaluate((el) => el === document.activeElement),
    "Clear must focus the real prompt.",
  );
  await record("reset");
  if (variant === "ep") await absence(part(root, "ep-outside-reason"));
  await tableIdentity();
  if (persistent) await persistent.dispose();
  return {
    observed: {
      checkpoints: step.complete(),
      paper: fallbackEvidence.paper,
      layout: await measureFamilyLayout(root),
      assets: null,
      notes,
      reload: null,
    },
    captures: [commit, fallbackEvidence.capture],
  };
}
