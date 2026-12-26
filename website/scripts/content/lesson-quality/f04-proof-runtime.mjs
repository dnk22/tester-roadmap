import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  expectedCheckpoints,
  familyCaptureName,
  sceneNames,
  validAsset,
  validFamilyLayout,
} from "./f04-family-contract.mjs";
import { captureDocumentRect } from "./preview.mjs";

const clean = (text) => text.replace(/\s+/gu, " ").trim();
export const part = (root, name, key) =>
  root.locator(
    `[data-f04-part="${name}"]` +
      (key === undefined ? "" : `[data-f04-key="${key}"]`),
  );
export const realRoot = (card) =>
  card.locator("astro-island > [data-f04-family-root]");
export async function unique(locator) {
  await locator.waitFor({ state: "attached" });
  assert.equal(
    await locator.count(),
    1,
    "Expected one owned, actual DOM target.",
  );
  return locator;
}
export async function visible(locator) {
  await unique(locator);
  await locator.waitFor({ state: "visible" });
  assert.ok(
    await locator.evaluate(
      (el) =>
        !el.closest("[hidden],[inert],[aria-hidden='true']") &&
        el.getBoundingClientRect().width > 0 &&
        el.getBoundingClientRect().height > 0,
    ),
  );
  return locator;
}
export async function text(locator) {
  await visible(locator);
  const s = clean(await locator.innerText());
  assert.match(s, /\p{L}|\p{N}/u);
  return s;
}
export async function ratio(locator) {
  const value = await text(locator);
  const matches = [...value.matchAll(/(\d+)\s*\/\s*(\d+)/gu)];
  assert.equal(
    matches.length,
    1,
    "Expected one readable count and denominator: " + value,
  );
  return matches[0].slice(1).map(Number);
}
export async function numericList(locator) {
  const value = (await text(locator)).replaceAll("−", "-");
  return [...value.matchAll(/-?\d+/gu)].map(([number]) => Number(number));
}
export async function absence(locator) {
  assert.equal(
    await locator.count(),
    0,
    "Premature answer or duplicate active branch.",
  );
}
export async function shown(locator) {
  return (
    (await locator.count()) === 1 &&
    (await locator.isVisible()) &&
    (await locator.evaluate(
      (el) => !el.closest("[hidden],[inert],[aria-hidden='true']"),
    ))
  );
}
async function namedControl(locator) {
  await unique(locator);
  const info = await locator.evaluate((el) => {
    const label = [...(el.labels ?? [])].map((l) => l.innerText).join(" ");
    const labelled = (el.getAttribute("aria-labelledby") ?? "")
      .split(/\s+/u)
      .map((id) => el.ownerDocument.getElementById(id)?.innerText ?? "")
      .join(" ");
    return {
      tag: el.localName,
      type: el.type,
      role: el.getAttribute("role"),
      name:
        (el.getAttribute("aria-label") ?? "") +
        " " +
        label +
        " " +
        labelled +
        " " +
        (el.innerText ?? ""),
    };
  });
  assert.ok(
    /\p{L}|\p{N}/u.test(info.name),
    "Actual control must have a learner-facing name.",
  );
  assert.ok(
    info.tag === "button" ||
      ["radio", "checkbox", "button"].includes(info.type) ||
      ["radio", "checkbox", "button"].includes(info.role),
    "Not an actual action control.",
  );
  return info;
}
export async function click(root, name, mobile = false, key) {
  const control = part(root, name, key);
  await visible(control);
  const info = await namedControl(control);
  assert.ok(
    info.tag === "button" || info.role === "button" || info.type === "button",
  );
  if (mobile) await control.tap();
  else {
    await control.focus();
    await control.press("Enter");
  }
  return control;
}
export async function input(root, name, key) {
  // Hooks may be directly on a native control or on its actual fieldset.
  const direct = part(root, name, key);
  if ((await direct.count()) === 1) {
    const native = direct.locator("input[type=radio],input[type=checkbox]");
    if ((await native.count()) === 1) return native;
    return direct;
  }
  const nested = part(root, name).locator(`input[value="${key}"]`);
  return unique(nested);
}
export async function choose(root, name, key, mobile = false) {
  const control = await input(root, name, key);
  const info = await namedControl(control);
  if (["radio", "checkbox"].includes(info.type)) {
    if (!(await control.isChecked())) {
      if (mobile && (await control.isVisible())) await control.tap();
      else await control.check();
    }
    assert.equal(await control.isChecked(), true);
  } else {
    await visible(control);
    if (mobile) await control.tap();
    else {
      await control.focus();
      await control.press("Space");
    }
    const pressed = await control.getAttribute("aria-pressed");
    assert.ok(
      pressed === "true" || pressed === "false",
      "Expected a real stateful button.",
    );
  }
}
export async function toggle(root, name, key, mobile = false) {
  const control = part(root, name, key);
  await visible(control);
  await namedControl(control);
  const before = await control.getAttribute("aria-pressed");
  assert.ok(before === "false" || before === "true");
  if (mobile) await control.tap();
  else {
    await control.focus();
    await control.press("Space");
  }
  assert.equal(
    await control.getAttribute("aria-pressed"),
    String(before !== "true"),
  );
}
export async function selectedButtons(root, name, allowed) {
  const controls = part(root, name);
  assert.equal(await controls.count(), allowed.length);
  const states = await controls.evaluateAll((els) =>
    els.map((el) => ({
      key: el.getAttribute("data-f04-key"),
      pressed: el.getAttribute("aria-pressed"),
      tag: el.localName,
      visible:
        el.getClientRects().length > 0 && !el.closest("[hidden],[inert]"),
      label: (el.getAttribute("aria-label") ?? "") + " " + el.innerText,
    })),
  );
  assert.deepEqual(
    states.map((s) => s.key),
    allowed.map(String),
  );
  assert.ok(
    states.every(
      (s) =>
        s.tag === "button" &&
        s.visible &&
        /\p{L}|\p{N}/u.test(s.label) &&
        ["true", "false"].includes(s.pressed),
    ),
  );
  return allowed
    .map(String)
    .filter((key) => states.some((s) => s.key === key && s.pressed === "true"));
}
export async function checkedValue(root, name, allowed, nullable = false) {
  let checked = [];
  for (const key of allowed) {
    const control = await input(root, name, key);
    if (await control.isChecked()) checked.push(key);
  }
  if (nullable && checked.length === 0) return null;
  assert.equal(
    checked.length,
    1,
    "Native radio group must have exactly one selected value.",
  );
  return checked[0];
}
export async function activate(card, firstControl, mobile = false) {
  const root = await unique(realRoot(card));
  const first = part(root, firstControl).first();
  const switches = root.locator(
    '[data-f04-part="activate"],[data-decision-activate]',
  );
  await card.scrollIntoViewIfNeeded();
  if (!(await first.isVisible())) {
    await Promise.any([
      first.waitFor({ state: "visible", timeout: 10000 }),
      switches.first().waitFor({ state: "visible", timeout: 10000 }),
    ]);
    if (!(await first.isVisible())) {
      const button = await visible(switches.first());
      await namedControl(button);
      if (mobile) await button.tap();
      else {
        await button.focus();
        await button.press("Enter");
      }
    }
  }
  await first.waitFor({ state: "visible", timeout: 10000 });
  return root;
}
export async function measureFamilyLayout(root) {
  const measured = await root.evaluate((element) => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
    card: element.getBoundingClientRect().width,
  }));
  assert.ok(
    validFamilyLayout(measured, measured.viewport),
    "Actual widget/page overflow or no size.",
  );
  return measured;
}
export async function recordAsset(
  page,
  img,
  container,
  expected,
  width,
  floor = 0,
  wideThreshold = 0,
) {
  await visible(img);
  await img.evaluate(async (image) => {
    await image.decode();
  });
  const current = await img.evaluate((image) => {
    const figure = image.closest("figure");
    return {
      source: image.currentSrc,
      naturalWidth: image.naturalWidth,
      naturalHeight: image.naturalHeight,
      imageWidth: image.getBoundingClientRect().width,
      figureWidth: figure?.getBoundingClientRect().width,
    };
  });
  const region = await container.boundingBox();
  assert.ok(region && region.width > 0);
  const tier = Object.keys(expected).find(
    (key) =>
      expected[key].width === current.naturalWidth &&
      expected[key].height === current.naturalHeight,
  );
  assert.ok(tier, "Unexpected effective image geometry.");
  const source = new URL(current.source);
  assert.equal(source.origin, new URL(page.url()).origin);
  assert.ok(
    source.pathname.endsWith(".svg"),
    "Asset must be emitted, same-origin SVG.",
  );
  const response = await page.request.get(source.href);
  assert.equal(response.status(), 200);
  const sha256 = createHash("sha256")
    .update(await response.body())
    .digest("hex");
  const asset = {
    ...current,
    source: source.pathname + source.search,
    tier,
    sha256,
    containerWidth: region.width,
  };
  assert.ok(
    validAsset(asset, expected, width, floor, wideThreshold),
    "Unexpected actual currentSrc, asset bytes, or width.",
  );
  return asset;
}
export async function checkOverlay(root, imagePart, overlayPart) {
  const image = await part(root, imagePart).boundingBox();
  const overlay = await part(root, overlayPart).boundingBox();
  assert.ok(
    image &&
      overlay &&
      ["x", "y", "width", "height"].every(
        (k) => Math.abs(image[k] - overlay[k]) <= 2,
      ),
    "Graph overlay is not aligned to the selected image.",
  );
}
export async function captureScene(
  context,
  scene,
  locator,
  { noJs = false, disclosure = false } = {},
) {
  if (!sceneNames(context.item.kind, context.width).includes(scene))
    return null;
  const filename = familyCaptureName(context.stem, context.item.kind, scene);
  const proof = await captureDocumentRect(
    noJs ? context.noJs : context.page,
    locator,
    filename,
    { waitForFrames: !noJs, disclosure },
  );
  return { scene, ...proof };
}

