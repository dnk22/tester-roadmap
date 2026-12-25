import assert from "node:assert/strict";
import {
  access,
  appendFile,
  cp,
  mkdir,
  readFile,
  readdir,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { chromium } from "playwright";
import {
  createStaticFixture,
  isolateInjectedBrowserPort,
} from "../staticBuildFixture.mjs";
import { readQuestionBankSource } from "../../../scripts/content/question-bank-source.mjs";
import {
  proof,
  resetPageTop,
  viewports,
} from "../../../scripts/content/lesson-quality/preview.mjs";
import { t } from "../../../src/i18n/messages.ts";
import { readQuizReviewLock } from "./f01-preview.mjs";
import { verifyQuizTopPng } from "./quiz-preview-png.mjs";
import {
  buildQuizPreviewSource,
  createPreviewRpc,
  fixtureReleaseSource,
  moduleId,
} from "./quiz-preview-source.mjs";

const marker = "data-fixture-quiz";
const api = "/rest/v1/rpc/";
const wsDir = "website/";

async function assertNoBankOutput(root, questions, rejectFixture) {
  const sentinels = questions.flatMap(
    ({ id, content, explanation, translations }) =>
      [
        id,
        content,
        explanation,
        translations?.en?.content,
        translations?.en?.explanation,
      ].filter(Boolean),
  );
  if (rejectFixture) sentinels.push(marker, "fixture-only-test-public-key");
  for (const entry of await readdir(root, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile()) continue;
    const body = await readFile(join(entry.parentPath, entry.name));
    const decoded =
      body[0] === 0x1f && body[1] === 0x8b ? gunzipSync(body) : body;
    assert.ok(
      !sentinels.some((word) => decoded.includes(word)),
      "Quiz fixture data reached static output.",
    );
  }
}

export async function prepareQuizPreview({ fixture, data, normalDist }) {
  assert.ok(["draft", "published-refinement"].includes(data.sourceMode));
  const previewId = data.assessment.moduleId;
  for (const { chapter } of Object.values(data.siteLessons)) {
    const file = join(normalDist, chapter, "index.html");
    if (data.sourceMode === "draft") {
      await assert.rejects(
        access(file),
        { code: "ENOENT" },
        "Normal build must not emit a Draft module's Quiz route.",
      );
    } else {
      const html = await readFile(file, "utf8");
      assert.ok(
        html.includes(`data-canonical-chapter-quiz="${previewId}"`),
        "Normal build must emit the Published Quiz route.",
      );
      assert.doesNotMatch(html, /data-content-draft/u);
    }
  }
  await assertNoBankOutput(normalDist, data.questions, true);
  const site = await fixture.checkout("site");
  await isolateInjectedBrowserPort(site);
  for (const { path, id, source } of data.documents) {
    assert.ok(path.startsWith(wsDir));
    const target = join(site, path.slice(wsDir.length));
    assert.equal(await readFile(target, "utf8"), source);
    if (data.sourceMode === "draft")
      await writeFile(target, fixtureReleaseSource(source, id));
  }
  const target = join(site, "src/fixtures/quiz-integration");
  await mkdir(target, { recursive: true });
  await cp(
    new URL("./quiz-preview-bootstrap.ts", import.meta.url),
    join(target, "quiz-preview-bootstrap.ts"),
  );
  const page = join(site, "src/features/learning/CanonicalLearningPage.astro");
  const source = await readFile(page, "utf8");
  const slot = "  {draft && (";
  assert.equal(source.split(slot).length, 2);
  await writeFile(
    page,
    source.replace(
      slot,
      `  {route.kind === "chapter-quiz" && route.id === ${JSON.stringify(previewId)} && (
    <p class="tl-alert tl-alert-warning" role="status" ${marker}={JSON.stringify(${JSON.stringify(data.siteLessons)})}>
      {locale === "vi" ? "Quiz xem trước · Dữ liệu thử nghiệm cô lập" : "Quiz preview · Isolated fixture data"}
    </p>
  )}
${slot}`,
    ),
  );
  await appendFile(
    page,
    '\n<script>import "../../fixtures/quiz-integration/quiz-preview-bootstrap.ts";</script>\n',
  );
  fixture.build(site);
  const dist = join(site, "dist");
  for (const { chapter } of Object.values(data.siteLessons)) {
    const html = await readFile(join(dist, chapter, "index.html"), "utf8");
    assert.ok(html.includes(marker));
  }
  await assertNoBankOutput(dist, data.questions, false);
  return site;
}

// A capture is evidence only after every owned resource has been released.
// Report only resource labels, never raw errors from a browser or filesystem.
export async function finishQuizCapture(state, captured, releases) {
  const failures = [];
  for (const [resource, release] of releases) {
    try {
      await release();
    } catch {
      failures.push(resource);
    }
  }
  if (failures.length) {
    state.phase = "cleanup";
    state.cleanupFailures = failures;
  }
  state.result = captured && failures.length === 0 ? "PASS" : "FAIL";
}

export async function verifyQuizReviewLock(fields, expectedInputs) {
  assert.ok(Number.isInteger(expectedInputs) && expectedInputs > 0);
  assert.equal(await fields.count(), 1);
  // FIELDSET is not included in Playwright's isDisabled() element list.
  // Reuse the native fieldset and inherited input-disabled F01 witness.
  const lock = await fields.evaluate(readQuizReviewLock);
  assert.deepEqual(lock, {
    fieldsetDisabled: true,
    inputs: expectedInputs,
    disabledInputs: expectedInputs,
  });
  return lock;
}

// The real mobile navigator opens with a native CSS animation. Wait for
// genuine final visual state (rather than changing product styles).
export function settledQuizNavigator({ mobile, stage }) {
  const navigator = document.querySelector(".quiz-navigator");
  if (!navigator) return false;
  const panel = navigator.closest(".qw-popup .tl-dropdown-panel");
  if (Boolean(panel) !== mobile) return false;
  const target = panel ?? navigator;
  const style = getComputedStyle(target);
  const observed = {
    popover: Boolean(panel),
    open: panel?.matches(":popover-open") ?? false,
    displayed: style.display !== "none",
    opacity: Number(style.opacity),
    activeAnimations: target
      .getAnimations({ subtree: true })
      .filter(
        (animation) => animation.pending || animation.playState === "running",
      ).length,
  };
  const expectedOpen = mobile && stage === "result";
  const expectedVisible = !mobile || expectedOpen;
  return observed.open === expectedOpen &&
    observed.displayed === expectedVisible &&
    observed.activeAnimations === 0 &&
    (!expectedVisible || observed.opacity === 1)
    ? observed
    : false;
}

// Wait for native React focus/scroll effects to settle before resetting the
// page, not after the position stamp has already been taken.
export async function quizScrollSettled(atTop) {
  await document.fonts.ready;
  if (atTop && (window.scrollX !== 0 || window.scrollY !== 0)) return false;
  const x = window.scrollX;
  const y = window.scrollY;
  const focus = document.activeElement;
  for (let frame = 0; frame < 6; frame++) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    if (
      window.scrollX !== x ||
      window.scrollY !== y ||
      document.activeElement !== focus
    )
      return false;
  }
  return true;
}

