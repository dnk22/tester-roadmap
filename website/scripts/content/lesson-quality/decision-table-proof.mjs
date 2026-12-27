import assert from "node:assert/strict";
import { setTimeout as sampleAfter } from "node:timers/promises";
import { expectedDefault } from "./f04-family-contract.mjs";
import {
  activate,
  absence,
  captureScene,
  checkpointRecorder,
  choose,
  click,
  input,
  measureFamilyLayout,
  paperProof,
  part,
  ratio,
  shown,
  text,
  unique,
} from "./f04-proof-runtime.mjs";

const slotKeys = ["1", "2", "3", "4"];
const caseKeys = ["case-1", "case-2", "case-3", "case-4"];
async function visibleBranch(locator) {
  if (!(await locator.count())) return false;
  assert.ok(
    await shown(locator),
    "Solved branch must not linger hidden in active DOM.",
  );
  return true;
}
async function readActualCase(row) {
  const full = await text(part(row, "case-actual-rule"));
  const reduced = await text(part(row, "case-actual-reduced"));
  const fee = await text(part(row, "case-actual-fee"));
  const rule = full.match(/\bR[1-4]\b/u)?.[0];
  const group = reduced.match(/\b[MHL]\b/u)?.[0];
  const amount = fee.match(/\b(?:0|30)\b/u)?.[0];
  assert.ok(
    rule && group && amount !== undefined,
    "Actual row must expose real rule, group and fee.",
  );
  return [rule, group, Number(amount)];
}
export async function decisionTableSnapshot(root) {
  const checked = [];
  for (const slot of slotKeys) {
    const record = part(root, "checked-slot", slot);
    if (await record.count()) {
      assert.ok(await shown(record));
      assert.match(await text(record), /\p{L}/u);
      checked.push(slot);
    }
  }
  const canonical = await visibleBranch(part(root, "canonical"));
  const reduced = await visibleBranch(part(root, "reduced"));
  const rows = [];
  for (const key of caseKeys) {
    const row = part(root, "case-row", key);
    if (await row.count()) rows.push([key, ...(await readActualCase(row))]);
  }
  let c2 = "absent";
  if (await part(root, "c2-answer").count()) {
    assert.ok(await shown(part(root, "c2-answer")));
    c2 = "answer";
  } else if (await shown(part(root, "c2-reveal"))) c2 = "offer";
  const fullIds = reduced
    ? [
        ...new Set(
          (await text(part(root, "case-full-coverage"))).match(
            /\bR[1-4]\b/gu,
          ) ?? [],
        ),
      ]
    : null;
  const reducedIds = reduced
    ? [
        ...new Set(
          (await text(part(root, "case-reduced-coverage"))).match(
            /\b[MHL]\b/gu,
          ) ?? [],
        ),
      ]
    : null;
  return {
    checked,
    canonical,
    reduced,
    full: reduced ? await ratio(part(root, "case-full-coverage")) : null,
    reducedCount: reduced
      ? await ratio(part(root, "case-reduced-coverage"))
      : null,
    rows,
    fullIds,
    reducedIds,
    c2,
  };
}
async function localScrollRegion(region) {
  const geometry = await region.evaluate((el) => ({
    role: el.getAttribute("role"),
    label: el.getAttribute("aria-labelledby"),
    tabIndex: el.tabIndex,
    scroll: el.scrollWidth,
    client: el.clientWidth,
  }));
  assert.equal(geometry.role, "region");
  assert.ok(geometry.label && geometry.tabIndex === 0 && geometry.client > 0);
  if (geometry.scroll > geometry.client + 1) {
    await region.focus();
    assert.ok(await region.evaluate((el) => el === document.activeElement));
    for (
      let i = 0;
      i < 12 && (await region.evaluate((el) => el.scrollLeft)) === 0;
      i++
    )
      await region.press("ArrowRight");
    assert.ok(
      (await region.evaluate((el) => el.scrollLeft)) > 0,
      "Local table must be keyboard scrollable.",
    );
  }
}
// A native keyboard scroll is compositor-driven and may still move after the
// first non-zero scrollLeft. Sample the real offset (also in a no-JS context)
// until both the required condition and a stable position are observed. The
// polling interval is not a fixed sleep or a substitute for the condition.
async function settledPaperScroll(region, accepts, description) {
  const deadline = performance.now() + 2500;
  let previous;
  let stableSince;
  let stableSamples = 0;
  let latest;
  do {
    latest = await region.evaluate((element) => ({
      left: element.scrollLeft,
      max: element.scrollWidth - element.clientWidth,
    }));
    const now = performance.now();
    if (
      accepts(latest) &&
      previous?.left === latest.left &&
      previous?.max === latest.max
    ) {
      stableSince ??= now;
      stableSamples++;
      if (stableSamples >= 4 && now - stableSince >= 80) return latest;
    } else {
      stableSince = undefined;
      stableSamples = 0;
    }
    previous = latest;
    await sampleAfter(16);
  } while (performance.now() < deadline);
  assert.fail(description + ": last actual offset " + JSON.stringify(latest));
}

