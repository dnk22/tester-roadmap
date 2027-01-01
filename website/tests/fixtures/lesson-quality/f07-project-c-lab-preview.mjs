import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import { proof } from "../../../scripts/content/lesson-quality/preview.mjs";

const overview = "/learn/foundation/practical-testing-workflow-tools/";
const handoff = overview + "testing-handoff-reporting/";
export const labRoute = overview + "project-lab/";
export const selfCheckRoute = labRoute + "self-check/";
export const labRoutes = [labRoute, selfCheckRoute];
const selectors = {
  entry: "a[data-f07-lab-link]",
  lab: "a[data-f07-lab-form]",
  workbook: "a[data-f07-lab-workbook]",
  fixture: "a[data-f07-lab-fixture]",
  step: "a[data-f07-lab-self-check]",
  guide: "a[data-f07-lab-guide]",
};
const historical = {
  form: "/_astro/project-c-lab.DfT7fuJj.html",
  fixture: "/_astro/project-c-lab-fixture.CPullbMG.json",
  capturedAt: "2027-01-01T08:11:37.432Z",
};
const guideMarkers =
  /Tự đối chiếu sau Project Lab|Bảy nhóm tự đối chiếu|Ví dụ làm mẫu nối được đến từng dòng|bay-nhom-tu-doi-chieu|vi-du-noi-den-tung-dong/u;
const workbookName = "project-c-lab-workbook.xlsx";
const patterns = {
  lab: /^\/_astro\/project-c-lab\.[\w-]+\.html$/u,
  fixture: /^\/_astro\/project-c-lab-fixture\.[\w-]+\.json$/u,
  workbook: /^\/_astro\/project-c-lab-workbook\.[\w-]+\.xlsx$/u,
  guide: /^\/_astro\/project-c-lab-review\.[\w-]+\.html$/u,
};
const adjunctOutput =
  /^(?:en\/)?learn\/foundation\/practical-testing-workflow-tools\/project-lab(?:\/|\.)/u;
const labOutput = /(?:^|\/)project-c-[^/]*lab/iu;
const labLinks =
  'a[href]:not([href^="#"]):is([href*="project-c-lab"], [href*="mode=lab"], [href*="/project-lab/"])';
const sourceDir = new URL(
  "../../../src/assets/learning/foundation/f07/project-c/",
  import.meta.url,
);
const model = {
  id: "C-LAB-01",
  mode: "lab",
  storyId: "C-ST01",
  requirementRevision: "r2",
  baseline: { email: "labentry27@example.test", age: 30, consent: true },
  existingEmails: ["labseat14@example.test"],
};
const messages = {
  accepted:
    "Chấp nhận đăng ký mẫu trong lần thử này. Không có đăng ký nào được lưu.",
  email: "Không chấp nhận: email mẫu không đúng định dạng.",
  duplicate: "Không chấp nhận: email mẫu đã có.",
  age: "Không chấp nhận: giá trị tuổi không hợp lệ.",
  consent: "Không chấp nhận: chưa đồng ý với điều kiện đăng ký giả lập.",
};
// Staff-only scenario checks; no learner packet uses this output or the guide.
const cases = [
  ["C-LAB-V01", {}, "accepted"],
  ["C-LAB-V02", { email: "lab.entry27@example.test" }, "email"],
  ["C-LAB-V03", { email: model.existingEmails[0] }, "accepted", "duplicate"],
  ["C-LAB-V04", { age: "17" }, "age"],
  ["C-LAB-V05", { age: "18" }, "accepted"],
  ["C-LAB-V06", { age: "60" }, "accepted"],
  ["C-LAB-V07", { age: "61" }, "age"],
  ["C-LAB-V08", { consent: false }, "consent"],
  ["C-LAB-V09", { age: "30.5" }, "age"],
  ["C-LAB-V10", { email: "" }, "email"],
  ["C-LAB-V11", { email: "labentry27@other.example.test" }, "email"],
];

// Select only the approved F07 Draft profile, never infer from emitted files.
export function selectsF07Lab(units) {
  return units.some(({ lesson }) => {
    if (lesson.status !== "draft") return false;
    const { frontmatter: data } = parseFrontmatter(lesson.source);
    return (
      data.status === "draft" &&
      data.kind === "lesson" &&
      data.id === lesson.id &&
      data.moduleId === "foundation-f07"
    );
  });
}

