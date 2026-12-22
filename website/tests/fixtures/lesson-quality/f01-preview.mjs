import { once } from "node:events";
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serializeOuter, parse } from "parse5";
import { chromium } from "playwright";
import { inspectLesson } from "../../../scripts/content/lesson-quality/inspect.mjs";
import {
  changedRouteUnits,
  routesAt,
} from "../../../scripts/content/lesson-quality/routes.mjs";
import {
  gitReader,
  productPaths,
  readLesson,
  selectUnits,
  sha256,
} from "../../../scripts/content/lesson-quality/scope.mjs";
import { createStaticFixture } from "../staticBuildFixture.mjs";

const repository = "dnk22/tester-roadmap";
const branch = "content/f01-learning-experience-refinement";
const task = "F01-LEARNING-EXPERIENCE-REFINEMENT";
const approvedBlob = "0d792544f8f83e772b7fca5bce5cd1fafadd1493";
const spec = `docs/refinements/${task}.md`;
const record = `docs/workflows/development/tasks/active/${task}.md`;
const moduleId = "foundation-f01";
const overviewPath = "/learn/foundation/fundamentals-of-testing/";
const lessonSlugs = [
  "what-is-software-testing",
  "software-quality-qa-qc",
  "errors-defects-failures-debugging",
  "seven-principles-of-testing",
  "test-process-activities",
  "testware-traceability",
  "test-roles-skills-independence",
];
const unitKeys = lessonSlugs.map((slug) => `${moduleId}-${slug}:vi`);
const historicalKeys = [
  "newbie-n04-http-https:vi",
  "newbie-n09-system-state-observation:vi",
  "newbie-n08-work-organization:vi",
];
const permalink = ".sl-heading-wrapper > a.sl-anchor-link";
const keyboardFragment = "quy-tắc-về-thời-hạn-hủy";
const pointerFragment = "cùng-một-tính-năng-hai-căn-cứ-đối-chiếu";

const lessonBody = ".lesson-body.learning-content";
const overviewBody = ".learning-content.overview-body";
const root = fileURLToPath(new URL("../../../../", import.meta.url));
const limitMs = 75_000;
const maxPngBytes = 6 * 1024 ** 2;
const reservedJourneyBytes = 768 * 1024;
const replacementWindowMs = 20_000;
const replacementAttemptMs = 4_000;
const finalizationReserveMs = 5_000;

export const f01ViewportCases = {
  overview: [
    [1440, "light"],
    [390, "dark"],
  ],
  lesson: [
    [320, "light"],
    [768, "dark"],
    [1024, "light"],
  ],
  fallback: [
    [1440, "dark"],
    [390, "light"],
    [768, "dark"],
  ],
  journey: [[768, "dark"]],
};

export function headingReflowGroups(shellLocale, traced = false) {
  const original =
    shellLocale === "vi"
      ? f01ViewportCases.lesson
      : traced
        ? f01ViewportCases.fallback
        : [];
  const cases = [...f01ViewportCases.lesson, ...f01ViewportCases.overview];
  return ["light", "dark"].map((theme) =>
    cases.filter(
      ([width, color]) =>
        color === theme &&
        !original.some(
          ([observedWidth, observedColor]) =>
            width === observedWidth && color === observedColor,
        ),
    ),
  );
}

export function replacementPngBudget({
  requiredChecks,
  expectedRequiredChecks,
  requiredFinished,
  expired,
}) {
  const requiredPassed =
    requiredFinished &&
    !expired &&
    expectedRequiredChecks > 0 &&
    requiredChecks.length === expectedRequiredChecks &&
    requiredChecks.every(({ outcome }) => outcome === "PASS");
  return maxPngBytes - (requiredPassed ? 0 : reservedJourneyBytes);
}

class EvidenceError extends Error {}

function check(ok, message) {
  if (!ok) throw new EvidenceError(message);
}

const equalSet = (actual, expected) =>
  JSON.stringify([...actual].sort()) === JSON.stringify([...expected].sort());

export function isCiPullRequest(env) {
  return (
    env.GITHUB_ACTIONS === "true" &&
    env.GITHUB_EVENT_NAME === "pull_request" &&
    env.GITHUB_REPOSITORY === repository &&
    env.GITHUB_WORKFLOW === "Website CI"
  );
}

export function resolveF01Candidate(env, event, reader) {
  if (!isCiPullRequest(env)) return null;
  const pr = event?.pull_request;
  if (pr?.head?.ref !== branch && env.GITHUB_HEAD_REF !== branch) return null;
  // A fork using the same branch name is not the approved feature branch.
  if (pr?.head?.repo?.full_name && pr.head.repo.full_name !== repository)
    return null;
  check(
    event?.repository?.full_name === repository &&
      pr?.head?.repo?.full_name === repository &&
      pr?.base?.repo?.full_name === repository &&
      pr?.head?.ref === branch &&
      env.GITHUB_HEAD_REF === branch,
    "Missing or inconsistent same-repository PR provenance.",
  );
  if (pr.base.ref !== "dev" && env.GITHUB_BASE_REF !== "dev") return null;
  check(
    pr.base.ref === "dev" && env.GITHUB_BASE_REF === "dev",
    "Missing or inconsistent PR target dev.",
  );

  const base = pr.base.sha;
  const sourceHead = pr.head.sha;
  const candidate = env.GITHUB_SHA;
  const fullSha = /^[a-f0-9]{40}$/u;
  check(
    [base, sourceHead, candidate].every(
      (ref) => typeof ref === "string" && fullSha.test(ref),
    ),
    "Missing or invalid exact B/H/T revisions.",
  );
  check(
    [base, sourceHead, candidate].every((ref) => reader.commit(ref) === ref) &&
      reader.commit("HEAD") === candidate &&
      reader.isAncestor(base, candidate) &&
      reader.isAncestor(sourceHead, candidate) &&
      reader.git("show", "-s", "--format=%P", candidate).trim() ===
        `${base} ${sourceHead}`,
    "Checkout is not the exact ordered PR test merge of B and H.",
  );
  check(
    [sourceHead, candidate].every(
      (ref) =>
        reader.git("rev-parse", `${ref}:${spec}`).trim() === approvedBlob &&
        reader
          .read(ref, record)
          .split("\n")
          .some(
            (line) =>
              line.startsWith("- Approved revision:") &&
              line.includes(`immutable blob \`${approvedBlob}\``),
          ),
    ),
    "Current approved F01 record/specification binding is missing.",
  );
  const product = reader.product(candidate);
  check(
    product === reader.product(sourceHead),
    "PR head and tested merge have different product fingerprints.",
  );
  check(
    !reader
      .git("diff", "--name-only", candidate, "--", ...productPaths)
      .trim() &&
      !reader
        .git(
          "ls-files",
          "--others",
          "--exclude-standard",
          "--",
          ...productPaths,
        )
        .trim(),
    "The tested product checkout is not exact.",
  );
  return { sourceHead, candidate, base, product };
}

export function selectPublishedF01(reader, { base, candidate }) {
  const all = routesAt(reader, candidate);
  const released = routesAt(reader, candidate, { includeDrafts: false });
  const routeChanges = new Set([
    ...changedRouteUnits(routesAt(reader, base), all),
    ...changedRouteUnits(
      routesAt(reader, base, { includeDrafts: false }),
      released,
    ),
  ]);
  const expected = new Set(unitKeys);
  const module = selectUnits(reader, candidate, candidate, { moduleId });
  check(
    equalSet(
      module.map(({ key }) => key),
      expected,
    ) && module.every(({ lesson }) => lesson.status === "published"),
    "Expected exactly the seven approved published F01 lesson identities.",
  );
  const units = selectUnits(reader, base, candidate, { routeChanges }).filter(
    ({ key }) => expected.has(key),
  );
  if (!units.length) return null;
  check(
    equalSet(
      units.map(({ key }) => key),
      expected,
    ) && units.every(({ mode }) => mode === "lesson"),
    "Eligible F01 preview is missing one or more changed lesson units.",
  );
  const releasePaths = new Set(
    [...released.values()].flatMap((entries) =>
      entries.map(({ path }) => path),
    ),
  );
  return {
    units: unitKeys.map((key, index) => {
      const { lesson } = units.find((entry) => entry.key === key);
      const routes = released.get(key) ?? [];
      const path = overviewPath + lessonSlugs[index] + "/";
      check(
        equalSet(
          routes.map((route) => route.path),
          [path, "/en" + path],
        ) &&
          routes.every(
            ({ shellLocale, source, path: href }) =>
              source === lesson.path &&
              shellLocale === (href.startsWith("/en/") ? "en" : "vi"),
          ),
        `L0${index + 1}: canonical release locale/route source mismatch.`,
      );
      return { key, lesson, routes };
    }),
    historical: historicalKeys.map((key) => {
      const routes = released.get(key) ?? [];
      check(
        equalSet(
          routes.map(({ shellLocale }) => shellLocale),
          ["vi", "en"],
        ) &&
          routes.every(
            ({ source, path, shellLocale }) =>
              source === routes[0].source &&
              path.startsWith(
                shellLocale === "en" ? "/en/learn/newbie/" : "/learn/newbie/",
              ),
          ),
        "Historical heading control is missing a canonical release route.",
      );
      const path = routes[0].source;
      const lesson = readLesson(path, reader.read(candidate, path));
      check(
        lesson?.status === "published" &&
          `${lesson.id}:${lesson.locale}` === key,
        "Historical heading control is not the expected published lesson.",
      );
      return { key, lesson, routes };
    }),
    excluded: [...all.values()].flatMap((entries) =>
      entries
        .filter(({ path }) => !releasePaths.has(path))
        .map(({ path }) => path),
    ),
  };
}