function documentSize() {
  const { body, documentElement: root } = document;
  return Object.fromEntries(
    ["Width", "Height"].map((dimension) => [
      dimension.toLowerCase(),
      Math.max(
        ...[body, root].flatMap((element) =>
          ["scroll", "offset", "client"].map(
            (kind) => element?.[kind + dimension] ?? 0,
          ),
        ),
      ),
    ]),
  );
}

export function armQuizTopSync({ maxMs, maxCorrections }) {
  const start = performance.now();
  const active = document.activeElement;
  const observations = [];
  let corrections = 0;
  let failure = null;
  let stopped = false;
  let frame;
  let timer;

  function sample(kind) {
    const root = document.scrollingElement;
    const viewport = window.visualViewport;
    return {
      kind,
      elapsedMs: Math.round(performance.now() - start),
      scroll: [window.scrollX, window.scrollY],
      root: [root.scrollLeft, root.scrollTop],
      viewport: [
        window.innerWidth,
        window.innerHeight,
        viewport.width,
        viewport.height,
        viewport.offsetLeft,
        viewport.offsetTop,
        viewport.scale,
      ],
      focusUnchanged: document.activeElement === active,
    };
  }

  const initial = sample("initial");
  observations.push(initial);

  function cleanup() {
    stopped = true;
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    document.removeEventListener("focusin", onScroll);
    window.visualViewport.removeEventListener("scroll", onScroll);
    window.visualViewport.removeEventListener("resize", onScroll);
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  }

  function fail(reason) {
    failure = reason;
    cleanup();
  }

  function inspect(kind) {
    if (stopped) return;
    const current = sample(kind);
    if (
      JSON.stringify(current.viewport) !== JSON.stringify(initial.viewport) ||
      !current.focusUnchanged ||
      current.root.some((value, index) => value !== current.scroll[index])
    ) {
      observations.push(current);
      fail("state-changed");
      return;
    }
    if (!current.scroll.some(Boolean)) return;
    observations.push(current);
    if (corrections >= maxCorrections) {
      fail("correction-budget");
      return;
    }
    if (performance.now() - start >= maxMs) {
      fail("time-budget");
      return;
    }
    corrections++;
    window.scrollTo({ left: 0, top: 0, behavior: "instant" });
    observations.push(sample("corrected"));
  }

  function onScroll() {
    inspect("scroll");
  }

  function tick() {
    inspect("frame");
    if (!stopped) frame = requestAnimationFrame(tick);
  }

  if (initial.scroll.some(Boolean) || initial.root.some(Boolean)) {
    fail("initial-not-top");
  } else {
    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onScroll);
    document.addEventListener("focusin", onScroll);
    window.visualViewport.addEventListener("scroll", onScroll);
    window.visualViewport.addEventListener("resize", onScroll);
    frame = requestAnimationFrame(tick);
    timer = setTimeout(() => fail("time-budget"), maxMs);
  }

  return {
    stop() {
      cleanup();
      const final = sample("final");
      observations.push(final);
      if (
        !failure &&
        (final.scroll.some(Boolean) ||
          final.root.some(Boolean) ||
          JSON.stringify(final.viewport) !== JSON.stringify(initial.viewport) ||
          !final.focusUnchanged ||
          performance.now() - start >= maxMs)
      )
        failure = "final-state";
      return { corrections, failure, observations };
    },
  };
}