export function assertLabAssetInventory(files, binding) {
  assert.deepEqual(
    files.filter((file) => adjunctOutput.test(file)).sort(),
    binding
      ? labRoutes.map((route) => route.slice(1) + "index.html").sort()
      : [],
    "Only the exact two VI Lab adjuncts may be emitted",
  );
  const actual = files.filter((file) => labOutput.test(file)).sort();
  if (!binding) {
    assert.deepEqual(actual, [], "Unselected output emitted Lab resources");
    return;
  }
  const expected = Object.entries(patterns).map(([role, pattern]) => {
    assert.match(
      binding[role],
      pattern,
      "Invalid or missing Lab " + role + " path",
    );
    return binding[role].slice(1);
  });
  assert.equal(new Set(expected).size, 4);
  assert.deepEqual(actual, expected.sort(), "Selected Lab resource inventory");
}

const link = (page, role) => page.locator(selectors[role]);
async function href(page, role) {
  const selected = link(page, role);
  assert.equal(await selected.count(), 1, role);
  assert.ok((await selected.innerText()).trim().length > 0, role);
  assert.ok(
    [null, "_self"].includes(await selected.getAttribute("target")),
    role,
  );
  return selected.getAttribute("href");
}

export async function readLabLaunch(page, url) {
  const launch = await href(page, "lab");
  const resource = new URL(launch, url);
  assert.equal(resource.origin, url);
  assert.match(resource.pathname, patterns.lab);
  const fixture = resource.searchParams.get("fixture");
  assert.match(fixture, patterns.fixture);
  assert.equal(
    launch,
    resource.pathname + "?" + new URLSearchParams({ fixture }),
  );
  return { launch, lab: resource.pathname, fixture };
}

async function hrefs(page, selector) {
  return page
    .locator(selector)
    .evaluateAll((links) =>
      links.map((item) => item.getAttribute("href")).sort(),
    );
}