async function readHtml(dist, route) {
  return readFile(join(dist, route, "index.html"), "utf8");
}

function overviewHash(html) {
  const matches = [];
  function visit(node) {
    if (
      node.attrs?.some(
        ({ name, value }) =>
          name === "class" && value.split(/\s+/u).includes("overview-body"),
      )
    )
      matches.push(node);
    node.childNodes?.forEach(visit);
  }
  visit(parse(html));
  check(matches.length === 1, "Expected one canonical Overview body.");
  return sha256(serializeOuter(matches[0]));
}

async function prepareRoutes(dist, selection, manifest) {
  for (const route of selection.excluded) {
    const absent = await access(join(dist, route, "index.html")).then(
      () => false,
      (error) => {
        if (error.code !== "ENOENT") throw error;
        return true;
      },
    );
    check(absent, "Normal dist contains a non-release lesson route.");
  }
  const load = async (
    path,
    shellLocale,
    key,
    lesson,
    target = manifest.routes,
  ) => {
    const html = await readHtml(dist, path);
    check(!html.includes("data-content-draft"), "Draft markup in normal dist.");
    const output = {
      path,
      shellLocale,
      contentLocale: "vi",
      key,
      htmlSha256: sha256(html),
      bodySha256: lesson
        ? inspectLesson(html, lesson, path).sha256
        : overviewHash(html),
    };
    target.push(output);
    return output;
  };
  for (const { key, lesson, routes } of selection.units)
    for (const { path, shellLocale } of routes)
      await load(path, shellLocale, key, lesson);
  for (const { key, lesson, routes } of selection.historical)
    for (const { path, shellLocale } of routes)
      await load(path, shellLocale, key, lesson, manifest.historicalRoutes);
  return load(overviewPath, "vi", moduleId);
}

async function visit(page, origin, route, viewport, theme) {
  await page.setViewportSize(viewport);
  await page.emulateMedia({ colorScheme: theme });
  const url = origin + route.path;
  const response = await page.goto(url, { waitUntil: "load" });
  check(
    response?.status() === 200 &&
      response.url() === url &&
      sha256(await response.body()) === route.htmlSha256,
    "Browser response does not match the exact physical HTML.",
  );
  return exactRender(page, route, theme);
}

async function exactRender(page, route, theme) {
  const body = page.locator(route.key === moduleId ? overviewBody : lessonBody);
  check(
    (await body.count()) === 1 &&
      (await body.getAttribute("lang")) === route.contentLocale &&
      (await page.locator("html").getAttribute("lang")) === route.shellLocale &&
      (await page.locator("html").getAttribute("data-theme")) === theme,
    "Rendered body, shell locale, or requested theme did not match.",
  );
  return body;
}

async function reuseRender(page, origin, route, viewport, theme) {
  // The first viewport of each same-theme group already bound these exact
  // served bytes. Resizing that document avoids a separate build/load per case.
  const url = origin + route.path;
  check(page.url() === url, "Cannot resize a different or navigated document.");
  await page.setViewportSize(viewport);
  await page.waitForFunction(async (width) => {
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    return window.innerWidth === width;
  }, viewport.width);
  check(page.url() === url, "Document navigated while resizing.");
  return exactRender(page, route, theme);
}

export function anchorPointerEvidence(link) {
  const doc = link.ownerDocument;
  const box = link.getBoundingClientRect();
  const style = doc.defaultView.getComputedStyle(link, "::after");
  const insets = ["left", "right", "top", "bottom"].map((side) =>
    Number.parseFloat(style[side]),
  );
  const [left, right] = insets;
  const hit = (x) => {
    const y = box.top + box.height / 2;
    const target = doc.elementFromPoint(x, y);
    return { x, y, ownsPoint: !!target && link.contains(target) };
  };
  return {
    visibleLinkBox: box.width > 0 && box.height > 0,
    insets,
    activePseudo:
      style.content !== "none" &&
      style.content !== "normal" &&
      style.position === "absolute",
    start: hit(box.left + left / 2),
    end: hit(box.right - right / 2),
  };
}

async function enteredFragment(page, id) {
  const actual = await page.waitForFunction((expected) => {
    const target = document.getElementById(expected);
    const header = document.querySelector("header.shell-header");
    const toolbar = document.querySelector(".content-toolbar");
    if (
      !target ||
      !header ||
      !toolbar ||
      decodeURIComponent(location.hash.slice(1)) !== expected
    )
      return null;
    const headerBox = header.getBoundingClientRect();
    const toolbarBox = toolbar.getBoundingClientRect();
    const shellBottom = Math.max(headerBox.bottom, toolbarBox.bottom);
    const targetTop = target.getBoundingClientRect().top;
    return headerBox.height > 0 &&
      toolbarBox.height > 0 &&
      headerBox.bottom > 0 &&
      toolbarBox.bottom > 0 &&
      targetTop >= shellBottom - 1 &&
      targetTop < window.innerHeight
      ? {
          id: expected,
          headerBottom: headerBox.bottom,
          toolbarBottom: toolbarBox.bottom,
          targetTop,
        }
      : null;
  }, id);
  try {
    return await actual.jsonValue();
  } finally {
    await actual.dispose();
  }
}

