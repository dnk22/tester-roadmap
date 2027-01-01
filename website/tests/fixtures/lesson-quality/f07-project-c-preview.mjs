import assert from "node:assert/strict";
import { cp, readFile, readdir, writeFile } from "node:fs/promises";
import { basename, join, relative } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import { proof } from "../../../scripts/content/lesson-quality/preview.mjs";
import { sha256 } from "../../../scripts/content/lesson-quality/scope.mjs";
import {
  assertLabAssetInventory,
  downloadLabWorkbook,
  labGuideJourney,
  labInvalid,
  labMatrix,
  labNoJs,
  labOwners,
  selectsF07Lab,
} from "./f07-project-c-lab-preview.mjs";

const overview = "/learn/foundation/practical-testing-workflow-tools/";
const evidenceRoute = overview + "technical-evidence-collection/";
const tableRoute = overview + "test-case-test-data-management/";
const workbookName = "project-c-workbook.xlsx";
const model = {
  id: "C-TEACHING-01",
  mode: "teaching",
  storyId: "C-ST01",
  requirementRevision: "r2",
  baseline: { email: "learner01@example.test", age: 30, consent: true },
  existingEmails: ["existing@example.test"],
};
const messages = {
  accepted:
    "Chấp nhận đăng ký mẫu. Kết quả này chỉ hiển thị ở lượt thử hiện tại.",
  email: "Không chấp nhận: email mẫu không đúng định dạng.",
  duplicate: "Không chấp nhận: email mẫu đã có.",
  age: "Không chấp nhận: giá trị tuổi không hợp lệ.",
  consent: "Không chấp nhận: chưa đồng ý với điều kiện đăng ký giả lập.",
};
// Blueprint C01–C05. Supply the known seed for the normally Blocked C-TC07,
// and execute the normally Not Run C-TC08; do not rewrite their worked record.
const cases = [
  ["C-TC01", {}, "accepted"],
  ["C-TC02", { age: 17 }, "age"],
  ["C-TC03", { age: 18 }, "accepted"],
  ["C-TC04", { age: 60 }, "age", "accepted"],
  ["C-TC05", { age: 61 }, "age"],
  ["C-TC06", { email: "learner01@example.invalid" }, "email"],
  ["C-TC07", { email: "existing@example.test" }, "duplicate"],
  ["C-TC08", { consent: false }, "consent"],
  ["empty-local", { email: "@example.test" }, "email"],
  ["uppercase", { email: "Learner01@example.test" }, "email"],
  ["punctuation", { email: "learner.01@example.test" }, "email"],
  ["unicode", { email: "học01@example.test" }, "email"],
  ["fractional-age", { age: "18.5" }, "age"],
  ["missing-age", { age: "" }, "age"],
];