export async function labOwners(page, { url, open, routes, files, selected }) {
  let binding;
  if (selected) {
    await open(page, url + labRoute);
    assert.equal(await page.locator("[data-f07-lab-page]").count(), 1);
    assert.equal(await href(page, "step"), selfCheckRoute);
    const launch = await readLabLaunch(page, url);
    const workbook = await href(page, "workbook");
    assert.equal(await href(page, "fixture"), launch.fixture);
    const quizLinks = await hrefs(page, 'a[href$="/quiz/"]');
    const quiz = overview + "quiz/";
    const quizFile = quiz.slice(1) + "index.html";
    assert.equal(
      quizLinks.includes(quiz),
      files.includes(quizFile),
      "The Lab may link Quiz only when the current canonical Quiz route resolves",
    );
    if (files.includes(quizFile)) {
      await open(page, url + quiz);
      assert.equal(
        await page
          .locator('[data-canonical-chapter-quiz="foundation-f07"]')
          .count(),
        1,
      );
    }
    await open(page, url + selfCheckRoute);
    assert.equal(
      await page.locator("[data-f07-lab-self-check-page]").count(),
      1,
    );
    const guide = await href(page, "guide");
    binding = { ...launch, workbook, guide };
  }
  assertLabAssetInventory(files, binding);
  let labLinkCount = 0;
  for (const route of selected ? [...routes, ...labRoutes] : routes) {
    await open(page, url + route);
    const path = route.replace(/^\/en\//u, "/");
    let expected = [];
    if (binding) {
      if (path === overview || path === handoff) {
        assert.equal(await href(page, "entry"), labRoute, route);
        if (route.startsWith("/en/"))
          assert.match(await link(page, "entry").innerText(), /tiếng Việt/iu);
        expected = [labRoute];
      } else if (route === labRoute) {
        expected = [
          binding.launch,
          binding.fixture,
          binding.workbook,
          selfCheckRoute,
        ].sort();
      } else if (route === selfCheckRoute) {
        expected = [binding.guide, labRoute].sort();
      }
    }
    assert.deepEqual(
      await hrefs(page, labLinks),
      expected,
      "Unexpected Lab owners at " + route,
    );
    assert.deepEqual(
      await hrefs(page, "#starlight__sidebar " + labLinks),
      [],
      route,
    );
    if (labRoutes.includes(route)) {
      assert.deepEqual(
        (await hrefs(page, "main a[href]")).filter(
          (target) => target === overview || target === handoff,
        ),
        [overview, handoff].sort(),
        "Lab must link back to the exact VI Overview and Lesson 6",
      );
      assert.equal(
        await page
          .locator(
            "[data-canonical-lesson-view], [data-canonical-lesson-quiz], [data-canonical-chapter-quiz]",
          )
          .count(),
        0,
      );
    }
    labLinkCount += expected.length;
  }
  assert.equal(labLinkCount, binding ? 10 : 0);
  return {
    mode: binding ? "selected-lab" : "CP-only",
    routes,
    adjuncts: selected ? labRoutes : [],
    binding,
    labLinks: labLinkCount,
  };
}

// The neutral step may contain the exact guide href, never its body. Its JS
// should not contain either. The earlier pages may contain neither.
export function noGuideInInitialSource(
  source,
  guide,
  { allowHref = false } = {},
) {
  const decoded = source
    .replace(/\\u([0-9a-f]{4})|\\x([0-9a-f]{2})/giu, (_, utf16, ascii) =>
      String.fromCharCode(parseInt(utf16 || ascii, 16)),
    )
    .replaceAll("\\/", "/");
  const body = allowHref
    ? decoded.replace('href="' + guide + '"', "")
    : decoded;
  assert.ok(!body.includes(guide), "Guide URL exposed before work");
  assert.doesNotMatch(
    decoded,
    guideMarkers,
    "Guide content exposed before reveal",
  );
}

export async function readHistoricalLabSample(page) {
  const sample = page.locator("[data-f07-lab-network-sample]");
  assert.equal(await sample.count(), 1);
  assert.equal(await sample.evaluate((el) => el.tagName), "DETAILS");
  if ((await sample.getAttribute("open")) === null)
    await sample.locator("summary").click();
  assert.equal(
    await sample.locator("time").getAttribute("datetime"),
    historical.capturedAt,
  );
  assert.equal(await sample.isVisible(), true);
  const text = (await sample.innerText()).replace(/\s+/gu, " ").trim();
  for (const expected of [historical.form, historical.fixture, model.id])
    assert.ok(
      text.includes(expected),
      "Wrong historical Lab sample: " + expected,
    );
  assert.match(text, /Lab A/u);
  assert.match(text, /(?:2027-01-01|01\/01\/2027)/u);
  assert.match(text, /08:11:37[.,]432(?:Z| UTC)/u);
  assert.match(text, /\bGET\b/u);
  assert.match(text, /\b200\b/u);
  assert.match(text, /(?:lịch sử|đã ghi|được cung cấp|mẫu ghi nhận)/iu);
  assert.match(
    text,
    /không phải[^.]*?(?:lượt|lần|bản)[^.]*?(?:bạn|hiện tại|đang mở)/iu,
  );
  assert.match(text, /không phải[^.]*?gửi[^.]*?biểu mẫu/iu);
  return { ...historical, method: "GET", status: 200, dataId: model.id, text };
}

async function checkPreloads(page, guide) {
  assert.equal(
    await page
      .locator(
        'link[rel~="preload"], link[rel~="prefetch"], link[rel~="prerender"], link[rel~="modulepreload"]',
      )
      .evaluateAll(
        (links, path) =>
          links.some((item) => new URL(item.href).pathname === path),
        guide,
      ),
    false,
  );
}

// Exercise the existing lesson print-media policy on the Lab itself. This
// checks the sticky-chrome regression, not native PDF pagination or pixels.
export async function labPrintChrome(page, { url, open, binding }) {
  const guideRequests = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === binding.guide)
      guideRequests.push(request.method());
  });
  await open(page, url + labRoute);
  await page.evaluate(() => document.fonts.ready);
  const article = page.locator("article[data-f07-lab-page]");
  assert.equal(await article.count(), 1);
  assert.equal(
    await article.evaluate((el) => el.classList.contains("lesson-layout")),
    true,
  );

  const header = page.locator(".tester-shell .shell-header");
  assert.equal(await header.count(), 1);
  const headerState = () =>
    header.evaluate((el) => {
      const style = getComputedStyle(el);
      return { display: style.display, position: style.position };
    });
  const screenRoot = () =>
    page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      fontSize: getComputedStyle(document.documentElement).fontSize,
    }));
  const screen = await screenRoot();
  const initialHeader = await headerState();
  assert.equal(await header.isVisible(), true);
  assert.equal(initialHeader.position, "sticky");

  const disclosures = await article.locator("details").all();
  assert.equal(disclosures.length, 3);
  for (const details of disclosures) {
    assert.equal(await details.evaluate((el) => el.open), false);
    const summary = details.locator(":scope > summary");
    assert.equal(await summary.count(), 1);
    await summary.focus();
    assert.equal(
      await summary.evaluate((el) => el === document.activeElement),
      true,
    );
    await page.keyboard.press("Enter");
    assert.equal(await details.evaluate((el) => el.open), true);
  }
  const last = disclosures.at(-1).locator(":scope > summary");
  assert.equal(
    await last.evaluate((el) => el === document.activeElement),
    true,
  );
  const focusedDisclosure = await last.innerText();
  assert.match(focusedDisclosure, /bàn giao bản B/iu);
  const focusedScrollY = await page.evaluate(() => scrollY);
  assert.ok(focusedScrollY > 0, "Keyboard journey must reach the scrolled Lab");
  assert.equal(await header.isVisible(), true);

  const printChrome = page.locator(
    ".tester-shell :is(.shell-header, .content-toolbar, .sidebar-dock, .content-context, .no-js-nav, #site-menu)",
  );
  const chromeState = () =>
    printChrome.evaluateAll((nodes) =>
      nodes.map((el) => ({
        element: el.id || el.className,
        display: getComputedStyle(el).display,
      })),
    );
  const screenChrome = await chromeState();
  assert.ok(screenChrome.length > 0);
  let printedChrome;
  const fallbackGroups = [];
  try {
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.evaluate(() => matchMedia("print").matches), true);
    assert.equal((await headerState()).display, "none");
    printedChrome = await chromeState();
    assert.deepEqual(
      printedChrome.map(({ element }) => element),
      screenChrome.map(({ element }) => element),
    );
    assert.ok(printedChrome.every(({ display }) => display === "none"));
    assert.equal(await article.isVisible(), true);
    for (const details of disclosures) {
      assert.equal(await details.evaluate((el) => el.open), true);
      assert.equal(
        await details.locator(":scope > p").first().isVisible(),
        true,
      );
    }

    const fallback = article.locator("#lab-truong-trong");
    assert.equal(await fallback.isVisible(), true);
    const headings = await article.locator("#lab-truong-trong ~ h3").all();
    const expectedGroups = [
      ["Clarification Log", /Mã làm rõ/u],
      ["Test Cases & Data", /Mã ca/u],
      ["Test Run", /Mã lượt/u],
      ["Evidence Log", /Mã bằng chứng/u],
      ["Bug Report", /Đề nghị xử lý/u],
      ["Test Summary", /Mã bàn giao/u],
    ];
    assert.equal(headings.length, expectedGroups.length);
    for (const [index, [name, field]] of expectedGroups.entries()) {
      const heading = headings[index];
      assert.ok((await heading.innerText()).startsWith(name), name);
      assert.equal(await heading.isVisible(), true, name);
      const fields = heading.locator("xpath=following-sibling::*[1]");
      assert.equal(await fields.isVisible(), true, name);
      assert.match(await fields.innerText(), field, name);
      fallbackGroups.push(name);
    }
    const evidence = article
      .locator("p")
      .filter({ hasText: /Với mỗi dòng bằng chứng/u });
    assert.equal(await evidence.count(), 1);
    assert.equal(await evidence.isVisible(), true);
    const guidance = (await evidence.innerText()).replace(/\s+/gu, " ");
    assert.match(guidance, /điều nó cho biết.*chưa thể kết luận.*kiểm tiếp/u);
    noGuideInInitialSource(await page.content(), binding.guide);
    assert.deepEqual(
      guideRequests,
      [],
      "Printing the Lab must not request the guide",
    );
  } finally {
    await page.emulateMedia({ media: null });
    assert.equal(await page.evaluate(() => matchMedia("screen").matches), true);
    assert.equal(await header.isVisible(), true);
    assert.deepEqual(await headerState(), initialHeader);
    assert.deepEqual(await screenRoot(), screen);
  }
  await delay(400);
  assert.deepEqual(
    guideRequests,
    [],
    "Restoring screen media must not request the guide",
  );
  return {
    mode: "print-media CSS regression only (not a native PDF)",
    screen,
    focusedDisclosure,
    focusedScrollY,
    openDisclosures: disclosures.length,
    screenChrome,
    printedChrome,
    fallbackGroups,
    evidenceGuidanceVisible: true,
    guideRequests: guideRequests.length,
    screenRestored: true,
  };
}