async function verifyPermalink(page, body, entry, mode, fragment) {
  const links = body.locator(permalink);
  const link = fragment
    ? links.and(body.locator(`a[href="#${fragment}"]`))
    : links.first();
  check(
    (await link.count()) === 1,
    "Expected one canonical heading permalink.",
  );
  const id = await link.evaluate((node) => {
    const heading = node.previousElementSibling;
    const href = node.getAttribute("href");
    return heading &&
      /^H[1-6]$/u.test(heading.tagName) &&
      heading.id &&
      href === "#" + heading.id &&
      heading === node.ownerDocument.getElementById(heading.id) &&
      heading.textContent.trim() &&
      node.querySelector(".sr-only")?.textContent.trim()
      ? heading.id
      : null;
  });
  check(
    id,
    "Permalink must keep its labeled native heading and fragment target.",
  );
  if (mode === "keyboard") {
    const previous = links.and(body.locator(`a[href="#${pointerFragment}"]`));
    await previous.focus();
    await page.keyboard.press("Tab");
    const focus = await link.evaluate((node) => {
      const style = getComputedStyle(node);
      return (
        node === document.activeElement &&
        node.matches(":focus-visible") &&
        style.outlineStyle !== "none" &&
        parseFloat(style.outlineWidth) >= 1 &&
        Number(style.opacity) > 0.01
      );
    });
    check(
      focus,
      "Tab must expose the original visible focus on the heading link.",
    );
    await page.keyboard.press("Enter");
    entry.anchor = { mode, focus, fragment: await enteredFragment(page, id) };
    return;
  }
  await link.evaluate((node) =>
    node.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const hit = await link.evaluate(anchorPointerEvidence);
  check(
    hit.visibleLinkBox &&
      hit.activePseudo &&
      hit.insets.join(",") === "-8,-8,-4,-4" &&
      hit.start.ownsPoint &&
      hit.end.ownsPoint,
    "Both original extended permalink hit zones must remain actionable.",
  );
  if (mode === "touch") await page.touchscreen.tap(hit.end.x, hit.end.y);
  else await page.mouse.click(hit.end.x, hit.end.y);
  entry.anchor = { mode, hit, fragment: await enteredFragment(page, id) };
}

export function measureReflow(element) {
  const doc = element.ownerDocument;
  const win = doc.defaultView;
  const bounds = element.getBoundingClientRect();
  const layout = () => ({
    viewport: win.innerWidth,
    documentWidth: doc.documentElement.scrollWidth,
    bodyClientWidth: element.clientWidth,
    bodyScrollWidth: element.scrollWidth,
  });
  const isClosed = (child) => {
    const ancestor =
      child.tagName === "SUMMARY"
        ? child.parentElement?.parentElement
        : child.parentElement;
    return ancestor?.closest("details:not([open])");
  };
  const outside = (box) =>
    box.left < bounds.left - 1 || box.right > bounds.right + 1;
  const clipped = [
    ...element.querySelectorAll(
      "p, table, figure, summary, .related-practice-card",
    ),
  ]
    .filter((child) => {
      if (isClosed(child)) return false;
      if (child.closest(".lc-table-scroll") && child.closest("table"))
        return false; // Intentionally bounded scrollable teaching table.
      const box = child.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && outside(box);
    })
    .map(({ tagName }) => tagName);
  const original = layout();
  const pass =
    original.documentWidth <= original.viewport + 1 &&
    original.bodyScrollWidth <= original.bodyClientWidth + 1 &&
    !clipped.length;
  if (pass) return { ...original, clipped, pass };

  try {
    const round = (value) => Math.round(value * 100) / 100;
    const size = ({ left, right, width }) => ({
      left: round(left),
      right: round(right),
      width: round(width),
    });
    const describePseudo = (node, selector) => {
      const css = win.getComputedStyle(node, selector);
      if (css.content === "none" || css.content === "normal") return null;
      return {
        position: css.position,
        top: css.top,
        right: css.right,
        bottom: css.bottom,
        left: css.left,
      };
    };
    const contributors = [];
    for (const [ordinal, child] of [
      ...element.querySelectorAll("*"),
    ].entries()) {
      if (isClosed(child)) continue;
      const box = child.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      const nearEdge =
        box.left < bounds.left + 16 || box.right > bounds.right - 16;
      const internal =
        child.clientWidth > 0 && child.scrollWidth > child.clientWidth + 1;
      if (!nearEdge && !internal) continue;
      const css = win.getComputedStyle(child);
      if (css.visibility === "hidden" || css.display === "none") continue;
      const before = describePseudo(child, "::before");
      const after = describePseudo(child, "::after");
      const extension = (side) =>
        Math.max(
          0,
          ...[before, after].map((pseudo) =>
            pseudo?.position === "absolute"
              ? -(parseFloat(pseudo[side]) || 0)
              : 0,
          ),
        );
      const estimated = Math.max(
        bounds.left - box.left + extension("left"),
        box.right - bounds.right + extension("right"),
        internal ? child.scrollWidth - child.clientWidth : 0,
      );
      if (!outside(box) && estimated <= 1) continue;
      contributors.push({
        ordinal,
        tag: child.tagName,
        classes: [...child.classList]
          .filter((name) => /^[a-z0-9_-]+$/iu.test(name))
          .slice(0, 4),
        inTableScroller: Boolean(child.closest(".lc-table-scroll")),
        rect: size(box),
        clientWidth: child.clientWidth,
        scrollWidth: child.scrollWidth,
        overflowX: css.overflowX,
        position: css.position,
        before,
        after,
        estimated: round(estimated),
      });
    }

    const anchorSelector = "a.sl-anchor-link";
    const anchors = element.matches(".lesson-body.learning-content")
      ? [...element.querySelectorAll(anchorSelector)]
      : [];
    const activeAnchorAfterCount = () =>
      anchors.filter((anchor) => describePseudo(anchor, "::after")).length;
    let anchorHitboxProbe = null;
    if (anchors.length) {
      const before = {
        ...layout(),
        anchorAfterCount: activeAnchorAfterCount(),
      };
      const style = doc.createElement("style");
      style.textContent =
        ".lesson-body.learning-content a.sl-anchor-link::after { content: none !important; }";
      let suppressed;
      try {
        doc.head.append(style);
        suppressed = {
          ...layout(),
          anchorAfterCount: activeAnchorAfterCount(),
        };
      } finally {
        style.remove();
      }
      anchorHitboxProbe = {
        before,
        suppressed,
        restored: { ...layout(), anchorAfterCount: activeAnchorAfterCount() },
      };
    }
    return {
      ...original,
      clipped,
      pass,
      diagnostics: {
        body: size(bounds),
        scroll: { x: win.scrollX, y: win.scrollY },
        contributorCount: contributors.length,
        contributors: contributors
          .sort((a, b) => b.estimated - a.estimated)
          .slice(0, 12),
        anchorHitboxProbe,
      },
    };
  } catch {
    // The original measurement still controls the gate if diagnostics fail.
    return { ...original, clipped, pass, diagnostics: { result: "NOT_RUN" } };
  }
}

async function reflow(body) {
  const { pass, ...result } = await body.evaluate(measureReflow);
  if (!pass) {
    const { diagnostics, ...original } = result;
    const error = new EvidenceError(
      `Horizontal reflow failed: ${JSON.stringify(original)}.`,
    );
    error.geometry = { ...original, diagnostics };
    throw error;
  }
  return result;
}

export async function retainOptionalPng(
  { filename, partial, bytes, signal, deadline, register },
  io = { writeFile, rename, rm, now: () => performance.now() },
) {
  const inTime = () => {
    signal.throwIfAborted();
    if (io.now() >= deadline)
      throw new DOMException(
        "Optional PNG retention deadline expired.",
        "TimeoutError",
      );
  };
  let renamed = false;
  try {
    try {
      inTime();
      await io.writeFile(partial, bytes, { signal });
      inTime();
      await io.rename(partial, filename);
      renamed = true;
    } finally {
      await io.rm(partial, { force: true });
    }
    // No awaited work may separate the final check from accounting/registration.
    inTime();
    register();
  } catch (error) {
    if (renamed) await io.rm(filename, { force: true });
    throw error;
  }
}

export async function captureWithBudget(milliseconds, work) {
  const controller = new AbortController();
  const { signal } = controller;
  const deadline = performance.now() + milliseconds;
  const live = () => {
    if (performance.now() >= deadline) controller.abort();
    return !signal.aborted;
  };
  let timer;
  try {
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => {
        controller.abort();
        resolve({ completed: false });
      }, milliseconds);
    });
    const action = Promise.resolve().then(async () => {
      try {
        const value = await work(signal);
        return live() ? { completed: true, value } : { completed: false };
      } catch (error) {
        if (live()) throw error;
        return { completed: false };
      }
    });
    return await Promise.race([timeout, action]);
  } finally {
    clearTimeout(timer);
  }
}

export async function stampTopCapture(element, region = false) {
  const doc = element.ownerDocument;
  const win = doc.defaultView;
  await doc.fonts.ready;
  win.scrollTo({ left: 0, top: 0, behavior: "instant" });
  await new Promise((resolve) =>
    win.requestAnimationFrame(() => win.requestAnimationFrame(resolve)),
  );
  const bar = (selector) => {
    const matches = doc.querySelectorAll(selector);
    if (matches.length !== 1) return { count: matches.length, visible: false };
    const node = matches[0];
    const rect = node.getBoundingClientRect();
    const css = win.getComputedStyle(node);
    const inside =
      rect.top >= -1 &&
      rect.bottom <= win.innerHeight + 1 &&
      rect.left >= -1 &&
      rect.right <= win.innerWidth + 1 &&
      rect.width > 0 &&
      rect.height > 0;
    let opacity = 1;
    for (let ancestor = node; ancestor; ancestor = ancestor.parentElement)
      opacity *= Number(win.getComputedStyle(ancestor).opacity);
    const hits =
      inside &&
      [0.25, 0.5, 0.75].some((fraction) => {
        const hit = doc.elementFromPoint(
          rect.left + rect.width * fraction,
          rect.top + rect.height / 2,
        );
        return !!hit && node.contains(hit);
      });
    return {
      count: matches.length,
      top: rect.top,
      bottom: rect.bottom,
      position: css.position,
      visible:
        !!hits &&
        opacity > 0.01 &&
        css.visibility === "visible" &&
        css.display !== "none",
    };
  };
  const header = bar("header.shell-header");
  const toolbar = bar(".content-toolbar");
  const shellAtTop =
    header.visible &&
    toolbar.visible &&
    [header.position, toolbar.position].every(
      (position) => position === "sticky" || position === "fixed",
    ) &&
    Math.abs(header.top) <= 1 &&
    Math.abs(toolbar.top - header.bottom) <= 1;
  const result = {
    scrollX: win.scrollX,
    scrollY: win.scrollY,
    disclosures: element.querySelectorAll("details").length,
    openDisclosures: element.querySelectorAll("details[open]").length,
    shell: { header, toolbar, atTop: shellAtTop },
  };
  if (!region) return result;
  const rect = element.getBoundingClientRect();
  const x = Math.floor(rect.left + win.scrollX);
  const y = Math.floor(rect.top + win.scrollY);
  const width = Math.ceil(rect.right + win.scrollX) - x;
  const height = Math.ceil(rect.bottom + win.scrollY) - y;
  return {
    ...result,
    revealed: element.open,
    belowShell:
      shellAtTop && y >= Math.ceil(Math.max(header.bottom, toolbar.bottom)),
    clip: { x, y, width, height },
    withinDocument:
      x >= 0 &&
      y >= 0 &&
      width > 0 &&
      height > 0 &&
      x + width <= doc.documentElement.scrollWidth &&
      y + height <= doc.documentElement.scrollHeight,
  };
}

async function decodeVisibleFigure(scope) {
  const images = [];
  for (const image of await scope.locator("figure img").all()) {
    if (!(await image.isVisible())) continue;
    await image.scrollIntoViewIfNeeded();
    images.push(
      await image.evaluate(async (img) => {
        await img.decode();
        return { width: img.naturalWidth, height: img.naturalHeight };
      }),
    );
  }
  check(
    images.length === 1 &&
      images.every(({ width, height }) => width > 0 && height > 0),
    "Expected one decoded figure in this exact capture state.",
  );
  return images;
}