async function files(root) {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

async function shot(output, name, locator) {
  const path = join(output, "f07-" + name + ".png");
  await locator.screenshot({ path, animations: "disabled" });
  return proof(path);
}

async function pageFor(browser, options, run) {
  const context = await browser.newContext(options);
  context.setDefaultTimeout(8_000);
  context.setDefaultNavigationTimeout(12_000);
  try {
    return await run(await context.newPage(), context);
  } finally {
    await context.close();
  }
}

async function open(page, url) {
  const response = await page.goto(url, { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, url);
}

function evidenceLink(page, name) {
  return page.getByRole("link", { name, exact: true });
}

async function ownerBinding(page, url) {
  await open(page, url + evidenceRoute);
  const link = evidenceLink(page, "Mở biểu mẫu Project C (chế độ hướng dẫn)");
  assert.equal(await link.count(), 1);
  const href = await link.getAttribute("href");
  const demo = new URL(href, url);
  assert.equal(demo.origin, url);
  assert.match(demo.pathname, /^\/_astro\/project-c-demo\.[\w-]+\.html$/u);
  assert.deepEqual([...demo.searchParams.keys()], ["fixture"]);
  const fixture = demo.searchParams.get("fixture");
  assert.match(
    fixture,
    /^\/_astro\/project-c-teaching-fixture\.[\w-]+\.json$/u,
  );
  return { href, demo: demo.pathname, fixture };
}

// The real draft lesson shell initializes Guest storage even though the
// standalone demo does not. Wait for its actual persisted Guest owner rather
// than sampling while its asynchronous initial transaction is still pending.
async function waitForGuestShell(page) {
  await page.waitForLoadState("load");
  await page.waitForFunction(async () => {
    const entry = (await indexedDB.databases()).find(
      ({ name }) => name === "testerlab-data",
    );
    if (!entry?.version) return false;
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(entry.name, entry.version);
      request.onupgradeneeded = () => {
        request.transaction.abort();
        reject(
          new Error("Read-only shell check must not create/upgrade a database"),
        );
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const store = db
        .transaction("metadata", "readonly")
        .objectStore("metadata");
      const read = (key) =>
        new Promise((resolve, reject) => {
          const request = store.get(key);
          request.onsuccess = () => resolve(request.result?.value);
          request.onerror = () => reject(request.error);
        });
      const [owner, generation] = await Promise.all([
        read("activeOwner"),
        read("dataGeneration"),
      ]);
      return (
        typeof owner === "string" &&
        owner.startsWith("guest:") &&
        typeof generation === "string" &&
        generation.length > 0
      );
    } finally {
      db.close();
    }
  });
  assert.equal(await page.locator("[data-runtime-blocked]").isVisible(), false);
}

// These are fresh synthetic browser contexts, never account or hosted data.
// Read existing storage only. Compare content fingerprints (not just lengths)
// while keeping per-entry values and stored row contents out of the artifact.
async function storageSnapshot(page) {
  const state = await page.evaluate(async () => {
    function entries(storage) {
      return Object.keys(storage)
        .sort()
        .map((key) => [key, storage.getItem(key)]);
    }
    const requestValue = (request) =>
      new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    const databases = [];
    for (const { name, version } of (await indexedDB.databases()).sort((a, b) =>
      a.name.localeCompare(b.name),
    )) {
      const request = indexedDB.open(name, version);
      request.onupgradeneeded = () => request.transaction.abort();
      const db = await requestValue(request);
      try {
        const names = [...db.objectStoreNames].sort();
        const stores = [];
        if (names.length) {
          const tx = db.transaction(names, "readonly");
          const completed = new Promise((resolve, reject) => {
            tx.oncomplete = () => resolve();
            tx.onabort = () => reject(tx.error);
            tx.onerror = () => reject(tx.error);
          });
          const reads = names.map(async (storeName) => {
            const store = tx.objectStore(storeName);
            const [keys, values] = await Promise.all([
              requestValue(store.getAllKeys()),
              requestValue(store.getAll()),
            ]);
            return {
              name: storeName,
              keyPath: store.keyPath,
              autoIncrement: store.autoIncrement,
              indexes: [...store.indexNames],
              keys,
              values,
            };
          });
          const contents = await Promise.all(reads);
          await completed;
          stores.push(...contents);
        }
        databases.push({ name, version: db.version, stores });
      } finally {
        db.close();
      }
    }
    return {
      local: entries(localStorage),
      session: entries(sessionStorage),
      databases,
      caches: (await caches.keys()).sort(),
      cookie: document.cookie,
    };
  });
  const digestEntries = (items) =>
    items.map(([key, value]) => ({
      key,
      valueSha256: sha256(JSON.stringify(value)),
    }));
  return {
    local: digestEntries(state.local),
    session: digestEntries(state.session),
    databases: state.databases.map(({ name, version, stores }) => ({
      name,
      version,
      stores: stores.map(({ keys, values, ...metadata }) => ({
        ...metadata,
        count: keys.length,
        entriesSha256: sha256(JSON.stringify([keys, values])),
      })),
    })),
    caches: state.caches,
    cookiePresent: Boolean(state.cookie),
    cookieSha256: sha256(state.cookie),
  };
}

async function teaching(page, context, url, output, binding, observations) {
  const actual = await ownerBinding(page, url);
  assert.deepEqual(actual, binding);
  Object.assign(observations, actual, {
    cacheDisabled: false,
    getLog: [],
    outcomes: [],
    captures: [],
    storage: { checkpoints: [] },
    traffic: [],
    formRequests: null,
  });
  const link = evidenceLink(page, "Mở biểu mẫu Project C (chế độ hướng dẫn)");
  const demo = new URL(actual.href, url);
  const fixture = actual.fixture;
  const fixtureUrl = url + fixture;

  await context.addCookies([
    {
      name: "f07_fixture_canary",
      value: "1",
      domain: demo.hostname,
      path: fixture,
      sameSite: "Strict",
    },
  ]);
  const canaryJar = await context.cookies();
  assert.equal(canaryJar.length, 1);
  assert.equal(canaryJar[0].name, "f07_fixture_canary");
  assert.equal((await context.cookies(fixtureUrl)).length, 1);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  observations.cacheDisabled = true;
  const fromCache = new Set();
  const fixtureResponses = [];
  cdp.on("Network.requestServedFromCache", ({ requestId }) =>
    fromCache.add(requestId),
  );
  cdp.on("Network.responseReceived", ({ requestId, response }) => {
    if (response.url === fixtureUrl)
      fixtureResponses.push({ requestId, response });
  });

  await waitForGuestShell(page);
  await link.scrollIntoViewIfNeeded();
  const ownerSnapshot = await storageSnapshot(page);
  observations.storage.ownerBefore = ownerSnapshot;
  assert.equal(ownerSnapshot.cookiePresent, false);
  assert.deepEqual(ownerSnapshot.caches, []);
  assert.ok(
    ownerSnapshot.databases.some(({ name }) => name === "testerlab-data"),
  );

  // @astrojs/starlight@0.43.2 (lockfile-matching npm package),
  // dist/components-internals/SidebarPersistState.js: on visibilitychange
  // hidden it serializes the current sidebar hash, matching prior open array,
  // and scroll position. Derive the *exact* expected value from this owner DOM
  // before its real navigation. Do not clear or ignore any storage key.
  const sidebarState = await page.evaluate(() => {
    const scroller = document.getElementById("starlight__sidebar");
    const target = scroller?.querySelector("sl-sidebar-state-persist");
    const hash = target?.dataset.hash || "";
    let open = [];
    try {
      const prior = JSON.parse(
        sessionStorage.getItem("sl-sidebar-state") || "{}",
      );
      if (Array.isArray(prior.open) && prior.hash === hash) open = prior.open;
    } catch {}
    return {
      hash,
      open,
      scroll: scroller?.scrollTop || 0,
      hasScroller: Boolean(scroller),
    };
  });
  assert.equal(sidebarState.hasScroller, true);
  const expectedSidebar = {
    key: "sl-sidebar-state",
    valueSha256: sha256(
      JSON.stringify(
        JSON.stringify({
          hash: sidebarState.hash,
          open: sidebarState.open,
          scroll: sidebarState.scroll,
        }),
      ),
    ),
  };
  const expectedEntries = ownerSnapshot.session
    .filter(({ key }) => key !== expectedSidebar.key)
    .concat(expectedSidebar);
  const expectedSession = expectedEntries
    .map(({ key }) => key)
    .sort()
    .map((key) => expectedEntries.find((entry) => entry.key === key));
  const expectedNavigation = { ...ownerSnapshot, session: expectedSession };
  observations.storage.ownerNavigation = {
    source:
      "@astrojs/starlight@0.43.2/dist/components-internals/SidebarPersistState.js",
    lockIntegrity:
      "sha512-ZKNLpDdlExdVD3EugTUtJx4bUPcIBIZwgpm9sR4bDgHOn9u42x5GVgMQPlyPpXdechjadb0URJLQE6oPm0F3vw==",
    event: "visibilitychange:hidden",
    expectedEntry: expectedSidebar,
    expectedSnapshotSha256: sha256(JSON.stringify(expectedNavigation)),
    observed: null,
    matched: false,
  };
  let snapshot;
  const checkpoint = async (phase) => {
    const current = await storageSnapshot(page);
    const unchanged = JSON.stringify(current) === JSON.stringify(snapshot);
    // Include the actual snapshot hash and any changed fingerprinted entries,
    // so a stopped run still carries the exact observed completed stages.
    observations.storage.checkpoints.push({
      phase,
      unchanged,
      snapshotSha256: sha256(JSON.stringify(current)),
      ...(unchanged ? {} : { observed: current }),
    });
    assert.deepEqual(current, snapshot, "Storage changed at " + phase);
  };
  const traffic = [];
  // Start attributing traffic only after the owner shell and its baseline have
  // settled. The same-origin cookie canary remains available to the browser,
  // but the actual fixture fetch must omit it.
  page.on("request", (request) => traffic.push(request));
  const controls = {
    email: page.getByLabel("Email mẫu", { exact: true }),
    age: page.getByLabel("Tuổi", { exact: true }),
    consent: page.getByRole("checkbox", {
      name: /Đồng ý với điều kiện đăng ký giả lập/u,
    }),
  };
  const build = page.getByLabel("Chọn bản chạy", { exact: true });
  const submit = page.getByRole("button", { name: "Thử đăng ký", exact: true });
  const reset = page.getByRole("button", { name: "Đặt lại ca", exact: true });
  const result = page.locator("#result");
  async function loadDemo(navigate, phase) {
    const [response] = await Promise.all([
      page.waitForResponse(fixtureUrl),
      navigate(),
    ]);
    await page
      .getByText("Đã tải dữ liệu mẫu. Đặt lại ca trước mỗi lượt thử.", {
        exact: true,
      })
      .waitFor();
    assert.equal(page.url(), demo.href);
    assert.equal(await submit.isEnabled(), true);
    assert.equal(await page.locator("#fixture-label").textContent(), model.id);
    assert.equal(
      await page.locator("#requirement-label").textContent(),
      "C-ST01 r2",
    );
    assert.equal(
      await page.locator("#existing-label").textContent(),
      model.existingEmails[0],
    );
    assert.equal(response.status(), 200);
    const request = response.request();
    assert.equal(request.method(), "GET");
    assert.equal(request.resourceType(), "fetch");
    const headers = await request.allHeaders();
    for (const name of ["authorization", "cookie", "referer"])
      assert.equal(headers[name], undefined, name);
    assert.equal(await response.headerValue("set-cookie"), null);
    assert.match(
      await response.headerValue("content-type"),
      /^application\/json\b/iu,
    );
    assert.deepEqual(await response.json(), model);
    observations.getLog.push({
      phase,
      method: request.method(),
      path: fixture,
      status: response.status(),
      id: model.id,
    });
    assert.deepEqual(await build.locator("option").allTextContents(), [
      "Teaching A",
      "Teaching B",
    ]);
    assert.equal(await build.inputValue(), "A");
    assert.equal(await controls.email.inputValue(), model.baseline.email);
    assert.equal(await controls.age.inputValue(), String(model.baseline.age));
    assert.equal(await controls.consent.isChecked(), model.baseline.consent);
    assert.equal(await result.textContent(), "");
  }

  async function resetCase() {
    await reset.click();
    assert.equal(await controls.email.inputValue(), model.baseline.email);
    assert.equal(await controls.age.inputValue(), String(model.baseline.age));
    assert.equal(await controls.consent.isChecked(), model.baseline.consent);
    assert.equal(await result.textContent(), "");
    for (const field of Object.values(controls))
      assert.equal(await field.getAttribute("aria-invalid"), null);
  }

  try {
    await loadDemo(() => link.click(), "owner-link");
    const demoStart = await storageSnapshot(page);
    observations.storage.ownerNavigation.observed = demoStart;
    // Only this exact shell lifecycle write is allowed. Compare the entire
    // origin snapshot, including the precise predicted sidebar value.
    assert.deepEqual(
      demoStart,
      expectedNavigation,
      "Unexpected storage change while leaving the lesson shell",
    );
    observations.storage.ownerNavigation.matched = true;
    snapshot = demoStart;
    observations.storage.baseline = demoStart;
    // Keep the sidebar entry in the real demo baseline. Its value, and every
    // other fingerprint, must stay exactly unchanged during all operations.
    await checkpoint("demo-start");
    // Initial reload proves the resource gets fetched again, then a terminal
    // reload after the real form actions proves no registration/state persists.
    await loadDemo(() => page.reload(), "before-cases-reload");
    await checkpoint("before-cases-reload");
    const begin = traffic.length;
    for (const variant of ["A", "B"]) {
      await build.selectOption(variant);
      assert.equal(
        await page.locator("#build-label").textContent(),
        "Teaching " + variant,
      );
      for (const [caseId, override, a, b = a] of cases) {
        const phase = variant + "/" + caseId;
        await resetCase();
        await checkpoint(phase + "/reset");
        const { email, age, consent } = { ...model.baseline, ...override };
        await controls.email.fill(email);
        await controls.age.fill(String(age));
        await controls.consent.setChecked(consent);
        await submit.click();
        const observed = await result.textContent();
        const expected = variant === "A" ? a : b;
        assert.equal(observed, messages[expected], phase);
        for (const [key, field] of Object.entries(controls))
          assert.equal(
            await field.getAttribute("aria-invalid"),
            key === (expected === "duplicate" ? "email" : expected)
              ? "true"
              : null,
          );
        observations.outcomes.push({ variant, caseId, observed });
        await checkpoint(phase + "/submit");
        if (caseId === "C-TC04")
          observations.captures.push(
            await shot(
              output,
              "teaching-" + variant + "-age-60",
              page.locator("main"),
            ),
          );
      }
      await resetCase();
      await checkpoint(variant + "/before-repeat");
      for (let i = 0; i < 2; i++) {
        await submit.click();
        assert.equal(
          await result.textContent(),
          messages.accepted,
          "No registration accumulation",
        );
        await checkpoint(variant + "/repeat-" + i);
      }
      await resetCase();
      assert.equal(await build.inputValue(), variant);
      await checkpoint(variant + "/after-repeat-reset");
      await submit.click();
      assert.equal(await result.textContent(), messages.accepted);
      await checkpoint(variant + "/after-repeat-submit");
    }
    observations.formRequests = traffic.length - begin;
    assert.equal(
      observations.formRequests,
      0,
      "No request from the form and reset",
    );
    await loadDemo(() => page.reload(), "after-cases-reload");
    await checkpoint("after-cases-reload");
    assert.deepEqual(await context.cookies(), canaryJar);
    observations.cookieCanaryUnchanged = true;
    assert.equal(fixtureResponses.length, 3);
    for (const { requestId, response } of fixtureResponses) {
      assert.equal(fromCache.has(requestId), false);
      assert.ok(
        !response.fromDiskCache &&
          !response.fromPrefetchCache &&
          !response.fromServiceWorker,
      );
    }
  } finally {
    observations.traffic = await Promise.all(
      traffic.map(async (request) => {
        const headers = await request.allHeaders().catch(() => null);
        return {
          url: request.url(),
          method: request.method(),
          headersObserved: Boolean(headers),
          authorizationPresent: Boolean(headers && "authorization" in headers),
          cookiePresent: Boolean(headers && "cookie" in headers),
        };
      }),
    );
  }
  for (const request of observations.traffic) {
    assert.equal(new URL(request.url).origin, url);
    assert.equal(request.method, "GET");
    assert.equal(request.headersObserved, true);
    assert.equal(request.authorizationPresent, false);
    assert.equal(request.cookiePresent, false);
  }
  return observations;
}

// Independent clean-context proof; the direct URL was verified from the real
// owner link. This supplements, never replaces, the complete Teaching journey.
async function cleanStandalone(page, context, url, binding, observations) {
  const demo = new URL(binding.href, url);
  const fixtureUrl = url + binding.fixture;
  const empty = {
    local: [],
    session: [],
    databases: [],
    caches: [],
    cookiePresent: false,
    cookieSha256: sha256(""),
  };
  observations.storage = [];
  observations.getLog = [];
  observations.traffic = [];
  observations.formRequests = null;
  assert.deepEqual(await context.cookies(), []);
  const checkpoint = async (phase) => {
    const current = await storageSnapshot(page);
    observations.storage.push({ phase, observed: current });
    assert.deepEqual(
      current,
      empty,
      phase + " must leave a fresh origin empty",
    );
    assert.deepEqual(await context.cookies(), [], phase + " cookie jar");
  };
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  const traffic = [];
  page.on("request", (request) => traffic.push(request));
  const age = page.getByLabel("Tuổi", { exact: true });
  const email = page.getByLabel("Email mẫu", { exact: true });
  const consent = page.getByRole("checkbox", {
    name: /Đồng ý với điều kiện đăng ký giả lập/u,
  });
  const build = page.getByLabel("Chọn bản chạy", { exact: true });
  const submit = page.getByRole("button", { name: "Thử đăng ký", exact: true });
  const reset = page.getByRole("button", { name: "Đặt lại ca", exact: true });
  const result = page.locator("#result");
  async function load(navigate, phase) {
    const [response] = await Promise.all([
      page.waitForResponse(fixtureUrl),
      navigate(),
    ]);
    assert.equal(page.url(), demo.href);
    await page
      .getByText("Đã tải dữ liệu mẫu. Đặt lại ca trước mỗi lượt thử.", {
        exact: true,
      })
      .waitFor();
    assert.equal(response.status(), 200);
    assert.equal(response.request().method(), "GET");
    assert.equal(response.request().resourceType(), "fetch");
    assert.deepEqual(await response.json(), model);
    assert.equal(await response.headerValue("set-cookie"), null);
    assert.equal(await page.locator("#fixture-label").textContent(), model.id);
    assert.equal(await build.inputValue(), "A");
    assert.equal(await email.inputValue(), model.baseline.email);
    assert.equal(await age.inputValue(), String(model.baseline.age));
    assert.equal(await consent.isChecked(), true);
    assert.equal(await result.textContent(), "");
    observations.getLog.push({
      phase,
      method: "GET",
      path: binding.fixture,
      status: response.status(),
    });
    await checkpoint(phase);
  }
  try {
    await load(() => open(page, demo.href), "direct-start");
    const before = traffic.length;
    await age.fill("60");
    await submit.click();
    assert.equal(await result.textContent(), messages.age);
    await checkpoint("A-rejected");
    await build.selectOption("B");
    await reset.click();
    await age.fill("60");
    for (let i = 0; i < 2; i++) {
      await submit.click();
      assert.equal(await result.textContent(), messages.accepted);
      await checkpoint("B-accepted-" + i);
    }
    await reset.click();
    assert.equal(await result.textContent(), "");
    assert.equal(await age.inputValue(), String(model.baseline.age));
    assert.equal(await build.inputValue(), "B");
    await checkpoint("reset");
    observations.formRequests = traffic.length - before;
    assert.equal(observations.formRequests, 0);
    await load(() => page.reload(), "terminal-reload");
  } finally {
    observations.traffic = await Promise.all(
      traffic.map(async (request) => {
        const headers = await request.allHeaders().catch(() => null);
        return {
          url: request.url(),
          method: request.method(),
          headersObserved: Boolean(headers),
          authorizationPresent: Boolean(headers && "authorization" in headers),
          cookiePresent: Boolean(headers && "cookie" in headers),
        };
      }),
    );
  }
  for (const request of observations.traffic) {
    assert.equal(new URL(request.url).origin, url);
    assert.equal(request.method, "GET");
    assert.equal(request.headersObserved, true);
    assert.equal(request.authorizationPresent, false);
    assert.equal(request.cookiePresent, false);
  }
  return observations;
}

async function invalidBindings(page, context, url, valid) {
  // This defensively prevents a negative case from attempting any egress.
  await context.route("**/*", (route) =>
    new URL(route.request().url()).origin === url
      ? route.continue()
      : route.abort(),
  );
  const value = (path) => "fixture=" + encodeURIComponent(path);
  const query = "?" + value(valid.fixture);
  const missing = "/_astro/project-c-teaching-fixture.F07NotEmitted.json";
  const invalid = [
    ["missing", "", null],
    ["duplicate", query + "&" + value(valid.fixture), null],
    ["mode", query + "&mode=lab", null],
    ["fragment", query + "#lab", null],
    ["foreign", "?" + value("https://example.invalid" + valid.fixture), null],
    ["different-resource", "?" + value(valid.demo), null],
    ["missing-file", "?" + value(missing), missing],
  ];
  const traffic = [];
  const responses = [];
  page.on("request", (request) => {
    if (!request.isNavigationRequest())
      traffic.push([request.method(), request.url()]);
  });
  page.on("response", (response) => {
    if (!response.request().isNavigationRequest())
      responses.push([response.status(), response.url()]);
  });
  for (const [id, suffix, path] of invalid) {
    traffic.length = responses.length = 0;
    await open(page, url + valid.demo + suffix);
    await page
      .locator("#status")
      .filter({ hasText: "Không tải được bộ dữ liệu mẫu" })
      .waitFor();
    assert.equal(
      await page.getByRole("button", { name: "Thử đăng ký" }).isDisabled(),
      true,
      id,
    );
    assert.equal(await page.locator("#result").textContent(), "", id);
    assert.equal(
      await page.locator("#fixture-label").textContent(),
      "Chưa tải",
      id,
    );
    assert.deepEqual(traffic, path ? [["GET", url + path]] : [], id);
    assert.deepEqual(responses, path ? [[404, url + path]] : [], id);
  }
  return invalid.map(([id, , path]) => ({ id, failClosed: true, path }));
}

async function workbook(page, url, output) {
  await open(page, url + overview);
  const link = evidenceLink(page, "Tải bảng tính Project C (.xlsx)");
  assert.equal(await link.count(), 1);
  const path = await link.getAttribute("href");
  assert.match(path, /^\/_astro\/project-c-workbook\.[\w-]+\.xlsx$/u);
  assert.equal(await link.getAttribute("download"), workbookName);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    link.click(),
  ]);
  assert.equal(download.suggestedFilename(), workbookName);
  assert.equal(download.url(), url + path);
  const target = join(output, workbookName);
  await download.saveAs(target);
  assert.equal(await download.failure(), null);
  const bytes = await readFile(target);
  const source = new URL(
    "../../../src/assets/learning/foundation/f07/project-c/" + workbookName,
    import.meta.url,
  );
  assert.deepEqual(bytes, await readFile(source));
  return {
    path,
    filename: workbookName,
    bytes: bytes.length,
    download: await proof(target),
    editSaveAsReopen: {
      result: "NOT_RUN",
      reason: "Existing Website CI has Chromium, not a spreadsheet editor.",
    },
  };
}

