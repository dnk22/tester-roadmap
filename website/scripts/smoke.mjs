import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { assertInteractiveActionSpacing } from "../tests/fixtures/learning/shared-interactive-spacing.mjs";
import { readCanonicalSources } from "./content/canonical-input.mjs";
import { buildCanonicalSite } from "../src/features/content/canonicalSite.ts";
import { createPracticeEngineRegistry } from "../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../src/features/practice/registry/representativePracticeEngines.ts";

const release = buildCanonicalSite({
  sources: await readCanonicalSources(
    fileURLToPath(new URL("../src/", import.meta.url)),
  ),
  sourceRevision: "a".repeat(40),
  resolvePractice: createPracticeEngineRegistry(representativePracticeEngines)
    .resolve,
});
const initialMetrics = {
  lessons:
    "0/" +
    release.manifest.lessons.filter(({ status }) => status === "published")
      .length,
  practices:
    "0/" +
    release.manifest.practices.filter(({ status }) => status === "published")
      .length,
};

const origin = process.env.SMOKE_URL ?? "http://127.0.0.1:4321";
const paths = [
  "/",
  "/learn/",
  "/quizzes/",
  "/practice/",
  "/progress/",
  "/login/",
  "/register/",
];
const retired = [
  "/roadmap/",
  "/getting-started/",
  "/learn/demo/",
  "/learn/demo-markdown/",
  "/review/",
  "/review/demo/",
  "/practice/demo/",
];
const variants = [
  {
    locale: "vi",
    prefix: "",
    learn: "Học tập",
    menu: "Mở menu",
    search: "Bài học",
    theme: "Giao diện",
    language: "Ngôn ngữ",
    showPassword: "Hiện mật khẩu",
  },
  {
    locale: "en",
    prefix: "/en",
    learn: "Learn",
    menu: "Open menu",
    search: "Lessons",
    theme: "Theme",
    language: "Language",
    showPassword: "Show password",
  },
];
const widths = [1440, 1280, 768, 390, 320];
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM || undefined,
  args: ["--no-sandbox"],
});

async function assertPasswordLabels(page, variant, path) {
  const buttons = page.getByRole("button", {
    name: variant.showPassword,
    exact: true,
    pressed: false,
  });
  assert.equal(
    await buttons.count(),
    path === "/register/" ? 2 : 1,
    variant.prefix + path,
  );
}

async function assertTitlePanel(page, customTitle, path) {
  const marker = page.locator("[data-tl-custom-page-title]");
  assert.equal(await marker.count(), customTitle ? 1 : 0, path);
  if (!customTitle) {
    assert.ok(
      await page.locator("main > .content-panel #_top").isVisible(),
      path,
    );
    return;
  }
  const panel = marker.locator("xpath=../..");
  const layout = await panel.evaluate((node) => {
    const container = node.querySelector(":scope > .sl-container");
    const markerOnly =
      node.children.length === 1 && container?.children.length === 1;
    const content = node.nextElementSibling;
    return {
      markerOnly,
      hidden: getComputedStyle(node).display === "none",
      height: node.getBoundingClientRect().height,
      nextVisible:
        content?.matches(".content-panel") &&
        getComputedStyle(content).display !== "none",
      nextBorder: content && getComputedStyle(content).borderTopWidth,
    };
  });
  assert.ok(layout.nextVisible, path);
  if (layout.markerOnly) {
    assert.ok(layout.hidden, path);
    assert.equal(layout.height, 0, path);
    assert.equal(layout.nextBorder, "0px", path);
  } else {
    assert.equal(layout.hidden, false, path);
  }
}

async function assertF01PracticeDisclosure(page, go, width) {
  const lesson = release.routes.find(
    (route) =>
      route.kind === "lesson" &&
      route.id === "foundation-f01-testware-traceability",
  );
  if (!lesson) return;
  assert.equal((await go(lesson.path)).status(), 200);
  const summary = page
    .locator("main details > summary")
    .filter({ hasText: /^Xem lời giải tự đối chiếu$/ });
  const details = summary.locator("..");
  const solution = details.getByText("Giữ nguyên kết luận của lượt cũ.", {
    exact: true,
  });
  assert.equal(await summary.count(), 1);
  assert.equal(await details.evaluate((node) => node.open), false);
  assert.equal(await solution.isVisible(), false);

  await summary.focus();
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    await summary.evaluate((node) => node === document.activeElement),
    false,
  );
  await page.keyboard.press("Tab");
  assert.equal(
    await summary.evaluate((node) => node === document.activeElement),
    true,
  );
  await summary.press("Enter");
  assert.equal(await details.evaluate((node) => node.open), true);
  assert.equal(await solution.isVisible(), true);
  assert.equal(
    await summary.evaluate((node) => node === document.activeElement),
    true,
  );
  assert.ok(
    await details.evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
    `F01 solution fits at ${width}px`,
  );
  await summary.press("Space");
  assert.equal(await solution.isVisible(), false);
  if (width === 390) {
    await summary.tap();
    assert.equal(await solution.isVisible(), true);
  }
  await page.reload();
  assert.equal(await solution.isVisible(), false);
  console.log(`PASS F01 Practice disclosure at ${width}px`);
}