export async function labGuideJourney(
  page,
  { url, binding, shot, output, width, scripted = true },
) {
  const traffic = [];
  const scripts = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === binding.guide)
      traffic.push([request.method(), request.isNavigationRequest()]);
  });
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") scripts.push(response);
  });
  const inspectedHtml = new Set();
  const inspectedScripts = new Set();
  let scriptsChecked = 0;
  const proveHidden = async (response, { allowHref = false } = {}) => {
    if (response) {
      const key = JSON.stringify([response.url(), allowHref]);
      if (response.status() === 304) {
        assert.ok(inspectedHtml.has(key), "Only inspected HTML may be reused");
      } else {
        assert.equal(response.status(), 200);
        noGuideInInitialSource(await response.text(), binding.guide, {
          allowHref,
        });
        inspectedHtml.add(key);
      }
    }
    // This is a request-absence observation, including the delay after
    // interaction (rather than a waiting mechanism for positive UI behavior).
    await page.waitForLoadState("networkidle");
    noGuideInInitialSource(await page.content(), binding.guide, { allowHref });
    const visible = await page.locator("body").textContent();
    assert.doesNotMatch(visible.replace(/\s+/gu, " "), guideMarkers);
    for (const script of scripts.splice(0)) {
      if (script.status() === 304) {
        // The browser revalidated an unchanged response. Only reuse an exact
        // URL whose successful bytes were already inspected in this context.
        assert.ok(
          inspectedScripts.has(script.url()),
          "No inspected JS bytes: " + script.url(),
        );
        continue;
      }
      assert.ok(script.ok(), "Initial JS was not inspected: " + script.url());
      noGuideInInitialSource(await script.text(), binding.guide);
      inspectedScripts.add(script.url());
      scriptsChecked++;
    }
    await checkPreloads(page, binding.guide);
    assert.deepEqual(traffic, [], "Guide loaded before deliberate reveal");
  };
  const navigate = (path) =>
    page.goto(url + path, { waitUntil: "domcontentloaded" });
  const follow = async (target, path, key = false) => {
    const [response] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.request().isNavigationRequest() && res.url() === url + path,
      ),
      key ? target.press("Enter") : target.click(),
    ]);
    await page.waitForURL(url + path, { waitUntil: "domcontentloaded" });
    return response;
  };
  const exercise = async (target, allowHref = false) => {
    await target.hover();
    await target.focus();
    await delay(400);
    assert.equal(
      await target.evaluate((el) => el === document.activeElement),
      true,
    );
    await proveHidden(null, { allowHref });
  };

  await proveHidden(await navigate(overview));
  await exercise(link(page, "entry"));
  await proveHidden(await follow(link(page, "entry"), labRoute));
  await proveHidden(await page.goBack());
  await proveHidden(await navigate(handoff));
  await exercise(link(page, "entry"));
  const captures = [];
  if (scripted)
    captures.push(
      await shot(output, "lesson-6-lab-link-" + width, link(page, "entry")),
    );
  await proveHidden(await follow(link(page, "entry"), labRoute, true));
  const sample = await readHistoricalLabSample(page);
  if (scripted)
    captures.push(
      await shot(output, "lab-route-" + width, page.locator("main")),
    );
  await exercise(link(page, "lab"));
  const fixtureObserved = scripted
    ? page.waitForResponse(url + binding.fixture)
    : null;
  const form = await follow(link(page, "lab"), binding.launch);
  if (scripted) {
    const fixtureResponse = await fixtureObserved;
    assert.equal(fixtureResponse.status(), 200);
    assert.deepEqual(await fixtureResponse.json(), model);
    await page
      .locator("#fixture-label")
      .filter({ hasText: model.id })
      .waitFor();
    for (const variant of ["A", "B"]) {
      await page
        .getByRole("radio", { name: "Lab " + variant, exact: true })
        .check();
      await proveHidden(variant === "A" ? form : null);
    }
  } else {
    await proveHidden(form);
    assert.equal(await controlsFor(page).submit.isDisabled(), true);
  }
  await proveHidden(await page.goBack());
  assert.equal(page.url(), url + labRoute);
  await proveHidden(await page.reload());
  await exercise(link(page, "step"));
  await proveHidden(await follow(link(page, "step"), selfCheckRoute, true), {
    allowHref: true,
  });
  await proveHidden(await page.reload(), { allowHref: true });
  await proveHidden(await page.goBack());
  assert.equal(page.url(), url + labRoute);
  await proveHidden(await page.goForward(), { allowHref: true });
  assert.equal(page.url(), url + selfCheckRoute);
  const guideLink = link(page, "guide");
  assert.equal(await guideLink.getAttribute("href"), binding.guide);
  assert.equal(await guideLink.getAttribute("data-astro-prefetch"), "false");
  await exercise(guideLink, true);
  if (scripted)
    captures.push(
      await shot(output, "lab-self-check-step-" + width, page.locator("main")),
    );
  const response = await follow(guideLink, binding.guide, true);
  assert.equal(response.status(), 200);
  const bytes = await response.body();
  assert.deepEqual(
    bytes,
    await readFile(new URL("project-c-lab-review.html", sourceDir)),
  );
  await page
    .getByRole("heading", { name: "Tự đối chiếu sau Project Lab", exact: true })
    .waitFor();
  assert.equal(
    await page.locator('meta[name="robots"]').getAttribute("content"),
    "noindex, nofollow",
  );
  assert.equal(await page.locator("script, astro-island, form").count(), 0);
  assert.deepEqual(traffic, [["GET", true]]);
  if (scripted)
    captures.push(
      await shot(output, "lab-guide-deliberate-" + width, page.locator("main")),
    );
  return {
    width,
    scripted,
    initialRequests: 0,
    initialScriptResponsesChecked: scriptsChecked,
    explicitGuideRequests: 1,
    sourceBytesVerified: bytes.length,
    sample,
    captures,
  };
}