async function comparisonTable(page, url, output, width, scripted, prefix) {
  await open(page, url + prefix + tableRoute);
  const region = page.getByRole("region", {
    name: "So sánh C-TC01 và C-TC06, có thể cuộn ngang",
    exact: true,
  });
  const table = region.getByRole("table", {
    name: "Dữ liệu, mong đợi và ý nghĩa của hai ca",
    exact: true,
  });
  assert.equal(await region.getAttribute("tabindex"), "0");
  assert.equal(await table.count(), 1);
  assert.equal(await table.evaluate((element) => element.tagName), "TABLE");
  assert.deepEqual(await table.getByRole("columnheader").allTextContents(), [
    "Mã ca",
    "Dữ liệu, mong đợi và ý nghĩa",
  ]);
  const rows = await table.getByRole("rowheader").allTextContents();
  assert.deepEqual(
    rows.map((text) => text.trim()),
    ["C-TC01", "C-TC06"],
  );
  const cells = (await table.getByRole("cell").allTextContents()).map((text) =>
    text.replace(/\s+/gu, " ").trim(),
  );
  assert.equal(cells.length, 2);
  assert.match(cells[0], /30 tuổi.*Chấp nhận.*Một ca hợp lệ/u);
  assert.match(cells[1], /email sai định dạng.*Từ chối.*C01/u);

  const metrics = () =>
    region.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const native = element.querySelector("table");
      const tableBox = native.getBoundingClientRect();
      const parts = [...native.querySelectorAll("th,td")].flatMap((cell) => {
        const range = new Range();
        range.selectNodeContents(cell);
        return [...range.getClientRects()].filter(
          ({ width, height }) => width > 0 && height > 0,
        );
      });
      return {
        scroll: element.scrollLeft,
        overflow: element.scrollWidth - element.clientWidth,
        leftReachable:
          tableBox.left >= box.left - 1 &&
          parts.every((rect) => rect.left >= box.left - 1),
        rightReachable:
          tableBox.right <= box.right + 1 &&
          parts.every((rect) => rect.right <= box.right + 1),
        focused: document.activeElement === element,
        focusVisible: element.matches(":focus-visible"),
        documentOverflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
  await region.focus();
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    (await metrics()).focused,
    false,
    "Keyboard must leave the region",
  );
  await page.keyboard.press("Tab");
  const start = await metrics();
  assert.ok(start.focused && start.focusVisible && start.leftReachable);
  assert.equal(start.scroll, 0);
  assert.ok(start.documentOverflow <= 1, "Horizontal scrolling must be local");

  // Native keyboard action; never set scrollLeft or bring the rightmost cell
  // into view programmatically. Timer polling also works with scripts disabled.
  for (let i = 0; i < Math.ceil(start.overflow / 25) + 1; i++)
    await page.keyboard.press("ArrowRight");
  let end = await metrics();
  for (let i = 0; i < 24 && end.scroll < end.overflow - 1; i++) {
    await delay(50);
    end = await metrics();
  }
  assert.ok(
    end.focused && end.rightReachable && end.scroll >= end.overflow - 1,
  );
  if (start.overflow > 1) assert.ok(end.scroll > 0);
  const filename = [
    "table",
    prefix ? "en" : "vi",
    width,
    scripted ? "js" : "no-js",
  ].join("-");
  const capture = await shot(output, filename, region);
  await page.keyboard.press("Tab");
  assert.equal(
    (await metrics()).focused,
    false,
    "Keyboard must not be trapped",
  );
  return {
    width,
    locale: prefix ? "en-fallback" : "vi",
    scripted,
    start,
    end,
    cells,
    capture,
  };
}