async function captureTopDefault(body, shot, entry) {
  const images = await decodeVisibleFigure(body);
  const state = await body.evaluate(stampTopCapture);
  entry.captureState = { ...state, images };
  check(
    state.scrollX === 0 &&
      state.scrollY === 0 &&
      state.shell.atTop &&
      state.disclosures > 0 &&
      state.openDisclosures === 0,
    "Default lesson capture must start at document top with disclosures closed.",
  );
  await shot("top-default");
}

async function captureCausalRegion(page, body, shot, entry) {
  const item = await disclosure(
    body,
    "Xem dữ kiện điều tra",
    "Hồ sơ chuẩn bị xác nhận người nhập đã đọc nhầm bảng nháp.",
  );
  await state(body, item, false);
  await enter(page, item);
  await state(body, item, true);
  const images = await decodeVisibleFigure(item.card);
  const frame = await item.card.evaluate(stampTopCapture, true);
  entry.captureState = { ...frame, images };
  check(
    frame.scrollX === 0 &&
      frame.scrollY === 0 &&
      frame.revealed &&
      frame.withinDocument &&
      frame.belowShell,
    "Revealed evidence crop must be in-document below the unobscured top shell.",
  );
  // Playwright 1.66 interprets the clip in document coordinates for a
  // full-page screenshot. An element screenshot would scroll it into view.
  await shot("revealed-unobscured", undefined, frame.clip);
}

async function disclosure(body, name, marker) {
  const label = body.getByText(name, { exact: true });
  check(
    (await label.count()) === 1,
    `Missing or duplicate disclosure: ${name}.`,
  );
  const card = label.locator("..");
  check(
    await label.evaluate(
      (node) =>
        node.tagName === "SUMMARY" &&
        node.parentElement?.tagName === "DETAILS" &&
        node.parentElement.firstElementChild === node &&
        !node.parentElement.hasAttribute("name"),
    ),
    `Not an independent native disclosure: ${name}.`,
  );
  const cue = card.getByText(marker, { exact: false });
  check(
    (await cue.count()) === 1,
    `Expected one authored feedback cue: ${name}.`,
  );
  return { label, card, cue, name, marker };
}

async function state(body, item, open, { covered = false } = {}) {
  const visible = open && !covered;
  const snapshot = await body.ariaSnapshot();
  const semantic = snapshot.includes(item.marker);
  check(
    ((await item.card.getAttribute("open")) !== null) === open &&
      (await item.cue.isVisible()) === visible &&
      semantic === visible &&
      (!covered ||
        (!(await item.label.isVisible()) && !snapshot.includes(item.name))) &&
      (!visible ||
        (await item.cue.evaluate((node) => {
          for (let ancestor = node; ancestor; ancestor = ancestor.parentElement)
            if (Number(getComputedStyle(ancestor).opacity) <= 0.01)
              return false;
          return true;
        }))),
    `Feedback visibility/accessibility mismatch: ${item.name}.`,
  );
}

async function enter(page, item, key = "Enter") {
  await item.label.focus();
  check(
    await item.label.evaluate((node) => node === document.activeElement),
    `Keyboard could not focus disclosure: ${item.name}.`,
  );
  await page.keyboard.press(key);
}

async function pair(page, body, steps, capture) {
  const one = await disclosure(body, ...steps[0]);
  const two = await disclosure(body, ...steps[1]);
  await state(body, one, false);
  await state(body, two, false);
  await one.label.focus();
  await page.keyboard.press("Tab");
  check(
    await two.label.evaluate(
      (node) =>
        node === document.activeElement &&
        node.matches(":focus-visible") &&
        (() => {
          const style = getComputedStyle(node);
          return (
            (style.outlineStyle !== "none" &&
              parseFloat(style.outlineWidth) > 0) ||
            style.boxShadow !== "none"
          );
        })(),
    ),
    "Tab did not visibly focus the next closed alternative.",
  );
  await capture?.("second-focused-before", two.label);
  await page.keyboard.press("Enter");
  await state(body, one, false);
  await state(body, two, true);
  await capture?.("second-revealed", two.card);
  await enter(page, one, "Space");
  await state(body, one, true);
  await state(body, two, true);
  await enter(page, two, "Space");
  await state(body, one, true);
  await state(body, two, false);
  await page.reload({ waitUntil: "load" });
  await state(body, one, false);
  await state(body, two, false);
  await enter(page, one);
  await enter(page, two);
  await state(body, one, true);
  await state(body, two, true);
  await reflow(body);
}

async function causal(page, body, screenshot) {
  const item = await disclosure(
    body,
    "Xem dữ kiện điều tra",
    "Hồ sơ chuẩn bị xác nhận người nhập đã đọc nhầm bảng nháp.",
  );
  const figure = item.card.locator("figure");
  check(
    (await figure.count()) === 1 && !(await figure.isVisible()),
    "Causal Figure must start concealed.",
  );
  await state(body, item, false);
  await enter(page, item);
  await state(body, item, true);
  check(
    await figure.isVisible(),
    "Causal Figure did not reveal with later evidence.",
  );
  await reflow(body);
  await screenshot("investigation-figure-revealed", figure);
  await enter(page, item, "Space");
  await state(body, item, false);
}

async function trace(page, body, screenshot) {
  const reverse = await disclosure(
    body,
    "Đọc ngược hồ sơ B24",
    "Đọc ngược đường có quan sát",
  );
  const forward = await disclosure(
    body,
    "Đọc xuôi yêu cầu mới",
    "Hồ sơ đang đọc chưa có lượt đó.",
  );
  const nested = await disclosure(
    body,
    "Đối chiếu bản ghi tính tiền RUN‑01",
    "và tổng trên màn hình không chứng minh khách đã bị thu tiền.",
  );
  const lib = await disclosure(
    body,
    "Xem lời giải tự đối chiếu",
    "Giữ nguyên kết luận của lượt cũ.",
  );
  check(
    (await nested.card.evaluate(
      (node) =>
        node.parentElement
          ?.closest("details")
          ?.firstElementChild?.textContent?.trim() === "Đọc ngược hồ sơ B24",
    )) &&
      (await lib.card.evaluate(
        (node) => !node.parentElement?.closest("details"),
      )),
    "RUN-01 must be nested under historical B24; LIB must stay separate.",
  );
  await state(body, reverse, false);
  await state(body, forward, false);
  await state(body, nested, false, { covered: true });
  await state(body, lib, false);
  await enter(page, forward);
  await state(body, forward, true);
  await state(body, reverse, false);
  await enter(page, reverse);
  await state(body, reverse, true);
  await state(body, forward, true);
  await state(body, nested, false);
  await enter(page, nested);
  await state(body, nested, true);
  await state(body, lib, false);
  await reflow(body);
  await screenshot("run-01-nested-revealed", nested.card);
  await enter(page, reverse, "Space");
  await state(body, nested, true, { covered: true });
  await state(body, forward, true);
  await enter(page, lib);
  await state(body, lib, true);
  await state(body, nested, true, { covered: true });
  await page.reload({ waitUntil: "load" });
  await state(body, reverse, false);
  await state(body, forward, false);
  await state(body, lib, false);
  await enter(page, reverse);
  await state(body, nested, false);
  await enter(page, forward);
  await state(body, reverse, true);
  await state(body, forward, true);
}

const journeys = [
  [2, "causal-evidence", causal],
  [
    3,
    "payment-alternatives",
    (page, body, shot) =>
      pair(
        page,
        body,
        [
          ["Đối chiếu khi trả khi nhận", "không được hoàn tất."],
          ["Đối chiếu khi trả trước", "được phép theo mô hình."],
        ],
        shot,
      ),
  ],
  [
    4,
    "process-alternatives",
    (page, body) =>
      pair(page, body, [
        [
          "Đối chiếu khi chưa có mã",
          "Chạy G10 được trong lúc người khác chuẩn bị mã.",
        ],
        [
          "Đối chiếu khi quy tắc đổi",
          "Chỉ nạp mã khác mà giữ kỳ vọng 180.000 ₫ sẽ so với sai quy tắc.",
        ],
      ]),
  ],
  [5, "nested-trace-and-separate-lib", trace],
  [
    6,
    "independence-alternatives",
    (page, body) =>
      pair(page, body, [
        [
          "Đối chiếu khi soát quy tắc",
          "Cả Lan và Hà đều là đồng tác giả của quy tắc",
        ],
        [
          "Đối chiếu khi kiểm bản chạy",
          "phản hồi cho từng yêu cầu và lịch nào còn hiệu lực",
        ],
      ]),
  ],
];

class QuizWitnessTimeout extends DOMException {
  constructor() {
    super(
      "Quiz witness cleanup or retention reached its deadline.",
      "TimeoutError",
    );
  }
}