export function quizTopWitness() {
  const header = document.querySelector(".shell-header");
  const logo = header?.querySelector(".brand-wordmark");
  if (!header || !logo) return null;
  const shell = header.getBoundingClientRect();
  const mark = logo.getBoundingClientRect();
  const x = Math.ceil(mark.left),
    y = Math.ceil(mark.top);
  const width = Math.floor(mark.right) - x,
    height = Math.floor(mark.bottom) - y;
  if (
    window.scrollX !== 0 ||
    window.scrollY !== 0 ||
    Math.abs(shell.top) > 1 ||
    width < 16 ||
    height < 8 ||
    x < 0 ||
    x + width > window.innerWidth ||
    y < 0 ||
    y + height > shell.bottom ||
    !logo.contains(document.elementFromPoint(x + width / 2, y + height / 2))
  )
    return null;
  return {
    anchor: { x, y, width, height },
    actualTop: shell.top,
    actualHeight: shell.height,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    reviewFocused:
      document.activeElement?.matches(".quiz-question-header h3") ?? false,
  };
}

async function captureJourney(browser, origin, data, output, state) {
  const { width, height, theme, locale, route } = state;
  const rpc = createPreviewRpc(data);
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: theme,
    hasTouch: width < 500,
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  let captured = false;
  try {
    const violations = [];
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on("pageerror", () => violations.push("pageerror"));
    const files = [];
    state.phases = files;
    const frame = page.locator(".quiz-workspace");
    const feedback = frame.locator(".quiz-feedback");
    // The mobile navigator is portalled into the page toolbar.
    const navigator = page.locator(".quiz-navigator");
    const gradeHeading = navigator.getByRole("heading", {
      name: t("quizResults", locale),
      exact: true,
    });
    const button = (key) =>
      frame.getByRole("button", { name: t(key, locale), exact: true });
    const count = data.selections.length;
    const heading = (index) =>
      frame.getByRole("heading", {
        name: `${t("quizQuestion", locale)} ${index + 1} / ${count}`,
        exact: true,
      });
    const capture = async (stage) => {
      state.phase = stage === "review" ? "review-screenshot" : stage;
      assert.deepEqual(
        violations,
        [],
        "Browser isolation or UI script contract failed.",
      );
      assert.equal(new URL(page.url()).pathname, route);
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        theme,
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      const moduleCode = data.assessment.moduleId.slice("foundation-".length);
      const filename = `${moduleCode}-quiz-${locale}-${width}-${theme}-${stage}.png`;
      const path = join(output, filename);
      let navigatorState;
      if (stage !== "taking") {
        state.phase = stage + "-navigator-settle";
        const settled = await page.waitForFunction(
          settledQuizNavigator,
          { mobile: width < 1024, stage },
          { timeout: 5000 },
        );
        try {
          navigatorState = await settled.jsonValue();
        } finally {
          await settled.dispose();
        }
      }
      state.phase = stage + "-top-stabilization";
      const quiet = async (atTop) => {
        const settled = await page.waitForFunction(quizScrollSettled, atTop, {
          timeout: 5000,
        });
        await settled.dispose();
      };
      await quiet(false);
      await resetPageTop(page);
      await quiet(true);
      const referenceWitness = await page.evaluate(quizTopWitness);
      assert.ok(referenceWitness);
      assert.deepEqual(referenceWitness.viewport, { width, height });
      if (stage === "review") assert.ok(referenceWitness.reviewFocused);
      const reference = await page.screenshot({
        animations: "disabled",
        scale: "css",
      });
      // The viewport paint itself may trigger browser focus/scroll work.
      // Force and reverify top once more immediately before the full paint.
      await quiet(false);
      const top = await resetPageTop(page);
      await quiet(true);
      const before = await page.evaluate(quizTopWitness);
      assert.deepEqual(before, referenceWitness);
      if (navigatorState)
        assert.deepEqual(
          await page.evaluate(settledQuizNavigator, {
            mobile: width < 1024,
            stage,
          }),
          navigatorState,
        );
      state.phase = stage + "-screenshot";
      const dimensions = await page.evaluate(documentSize);
      const sync = await page.evaluateHandle(armQuizTopSync, {
        maxMs: 5000,
        maxCorrections: 4,
      });
      let full;
      let synchronization;
      try {
        full = await page.screenshot({
          fullPage: true,
          animations: "disabled",
          scale: "css",
          timeout: 4000,
        });
      } finally {
        try {
          synchronization = await sync.evaluate((controller) =>
            controller.stop(),
          );
        } finally {
          await sync.dispose();
        }
        state.synchronization = synchronization;
      }
      assert.equal(synchronization.failure, null);
      state.phase = stage + "-post-screenshot-stabilization";
      await quiet(true);
      assert.deepEqual(await page.evaluate(quizTopWitness), before);
      if (navigatorState)
        assert.deepEqual(
          await page.evaluate(settledQuizNavigator, {
            mobile: width < 1024,
            stage,
          }),
          navigatorState,
        );
      state.phase = stage + "-png-top-verification";
      const headerPixels = verifyQuizTopPng(reference, full, before.anchor, {
        width,
        height,
      });
      assert.deepEqual(headerPixels.capturedDimensions, dimensions);
      assert.deepEqual(await page.evaluate(documentSize), dimensions);
      await writeFile(path, full);
      files.push({
        stage,
        ...(await proof(path)),
        top,
        synchronization,
        headerPixels,
        ...(navigatorState ? { navigator: navigatorState } : {}),
      });
    };
    await context.route("**/*", async (intercepted) => {
      const request = intercepted.request();
      const url = new URL(request.url());
      if (
        url.origin === origin &&
        ["GET", "HEAD"].includes(request.method()) &&
        !url.pathname.startsWith("/rest/")
      )
        return intercepted.continue();
      if (
        url.origin === origin &&
        request.method() === "POST" &&
        url.pathname.startsWith(api) &&
        !url.search
      ) {
        try {
          const json = rpc.answer(
            url.pathname.slice(api.length),
            request.postDataJSON(),
          );
          return intercepted.fulfill({ status: 200, json });
        } catch {
          violations.push("unexpected_quiz_rpc");
          return intercepted.fulfill({ status: 400, json: { code: "22023" } });
        }
      }
      violations.push("outside_fixture");
      return intercepted.abort();
    });
    state.phase = "open";
    const response = await page.goto(origin + route, { waitUntil: "load" });
    assert.equal(response?.status(), 200);
    assert.equal(response?.url(), origin + route);
    assert.equal(await page.locator("html").getAttribute("lang"), locale);
    await page.locator(`[${marker}]`).waitFor();
    await page.locator("body[data-fixture-ready='1']").waitFor();
    await page
      .getByRole("button", { name: t("quizOpenAttempt", locale), exact: true })
      .click();
    await heading(0).waitFor();
    const firstQuestion = data.selections[0];
    const english =
      locale === "en" ? firstQuestion.translations?.en : undefined;
    const prompt = frame.locator(".quiz-main > .quiz-markdown");
    assert.equal(await prompt.getAttribute("lang"), english ? "en" : "vi");
    assert.ok(
      (await prompt.innerText()).includes((english ?? firstQuestion).content),
    );
    assert.equal(await feedback.count(), 0);
    assert.equal(await frame.locator("[data-feedback]").count(), 0);
    assert.equal(await gradeHeading.count(), 0);
    assert.ok(await button("quizSubmit").isDisabled());
    assert.equal(rpc.calls.grade, 0);
    await capture("taking");

    state.phase = "answer";
    for (const [index, question] of data.selections.entries()) {
      await heading(index).waitFor();
      const inputs = frame.locator(".quiz-option input");
      const actualIds = await inputs.evaluateAll((items) =>
        items.map((input) => input.value),
      );
      assert.deepEqual(
        actualIds,
        question.options.map(({ id }) => id),
      );
      for (const id of question.selectedAnswerIds)
        await frame.locator(`.quiz-option input[value="${id}"]`).check();
      assert.equal(await feedback.count(), 0);
      assert.equal(await frame.locator("[data-feedback]").count(), 0);
      assert.equal(rpc.calls.grade, 0);
      if (index + 1 < count) await button("quizNext").click();
    }

    state.phase = "submit";
    rpc.allowSubmit();
    await button("quizSubmit").click();
    await gradeHeading.waitFor();
    assert.equal(rpc.calls.grade, 1);
    const score = (count - 1) / count;
    const expectedPercent = new Intl.NumberFormat(
      locale === "vi" ? "vi-VN" : "en-US",
      {
        style: "percent",
        maximumFractionDigits: 1,
      },
    ).format(score);
    const summary = await gradeHeading.innerText();
    assert.ok(
      summary.includes(`${count - 1}/${count}`) &&
        summary.includes(expectedPercent),
    );
    await capture("result");
    state.phase = "review-navigation";
    const first = navigator.getByRole("button", {
      name: `${t("quizGoToQuestion", locale)} 1: ${t("quizAnswered", locale)}`,
      exact: true,
    });
    await first.click();
    await heading(0).waitFor();
    state.phase = "review-native-focus";
    const focused = await page.waitForFunction(
      (expected) => {
        const active = document.activeElement;
        return (
          active?.matches(".quiz-question-header h3") &&
          active.textContent.trim() === expected
        );
      },
      `${t("quizQuestion", locale)} 1 / ${count}`,
      { timeout: 5000 },
    );
    await focused.dispose();
    state.reviewFocused = true;
    state.phase = "review-feedback-visibility";
    await feedback.waitFor();
    state.phase = "review-feedback-link";
    const question = data.selections[0];
    const lesson = data.siteLessons[locale].links.find(
      ({ id }) => id === question.lessonId,
    );
    assert.ok(lesson);
    assert.equal(
      await feedback
        .getByRole("link", { name: lesson.title, exact: true })
        .getAttribute("href"),
      lesson.path,
    );
    state.phase = "review-feedback-text";
    const explanation = (english ?? question).explanation;
    assert.ok(
      (await feedback.locator(".quiz-markdown").innerText()).includes(
        explanation,
      ),
    );
    state.phase = "review-lock";
    state.reviewLock = await verifyQuizReviewLock(
      frame.locator(".quiz-options"),
      question.options.length,
    );
    state.phase = "review-incorrect-status";
    assert.equal(
      await frame.locator(".quiz-option[data-feedback=incorrect]").count(),
      1,
    );
    state.phase = "review-correct-status";
    assert.equal(
      await frame.locator(".quiz-option[data-feedback=correct]").count(),
      question.correctAnswers.length,
    );
    state.phase = "review-grade-call";
    assert.equal(rpc.calls.grade, 1);
    await capture("review");
    Object.assign(state, {
      rpc: rpc.calls,
      graded: { total: count, correct: count - 1, incorrect: 1 },
    });
    captured = true;
  } finally {
    await finishQuizCapture(state, captured, [
      ["context", () => context.close()],
    ]);
  }
}