async function inspector(page, url, output) {
  await open(page, url + evidenceRoute);
  const card = page.locator(
    '.learning-interactive[aria-labelledby="learning-interaction-f07-04-ex-evidence-pair"]',
  );
  assert.equal(await card.count(), 1);
  // The production component is an Astro client:visible island: make its
  // static card visible, then honor the real activation/interactive choice.
  await card.scrollIntoViewIfNeeded();
  const active = card.locator(
    '[data-decision-active][data-decision-step="ex-t05-evidence"]',
  );
  const activation = card.locator("button[data-decision-activate]");
  await active.or(activation).waitFor();
  if (await activation.isVisible()) {
    await activation.focus();
    await activation.press("Enter");
    await active
      .locator(
        ":is([data-decision-prompt], .interactive-caption [tabindex]):focus",
      )
      .waitFor();
  }
  await active.waitFor();
  assert.equal(
    await card.locator("[data-decision-fallback][hidden][inert]").count(),
    1,
  );
  assert.equal(await active.count(), 1);
  const confirm = active.getByRole("button", {
    name: "Xem nhận xét cho đoạn đã chọn",
    exact: true,
  });
  const reset = active.getByRole("button", { name: "Đặt lại", exact: true });
  const result = active.locator("[data-decision-feedback]");
  const inline = active.locator("[data-decision-inline-feedback]");
  const originals = active.locator("[data-inspection-original]");
  const text = await originals.allTextContents();
  assert.equal(text.length, 3);
  const paths = [
    [["s-05"], /S-05 ghi thông báo.*mã yêu cầu ex-17/u, null],
    [["ex-17"], /Dòng ex-17 ghi yêu cầu xuất tệp/u, null],
    [["ex-18"], /Dòng ex-18 ghi việc tải biểu tượng/u, null],
    [
      ["s-05", "ex-17"],
      null,
      /S-05 và yêu cầu ex-17 cùng mã.*503.*chưa cho biết vì sao/u,
    ],
    [
      ["s-05", "ex-18"],
      /Dòng ex-18 ghi việc tải biểu tượng/u,
      /Cùng mốc giờ chưa làm hai dòng thành một cặp/u,
    ],
    [
      ["ex-17", "ex-18"],
      /Dòng ex-17 ghi yêu cầu xuất tệp/u,
      /Nếu chọn hai dòng Network, bạn vẫn cần ảnh/u,
    ],
  ];
  const states = [];
  for (const [selection, wantInline, wantPair] of paths) {
    assert.equal(await confirm.isDisabled(), true);
    for (const id of selection) {
      const checkbox = active.locator(
        'input[type="checkbox"][value="' + id + '"]',
      );
      await checkbox.check();
      assert.equal(await checkbox.isChecked(), true);
    }
    assert.equal(await inline.count(), 0);
    assert.equal(
      await result.textContent(),
      "",
      "Feedback must be hidden before confirmation",
    );
    await confirm.click();
    const observedInline = (await inline.allTextContents()).join(" ");
    const observedPair = await result.textContent();
    if (wantInline) assert.match(observedInline, wantInline);
    else assert.equal(observedInline, "");
    if (wantPair) assert.match(observedPair, wantPair);
    else assert.equal(observedPair, "", "A singleton is not a matching pair");
    assert.deepEqual(await originals.allTextContents(), text);
    assert.equal(
      await active.locator("[data-inspection-highlight=confirmed]").count(),
      selection.length,
    );
    const capture = await shot(
      output,
      "inspector-" + selection.join("-"),
      active,
    );
    await reset.click();
    assert.equal(await active.locator("input:checked").count(), 0);
    assert.equal(await inline.count(), 0);
    assert.equal(await result.textContent(), "");
    assert.equal(
      await active.locator("[data-inspection-highlight]").count(),
      0,
    );
    states.push({
      selection,
      observedInline,
      observedPair,
      reset: true,
      capture,
    });
  }
  return states;
}

