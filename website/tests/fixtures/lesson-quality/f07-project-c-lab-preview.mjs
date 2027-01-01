import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import { proof } from "../../../scripts/content/lesson-quality/preview.mjs";

const overview = "/learn/foundation/practical-testing-workflow-tools/";
const handoff = overview + "testing-handoff-reporting/";
const workbookName = "project-c-lab-workbook.xlsx";
const labels = {
  lab: "Mở biểu mẫu Project C Lab",
  workbook: "Tải bảng tính Lab trống (.xlsx)",
  guide: "Mở hướng dẫn tự đối chiếu",
};
const patterns = {
  lab: /^\/_astro\/project-c-lab\.[\w-]+\.html$/u,
  fixture: /^\/_astro\/project-c-lab-fixture\.[\w-]+\.json$/u,
  workbook: /^\/_astro\/project-c-lab-workbook\.[\w-]+\.xlsx$/u,
  guide: /^\/_astro\/project-c-lab-review\.[\w-]+\.html$/u,
};
const labOutput =
  /(?:project-c-[^/]*lab|practical-testing-workflow-tools\/[^/]*lab)/iu;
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

const link = (page, role) =>
  page.getByRole("link", { name: labels[role], exact: true });
async function href(page, role) {
  const selected = link(page, role);
  assert.equal(await selected.count(), 1, role);
  return selected.getAttribute("href");
}

export async function labOwners(page, { url, open, routes, files, selected }) {
  let binding;
  if (selected) {
    await open(page, url + overview);
    const launch = await href(page, "lab");
    const resource = new URL(launch, url);
    assert.equal(resource.origin, url);
    const fixture = resource.searchParams.get("fixture");
    assert.match(fixture, patterns.fixture);
    assert.equal(
      launch,
      resource.pathname + "?" + new URLSearchParams({ fixture }),
    );
    const workbook = await href(page, "workbook");
    await open(page, url + handoff);
    const guide = await href(page, "guide");
    binding = { launch, lab: resource.pathname, fixture, workbook, guide };
  }
  assertLabAssetInventory(files, binding);
  let labLinkCount = 0;
  for (const route of routes) {
    await open(page, url + route);
    const path = route.replace(/^\/en\//u, "/");
    const expected = !binding
      ? []
      : path === overview
        ? [binding.launch, binding.workbook].sort()
        : path === handoff
          ? [binding.guide]
          : [];
    const actual = await page
      .locator(labLinks)
      .evaluateAll((links) =>
        links.map((item) => item.getAttribute("href")).sort(),
      );
    assert.deepEqual(actual, expected, "Unexpected Lab owners at " + route);
    labLinkCount += actual.length;
  }
  assert.equal(labLinkCount, binding ? 6 : 0);
  return {
    mode: binding ? "selected-lab" : "CP-only",
    routes,
    binding,
    labLinks: labLinkCount,
  };
}

async function noGuideInInitialPage(page, binding) {
  const html = await page.content();
  assert.ok(!html.includes(binding.guide), "Guide URL exposed before work");
  assert.doesNotMatch(
    html,
    /Tự đối chiếu sau Project Lab|Bảy nhóm tự đối chiếu|Ví dụ làm mẫu nối được đến từng dòng/u,
  );
}

export async function labGuideJourney(page, { url, open, binding }) {
  const traffic = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === binding.guide)
      traffic.push([request.method(), request.isNavigationRequest()]);
  });
  await open(page, url + overview);
  await page.waitForLoadState("load");
  await noGuideInInitialPage(page, binding);
  const [fixtureResponse] = await Promise.all([
    page.waitForResponse(url + binding.fixture),
    link(page, "lab").click(),
  ]);
  assert.equal(fixtureResponse.status(), 200);
  await page.locator("#fixture-label").filter({ hasText: model.id }).waitFor();
  await noGuideInInitialPage(page, binding);
  await open(page, url + handoff);
  await page.waitForLoadState("load");
  const guideLink = link(page, "guide");
  assert.equal(await guideLink.getAttribute("href"), binding.guide);
  const preload = page.locator(
    'link[rel~="preload"], link[rel~="prefetch"], link[rel~="prerender"]',
  );
  assert.equal(
    await preload.evaluateAll(
      (links, guide) =>
        links.some((item) => new URL(item.href).pathname === guide),
      binding.guide,
    ),
    false,
  );
  assert.equal(
    await page.getByText("Bảy nhóm tự đối chiếu", { exact: true }).count(),
    0,
  );
  assert.deepEqual(traffic, [], "Guide loaded before deliberate reveal");
  const [response] = await Promise.all([
    page.waitForResponse(url + binding.guide),
    guideLink.click(),
  ]);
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
  return {
    initialRequests: 0,
    explicitGuideRequests: 1,
    sourceBytesVerified: bytes.length,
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
  await open(page, url + overview);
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