// Added trailing whitespace must be inert for CSS, CSP, inline form JS and JSON.
// This runs against an actual isolated build; no route or emitted-name rewrite.
export async function labRehashJourney(
  page,
  { url, open, baseline, historicalBaseline, expectedBytes },
) {
  await open(page, url + labRoute);
  const launch = await readLabLaunch(page, url);
  const workbook = await href(page, "workbook");
  assert.equal(await href(page, "fixture"), launch.fixture);
  const sample = await readHistoricalLabSample(page);
  assert.deepEqual(sample, historicalBaseline);
  assert.notEqual(launch.lab, baseline.lab);
  assert.notEqual(launch.fixture, baseline.fixture);
  assert.equal(workbook, baseline.workbook);
  const form = await page.request.get(url + launch.lab);
  assert.equal(form.status(), 200);
  assert.deepEqual(await form.body(), expectedBytes.form);
  await open(page, url + selfCheckRoute);
  assert.equal(await href(page, "guide"), baseline.guide);
  await open(page, url + labRoute);
  const [response] = await Promise.all([
    page.waitForResponse(url + launch.fixture),
    link(page, "lab").click(),
  ]);
  await page.waitForURL(url + launch.launch, { waitUntil: "domcontentloaded" });
  assert.equal(response.request().method(), "GET");
  assert.equal(response.request().resourceType(), "fetch");
  assert.equal(response.status(), 200);
  assert.deepEqual(await response.body(), expectedBytes.fixture);
  assert.deepEqual(await response.json(), model);
  await page.locator("#fixture-label").filter({ hasText: model.id }).waitFor();
  const controls = controlsFor(page);
  const outcomes = [];
  for (const [variant, expected] of [
    ["A", "accepted"],
    ["B", "duplicate"],
  ]) {
    await page
      .getByRole("radio", { name: "Lab " + variant, exact: true })
      .check();
    await controls.email.fill(model.existingEmails[0]);
    await controls.submit.click();
    assert.equal(
      await page.locator("#result").textContent(),
      messages[expected],
    );
    outcomes.push({ variant, observed: expected });
  }
  return {
    lab: launch.lab,
    fixtureGet: { path: launch.fixture, status: 200, dataId: model.id },
    unchangedGuide: baseline.guide,
    unchangedHistoricalSample: sample,
    duplicateOutcomes: outcomes,
  };
}