async function defectReport320(page, url, output, prefix) {
  await open(page, url + prefix + overview + "defect-workflow-retesting/");
  const body = page.locator(".lesson-body");
  const report = body.locator("ul").filter({
    has: page.getByText("Mong đợi và quan sát", { exact: true }),
  });
  assert.equal(await report.count(), 1);
  const rows = report.locator(":scope > li");
  assert.equal(await rows.count(), 6);
  assert.deepEqual(await rows.locator(":scope > strong").allTextContents(), [
    "Tiêu đề",
    "Căn cứ",
    "Điều kiện",
    "Các bước",
    "Mong đợi và quan sát",
    "Bằng chứng",
  ]);
  await report.scrollIntoViewIfNeeded();
  const geometry = await report.evaluate((list) => {
    const body = list.closest(".lesson-body").getBoundingClientRect();
    const block = list.getBoundingClientRect();
    const getWordRects = (node) =>
      [...node.textContent.matchAll(/\S+/gu)].map((match) => {
        const range = new Range();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        return {
          word: match[0],
          rects: [...range.getClientRects()].map(
            ({ left, right, top, bottom, width, height }) => ({
              left,
              right,
              top,
              bottom,
              width,
              height,
            }),
          ),
        };
      });
    const labels = [...list.querySelectorAll(":scope > li > strong")].map(
      (label) => {
        const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
        const words = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode())
          words.push(...getWordRects(node));
        return {
          text: label.textContent,
          fontPx: parseFloat(getComputedStyle(label).fontSize),
          words,
        };
      },
    );
    return {
      viewport: innerWidth,
      documentOverflow: document.documentElement.scrollWidth - innerWidth,
      body: { left: body.left, right: body.right },
      block: {
        left: block.left,
        right: block.right,
        top: block.top,
        bottom: block.bottom,
        width: block.width,
        height: block.height,
        overflow: list.scrollWidth - list.clientWidth,
      },
      labels,
    };
  });
  assert.equal(geometry.viewport, 320);
  assert.ok(geometry.documentOverflow <= 1);
  assert.ok(geometry.block.width > 0 && geometry.block.height > 0);
  assert.ok(geometry.block.overflow <= 1);
  assert.ok(
    geometry.block.left >= geometry.body.left - 1 &&
      geometry.block.right <= geometry.body.right + 1,
  );
  for (const label of geometry.labels) {
    assert.ok(label.fontPx > 0 && label.words.length > 0, label.text);
    for (const { word, rects } of label.words) {
      assert.equal(rects.length, 1, "Label word broken across lines: " + word);
      const rect = rects[0];
      assert.ok(
        rect.width > 0 &&
          rect.height > 0 &&
          rect.left >= geometry.block.left - 1 &&
          rect.right <= geometry.block.right + 1 &&
          rect.top >= geometry.block.top - 1 &&
          rect.bottom <= geometry.block.bottom + 1,
        "Clipped label word: " + word,
      );
    }
  }
  return {
    locale: prefix ? "en-fallback" : "vi",
    geometry,
    screenshot: await shot(
      output,
      "defect-report-320-" + (prefix ? "en" : "vi"),
      report,
    ),
  };
}