async function visibleFeedback(details) {
  return details.evaluate((el) => {
    if (!el.open) return "";
    const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = el.ownerDocument.createRange(),
      chunks = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement,
        value = node.textContent.trim();
      if (
        !value ||
        parent.closest("summary,[hidden],[inert],[aria-hidden='true']")
      )
        continue;
      if (parent.closest("details:not([open])")) continue;
      range.selectNodeContents(node);
      if (
        [...range.getClientRects()].some((r) => r.width > 0 && r.height > 0) &&
        getComputedStyle(parent).visibility === "visible"
      )
        chunks.push(value);
    }
    return chunks.join(" ");
  });
}
// Read actual browser-disabled response and deliberately use each named
// native disclosure. A no-JS marker is not evidence by itself.
export async function paperProof(
  fallback,
  context,
  externalNames = [],
  scene = "paper",
  verifyVisiblePaper,
) {
  const root = await visible(realRoot(fallback));
  assert.equal(
    await root.locator("button,input,select,textarea,[role=button]").count(),
    0,
  );
  const paper = await visible(part(root, "paper"));
  const paperText = await text(paper);
  if (verifyVisiblePaper) await verifyVisiblePaper(root);
  const internal = await root.locator("details").all();
  const external = [];
  if (context.canonical) {
    for (const name of externalNames)
      external.push(
        await unique(context.noJs.locator(`[data-f04-disclosure="${name}"]`)),
      );
  }
  const checks = [...internal, ...external];
  for (const detail of checks)
    assert.equal(await detail.getAttribute("open"), null);
  const summaries = [];
  let capture;
  for (const detail of checks) {
    // Native nested details may need their declared native parent opened.
    const ancestors = await detail.evaluate((el) => {
      const values = [];
      for (let p = el.parentElement; p; p = p.parentElement)
        if (p.tagName === "DETAILS") values.unshift(p);
      return values.map((p) =>
        [...el.ownerDocument.querySelectorAll("details")].indexOf(p),
      );
    });
    const toggled = [];
    for (const ordinal of ancestors) {
      const ancestor = context.noJs.locator("details").nth(ordinal);
      if ((await ancestor.getAttribute("open")) === null) {
        await ancestor.locator(":scope > summary").click();
        toggled.push(ancestor);
      }
    }
    const summary = detail.locator(":scope > summary");
    const name = await text(summary);
    assert.equal(await detail.getAttribute("open"), null);
    await summary.click();
    assert.notEqual(await detail.getAttribute("open"), null);
    const verifyCapturedPaper = verifyVisiblePaper
      ? await verifyVisiblePaper(detail)
      : undefined;
    const reason = clean(await visibleFeedback(detail));
    assert.ok(reason.length >= 8 && /\p{L}|\p{N}/u.test(reason));
    summaries.push({ name, feedbackLength: reason.length });
    if (!capture) {
      capture = await captureScene(context, scene, detail, {
        noJs: true,
        disclosure: true,
      });
      if (capture && verifyCapturedPaper) await verifyCapturedPaper();
    }
    await summary.click();
    assert.equal(await detail.getAttribute("open"), null);
    for (const ancestor of toggled.reverse())
      await ancestor.locator(":scope > summary").click();
  }
  if (!capture)
    capture = await captureScene(context, scene, paper, { noJs: true });
  return {
    root,
    paper: { textLength: paperText.length, checks: summaries },
    capture,
  };
}

export function checkpointRecorder(variant) {
  const observed = [];
  const expected = expectedCheckpoints(variant);
  return {
    async read(id, read) {
      assert.equal(id, expected[observed.length]?.[0]);
      const value = await read();
      assert.deepEqual(
        value,
        expected[observed.length][1],
        "Unexpected actual " + variant + " " + id + " state",
      );
      observed.push([id, value]);
      return value;
    },
    complete() {
      assert.equal(observed.length, expected.length);
      return observed;
    },
  };
}