async function assertPaperLeftEdge(region) {
  assert.ok(
    await region.evaluate((element) => {
      const first = element.querySelector("table > thead th");
      const firstCell = element.querySelector("table > tbody tr > :is(th,td)");
      const bounds = element.getBoundingClientRect();
      return (
        element.scrollLeft === 0 &&
        window.scrollX === 0 &&
        document.documentElement.scrollWidth <= window.innerWidth + 1 &&
        Boolean(first?.innerText.trim()) &&
        [first, firstCell].every((cell) => {
          if (!cell) return false;
          const rect = cell.getBoundingClientRect();
          return (
            rect.left >= bounds.left - 1 &&
            rect.left < bounds.right &&
            rect.width > 0 &&
            rect.height > 0 &&
            getComputedStyle(cell).visibility === "visible"
          );
        })
      );
    }),
    "Paper table must return to the initial left edge with its actual first native header and cell visible.",
  );
}

// B1 owns its paper tables. Open native disclosures must fit the actual
// viewport, while only their named table regions may scroll horizontally.
// Verify the rightmost header is reachable within each region and restore the
// original left edge before taking the real paper screenshot.
async function verifyVisiblePaper(container) {
  const box = await container.evaluate((element) => {
    const { left, right, width } = element.getBoundingClientRect();
    return {
      left,
      right,
      width,
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
    };
  });
  assert.ok(
    box.left >= -1 &&
      box.right <= box.viewport + 1 &&
      box.width > 0 &&
      box.document <= box.viewport + 1,
    "B1 open native paper overflows the viewport: " + JSON.stringify(box),
  );
  const restored = [];
  for (const region of await container.locator(".dt-scroll").all()) {
    const initial = await region.evaluate((element) => {
      if (element.closest("details:not([open])")) return null;
      const { left, right, width } = element.getBoundingClientRect();
      const label = element.getAttribute("aria-labelledby");
      const caption = element.querySelector("table > caption");
      const headers = [...element.querySelectorAll("table > thead th")];
      return {
        left,
        right,
        width,
        client: element.clientWidth,
        scroll: element.scrollWidth,
        role: element.getAttribute("role"),
        tabIndex: element.tabIndex,
        overflow: getComputedStyle(element).overflowX,
        named: label === caption?.id && Boolean(caption?.innerText.trim()),
        columns: headers.length,
        native: headers.every((th) => th.getAttribute("scope") === "col"),
      };
    });
    if (!initial) continue;
    assert.ok(
      initial.left >= box.left - 1 &&
        initial.right <= box.right + 1 &&
        initial.width > 0 &&
        initial.client > 0 &&
        initial.role === "region" &&
        initial.tabIndex === 0 &&
        initial.named &&
        initial.columns >= 2 &&
        initial.native,
      "B1 native paper table region is not contained, named or semantic: " +
        JSON.stringify(initial),
    );
    if (initial.scroll > initial.client + 1) {
      assert.ok(
        ["auto", "scroll"].includes(initial.overflow),
        "Only the local native table region may horizontally scroll.",
      );
      await region.evaluate((element) => {
        element.scrollTo({ left: 0, behavior: "instant" });
      });
      await settledPaperScroll(
        region,
        ({ left }) => left === 0,
        "B1 paper table did not settle at its initial edge",
      );
      await localScrollRegion(region);
      await settledPaperScroll(
        region,
        ({ left }) => left > 0,
        "B1 native keyboard scroll did not settle after actual movement",
      );
      // Verify the real programmatic maximum separately, after native
      // keyboard scrolling has settled instead of racing its animation.
      await region.evaluate((element) => {
        element.scrollTo({ left: element.scrollWidth, behavior: "instant" });
      });
      await settledPaperScroll(
        region,
        ({ left, max }) => Math.abs(max - left) <= 1,
        "B1 last paper column is not reachable in the local scroll region",
      );
      assert.ok(
        await region.evaluate((element) => {
          const last = [...element.querySelectorAll("table > thead th")].at(-1);
          const lastCell = [
            ...element.querySelectorAll("table > tbody tr > :is(th,td)"),
          ].at(-1);
          const bounds = element.getBoundingClientRect();
          return (
            window.scrollX === 0 &&
            document.documentElement.scrollWidth <= window.innerWidth + 1 &&
            Boolean(last?.innerText.trim()) &&
            [last, lastCell].every((cell) => {
              if (!cell) return false;
              const rect = cell.getBoundingClientRect();
              return (
                rect.right <= bounds.right + 1 &&
                rect.right > bounds.left &&
                rect.width > 0 &&
                rect.height > 0 &&
                getComputedStyle(cell).visibility === "visible"
              );
            })
          );
        }),
        "The actual final native column header or cell remains clipped at the scroll end.",
      );
      await region.evaluate((element) => {
        element.scrollTo({ left: 0, behavior: "instant" });
      });
      await settledPaperScroll(
        region,
        ({ left }) => left === 0,
        "Paper table must return to the initial left edge before capture",
      );
      await assertPaperLeftEdge(region);
      restored.push(region);
    }
  }
  // Recheck the exact same actual regions after the screenshot is taken
  // (before the native disclosure is closed), so a late scroll cannot
  // silently turn its capture into a different learner-facing state.
  return async () => {
    for (const region of restored) await assertPaperLeftEdge(region);
  };
}
async function assertRealTable(root, name, expectedColumns) {
  const table = await unique(part(root, name));
  await localScrollRegion(table);
  assert.equal(await table.locator("caption").count(), 1);
  const cells = await table.locator("thead th").all();
  assert.ok(cells.length >= expectedColumns);
  assert.ok((await table.locator("tbody th").count()) >= 2);
  const actual = await text(table);
  assert.match(actual, /\p{L}/u);
}
async function chooseTarget(root, key, mobile) {
  for (const candidate of slotKeys) {
    const control = await input(root, "target", candidate);
    if (candidate !== key && (await control.isChecked()))
      await control.uncheck();
  }
  await choose(root, "target", key, mobile);
}
export async function checkDecisionTableDefault(card, item, mobile) {
  const root = await activate(card, "classification", mobile);
  const snapshot = await decisionTableSnapshot(root);
  assert.deepEqual(snapshot, expectedDefault(item.family.variant));
  return snapshot;
}
export async function verifyDecisionTable(card, fallback, context) {
  const paper = await paperProof(
    fallback,
    context,
    [],
    "paper",
    verifyVisiblePaper,
  );
  const paperRoot = await unique(fallback.locator("[data-f04-family-root]"));
  assert.equal(await part(paperRoot, "independent-example").count(), 2);
  const before = await unique(card.locator("[data-f04-family-root]"));
  const retainedExamples = await part(
    before,
    "independent-example",
  ).elementHandles();
  assert.equal(retainedExamples.length, 2);
  const firstExample = part(before, "independent-example", "one");
  const firstSummary = firstExample.locator(":scope > summary");
  await firstSummary.click();
  assert.notEqual(await firstExample.getAttribute("open"), null);
  const root = await activate(card, "classification", context.mobile);
  assert.notEqual(await firstExample.getAttribute("open"), null);
  assert.equal(
    await part(root, "independent-example", "stock").getAttribute("open"),
    null,
  );
  for (const example of retainedExamples)
    assert.ok(
      await example.evaluate(
        (el) => el.isConnected && el.closest("[data-f04-family-root]") !== null,
      ),
    );
  assert.equal(
    await root
      .locator('[data-f04-part="paper"],[data-f04-part="paper-c"]')
      .count(),
    0,
    "Paper answer subtrees must unmount in active Builder.",
  );
  const independent = retainedExamples;
  const step = checkpointRecorder("b02");
  const record = (name) => step.read(name, () => decisionTableSnapshot(root));
  const button = (name, key) => click(root, name, context.mobile, key);
  const select = (scope, name, key) =>
    choose(scope, name, String(key), context.mobile);
  async function edit(key, member, threshold, fee) {
    await select(root, "slot", key);
    const editor = await unique(part(root, "slot-editor", key));
    await select(editor, "member", member);
    await select(editor, "threshold", threshold);
    await select(editor, "fee", fee);
  }
  async function check(key) {
    await chooseTarget(root, key, context.mobile);
    await button("slots-check");
  }
  const checkCount = async (expected) => {
    assert.deepEqual(await ratio(part(root, "a-progress")), [expected, 4]);
  };
  await record("default");
  await select(root, "classification", "member");
  await select(root, "classification", "threshold");
  await button("classification-check");
  await record("classified");
  await edit("1", "T", "T", "30");
  await check("1");
  await record("checked-one");
  await checkCount(1);
  const checkedReason = await text(part(root, "checked-slot", "1"));
  // Two actually checked copies of the same tuple must not increase coverage.
  await edit("2", "T", "T", "0");
  await check("2");
  await record("duplicate-tuple");
  await checkCount(1);
  await edit("2", "T", "F", "0");
  await record("invalidate-slot");
  await check("2");
  await edit("3", "F", "T", "0");
  await check("3");
  await edit("4", "F", "F", "30");
  await check("4");
  await record("checked-all");
  await checkCount(4);
  await assertRealTable(root, "full-table", 4);
  await edit("4", "F", "F", "0");
  await record("invalidated");
  await checkCount(3);
  await check("4");
  await record("restored");
  await select(root, "compare-one", "keep");
  await button("compare-one-check");
  const comparisonReason = await text(part(root, "compare-one-feedback"));
  await record("comparison-one");
  await select(root, "compare-two", "different");
  await button("compare-two-check");
  await record("comparison-two");
  await assertRealTable(root, "reduced-table", 3);
  async function add(key, rule, fee) {
    await select(root, "case-data", key);
    await select(root, "case-rule", rule);
    await select(root, "case-fee", fee);
    await button("case-add");
  }
  await add("case-1", "R2", "30");
  await add("case-2", "R3", "0");
  await add("case-3", "R4", "30");
  await record("starter");
  await add("case-1", "R4", "30");
  await record("repeated");
  await button("c2-reveal");
  await record("c2");
  await add("case-4", "R2", "0");
  await record("full");
  const committedRow = part(root, "case-row", "case-4");
  const region = committedRow.locator(
    'xpath=ancestor::*[contains(concat(" ",normalize-space(@class)," ")," lc-table-scroll ")][1]',
  );
  await localScrollRegion(region);
  const capture = await captureScene(context, "commit", region);
  await button("case-remove", "case-1");
  await record("different-three");
  await button("case-clear");
  await record("clear-c");
  await button("reset");
  assert.ok(
    await part(root, "prompt").evaluate((el) => el === document.activeElement),
    "Reset must return focus to the actual A prompt.",
  );
  await record("reset");
  assert.notEqual(await firstExample.getAttribute("open"), null);
  assert.equal(
    await part(root, "independent-example", "stock").getAttribute("open"),
    null,
  );
  await firstSummary.click();
  for (const example of independent) {
    assert.equal(
      await example.evaluate(
        (el) =>
          el.isConnected &&
          el.getAttribute("data-f04-part") === "independent-example",
      ),
      true,
    );
    await example.dispose();
  }
  await absence(part(root, "paper"));
  await absence(part(root, "paper-c"));
  return {
    observed: {
      checkpoints: step.complete(),
      paper: paper.paper,
      layout: await measureFamilyLayout(root),
      assets: null,
      notes: { checkedReason, comparisonReason },
      reload: null,
    },
    captures: [capture, paper.capture],
  };
}