async function projectCLabScope(page, url, root, selected) {
  const entries = (await files(root)).map((file) => relative(root, file));
  const routes = entries
    .filter((file) =>
      /^(?:en\/)?learn\/foundation\/practical-testing-workflow-tools\/(?:[^/]+\/)?index\.html$/u.test(
        file,
      ),
    )
    .map((file) => "/" + file.replace(/index\.html$/u, ""));
  assert.equal(routes.length, 14);
  return labOwners(page, { url, open, routes, files: entries, selected });
}

async function searchProof(browser, url) {
  return pageFor(browser, {}, async (page) => {
    await open(page, url + "/learn/");
    const search = await page.evaluate(async () => {
      const pagefind = await import("/pagefind/pagefind.js");
      const queries = [
        "kiểm thử",
        '"Project C"',
        '"Thu thập bằng chứng kỹ thuật"',
        '"C-TEACHING-01"',
        '"C-LAB-01"',
        '"Tự đối chiếu sau Project Lab"',
      ];
      const results = [];
      for (const query of queries) {
        const response = await pagefind.search(query);
        const documents = await Promise.all(
          response.results.map((result) => result.data()),
        );
        results.push({
          query,
          urls: documents.map((document) => document.url),
        });
      }
      return results;
    });
    assert.ok(
      search[0].urls.length > 0,
      "Pagefind positive control must find published content",
    );
    for (const { urls } of search)
      assert.ok(
        urls.every(
          (route) =>
            !/practical-testing-workflow-tools|project-c-demo|project-c-teaching|project-c-lab/iu.test(
              route,
            ),
        ),
      );
    for (const { urls } of search.slice(3)) assert.deepEqual(urls, []);
    return search.map(({ query, urls }) => ({ query, count: urls.length }));
  });
}