function controlsFor(page) {
  return {
    email: page.getByLabel("Email mẫu", { exact: true }),
    age: page.getByLabel("Tuổi", { exact: true }),
    consent: page.getByRole("checkbox", {
      name: "Đồng ý với điều kiện đăng ký giả lập",
    }),
    submit: page.getByRole("button", { name: "Thử đăng ký", exact: true }),
    reset: page.getByRole("button", { name: "Đặt lại ca", exact: true }),
  };
}

export async function labMatrix(
  page,
  context,
  { url, open, binding, storageSnapshot, shot, output, variant },
) {
  const traffic = [];
  const blocked = [];
  await context.route("**/*", (route) => {
    const request = route.request();
    const expected = request.isNavigationRequest()
      ? binding.launch
      : binding.fixture;
    if (request.url() === url + expected && request.method() === "GET")
      return route.continue();
    blocked.push(request.method());
    return route.abort();
  });
  page.on("request", (request) => traffic.push(request));
  const controls = controlsFor(page);
  const build = page.getByRole("radio", {
    name: "Lab " + variant,
    exact: true,
  });
  const result = page.locator("#result");
  const assertReady = async (expectedBuild) => {
    assert.equal(
      await page.locator("#build-label").textContent(),
      "Lab " + expectedBuild,
    );
    assert.equal(await page.locator("#fixture-label").textContent(), model.id);
    assert.equal(
      await page.locator("#requirement-label").textContent(),
      "C-ST01 r2",
    );
    assert.equal(
      await page.locator("#existing-label").textContent(),
      model.existingEmails[0],
    );
    assert.equal(await controls.submit.isEnabled(), true);
    assert.equal(await controls.email.inputValue(), model.baseline.email);
    assert.equal(await controls.age.inputValue(), String(model.baseline.age));
    assert.equal(await controls.consent.isChecked(), true);
    assert.equal(await result.textContent(), "");
    for (const name of ["email", "age", "consent"])
      assert.equal(await controls[name].getAttribute("aria-invalid"), null);
  };
  const load = async (navigate) => {
    const [response] = await Promise.all([
      page.waitForResponse(url + binding.fixture),
      navigate(),
    ]);
    await page
      .locator("#status")
      .filter({ hasText: /Đã tải bộ dữ liệu mẫu/u })
      .waitFor();
    const request = response.request();
    assert.equal(request.method(), "GET");
    assert.equal(request.resourceType(), "fetch");
    assert.equal(response.status(), 200);
    const headers = await request.allHeaders();
    for (const name of ["authorization", "cookie", "referer"])
      assert.equal(headers[name], undefined, name);
    assert.equal(await response.headerValue("set-cookie"), null);
    assert.match(
      await response.headerValue("content-type"),
      /^application\/json\b/iu,
    );
    assert.deepEqual(await response.json(), model);
    assert.deepEqual(
      await response.body(),
      await readFile(new URL("project-c-lab-fixture.json", sourceDir)),
    );
    await assertReady("A");
    return {
      method: "GET",
      path: binding.fixture,
      status: 200,
      dataId: model.id,
    };
  };
  await context.addCookies([
    {
      name: "f07_lab_canary",
      value: "1",
      domain: new URL(url).hostname,
      path: binding.fixture,
      sameSite: "Strict",
    },
  ]);
  const jar = await context.cookies();
  assert.equal(jar.length, 1);
  assert.equal((await context.cookies(url + binding.fixture)).length, 1);
  const first = await load(() => open(page, url + binding.launch));
  const baseline = await storageSnapshot(page);
  for (const key of ["local", "session", "databases", "caches"])
    assert.deepEqual(baseline[key], []);
  assert.equal(baseline.cookiePresent, false);
  await build.check();
  await assertReady(variant);
  const captures = [
    await shot(output, "lab-" + variant + "-ready", page.locator("main")),
  ];
  const start = traffic.length;
  const outcomes = [];
  for (const [id, override, a, b = a] of cases) {
    await controls.reset.click();
    assert.equal(await build.isChecked(), true);
    await assertReady(variant);
    const { email, age, consent } = { ...model.baseline, ...override };
    await controls.email.fill(email);
    await controls.age.fill(String(age));
    assert.equal(await controls.age.inputValue(), String(age), id);
    await controls.consent.setChecked(consent);
    await controls.submit.click();
    const key = variant === "A" ? a : b;
    assert.equal(await result.textContent(), messages[key], variant + "/" + id);
    for (const name of ["email", "age", "consent"])
      assert.equal(
        await controls[name].getAttribute("aria-invalid"),
        name === (key === "duplicate" ? "email" : key) ? "true" : null,
        id,
      );
    assert.deepEqual(await storageSnapshot(page), baseline);
    outcomes.push({ id, observed: key });
  }
  for (let i = 0; i < 2; i++) {
    await controls.reset.click();
    await assertReady(variant);
    await controls.submit.click();
    assert.equal(
      await result.textContent(),
      messages.accepted,
      "Seed must not accumulate",
    );
  }
  assert.equal(traffic.length - start, 0, "The form or Reset made a request");
  assert.deepEqual(await storageSnapshot(page), baseline);
  const reload = await load(() => page.reload());
  assert.deepEqual(await storageSnapshot(page), baseline);
  assert.deepEqual(await context.cookies(), jar);
  assert.equal(
    traffic.filter((request) => !request.isNavigationRequest()).length,
    2,
  );
  assert.deepEqual(blocked, []);
  return {
    variant,
    outcomes,
    captures,
    getLog: [first, reload],
    formRequests: 0,
    storageUnchanged: true,
  };
}