async function assertPublishedStepFlowSpacing(page, go, variant, width) {
  const path =
    variant.prefix + "/learn/newbie/internet-networking/connection-quality/";
  const context = `N02 StepFlow, ${width}px, ${variant.locale}`;
  assert.equal((await go(path)).status(), 200, context);
  const card = page
    .locator("#learning-interaction-n02-booking-handoff")
    .locator("..");
  await card.scrollIntoViewIfNeeded();
  const row = card.locator(".interactive-actions");
  await row.waitFor();
  await page.evaluate(() => document.fonts.ready);
  const layout = await assertInteractiveActionSpacing(row, context);
  assert.equal(layout.buttons.length, 2, context);
  assert.equal(
    await row.getByRole("button").first().getAttribute("aria-disabled"),
    "true",
    context,
  );
  const next = row.getByRole("button").last();
  await next.press("Enter");
  assert.match(
    await card.locator("[aria-live]").textContent(),
    /2\/4/u,
    context,
  );
  assert.equal(
    await next.evaluate((button) => button === document.activeElement),
    true,
    context,
  );
}

async function assertLearningBlockLayout(page, go) {
  const lesson = release.routes.find(
    (route) =>
      route.kind === "lesson" &&
      route.id === "newbie-n01-computers-hardware-software",
  );
  if (!lesson) return;
  assert.equal((await go(lesson.path)).status(), 200);
  const scenario = await page
    .locator(".lc-callout-scenario")
    .evaluate((box) => {
      const [header, body] = box.children;
      const h = header.getBoundingClientRect();
      const b = body.getBoundingClientRect();
      return {
        iconInHeader: Boolean(header.querySelector("svg")),
        aligned: Math.abs(h.left - b.left) < 1,
        fullWidth: Math.abs(h.width - b.width) < 1,
        below: b.top >= h.bottom,
      };
    });
  assert.ok(Object.values(scenario).every(Boolean), "Scenario layout");
  const objectives = page.locator(".lc-block-objectives li");
  assert.ok((await objectives.count()) > 0);
  assert.ok(
    await objectives.evaluateAll((items) =>
      items.every(
        (item) =>
          getComputedStyle(item).listStyleType === "disc" &&
          getComputedStyle(item, "::before").content === "none" &&
          getComputedStyle(item, "::after").content === "none",
      ),
    ),
    "Objectives use native dots without pseudo-element overlays",
  );
  assert.ok(
    await page.locator(".lc-definition").evaluateAll((definitions) =>
      definitions.every((box) => {
        const term = box.querySelector("dt").getBoundingClientRect();
        const description = box
          .querySelector("dd > :first-child")
          .getBoundingClientRect();
        return Math.abs(term.left - description.left) < 1;
      }),
    ),
    "Definition term and explanation share a leading edge",
  );
  assert.equal(await page.locator(".lc-mistake-icon").count(), 1);
  assert.equal(await page.locator(".lc-correction-icon").count(), 1);
  const spacing = await page.locator(".lc-callout-mistake").evaluate((box) => {
    const [header, misconception, correction] = box.children;
    const gap = (before, after) =>
      after.getBoundingClientRect().top - before.getBoundingClientRect().bottom;
    return {
      rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
      first: gap(header, misconception),
      between: gap(misconception, correction),
      labels: [misconception, correction].map((group) =>
        gap(group.firstElementChild, group.lastElementChild),
      ),
    };
  });
  assert.ok(spacing.first >= spacing.rem && spacing.between >= spacing.rem);
  assert.ok(spacing.labels.every((gap) => gap >= spacing.rem / 2));
  const grids = page.locator(".lc-concept-grid");
  assert.ok((await grids.count()) > 0);
  for (const grid of await grids.all()) {
    const cards = await grid.locator(":scope > .lc-card").evaluateAll((nodes) =>
      nodes.map((card) => {
        const { left, top, bottom } = card.getBoundingClientRect();
        return {
          left,
          top,
          bottom,
          bodyTop: card
            .querySelector(".lc-card-body > :first-child")
            .getBoundingClientRect().top,
          margin: getComputedStyle(card).marginBlock,
        };
      }),
    );
    assert.ok(cards.length >= 2);
    for (const [index, card] of cards.entries()) {
      assert.equal(card.margin, "0px", "Only the grid supplies card spacing");
      const previous = cards[index - 1];
      if (previous && card.left > previous.left) {
        assert.ok(
          Math.abs(card.top - previous.top) < 1,
          "Same row: aligned tops",
        );
        assert.ok(
          Math.abs(card.bottom - previous.bottom) < 1,
          "Same row: aligned bottoms",
        );
        assert.ok(
          Math.abs(card.bodyTop - previous.bodyTop) < 1,
          "Same row: descriptions align below wrapping headings",
        );
      }
    }
  }
}

