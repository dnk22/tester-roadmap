import { access, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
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
const lessonBody = ".lesson-body.learning-content";
const overviewBody = ".learning-content.overview-body";
const root = fileURLToPath(new URL("../../../../", import.meta.url));
const limitMs = 75_000;
const maxPngBytes = 6 * 1024 ** 2;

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
  const load = async (path, shellLocale, key, lesson) => {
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
    manifest.routes.push(output);
    return output;
  };
  for (const { key, lesson, routes } of selection.units)
    for (const { path, shellLocale } of routes)
      await load(path, shellLocale, key, lesson);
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

async function reflow(body) {
  const result = await body.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const clipped = [
      ...element.querySelectorAll(
        "p, table, figure, summary, .related-practice-card",
      ),
    ]
      .filter((child) => {
        const ancestor =
          child.tagName === "SUMMARY"
            ? child.parentElement?.parentElement
            : child.parentElement;
        if (ancestor?.closest("details:not([open])")) return false;
        if (child.closest(".lc-table-scroll") && child.closest("table"))
          return false; // Intentionally bounded scrollable teaching table.
        const box = child.getBoundingClientRect();
        return (
          box.width > 0 &&
          box.height > 0 &&
          (box.left < bounds.left - 1 || box.right > bounds.right + 1)
        );
      })
      .map(({ tagName }) => tagName);
    return {
      viewport: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyClientWidth: element.clientWidth,
      bodyScrollWidth: element.scrollWidth,
      clipped,
    };
  });
  check(
    result.documentWidth <= result.viewport + 1 &&
      result.bodyScrollWidth <= result.bodyClientWidth + 1 &&
      !result.clipped.length,
    `Horizontal reflow failed: ${JSON.stringify(result)}.`,
  );
  return result;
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
    checks: [],
    limits: [
      "Supplement only: match lesson route/body hashes to lesson-quality.json from this artifact.",
      "Existing guard covers per-lesson full pages, generic no-JS/interaction and PDF download.",
      "Not native-device, screen-reader speech, PDF visual, comparative before/after, real Quiz/Practice or PO access evidence.",
    ],
  };
  let fixture;
  let browser;
  let server;
  let timer;
  let expired = false;
  let stage = "provenance";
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
    const context = await browser.newContext({
      acceptDownloads: false,
      serviceWorkers: "block",
    });
    await context.route("**/*", (route) => {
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
    await context.routeWebSocket("**/*", (socket) => socket.close());
    const page = await context.newPage();
    page.setDefaultTimeout(4_000);
    page.setDefaultNavigationTimeout(6_000);
    let pngBytes = 0;

    const exercise = async (route, name, width, theme, inspect) => {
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
      try {
        const body = await visit(page, preview.url, route, viewport, theme);
        const shot = async (stateName, element) => {
          alive();
          const bytes = element
            ? await element.screenshot({ animations: "disabled" })
            : await page.screenshot({ fullPage: true, animations: "disabled" });
          check(
            bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
            "Browser capture did not produce PNG bytes.",
          );
          check(
            (pngBytes += bytes.length) <= maxPngBytes,
            "Supplement exceeded its 6 MiB PNG budget.",
          );
          const file = `${name}-${width}-${theme}-${stateName}.png`;
          await writeFile(join(dir, file), bytes);
          entry.captures.push({
            state: stateName,
            file,
            bytes: bytes.length,
            sha256: sha256(bytes),
          });
        };
        await inspect(body, shot, entry);
        alive();
        entry.outcome = "PASS";
      } catch (error) {
        entry.outcome = expired ? "NOT_RUN" : "FAIL";
        throw error;
      }
    };

    const viRoutes = manifest.routes.filter(
      ({ shellLocale, key }) => shellLocale === "vi" && key !== moduleId,
    );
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
    manifest.result = "PASS";
  } catch (error) {
    manifest.result = expired ? "NOT_RUN_TIMEOUT" : "FAIL";
    manifest.failure = {
      stage,
      reason: expired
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
}