async function releaseProof(
  browser,
  url,
  root,
  devRoot,
  knownPaths,
  labRoutes,
) {
  const actual = (await files(join(devRoot, "_astro")))
    .filter((file) => /^(?:f07-\d\d-|project-c-)/iu.test(basename(file)))
    .sort();
  const paths = actual.map((file) => "/" + relative(devRoot, file));
  for (const path of knownPaths) assert.ok(paths.includes(path), path);
  const assets = await Promise.all(actual.map((file) => readFile(file)));
  const digests = new Set(assets.map((bytes) => sha256(bytes)));
  const lengths = new Set(assets.map((bytes) => bytes.length));
  const release = await files(root);
  assert.ok(release.length > 100);
  assertLabAssetInventory(
    release.map((file) => relative(root, file)),
    null,
  );
  for (const file of release) {
    const name = relative(root, file);
    assert.doesNotMatch(
      name,
      /practical-testing-workflow-tools|lesson-summary-data\/foundation-f07-|(?:project-c-|f07-\d\d-)[^/]*\.(?:html|json|svg|xlsx)$/iu,
    );
    const bytes = await readFile(file);
    if (lengths.has(bytes.length))
      assert.ok(!digests.has(sha256(bytes)), "Draft asset bytes: " + name);
  }
  for (const prefix of ["", "/en"])
    paths.push(
      ...[overview, tableRoute, evidenceRoute].map((route) => prefix + route),
    );
  const requests = await Promise.all(
    [...new Set([...paths, ...labRoutes])].map(async (path) => {
      const res = await fetch(url + path, {
        redirect: "manual",
        signal: AbortSignal.timeout(8_000),
      });
      await res.body?.cancel();
      assert.equal(res.status, 404, path);
      return { path, status: res.status };
    }),
  );
  return {
    filesChecked: release.length,
    requests,
    search: await searchProof(browser, url),
  };
}