async function assertColdSearchFocus(variant) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  try {
    await page.addInitScript(() => {
      const schedule = window.requestIdleCallback.bind(window);
      const cancel = window.cancelIdleCallback.bind(window);
      const pending = new Map();
      let held = true;
      let nextId = 0;
      window.requestIdleCallback = (callback, options) => {
        if (!held) return schedule(callback, options);
        const id = --nextId;
        pending.set(id, callback);
        return id;
      };
      window.cancelIdleCallback = (id) => {
        if (id < 0) pending.delete(id);
        else cancel(id);
      };
      window.releaseSearchIdleForSmoke = () => {
        held = false;
        const callbacks = Array.from(pending.values());
        pending.clear();
        // Release the held work even when Chromium doesn't schedule idle time.
        const deadline = { didTimeout: false, timeRemaining: () => 50 };
        for (const callback of callbacks) callback(deadline);
        return callbacks.length;
      };
    });
    await page.goto(origin + variant.prefix + "/learn/");
    const dialog = page.locator("site-search dialog");
    const input = dialog.locator("input");
    await page
      .locator("site-search button[data-open-modal]:enabled")
      .waitFor({ state: "visible" });
    await page.keyboard.press("Control+k");
    await dialog.waitFor({ state: "visible" });
    assert.equal(await input.count(), 0, "Pagefind is held before it mounts");

    const closeEarly = variant.locale === "en";
    if (closeEarly) {
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
    }
    const released = await page.evaluate(() =>
      window.releaseSearchIdleForSmoke(),
    );
    assert.ok(released > 0, "Release queued idle callbacks");
    await input.waitFor({ state: "attached" });
    if (closeEarly) {
      assert.equal(await dialog.isVisible(), false);
      assert.equal(
        await input.evaluate((node) => node === document.activeElement),
        false,
        "Pagefind must not focus a closed dialog",
      );
      await page.keyboard.press("Control+k");
      await dialog.waitFor({ state: "visible" });
    }
    await page.waitForFunction(() => {
      const input = document.querySelector("site-search dialog input");
      return input !== null && input === document.activeElement;
    });
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
  } finally {
    await page.close();
  }
}