export async function captureQuizPreview({
  root,
  reader,
  candidate,
  base,
  normalDist,
  plan,
  output,
  report,
  sourceMode = "draft",
  moduleId: previewId = moduleId,
}) {
  const result = {
    result: "FAIL",
    mode: "isolated-local-guest-rpc",
    sourceMode,
    ...(sourceMode === "published-refinement" ? { base } : {}),
    moduleId: previewId,
    phase: "source",
    captures: [],
  };
  report.quizPreview = result;
  let fixture;
  let server;
  let browser;
  let captured = false;
  try {
    const bank = await readQuestionBankSource(join(root, "website"), candidate);
    const data = buildQuizPreviewSource(reader, candidate, bank, plan, {
      sourceMode,
      base,
      moduleId: previewId,
    });
    Object.assign(result, {
      bankSize: data.questions.length,
      assessmentVersion: data.assessment.version,
      assignmentSize: data.assessment.count,
      questionIds: data.selections.map(({ id }) => id),
      sources: data.sources,
      phase: "build",
    });
    fixture = await createStaticFixture("quiz-integration");
    assert.equal(fixture.sourceRevision, candidate);
    const site = await prepareQuizPreview({ fixture, data, normalDist });
    result.phase = "browser";
    const preview = await fixture.openPreview(site);
    server = preview.server;
    browser = await chromium.launch({
      executablePath: process.env.SMOKE_CHROMIUM || undefined,
    });
    for (const [width, height, theme] of viewports) {
      for (const locale of ["vi", "en"]) {
        const state = {
          width,
          height,
          theme,
          locale,
          route: data.siteLessons[locale].chapter,
          result: "FAIL",
        };
        result.captures.push(state);
        try {
          await captureJourney(browser, preview.url, data, output, state);
        } catch {
          // Fail closed without serializing browser requests, DOM or credentials.
        }
      }
    }
    captured =
      result.captures.length === 4 &&
      result.captures.every(
        ({ result, phases }) =>
          result === "PASS" &&
          phases?.map(({ stage }) => stage).join(",") ===
            "taking,result,review",
      );
  } finally {
    await finishQuizCapture(result, captured, [
      ["browser", () => browser?.close()],
      [
        "server",
        () => {
          if (
            server?.kill() === false &&
            server.exitCode == null &&
            server.signalCode == null
          )
            throw new Error("Could not stop the fixture server.");
        },
      ],
      ["fixture", () => fixture?.dispose()],
    ]);
  }
}