export async function retainQuizWitness(
  { staging, dir, deadline, cleanup },
  io = {
    rename,
    rm,
    now: () => performance.now(),
    withBudget: captureWithBudget,
  },
) {
  const remaining = () => Math.floor(deadline - io.now());
  let renamed = false;
  try {
    const wait = remaining();
    if (wait <= 0) throw new QuizWitnessTimeout();
    const result = await io.withBudget(wait, cleanup);
    if (!result.completed || remaining() <= 0) throw new QuizWitnessTimeout();

    // Local rename cannot be cancelled safely: join it, then remove any
    // late positive directory before returning control to the uploader.
    await io.rename(staging, dir);
    renamed = true;
    if (remaining() <= 0) throw new QuizWitnessTimeout();
  } catch (error) {
    if (renamed) await io.rm(dir, { recursive: true, force: true });
    throw error;
  }
}

export function readQuizReviewLock(fieldset) {
  const inputs = [...fieldset.querySelectorAll("input")];
  return {
    fieldsetDisabled:
      fieldset.localName === "fieldset" && fieldset.disabled === true,
    inputs: inputs.length,
    disabledInputs: inputs.filter((input) => input.matches(":disabled")).length,
  };
}

// One-off MP-01 witness for this exact F01 task/PR. Run only after the
// original lesson manifest is finalized; do not share its time/PNG budget.
async function runF01QuizWitness(output, { binding, lesson, route }) {
  const dir = join(output, "f01-quiz-witness");
  const viewport = { width: 1024, height: 900 };
  const theme = "light";
  const budget = 60_000;
  const deadline = performance.now() + budget;
  const backend = "http://127.0.0.1:54321";
  const report = {
    task,
    approvedBlob,
    ...binding,
    path: route.path,
    bodySha256: route.bodySha256,
    viewport,
    theme,
    shellLocale: "vi",
    contentLocale: "vi",
    scope:
      "Native Guest lesson Quiz, published L01 data with intercepted read/grade RPCs and ephemeral browser storage; no hosted or database evidence.",
    outcome: "FAIL",
    captures: [],
  };
  let fixture;
  let browser;
  let server;
  let staging;
  let browserClosing;
  let serverStopping;
  let cleanupAttempt;
  let timedOut = false;
  let timeoutReason;
  let stage = "exact published input";
  const alive = (reserve = 0) => {
    const remaining = Math.floor(deadline - performance.now());
    if (remaining <= reserve) {
      timedOut = true;
      timeoutReason ??=
        reserve > 0
          ? "Quiz witness could not reserve time for the next operation within 60 seconds."
          : "Quiz witness reached its 60 second limit.";
    }
    check(
      !timedOut,
      timeoutReason ?? "Quiz witness reached its 60 second limit.",
    );
    return remaining;
  };
  const closeBrowser = () =>
    browser &&
    (browserClosing ??= Promise.resolve().then(() => browser.close()));
  const stopPreview = () =>
    server &&
    (serverStopping ??= (async () => {
      if (server.exitCode !== null || server.signalCode !== null) return;
      const stopped = once(server, "exit");
      server.kill();
      await stopped;
    })());
  const cleanup = () =>
    (cleanupAttempt ??= (async () => {
      // Both transports must have settled before disposing their authored tree.
      const stopped = await Promise.allSettled([closeBrowser(), stopPreview()]);
      try {
        await fixture?.dispose();
      } catch {
        throw new EvidenceError("Quiz witness fixture disposal failed.");
      }
      check(
        stopped.every(({ status }) => status === "fulfilled"),
        "Quiz witness browser or preview shutdown failed.",
      );
    })());
  const timer = setTimeout(() => {
    timedOut = true;
    // Do not dispose from the timer: startup may still be returning a handle.
    // The attempt's single cleanup path owns the subsequently acquired handles.
    void closeBrowser()?.catch(() => {});
    void stopPreview()?.catch(() => {});
  }, budget);
  try {
    await rm(dir, { recursive: true, force: true });
    const reader = gitReader(root);
    const lessonId = unitKeys[0].split(":")[0];
    check(lesson.id === lessonId && route.key === unitKeys[0], "Not F01 L01.");
    const assessmentPath = `website/src/content/assessments/${lessonId}.json`;
    const bankPath =
      "question-bank/foundation/f01/01-what-is-software-testing.json";
    const readUnchanged = (path) => {
      const input = reader.read(binding.candidate, path);
      check(reader.read(binding.base, path) === input, "Quiz input changed.");
      return input;
    };
    const assessmentText = readUnchanged(assessmentPath);
    const bankText = readUnchanged(bankPath);
    const {
      purpose,
      count,
      version,
      lessonId: target,
    } = JSON.parse(assessmentText);
    const assessment = { purpose, scopeId: lessonId, version };
    const bank = JSON.parse(bankText).map(({ question }) => question);
    check(
      purpose === "LESSON_QUIZ" &&
        target === lessonId &&
        count === 5 &&
        bank.length === 10 &&
        new Set(bank.map(({ content }) => content)).size === bank.length &&
        bank.every(
          (question, index) =>
            question.lessonId === lessonId &&
            question.status === "published" &&
            question.type === "SINGLE_CHOICE" &&
            question.correctAnswers.length === 1 &&
            (index === 0 || bank[index - 1].id < question.id),
        ),
      "Unexpected published L01 slice or assessment.",
    );
    // Project only the published RPC fields, withholding answer/feedback data.
    check(
      bank.every(({ translations }) => translations === null),
      "Expected untranslated L01 records.",
    );
    const questions = bank.map(
      ({
        id,
        lessonId,
        type,
        difficulty,
        version,
        content,
        options,
        translations,
      }) => ({
        id,
        lessonId,
        type,
        difficulty,
        version,
        content,
        options,
        translations,
      }),
    );
    Object.assign(report, {
      bankSha256: sha256(bankText),
      assessmentSha256: sha256(assessmentText),
      lessonId,
      questionCount: count,
    });

    stage = "disposable authored build";
    fixture = await createStaticFixture("f01-quiz-witness");
    check(
      fixture.sourceRevision === binding.candidate,
      "Fixture revision changed.",
    );
    fixture.env.PUBLIC_SUPABASE_URL = backend;
    fixture.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY =
      "sb_publishable_f01_witness_only";
    const site = await fixture.checkout("site");
    alive(50_000); // Existing synchronous Astro build ceiling.
    const contentDigest = fixture.build(site);
    alive();
    const html = await readHtml(join(site, "dist"), route.path);
    check(
      /^[a-f0-9]{64}$/u.test(contentDigest) &&
        !html.includes("data-content-draft") &&
        inspectLesson(html, lesson, route.path).sha256 === route.bodySha256,
      "Witness build is not bound to the same released lesson body.",
    );
    const fixtureRoute = { ...route, htmlSha256: sha256(html) };
    Object.assign(report, {
      contentDigest,
      fixtureHtmlSha256: fixtureRoute.htmlSha256,
    });

    stage = "isolated native Quiz";
    alive(8_500); // Existing preview readiness loop ceiling.
    const preview = await fixture.openPreview(site);
    server = preview.server;
    browser = await chromium.launch({ timeout: Math.min(8_000, alive()) });
    alive();
    const context = await browser.newContext({
      acceptDownloads: false,
      serviceWorkers: "block",
      colorScheme: theme,
      viewport,
    });
    const calls = { summary: 0, bank: 0, grade: 0 };
    const errors = [];
    const scope = { scopeType: "LESSON", scopeId: lessonId };
    const questionBankRevision = "1"; // Synthetic response revision, not Hosted DEV.
    const sameFields = (actual, expected) =>
      actual &&
      equalSet(Object.keys(actual), Object.keys(expected)) &&
      Object.entries(expected).every(([key, value]) => actual[key] === value);
    const headers = {
      "access-control-allow-origin": preview.url,
      "access-control-allow-headers":
        "authorization, apikey, x-client-info, content-type, content-profile, accept-profile",
      "access-control-allow-methods": "OPTIONS, POST",
    };
    await context.routeWebSocket("**/*", (socket) => {
      errors.push("unexpected WebSocket");
      socket.close();
    });
    await context.route("**/*", async (intercept) => {
      const request = intercept.request();
      const url = new URL(request.url());
      const method = request.method();
      if (
        url.origin === preview.url &&
        method === "GET" &&
        ["document", "stylesheet", "script", "font", "image"].includes(
          request.resourceType(),
        ) &&
        !url.pathname.startsWith("/api/")
      )
        return intercept.continue();
      try {
        const rpc = url.pathname.slice("/rest/v1/rpc/".length);
        check(
          url.origin === backend &&
            url.pathname.startsWith("/rest/v1/rpc/") &&
            !url.search &&
            [
              "get_question_bank_summary",
              "get_published_questions",
              "grade_quiz",
            ].includes(rpc),
          "Unexpected network request.",
        );
        if (method === "OPTIONS")
          return intercept.fulfill({ status: 204, headers });
        check(method === "POST", "Unexpected RPC method.");
        const body = request.postDataJSON();
        let json;
        if (rpc === "get_question_bank_summary") {
          check(
            sameFields(body.p_scope, scope) &&
              equalSet(Object.keys(body), ["p_scope"]),
            "Unexpected summary scope.",
          );
          calls.summary++;
          json = {
            questionBankRevision,
            total: questions.length,
            assessment: {
              version,
              questionCount: count,
              lessonIds: [lessonId],
            },
            groups: [],
          };
        } else if (rpc === "get_published_questions") {
          check(
            sameFields(body.p_scope, scope) &&
              body.p_cursor === null &&
              Number.isInteger(body.p_limit) &&
              body.p_limit >= questions.length &&
              equalSet(Object.keys(body), ["p_scope", "p_cursor", "p_limit"]),
            "Unexpected question page scope.",
          );
          calls.bank++;
          json = { questionBankRevision, questions, nextCursor: null };
        } else {
          check(
            sameFields(body.p_assessment, assessment) &&
              equalSet(Object.keys(body), ["p_assessment", "p_questions"]) &&
              body.p_questions?.length === count &&
              calls.grade === 0,
            "Unexpected Guest grade request.",
          );
          calls.grade++;
          const questionResults = body.p_questions.map((item) => {
            const original = bank.find(({ id }) => id === item.questionId);
            check(
              original &&
                item.questionVersion === original.version &&
                item.selectedAnswerIds.length === 1 &&
                original.options.some(
                  ({ id }) => id === item.selectedAnswerIds[0],
                ) &&
                equalSet(Object.keys(item), [
                  "questionId",
                  "questionVersion",
                  "selectedAnswerIds",
                ]),
              "Unexpected submitted question.",
            );
            return {
              ...item,
              lessonId,
              content: original.content,
              options: original.options,
              correctAnswerIds: original.correctAnswers,
              isCorrect:
                item.selectedAnswerIds[0] === original.correctAnswers[0],
              explanation: original.explanation,
              references: original.references,
              translations: original.translations,
            };
          });
          const correctAnswers = questionResults.filter(
            ({ isCorrect }) => isCorrect,
          ).length;
          json = {
            totalQuestions: count,
            correctAnswers,
            incorrectAnswers: count - correctAnswers,
            score: (100 * correctAnswers) / count,
            questionResults,
          };
        }
        return intercept.fulfill({ headers, json });
      } catch (error) {
        errors.push(
          error instanceof EvidenceError
            ? error.message
            : "Unexpected RPC error.",
        );
        await intercept.abort().catch(() => {});
      }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(4_000);
    page.setDefaultNavigationTimeout(6_000);
    page.on("pageerror", () => errors.push("Browser exception."));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push("Browser console error.");
    });
    const work = page.locator("[data-canonical-lesson-quiz] .quiz-workspace");
    const button = (name) => work.getByRole("button", { name, exact: true });
    const heading = (index) =>
      work.getByRole("heading", {
        name: `Câu ${index} / ${count}`,
        exact: true,
      });
    const jump = (index) =>
      work.getByRole("button", {
        name: new RegExp(`^Chuyển tới câu ${index}:`, "u"),
      });
    const result = work.getByRole("heading", {
      name: "Kết quả bài kiểm tra",
      exact: true,
    });
    const buffer = [];
    let total = 0;
    const capture = async (state) => {
      alive();
      check(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "Quiz witness has horizontal overflow.",
      );
      check(
        page.url() === preview.url + route.path,
        "Quiz left the authored lesson.",
      );
      const bytes = await work.screenshot({ animations: "disabled" });
      alive();
      total += bytes.length;
      check(
        bytes.length > 24 &&
          bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" &&
          bytes.readUInt32BE(16) > 0 &&
          bytes.readUInt32BE(20) > 0 &&
          total <= 2 * 1024 ** 2,
        "Invalid PNG or Quiz witness exceeded the separate 2 MiB cap.",
      );
      buffer.push({ state, bytes, file: state + ".png" });
    };

    await visit(page, preview.url, fixtureRoute, viewport, theme);
    await page.evaluate(() => document.fonts.ready);
    const lessonQuiz = page.locator("[data-canonical-lesson-quiz]");
    // The real lesson island hydrates when it enters the viewport.
    await lessonQuiz.scrollIntoViewIfNeeded();
    await lessonQuiz
      .getByRole("button", { name: "Bắt đầu kiểm tra", exact: true })
      .click();
    const seen = new Set();
    let expectedReviewInputs = 0;
    for (let index = 1; index <= count; index++) {
      await heading(index).waitFor();
      const prompt = await work
        .locator(".quiz-main > .quiz-markdown")
        .innerText();
      const item = bank.find(({ content }) => content === prompt.trim());
      check(
        item && !seen.has(item.id),
        "Unexpected published question rendered.",
      );
      seen.add(item.id);
      if (index === 2) expectedReviewInputs = item.options.length;
      const picked =
        index === 2
          ? item.options.find(({ id }) => id !== item.correctAnswers[0]).id
          : item.correctAnswers[0];
      const answer = work.locator(`input[value="${picked}"]`);
      await answer.check();
      check(await answer.isChecked(), "Expected selection not visible.");
      if (index === 1) {
        check(
          (await button("Nộp bài").isDisabled()) &&
            (await result.count()) === 0 &&
            (await work.locator(".quiz-feedback").count()) === 0 &&
            calls.grade === 0,
          "Taking state unexpectedly exposed feedback or accepted incomplete submission.",
        );
        await capture("taking");
      }
      if (index < count) await button("Câu tiếp").click();
    }
    await jump(1).click();
    await heading(1).waitFor();
    await button("Nộp bài").click();
    await result.waitFor();
    check(
      (await result.innerText()).includes("4/5") &&
        (await result.innerText()).includes(
          new Intl.NumberFormat("vi", { style: "percent" }).format(0.8),
        ) &&
        calls.summary > 0 &&
        calls.bank > 0 &&
        calls.grade === 1,
      "Native result did not show the isolated 4/5 (80%) grade.",
    );
    await capture("result");
    await jump(2).click();
    await heading(2).waitFor();
    const feedback = work.locator(".quiz-feedback");
    await feedback.getByText("Chưa đúng.", { exact: true }).waitFor();
    const fields = work.locator(".quiz-options");
    const fieldsetCount = await fields.count();
    // Playwright's isDisabled() excludes FIELDSET; inspect the native flag
    // and the inherited effective disabled state of every answer control.
    const lock =
      fieldsetCount === 1
        ? await fields.evaluate(readQuizReviewLock)
        : { fieldsetDisabled: false, inputs: 0, disabledInputs: 0 };
    const lessonLink = feedback.locator(".quiz-review-lesson a");
    const lessonLinkCount = await lessonLink.count();
    const review = {
      correctOptionVisible: await work
        .getByText("Đáp án đúng", { exact: true })
        .isVisible(),
      selectedOptionVisible: await work
        .getByText("Đã chọn", { exact: true })
        .isVisible(),
      fieldsetCount,
      ...lock,
      expectedInputs: expectedReviewInputs,
      lessonLinkCount,
      canonicalLessonLink:
        lessonLinkCount === 1 &&
        (await lessonLink.getAttribute("href")) === route.path,
      gradeCalls: calls.grade,
      requestOrBrowserErrors: errors.length,
    };
    report.review = review;
    check(
      review.correctOptionVisible,
      "Review is missing the visible correct-answer label.",
    );
    check(
      review.selectedOptionVisible,
      "Review is missing the visible selected-answer label.",
    );
    check(
      review.fieldsetCount === 1 && review.fieldsetDisabled,
      "Review must render one natively disabled answer fieldset.",
    );
    check(
      review.expectedInputs > 0 && review.inputs === review.expectedInputs,
      "Review did not render every expected answer input.",
    );
    check(
      review.disabledInputs === review.inputs,
      "Review contains an editable answer input.",
    );
    check(
      review.canonicalLessonLink,
      "Review did not link to the canonical F01 L01 lesson.",
    );
    check(
      review.gradeCalls === 1,
      "Review issued an unexpected number of Guest grade RPCs.",
    );
    check(
      review.requestOrBrowserErrors === 0,
      "Review observed a browser/request error.",
    );
    await capture("review-question-2");
    check(
      errors.length === 0,
      "Quiz witness observed a browser/request error.",
    );

    stage = "private evidence staging";
    // Keep staging outside both the disposable authored tree and upload glob.
    staging = await mkdtemp(join(dirname(output), "f01-quiz-staging-"));
    const captures = [];
    for (const { state, file, bytes } of buffer) {
      await writeFile(join(staging, file), bytes);
      captures.push({
        state,
        file,
        bytes: bytes.length,
        sha256: sha256(bytes),
        width: bytes.readUInt32BE(16),
        height: bytes.readUInt32BE(20),
      });
    }
    const manifest = { ...report, outcome: "PASS", calls, captures };
    await writeFile(
      join(staging, "manifest.json"),
      JSON.stringify(manifest, null, 2) + "\n",
    );
    stage = "bounded shutdown and evidence retention";
    await retainQuizWitness({ staging, dir, deadline, cleanup });
  } catch (error) {
    timedOut ||=
      error instanceof QuizWitnessTimeout || performance.now() >= deadline;
    // A timed-out action may settle later, but it has no access to the positive
    // destination. Reuse the outstanding cleanup effort; never start a second.
    const stopping = cleanup();
    const remaining = Math.floor(deadline - performance.now());
    if (remaining > 0)
      await captureWithBudget(remaining, () => stopping).catch(() => {});
    else void stopping.catch(() => {});
    timedOut ||= performance.now() >= deadline;
    if (staging)
      await rm(staging, { recursive: true, force: true }).catch(() => {});
    await rm(dir, { recursive: true, force: true });
    await mkdir(dir, { recursive: true });
    const outcome = timedOut ? "NOT_RUN_TIMEOUT" : "FAIL";
    const reason = timedOut
      ? (timeoutReason ?? "Quiz witness reached its 60 second limit.")
      : error instanceof EvidenceError
        ? error.message
        : "Witness operation did not complete.";
    await writeFile(
      join(dir, "manifest.json"),
      JSON.stringify(
        { ...report, outcome, failure: { stage, reason } },
        null,
        2,
      ) + "\n",
    );
    throw new Error(
      "F01 Quiz witness " + outcome + ": " + stage + ": " + reason,
    );
  } finally {
    clearTimeout(timer);
  }
  console.log(
    "F01 native Guest Quiz witness captured; independent MP review remains required.",
  );
}