export async function labInvalid(
  page,
  context,
  { url, open, binding, teaching },
) {
  const missing = "/_astro/project-c-lab-fixture.F07NotEmitted.json";
  const query = (value) => "?" + new URLSearchParams({ fixture: value });
  const valid = query(binding.fixture);
  const requests = [];
  const fixtureStatuses = [];
  page.on("response", (response) => {
    if (!response.request().isNavigationRequest())
      fixtureStatuses.push([
        new URL(response.url()).pathname,
        response.status(),
      ]);
  });
  let pending;
  await context.route("**/*", async (route) => {
    const request = route.request();
    if (!request.isNavigationRequest())
      requests.push([request.method(), request.url()]);
    if (new URL(request.url()).origin !== url || request.method() !== "GET")
      return route.abort();
    if (request.url() === url + binding.fixture) {
      if (pending === "timeout") {
        await delay(5_300);
        return route.abort().catch(() => {});
      }
      return route.fulfill({
        status: 200,
        json: { ...model, mode: "teaching" },
      });
    }
    return route.continue();
  });
  const invalid = [
    ["missing", "", null],
    ["duplicate-param", valid + "&" + valid.slice(1), null],
    ["mode-param", valid + "&mode=teaching", null],
    ["fragment", valid + "#lab", null],
    ["foreign", query("https://example.invalid" + binding.fixture), null],
    ["teaching-binding", query(teaching.fixture), null],
    ["missing-file", query(missing), missing],
    ["wrong-mode-data", valid, binding.fixture],
    ["timeout", valid, binding.fixture],
  ];
  for (const [id, suffix, path] of invalid) {
    pending = id;
    requests.length = 0;
    fixtureStatuses.length = 0;
    await open(page, url + binding.lab + suffix);
    await page
      .locator("#status")
      .filter({ hasText: /Không tải được bộ dữ liệu/u })
      .waitFor();
    assert.equal(await controlsFor(page).submit.isDisabled(), true, id);
    assert.equal(
      await page.locator("#fixture-label").textContent(),
      "Chưa tải",
      id,
    );
    assert.equal(await page.locator("#result").textContent(), "", id);
    assert.deepEqual(requests, path ? [["GET", url + path]] : [], id);
    assert.deepEqual(
      fixtureStatuses,
      id === "missing-file"
        ? [[missing, 404]]
        : id === "wrong-mode-data"
          ? [[binding.fixture, 200]]
          : [],
      id,
    );
  }
  return invalid.map(([id, , path]) => ({
    id,
    fixtureGet: Boolean(path),
    failClosed: true,
  }));
}