export async function captureF07ProjectCPreview({
  fixture,
  candidate,
  sourceHead,
  product,
  units,
  normalDist,
  devDist,
  url,
  output,
}) {
  if (!units.some(({ lesson }) => lesson.id.startsWith("foundation-f07-")))
    return null;
  const evidence = {
    candidate,
    sourceHead,
    product,
    scope: "Isolated built F07 preview; no hosted access",
    result: "FAIL",
    checks: {},
  };
  const servers = [];
  let browser;
  const run = async (name, action, partial) => {
    try {
      const observations = await action();
      evidence.checks[name] = { result: "PASS", observations };
      return observations;
    } catch (error) {
      evidence.checks[name] = {
        result: "FAIL",
        error: String(error?.message ?? error),
        ...(partial ? { observations: partial } : {}),
      };
      return null;
    }
  };
  const skip = (name) => {
    evidence.checks[name] = {
      result: "NOT_RUN",
      reason: "Requires verified emitted DEV owner link and/or workbook path",
    };
  };
  const mobile = { viewport: { width: 390, height: 844 } };
  try {
    browser = await chromium.launch({
      executablePath: process.env.SMOKE_CHROMIUM || undefined,
    });
    evidence.chromium = browser.version();
    const demo = await run("ownerBinding", () =>
      pageFor(browser, mobile, (page) => ownerBinding(page, url)),
    );
    if (demo) {
      const partial = {};
      await run(
        "teaching",
        () =>
          pageFor(browser, mobile, (page, ctx) =>
            teaching(page, ctx, url, output, demo, partial),
          ),
        partial,
      );
      const clean = {};
      await run(
        "cleanStandalone",
        () =>
          pageFor(browser, mobile, (page, ctx) =>
            cleanStandalone(page, ctx, url, demo, clean),
          ),
        clean,
      );
      await run("invalidBindings", () =>
        pageFor(browser, {}, (page, ctx) =>
          invalidBindings(page, ctx, url, demo),
        ),
      );
      await run("teachingNoJs", () =>
        pageFor(browser, { javaScriptEnabled: false }, async (page) => {
          const requests = [];
          page.on("request", (request) => {
            if (!request.isNavigationRequest()) requests.push(request.url());
          });
          await open(page, url + demo.href);
          assert.equal(
            await page
              .getByText(/Demo cần JavaScript để tải bộ dữ liệu/u)
              .isVisible(),
            true,
          );
          assert.equal(
            await page
              .getByRole("button", { name: "Thử đăng ký" })
              .isDisabled(),
            true,
          );
          assert.deepEqual(requests, []);
          return { attemptedRequests: 0, submitEnabled: false };
        }),
      );
    } else {
      skip("teaching");
      skip("cleanStandalone");
      skip("invalidBindings");
      skip("teachingNoJs");
    }
    const sheet = await run("workbook", () =>
      pageFor(browser, { acceptDownloads: true }, (page) =>
        workbook(page, url, output),
      ),
    );
    await run("table", async () => {
      const observations = [];
      for (const prefix of ["", "/en"]) {
        for (const width of [320, 390]) {
          for (const javaScriptEnabled of [true, false]) {
            const options = {
              viewport: { width, height: 844 },
              javaScriptEnabled,
            };
            observations.push(
              await pageFor(browser, options, (page) =>
                comparisonTable(
                  page,
                  url,
                  output,
                  width,
                  javaScriptEnabled,
                  prefix,
                ),
              ),
            );
          }
        }
      }
      return observations;
    });
    await run("inspector", () =>
      pageFor(browser, mobile, (page) => inspector(page, url, output)),
    );
    await run("defectReport320", async () => {
      const observations = [];
      for (const prefix of ["", "/en"]) {
        observations.push(
          await pageFor(
            browser,
            {
              viewport: { width: 320, height: 844 },
            },
            (page) => defectReport320(page, url, output, prefix),
          ),
        );
      }
      return observations;
    });
    const selected = selectsF07Lab(units);
    const labScope = await run(selected ? "labOwnerBinding" : "noLab", () =>
      pageFor(browser, {}, (page) =>
        projectCLabScope(page, url, devDist, selected),
      ),
    );
    const binding = labScope?.binding;
    if (selected) {
      if (binding && demo && sheet) {
        const args = { url, open, binding };
        await run("labAandB", async () => {
          assert.equal(
            new Set([
              binding.lab,
              binding.fixture,
              binding.workbook,
              binding.guide,
              demo.demo,
              demo.fixture,
              sheet.path,
            ]).size,
            7,
          );
          const runs = [];
          for (const [variant, viewport] of [
            ["A", mobile.viewport],
            ["B", { width: 1440, height: 900 }],
          ])
            runs.push(
              await pageFor(
                browser,
                { viewport, serviceWorkers: "block" },
                (page, context) =>
                  labMatrix(page, context, {
                    ...args,
                    output,
                    variant,
                    storageSnapshot,
                    shot,
                  }),
              ),
            );
          const [a, b] = runs;
          assert.deepEqual(
            a.outcomes
              .filter(
                ({ observed }, index) =>
                  observed !== b.outcomes[index].observed,
              )
              .map(({ id }) => id),
            ["C-LAB-V03"],
          );
          return runs;
        });
        await run("labInvalidBindings", () =>
          pageFor(browser, { serviceWorkers: "block" }, (page, context) =>
            labInvalid(page, context, { ...args, teaching: demo }),
          ),
        );
        await run("labNoJs", () =>
          pageFor(browser, { javaScriptEnabled: false }, (page) =>
            labNoJs(page, args),
          ),
        );
        await run("labBlankWorkbook", () =>
          pageFor(browser, { acceptDownloads: true }, (page) =>
            downloadLabWorkbook(page, { ...args, output }),
          ),
        );
        await run("labGuideReveal", () =>
          pageFor(browser, mobile, (page) => labGuideJourney(page, args)),
        );
      } else {
        for (const name of [
          "labAandB",
          "labInvalidBindings",
          "labNoJs",
          "labBlankWorkbook",
          "labGuideReveal",
        ])
          skip(name);
      }
    }
    await run("draftSearch", () => searchProof(browser, url));

    if (demo && sheet) {
      const known = [demo.demo, demo.fixture, sheet.path];
      if (binding)
        known.push(
          binding.lab,
          binding.fixture,
          binding.workbook,
          binding.guide,
        );
      const labRoutes = labScope?.routes ?? [];
      await run("defaultRelease", async () => {
        const root = await fixture.checkout("f07-default-release");
        await cp(normalDist, join(root, "dist"), { recursive: true });
        const preview = await fixture.openPreview(root);
        servers.push(preview.server);
        return releaseProof(
          browser,
          preview.url,
          normalDist,
          devDist,
          known,
          labRoutes,
        );
      });
      await run("localMainProductionRelease", async () => {
        const root = await fixture.checkout("f07-main-production");
        // These values only choose the local Astro build target.
        const previous = { ...fixture.env };
        try {
          Object.assign(fixture.env, {
            VERCEL: "1",
            VERCEL_ENV: "production",
            VERCEL_GIT_COMMIT_REF: "main",
          });
          fixture.build(root);
          const preview = await fixture.openPreview(root);
          servers.push(preview.server);
          return await releaseProof(
            browser,
            preview.url,
            join(root, "dist"),
            devDist,
            known,
            labRoutes,
          );
        } finally {
          Object.assign(fixture.env, previous);
        }
      });
    } else {
      skip("defaultRelease");
      skip("localMainProductionRelease");
    }
    if (Object.values(evidence.checks).every(({ result }) => result === "PASS"))
      evidence.result = "PASS";
  } catch (error) {
    evidence.error = String(error?.message ?? error);
  } finally {
    for (const server of servers) server.kill();
    await browser?.close();
    await writeFile(
      join(output, "f07-project-c-preview.json"),
      JSON.stringify(evidence, null, 2) + "\n",
    );
  }
  return evidence;
}