try {
  for (const variant of variants) await assertColdSearchFocus(variant);
  console.log("PASS focus with delayed Pagefind mount in VI and EN");
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: 850 },
      hasTouch: width < 1024,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    const go = (path) => page.goto(origin + path);
    for (const v of variants) {
      for (const path of paths) {
        const expected = v.prefix + path;
        assert.equal((await go(expected)).status(), 200, expected);
        if (path === "/practice/" && initialMetrics.practices !== "0/0") {
          await page.waitForURL(
            (url) =>
              url.pathname.startsWith(expected) && url.pathname !== expected,
          );
          await page.locator("[data-canonical-practice-view]").waitFor();
          assert.equal(await page.locator(".practice-catalog").count(), 0);
          assert.equal(await page.locator("main h1").count(), 1);
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            expected,
          );
          continue;
        }
        assert.equal(
          await page.locator("html").getAttribute("lang"),
          v.locale,
          expected,
        );
        assert.equal(await page.locator("#_top").count(), 1, expected);
        await assertTitlePanel(
          page,
          ["/", "/login/", "/register/", "/quizzes/"].includes(path),
          expected,
        );
        if (path === "/quizzes/") {
          assert.ok(
            await page.locator("main .quiz-catalog h1#_top").isVisible(),
            expected,
          );
          assert.equal(
            await page.locator("#starlight__sidebar, #content-panel").count(),
            0,
            expected,
          );
          assert.equal(
            await page.locator(".content-toolbar").isVisible(),
            width < 1024,
            expected,
          );
        }
        const authPage = ["/login/", "/register/"].includes(path);
        assert.equal(
          await page.locator(".shell-header").count(),
          authPage ? 0 : 1,
        );
        if (authPage) {
          await assertPasswordLabels(page, v, path);
          assert.equal(await page.locator(".project-header").count(), 0);
          assert.equal(
            await page.locator(".continue-guest").getAttribute("href"),
            v.prefix + "/learn/",
          );
        }
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          expected,
        );
        assert.equal(
          await page.locator("[data-demo-data]").count(),
          0,
          expected,
        );
      }
      await go(v.prefix + "/");
      assert.deepEqual(
        await page
          .locator("[data-primary-learning-actions] a")
          .evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
        ["/learn/", "/quizzes/", "/practice/"].map((path) => v.prefix + path),
      );
      await page
        .locator("[data-runtime-resume] [data-canonical-resume]")
        .waitFor();
      assert.equal(
        await page.locator("[data-canonical-resume]").getAttribute("href"),
        v.prefix + "/learn/",
      );
      assert.equal(
        await page
          .locator('[data-runtime-metric="metricLessons"] strong')
          .innerText(),
        initialMetrics.lessons,
      );
      assert.equal(
        await page
          .locator('[data-runtime-metric="metricPractices"] strong')
          .innerText(),
        initialMetrics.practices,
      );
      assert.equal(
        await page
          .locator('[data-runtime-metric="metricQuestions"] strong')
          .innerText(),
        "—",
      );
      assert.equal(
        await page
          .locator('[data-runtime-metric="metricQuestions"] progress')
          .isVisible(),
        false,
      );

      await go(v.prefix + "/learn/");
      const sidebar = page.locator("#starlight__sidebar");
      if (width < 1024) {
        const button = page.getByRole("button", { name: v.menu, exact: true });
        await button.click();
        const drawer = page.getByRole("dialog");
        await drawer.waitFor();
        const motion = await drawer.evaluate((node) => {
          const style = getComputedStyle(node);
          return {
            transition: style.transitionProperty.includes("transform"),
            animation: style.animationName.includes("tl-drawer-enter"),
          };
        });
        assert.ok(motion.transition || motion.animation, "drawer motion");
        await page.waitForFunction(() => {
          const drawer = document.querySelector("#site-menu");
          return Math.abs(drawer.getBoundingClientRect().left) < 1;
        });
        assert.equal(
          await drawer
            .locator(`a[href="${v.prefix}/learn/"]`)
            .first()
            .getAttribute("href"),
          v.prefix + "/learn/",
        );
        await page.keyboard.press("Escape");
        await drawer.waitFor({ state: "hidden" });
        assert.ok(
          await button.evaluate((node) => node === document.activeElement),
        );
      } else {
        await sidebar.waitFor();
        assert.equal(
          await sidebar.locator('[aria-current="page"]').getAttribute("href"),
          v.prefix + "/learn/",
        );
      }

      if (width === 1440) {
        await page.keyboard.press("Control+k");
        const search = page.locator("site-search dialog");
        await search.waitFor({ state: "visible" });
        const searchInput = search.locator("input");
        assert.ok(
          await searchInput.evaluate((node) => node === document.activeElement),
        );
        await searchInput.fill(v.search);
        await search.locator(`a[href="${v.prefix}/learn/"]`).first().waitFor();
        const isVietnamese = v.locale === "vi";
        await search
          .getByRole("button", {
            name: isVietnamese ? "Xóa tìm kiếm" : "Clear",
            exact: true,
          })
          .waitFor();
        await search
          .getByText(isVietnamese ? /^\d+ kết quả cho / : /^\d+ results? for /)
          .waitFor();
        assert.equal(await search.locator('a[href*="/demo"]').count(), 0);

        // Keep this probe absent from both generated indexes. Pagefind can
        // match asset metadata, not only the visible lesson text.
        const missingTerm = "kqzxpmvjnwrtxqz";
        await searchInput.fill(missingTerm);
        await search
          .getByText(
            isVietnamese
              ? `Không có kết quả cho ${missingTerm}`
              : `No results for ${missingTerm}`,
            { exact: true },
          )
          .waitFor();
        await page.keyboard.press("Escape");
        await search.waitFor({ state: "hidden" });
      }
    }
    if (width === 390) {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.locator("[data-open-menu]").click();
      const drawer = page.locator("#site-menu");
      await drawer.waitFor();
      assert.equal(
        await drawer.evaluate((node) => getComputedStyle(node).animationName),
        "none",
      );
      assert.equal(
        await drawer.evaluate((node) => node.getBoundingClientRect().left),
        0,
      );
      await page.keyboard.press("Escape");
      await drawer.waitFor({ state: "hidden" });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      const openAccount = async () => {
        if (!(await page.locator("#site-account").isVisible()))
          await page
            .locator(".account-dropdown > [data-dropdown-trigger]")
            .click();
      };
      await openAccount();
      await page.getByRole("button", { name: "Theme", exact: true }).click();
      await page.locator('[data-select-theme="dark"]').click();
      await page.locator('html[data-theme="dark"]').waitFor();
      await openAccount();
      await page.getByRole("button", { name: "Language", exact: true }).click();
      await page.locator('a[data-select-locale="vi"]').click();
      await page.waitForURL(origin + "/learn/");
      await page.locator('html[lang="vi"][data-theme="dark"]').waitFor();
      await openAccount();
      await page
        .getByRole("button", { name: "Giao diện", exact: true })
        .click();
      await page.locator('[data-select-theme="auto"]').click();
      await page.emulateMedia({ colorScheme: "light" });
      await page.locator('html[data-theme="light"]').waitFor();
    }
    await assertLearningBlockLayout(page, go);
    if (width === 1440 || width === 390) {
      await assertF01PracticeDisclosure(page, go, width);
    }
    if ([1440, 390, 320].includes(width))
      for (const variant of variants)
        await assertPublishedStepFlowSpacing(page, go, variant, width);
    assert.deepEqual(errors, [], `runtime errors at width ${width}`);
    await context.close();
    console.log(
      `PASS ${width}px: 14 native VI/EN routes, checked navigational shell, responsive and no page errors`,
    );
  }

  // Check desktop header alignment and the existing responsive modes.
  for (const width of [1024, 1199, 1200, 1280, 1440, 390, 320]) {
    const context = await browser.newContext({
      viewport: { width, height: 850 },
      hasTouch: width < 1024,
    });
    const page = await context.newPage();
    for (const { prefix } of variants) {
      await page.goto(origin + prefix + "/learn/");
      const header = page.locator(".project-header");
      const accountTrigger = header.locator(
        ".account-dropdown > [data-dropdown-trigger]",
      );
      await accountTrigger.waitFor();
      assert.equal(
        await header.locator(".brand-group [data-open-menu]").count(),
        0,
      );
      assert.equal(
        await header
          .locator(".tools > .language-control, .tools > .theme-selector")
          .count(),
        0,
      );
      await accountTrigger.click();
      const account = page.locator("#site-account");
      await account.locator("[data-account-guest] a").waitFor();
      assert.equal(
        await account
          .locator("[data-account-preferences] .language-control")
          .count(),
        1,
      );
      assert.equal(
        await account
          .locator("[data-account-preferences] .theme-selector")
          .count(),
        1,
      );
      assert.equal(
        await account.locator("[data-account-logout]").isVisible(),
        false,
      );
      assert.equal(
        await account.evaluate((panel) => {
          const guest = panel.querySelector("[data-account-guest]");
          const preferences = panel.querySelector("[data-account-preferences]");
          return !!(
            guest.compareDocumentPosition(preferences) &
            Node.DOCUMENT_POSITION_FOLLOWING
          );
        }),
        true,
      );
      if (width === 1440) {
        for (const id of ["language-options", "theme-options"]) {
          const submenuTrigger = account.locator(`[aria-controls="${id}"]`);
          const submenu = account.locator(`#${id}`);
          await submenuTrigger.press("Enter");
          await submenu.waitFor({ state: "visible" });
          await page.keyboard.press("Tab");
          assert.ok(
            await submenu.evaluate((panel) =>
              panel.contains(document.activeElement),
            ),
            `Expected keyboard focus inside ${id}`,
          );
          await page.keyboard.press("Escape");
          await submenu.waitFor({ state: "hidden" });
          assert.equal(await account.isVisible(), true);
          assert.equal(
            await submenuTrigger.evaluate(
              (button) => button === document.activeElement,
            ),
            true,
            `Escape must restore the ${id} trigger`,
          );
        }
      }
      await page.keyboard.press("Escape");
      await account.waitFor({ state: "hidden" });
      if (width === 1440)
        assert.equal(
          await accountTrigger.evaluate(
            (button) => button === document.activeElement,
          ),
          true,
        );
      if (width < 1024)
        assert.ok(
          await page.locator(".content-toolbar [data-open-menu]").isVisible(),
        );
      const layout = await header.evaluate((node) => {
        const rect = (selector) =>
          document.querySelector(selector).getBoundingClientRect();
        const brand = rect(".brand-group");
        const brandLink = rect(".brand");
        const nav = rect(".desktop-nav");
        const tools = rect(".tools");
        const sidebar = rect(".sidebar-dock");
        const search = rect("site-search button[data-open-modal]");
        const control = rect(".account-dropdown > [data-dropdown-trigger]");
        return {
          aligned: Math.abs(brand.right - sidebar.right) <= 1,
          navSeparated: nav.right <= tools.left + 1,
          fits: tools.right <= innerWidth + 1 && brandLink.right <= tools.left,
          search: search.width,
          controlHeight: control.height,
          headerHeight: node.getBoundingClientRect().height,
        };
      });
      assert.ok(layout.fits, `header fits: ${width} ${prefix}`);
      assert.ok(Math.abs(layout.headerHeight - 56) <= 1);
      if (width >= 1024) {
        assert.ok(layout.aligned, `brand/sidebar: ${width} ${prefix}`);
        assert.ok(layout.navSeparated, `header overlap: ${width} ${prefix}`);
        assert.equal(layout.controlHeight, 32);
        assert.equal(layout.search, width < 1200 ? 32 : 176);
      } else {
        assert.equal(layout.controlHeight, 44);
        assert.equal(layout.search, 44);
      }
    }
    await context.close();
  }

  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const prefix of ["", "/en"])
    for (const path of retired) {
      assert.equal(
        (await page.goto(origin + prefix + path)).status(),
        404,
        prefix + path,
      );
    }
  for (const v of variants) {
    await page.goto(origin + v.prefix + "/learn/");
    assert.ok(await page.locator("main h1").innerText());
    assert.equal(await page.locator("noscript .section-links").count(), 1);
    const practicePath = v.prefix + "/practice/n01-system-observation/";
    assert.equal((await page.goto(origin + practicePath)).status(), 200);
    // No-JS mode may hide unhydrated islands from the accessibility tree.
    // Verify the actual server-rendered status markup, not its visibility.
    const practiceStatus = page.locator(
      ".practice-placeholder [role='status']",
    );
    assert.equal(await practiceStatus.count(), 1, practicePath);
    assert.equal(
      await practiceStatus.textContent(),
      v.locale === "vi"
        ? "Đang tải dữ liệu thực hành…"
        : "Loading practice data…",
      practicePath,
    );
    for (const path of ["/login/", "/register/"]) {
      await page.goto(origin + v.prefix + path);
      assert.ok(await page.locator("[data-auth-submit]").isDisabled());
      await assertPasswordLabels(page, v, path);
    }
  }
  for (const route of [...release.routes, ...release.englishRoutes]) {
    assert.equal(
      (await page.goto(origin + route.path)).status(),
      200,
      route.path,
    );
    assert.equal(await page.locator("main h1").count(), 1, route.path);
    const overview = route.kind === "domain" || route.kind === "module";
    await assertTitlePanel(
      page,
      overview || route.kind === "lesson",
      route.path,
    );
    if (overview) {
      const article = page.locator("main .learning-overview");
      assert.ok(
        await article.locator(".lesson-header h1#_top").isVisible(),
        route.path,
      );
      const locale = route.path.startsWith("/en/") ? "en" : "vi";
      const children =
        route.kind === "domain"
          ? release.registry.listModules(route.id, locale)
          : release.registry.listLessons(route.id, locale);
      assert.deepEqual(
        await article
          .locator("ol.learning-items > li > a")
          .evaluateAll((links) => links.map((link) => link.pathname)),
        children.map((child) => child.href),
        route.path,
      );
      const quiz =
        route.kind === "module" && release.registry.quizPath(route.id, locale);
      const quizHref = quiz && release.resolveLearningHref(quiz);
      assert.deepEqual(
        await article
          .locator(".overview-quiz a")
          .evaluateAll((links) => links.map((link) => link.pathname)),
        quizHref ? [quizHref] : [],
        route.path,
      );
    }
  }
  await context.close();
  console.log(
    "PASS retired VI/EN routes, real 404 and readable no-JavaScript target shell",
  );
} finally {
  await browser.close();
}