export async function runF01Preview(output, env = process.env) {
  if (!isCiPullRequest(env)) {
    console.log(
      "F01 MP supplemental evidence NOT_APPLICABLE (not Website CI PR).",
    );
    return;
  }
  const dir = join(output, "f01-mp");
  const manifest = {
    task,
    approvedBlob,
    result: "NOT_RUN",
    routes: [],
    historicalRoutes: [],
    checks: [],
    limits: [
      "Supplement only: match lesson route/body hashes to lesson-quality.json from this artifact.",
      "Existing guard covers per-lesson full pages, generic no-JS/interaction and PDF download.",
      "Not native-device, screen-reader speech, PDF visual, comparative before/after, real Quiz/Practice or PO access evidence.",
      "Original cold reflow and interactions run first; expanded matrix reuses only exact same-theme rendered documents after viewport settling. Touch is Chromium-emulated.",
      "Replacement default-top L04/L05 captures: VI desktop/mobile and EN mobile only; EN desktop replacement not attempted under the PNG budget.",
      "Replacement L03 causal evidence crop, when retained, uses top-scroll document coordinates (VI/EN 390px dark).",
      "A reflow failure retains original geometry; a reversible heading-hitbox probe is diagnostic only.",
      "Replacement captures run only after the required checks finish or fail; each has a separate page and deadline.",
    ],
  };
  let fixture;
  let browser;
  let server;
  let timer;
  let expired = false;
  let stage = "provenance";
  let requiredFailure;
  let replacementFailure;
  let quizWitness;
  try {
    let event;
    try {
      event = JSON.parse(await readFile(env.GITHUB_EVENT_PATH, "utf8"));
    } catch {
      check(
        env.GITHUB_HEAD_REF !== branch,
        "Missing or invalid GitHub PR event payload.",
      );
    }
    const reader = gitReader(root);
    const binding = resolveF01Candidate(env, event, reader);
    if (!binding) {
      console.log(
        "F01 MP supplemental evidence NOT_APPLICABLE (outside approved PR).",
      );
      return;
    }
    Object.assign(manifest, binding);
    const deadline = performance.now() + limitMs;
    const alive = () => {
      expired ||= performance.now() >= deadline;
      check(!expired, "Supplemental execution exceeded 75 seconds.");
    };
    timer = setTimeout(() => {
      expired = true;
      if (browser) void browser.close().catch(() => {});
      server?.kill();
    }, limitMs);
    stage = "F01 route selection";
    const selection = selectPublishedF01(reader, binding);
    alive();
    if (!selection) {
      console.log(
        "F01 MP supplemental evidence NOT_APPLICABLE (no affected F01 unit).",
      );
      return;
    }
    await rm(dir, { recursive: true, force: true });
    await mkdir(dir, { recursive: true });
    stage = "normal dist and physical route binding";
    const website = join(root, "website");
    const overview = await prepareRoutes(
      join(website, "dist"),
      selection,
      manifest,
    );
    alive();
    stage = "isolated loopback preview";
    fixture = await createStaticFixture("f01-mp");
    check(
      fixture.sourceRevision === binding.candidate,
      "Fixture revision changed.",
    );
    const preview = await fixture.openPreview(website);
    server = preview.server;
    alive();
    stage = "isolated Chromium launch";
    browser = await chromium.launch({ timeout: 10_000 });
    alive();
    const previewContext = async (hasTouch = false) => {
      const isolated = await browser.newContext({
        acceptDownloads: false,
        serviceWorkers: "block",
        hasTouch,
      });
      await isolated.route("**/*", (route) => {
        const request = route.request();
        const target = new URL(request.url());
        return target.origin === preview.url &&
          request.method() === "GET" &&
          ["document", "stylesheet", "script", "font", "image"].includes(
            request.resourceType(),
          ) &&
          !target.pathname.startsWith("/api/")
          ? route.continue()
          : route.abort();
      });
      await isolated.routeWebSocket("**/*", (socket) => socket.close());
      return isolated;
    };
    const context = await previewContext();
    const page = await context.newPage();
    page.setDefaultTimeout(4_000);
    page.setDefaultNavigationTimeout(6_000);
    let pngBytes = 0;
    let replacementLimit = maxPngBytes - reservedJourneyBytes;
    let replacementDeadline;

    const exercise = async (
      route,
      name,
      width,
      theme,
      inspect,
      { replacement = false, resize = false, requiredPage = page } = {},
    ) => {
      alive();
      const viewport = { width, height: width < 500 ? 844 : 900 };
      const entry = {
        path: route.path,
        bodySha256: route.bodySha256,
        viewport,
        theme,
        shellLocale: route.shellLocale,
        contentLocale: route.contentLocale,
        assertion: name,
        outcome: "NOT_RUN",
        captures: [],
      };
      manifest.checks.push(entry);
      stage = `${name} ${route.path} ${width}px ${theme}`;
      const keep = async ({ stateName, file, bytes }, target, expiry) => {
        alive();
        check(
          pngBytes + bytes.length <= maxPngBytes,
          "Supplement exceeded its 6 MiB PNG budget.",
        );
        const filename = join(dir, file);
        const evidence = {
          state: stateName,
          file,
          bytes: bytes.length,
          sha256: sha256(bytes),
        };
        const register = () => {
          pngBytes += bytes.length;
          target.captures.push(evidence);
        };
        if (expiry) {
          await retainOptionalPng({
            filename,
            partial: join(dir, `.${file}.partial`),
            bytes,
            ...expiry,
            register,
          });
        } else {
          await writeFile(filename, bytes);
          register();
        }
      };
      const run = async (casePage, target, signal, pending) => {
        const body = await (resize ? reuseRender : visit)(
          casePage,
          preview.url,
          route,
          viewport,
          theme,
        );
        const shot = async (stateName, element, clip) => {
          signal?.throwIfAborted();
          alive();
          const bytes = element
            ? await element.screenshot({ animations: "disabled" })
            : await casePage.screenshot({
                fullPage: true,
                animations: "disabled",
                ...(clip ? { clip } : {}),
              });
          signal?.throwIfAborted();
          check(
            bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
            "Browser capture did not produce PNG bytes.",
          );
          if (replacement && pngBytes + bytes.length > replacementLimit) {
            target.captureNotRun = {
              state: stateName,
              reason:
                "Replacement PNG budget reached; existing journey evidence retained.",
              attemptedBytes: bytes.length,
            };
            return;
          }
          const file = `${name}-${width}-${theme}-${stateName}.png`;
          const capture = { stateName, file, bytes };
          if (pending) pending.push(capture);
          else await keep(capture, target);
        };
        await inspect(body, shot, target, casePage);
      };
      try {
        if (!replacement) {
          await run(requiredPage, entry);
        } else {
          const budget = Math.min(
            replacementAttemptMs,
            Math.floor(replacementDeadline - performance.now()),
          );
          if (budget <= 0) {
            entry.captureNotRun = {
              reason:
                "Replacement runtime budget exhausted after required checks.",
            };
            return;
          }
          const attemptDeadline = performance.now() + budget;
          const result = await captureWithBudget(budget, async (signal) => {
            const optionalPage = await context.newPage();
            let closing;
            const close = () => {
              closing ??= optionalPage.close().catch(() => {});
            };
            signal.addEventListener("abort", close, { once: true });
            const target = {};
            const pending = [];
            try {
              signal.throwIfAborted();
              optionalPage.setDefaultTimeout(budget);
              optionalPage.setDefaultNavigationTimeout(budget);
              // Optional work owns only this page and scratch evidence. A
              // timed-out screenshot or evaluation cannot publish late proof.
              await run(optionalPage, target, signal, pending);
              return { target, pending };
            } finally {
              signal.removeEventListener("abort", close);
              close();
            }
          });
          if (!result.completed) {
            entry.captureNotRun = {
              reason: `Replacement exceeded its ${budget}ms attempt budget.`,
            };
            return;
          }
          Object.assign(entry, result.value.target);
          const remaining = Math.floor(attemptDeadline - performance.now());
          if (result.value.pending.length && remaining <= 0) {
            entry.captureNotRun = {
              reason: "Replacement attempt ended before PNG persistence.",
            };
            return;
          }
          for (const capture of result.value.pending)
            await keep(capture, entry, {
              signal: AbortSignal.timeout(remaining),
              deadline: attemptDeadline,
            });
        }
        alive();
        entry.outcome = entry.captureNotRun ? "NOT_RUN" : "PASS";
      } catch (error) {
        entry.outcome = expired ? "NOT_RUN" : "FAIL";
        if (error instanceof EvidenceError && error.geometry)
          entry.geometry = error.geometry;
        if (!replacement || expired) throw error;
        if (error.name === "AbortError" || error.name === "TimeoutError") {
          entry.outcome = "NOT_RUN";
          entry.captureNotRun = {
            reason: "Replacement attempt timed out before proof was retained.",
          };
          return;
        }
        entry.failure =
          error instanceof EvidenceError
            ? error.message
            : "Replacement capture operation did not complete.";
      }
    };

    const viRoutes = manifest.routes.filter(
      ({ shellLocale, key }) => shellLocale === "vi" && key !== moduleId,
    );
    try {
      for (const [width, theme] of f01ViewportCases.overview) {
        await exercise(
          overview,
          "overview",
          width,
          theme,
          async (_body, shot, entry) => {
            const article = page.locator(".learning-overview");
            const list = article.locator("section").filter({
              has: page.locator("#module-lesson-list"),
            });
            const links = list.getByRole("link");
            check(
              (await links.count()) === viRoutes.length,
              "Overview must expose exactly seven canonical lessons.",
            );
            for (const [index, link] of (await links.all()).entries())
              check(
                (await link.isVisible()) &&
                  (await link.getAttribute("href")) === viRoutes[index].path,
                "Overview lesson links are hidden, reordered or not canonical.",
              );
            check(
              (await article.locator(lessonBody).count()) === 0,
              "Overview must stay outside lesson-heading gutter scope.",
            );
            entry.geometry = await reflow(article);
            await shot("full");
          },
        );
      }
      for (const route of viRoutes) {
        for (const [width, theme] of f01ViewportCases.lesson)
          await exercise(
            route,
            "lesson-reflow",
            width,
            theme,
            async (body, _shot, entry) => {
              entry.geometry = await reflow(body);
            },
          );
      }
      const englishTrace = manifest.routes.find(
        ({ key, shellLocale }) => key === unitKeys[5] && shellLocale === "en",
      );
      for (const [width, theme] of f01ViewportCases.fallback)
        await exercise(
          englishTrace,
          "en-fallback-reflow",
          width,
          theme,
          async (body, _shot, entry) => {
            entry.geometry = await reflow(body);
          },
        );
      for (const [index, name, journey] of journeys)
        for (const [width, theme] of f01ViewportCases.journey)
          await exercise(viRoutes[index], name, width, theme, (body, shot) =>
            journey(page, body, shot),
          );
      // The original cold navigations and interaction contexts above are
      // unchanged. Only additional pure CSS cases reuse exact same-theme HTML.
      const lessonRoutes = manifest.routes.filter(
        ({ key }) => key !== moduleId,
      );
      for (const route of lessonRoutes)
        for (const group of headingReflowGroups(
          route.shellLocale,
          route === englishTrace,
        ))
          for (const [index, [width, theme]] of group.entries())
            await exercise(
              route,
              "heading-matrix-reflow",
              width,
              theme,
              async (body, _shot, entry) => {
                entry.geometry = await reflow(body);
              },
              { resize: index > 0 },
            );
      for (const route of manifest.historicalRoutes)
        await exercise(
          route,
          "historical-heading-reflow",
          320,
          "light",
          async (body, _shot, entry) => {
            entry.geometry = await reflow(body);
            if (route === manifest.historicalRoutes[0])
              await verifyPermalink(page, body, entry, "pointer");
          },
        );

      await exercise(
        viRoutes[0],
        "f01-permalink-keyboard-pointer",
        320,
        "light",
        async (body, _shot, entry) => {
          await verifyPermalink(
            page,
            body,
            entry,
            "keyboard",
            keyboardFragment,
          );
          const keyboard = entry.anchor;
          await verifyPermalink(page, body, entry, "pointer", pointerFragment);
          entry.anchor = { keyboard, pointer: entry.anchor };
        },
      );
      const englishFirst = lessonRoutes.find(
        ({ key, shellLocale }) => key === unitKeys[0] && shellLocale === "en",
      );
      const touchContext = await previewContext(true);
      try {
        const touch = await touchContext.newPage();
        touch.setDefaultTimeout(4_000);
        touch.setDefaultNavigationTimeout(6_000);
        await exercise(
          englishFirst,
          "f01-permalink-emulated-touch",
          390,
          "dark",
          (body, _shot, entry) =>
            verifyPermalink(touch, body, entry, "touch", pointerFragment),
          { requiredPage: touch },
        );
      } finally {
        await touchContext.close();
      }
      // Only this successful end of the required phase can release the
      // future-journey reserve. Shots retained after failure keep the subcap.
      const expectedRequiredChecks =
        f01ViewportCases.overview.length +
        viRoutes.length * f01ViewportCases.lesson.length +
        f01ViewportCases.fallback.length +
        journeys.length * f01ViewportCases.journey.length +
        lessonRoutes.reduce(
          (count, route) =>
            count +
            headingReflowGroups(
              route.shellLocale,
              route === englishTrace,
            ).flat().length,
          0,
        ) +
        manifest.historicalRoutes.length +
        2; // The two required F01 permalink checks: keyboard/pointer and touch.
      replacementLimit = replacementPngBudget({
        requiredChecks: manifest.checks,
        expectedRequiredChecks,
        requiredFinished: true,
        expired: expired || performance.now() >= deadline,
      });
    } catch (error) {
      requiredFailure = { error, stage, expired };
    }
    try {
      if (!expired) {
        replacementDeadline = Math.min(
          performance.now() + replacementWindowMs,
          deadline - finalizationReserveMs,
        );
        // Optional recaptures cannot delay or replace any required check.
        for (const index of [3, 4])
          for (const [width, theme] of f01ViewportCases.overview)
            await exercise(
              viRoutes[index],
              `l0${index + 1}-vi-top`,
              width,
              theme,
              captureTopDefault,
              { replacement: true },
            );
        for (const shellLocale of ["vi", "en"]) {
          if (shellLocale === "en")
            for (const index of [3, 4]) {
              const fallback = manifest.routes.find(
                (route) =>
                  route.key === unitKeys[index] &&
                  route.shellLocale === shellLocale,
              );
              await exercise(
                fallback,
                `l0${index + 1}-en-top`,
                390,
                "dark",
                captureTopDefault,
                { replacement: true },
              );
            }
          const route = manifest.routes.find(
            (route) =>
              route.key === unitKeys[2] && route.shellLocale === shellLocale,
          );
          await exercise(
            route,
            `l03-${shellLocale}-reveal`,
            390,
            "dark",
            (body, shot, entry, casePage) =>
              captureCausalRegion(casePage, body, shot, entry),
            { replacement: true },
          );
        }
      }
    } catch (error) {
      replacementFailure = error;
    }
    if (requiredFailure) {
      stage = requiredFailure.stage;
      throw requiredFailure.error;
    }
    if (replacementFailure) throw replacementFailure;
    stage = "replacement captures";
    check(
      manifest.checks.every(({ outcome }) => outcome === "PASS"),
      "One or more replacement captures failed or were not retained; see individual checks.",
    );
    if (event.pull_request.number === 89)
      quizWitness = {
        binding,
        lesson: selection.units[0].lesson,
        route: viRoutes[0],
      };
    manifest.result = "PASS";
  } catch (error) {
    const timedOut =
      requiredFailure?.error === error ? requiredFailure.expired : expired;
    manifest.result = timedOut ? "NOT_RUN_TIMEOUT" : "FAIL";
    manifest.failure = {
      stage,
      reason: timedOut
        ? "Supplemental execution exceeded 75 seconds."
        : error instanceof EvidenceError
          ? error.message
          : "Fixture operation did not complete.",
    };
    // Do not serialize raw error text: an upstream reader/build failure may
    // include source paths or markup outside the published scope.
    throw new Error(
      `F01 MP ${manifest.result}: ${stage}: ${manifest.failure.reason}`,
    );
  } finally {
    clearTimeout(timer);
    if (browser) await browser.close().catch(() => {});
    server?.kill();
    if (fixture) await fixture.dispose();
    if (manifest.result !== "NOT_RUN") {
      await mkdir(dir, { recursive: true });
      await writeFile(
        join(dir, "manifest.json"),
        JSON.stringify(manifest, null, 2) + "\n",
      );
    }
  }
  console.log(
    "F01 MP supplemental evidence PASS; independent CP-09/MP review remains required.",
  );
  if (quizWitness) await runF01QuizWitness(output, quizWitness);
}