export async function labNoJs(page, { url, open, binding }) {
  const requests = [];
  page.on("request", (request) => {
    if (!request.isNavigationRequest()) requests.push(request.url());
  });
  await open(page, url + binding.launch);
  assert.equal(
    await page
      .locator("#status")
      .filter({ hasText: /Cần JavaScript/u })
      .isVisible(),
    true,
  );
  assert.equal(await controlsFor(page).submit.isDisabled(), true);
  assert.equal(await page.locator("#fixture-label").textContent(), "Chưa tải");
  assert.deepEqual(requests, []);
  return { submitEnabled: false, fixtureGets: 0 };
}

export async function downloadLabWorkbook(
  page,
  { url, open, binding, output },
) {
  await open(page, url + labRoute);
  const selected = link(page, "workbook");
  assert.equal(await selected.getAttribute("download"), workbookName);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    selected.click(),
  ]);
  assert.equal(download.suggestedFilename(), workbookName);
  assert.equal(download.url(), url + binding.workbook);
  const file = join(output, workbookName);
  await download.saveAs(file);
  assert.equal(await download.failure(), null);
  assert.deepEqual(
    await readFile(file),
    await readFile(new URL(workbookName, sourceDir)),
  );
  // Verify independently visible, header-only OOXML sheets in the actual download.
  execFileSync("unzip", ["-tq", file]);
  const part = (path) =>
    execFileSync("unzip", ["-p", file, path], {
      encoding: "utf8",
      maxBuffer: 128 * 1024,
    });
  const entries = execFileSync("unzip", ["-Z1", file], { encoding: "utf8" })
    .trim()
    .split("\n");
  assert.ok(entries.every((name) => !/externalLinks|vbaProject/iu.test(name)));
  const workbook = part("xl/workbook.xml");
  const names = [...workbook.matchAll(/<sheet name="([^"]+)"/gu)].map(
    ([, name]) => name,
  );
  assert.deepEqual(names, [
    "Clarification Log",
    "Test Cases &amp; Data",
    "Test Run",
    "Evidence Log",
    "Bug Report",
    "Test Summary",
  ]);
  assert.doesNotMatch(workbook, /state="(?:hidden|veryHidden)"/u);
  const headers = [9, 10, 14, 10, 13, 16];
  for (const [index, count] of headers.entries()) {
    const xml = part("xl/worksheets/sheet" + (index + 1) + ".xml");
    const data = xml.match(/<sheetData>([\s\S]*?)<\/sheetData>/u)?.[1];
    assert.ok(data);
    assert.deepEqual(
      [...data.matchAll(/<row r="(\d+)"/gu)].map((m) => m[1]),
      ["1"],
    );
    assert.equal([...data.matchAll(/<c\s/gu)].length, count);
    assert.doesNotMatch(data, /<f(?:\s|>)/u);
  }
  return { sheets: names, headers, dataRows: 0, download: await proof(file) };
}
