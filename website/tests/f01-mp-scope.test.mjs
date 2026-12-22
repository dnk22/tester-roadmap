import assert from "node:assert/strict";
import test from "node:test";
import {
  anchorPointerEvidence,
  captureWithBudget,
  f01ViewportCases,
  headingReflowGroups,
  measureReflow,
  readQuizReviewLock,
  replacementPngBudget,
  resolveF01Candidate,
  retainOptionalPng,
  retainQuizWitness,
  stampTopCapture,
} from "./fixtures/lesson-quality/f01-preview.mjs";

const repo = "dnk22/tester-roadmap";
const branch = "content/f01-learning-experience-refinement";
const blob = "0d792544f8f83e772b7fca5bce5cd1fafadd1493";
const base = "a".repeat(40);
const head = "b".repeat(40);
const merge = "c".repeat(40);
const product = "2".repeat(64);
const env = {
  GITHUB_ACTIONS: "true",
  GITHUB_EVENT_NAME: "pull_request",
  GITHUB_REPOSITORY: repo,
  GITHUB_WORKFLOW: "Website CI",
  GITHUB_HEAD_REF: branch,
  GITHUB_BASE_REF: "dev",
  GITHUB_SHA: merge,
};

function payload() {
  return {
    repository: { full_name: repo },
    pull_request: {
      head: { ref: branch, sha: head, repo: { full_name: repo } },
      base: { ref: "dev", sha: base, repo: { full_name: repo } },
    },
  };
}

function reader(overrides = {}) {
  return {
    commit: (ref) => (ref === "HEAD" ? merge : ref),
    isAncestor: () => true,
    read: () => `- Approved revision: immutable blob \`${blob}\`;`,
    product: () => product,
    git: (command) => {
      if (command === "show") return `${base} ${head}\n`;
      if (command === "rev-parse") return blob + "\n";
      return "";
    },
    ...overrides,
  };
}

test("binds the same-repo Website CI PR to the exact dev test merge and approved product", () => {
  assert.deepEqual(resolveF01Candidate(env, payload(), reader()), {
    base,
    sourceHead: head,
    candidate: merge,
    product,
  });
});

test("ignores non-PR CI, unrelated branches, other workflow/target, and matching-name forks without Git reads", () => {
  assert.equal(resolveF01Candidate({}, null), null);
  for (const overrides of [
    { GITHUB_EVENT_NAME: "push" },
    { GITHUB_EVENT_NAME: "pull_request_target" },
    { GITHUB_WORKFLOW: "Database CI" },
    { GITHUB_REPOSITORY: "other/repo" },
  ])
    assert.equal(
      resolveF01Candidate({ ...env, ...overrides }, payload()),
      null,
    );
  const unrelated = payload();
  unrelated.pull_request.head.ref = "another";
  assert.equal(
    resolveF01Candidate({ ...env, GITHUB_HEAD_REF: "another" }, unrelated),
    null,
  );
  const fork = payload();
  fork.pull_request.head.repo.full_name = "other/tester-roadmap";
  assert.equal(resolveF01Candidate(env, fork), null);
  const main = payload();
  main.pull_request.base.ref = "main";
  assert.equal(
    resolveF01Candidate({ ...env, GITHUB_BASE_REF: "main" }, main),
    null,
  );
});

test("rejects eligible missing/inconsistent payload, non-SHA refs, unknown base, and wrong candidate ancestry", () => {
  assert.throws(() => resolveF01Candidate(env, null), /PR provenance/u);
  assert.throws(
    () => resolveF01Candidate({ ...env, GITHUB_BASE_REF: "main" }, payload()),
    /PR target/u,
  );
  const unresolved = payload();
  unresolved.pull_request.base.sha = "dev";
  assert.throws(() => resolveF01Candidate(env, unresolved), /B\/H\/T/u);
  assert.throws(
    () =>
      resolveF01Candidate(
        env,
        payload(),
        reader({
          commit: (ref) => {
            if (ref === base) throw new Error("unknown base");
            return ref;
          },
        }),
      ),
    /unknown base/u,
  );
  assert.throws(
    () =>
      resolveF01Candidate(env, payload(), reader({ isAncestor: () => false })),
    /ordered PR test merge/u,
  );
  assert.throws(
    () =>
      resolveF01Candidate({ ...env, GITHUB_SHA: head }, payload(), reader()),
    /ordered PR test merge/u,
  );
  const swapped = reader();
  const git = swapped.git;
  swapped.git = (command) =>
    command === "show" ? `${head} ${base}` : git(command);
  assert.throws(
    () => resolveF01Candidate(env, payload(), swapped),
    /ordered PR test merge/u,
  );
});

test("rejects stale spec/approval, product drift, and uncommitted product files", () => {
  assert.throws(
    () =>
      resolveF01Candidate(
        env,
        payload(),
        reader({ read: () => "not an approval" }),
      ),
    /record\/specification/u,
  );
  const specDrift = reader();
  const git = specDrift.git;
  specDrift.git = (command) => (command === "rev-parse" ? base : git(command));
  assert.throws(
    () => resolveF01Candidate(env, payload(), specDrift),
    /record\/specification/u,
  );
  assert.throws(
    () =>
      resolveF01Candidate(
        env,
        payload(),
        reader({
          product: (ref) => (ref === head ? "other" : product),
        }),
      ),
    /different product fingerprints/u,
  );
  const dirty = reader();
  dirty.git = (command) =>
    command === "ls-files" ? "website/src/extra" : git(command);
  assert.throws(
    () => resolveF01Candidate(env, payload(), dirty),
    /checkout is not exact/u,
  );
});

test("enumerates exact viewport/theme tuples used by all browser loops", () => {
  const observed = {};
  for (const [name, cases] of Object.entries(f01ViewportCases)) {
    observed[name] = [];
    for (const item of cases) {
      assert.ok(Array.isArray(item), `${name}: each case must be iterable`);
      assert.equal(item.length, 2, `${name}: expected [width, theme]`);
      const [width, theme] = item;
      assert.ok(
        Number.isInteger(width) && width > 0,
        `${name}: invalid viewport`,
      );
      assert.ok(
        theme === "light" || theme === "dark",
        `${name}: invalid theme`,
      );
      observed[name].push([width, theme]);
    }
  }
  assert.deepEqual(observed, {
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
  });
});

function fakeReflow({ width = 295, brokenStyle = false } = {}) {
  const history = [];
  let suppressed = false;
  const anchor = {
    tagName: "A",
    classList: ["sl-anchor-link"],
    parentElement: { closest: () => null },
    closest: () => null,
    clientWidth: 18,
    scrollWidth: 18,
    getBoundingClientRect: () => ({
      left: 285,
      right: 303,
      width: 18,
      height: 19,
    }),
  };
  const doc = {
    documentElement: { scrollWidth: 320 },
    defaultView: {
      innerWidth: 320,
      scrollX: 0,
      scrollY: 0,
      getComputedStyle: (_element, pseudo) => {
        if (
          brokenStyle === true ||
          (brokenStyle === "during-probe" && suppressed)
        )
          throw new Error("Synthetic diagnostic unavailable");
        if (pseudo === "::after" && !suppressed)
          return {
            content: '""',
            position: "absolute",
            top: "-4px",
            right: "-8px",
            bottom: "-4px",
            left: "-8px",
          };
        return { content: "none", position: "relative", overflowX: "visible" };
      },
    },
    head: {
      append: (style) => {
        history.push(style.textContent);
        suppressed = true;
      },
    },
    createElement: () => ({
      remove: () => {
        suppressed = false;
        history.push("restored");
      },
    }),
  };
  return {
    history,
    element: {
      ownerDocument: doc,
      clientWidth: 288,
      get scrollWidth() {
        return suppressed ? 288 : width;
      },
      getBoundingClientRect: () => ({ left: 16, right: 304, width: 288 }),
      querySelectorAll: (selector) =>
        selector === "*" || selector === "a.sl-anchor-link" ? [anchor] : [],
      matches: () => true,
    },
  };
}

test("reflow probe restores its style and cannot clear the original seven-pixel failure", () => {
  const { element, history } = fakeReflow();
  const result = measureReflow(element);
  assert.equal(result.pass, false);
  assert.equal(result.bodyScrollWidth, 295);
  assert.deepEqual(result.clipped, []);
  const { anchorHitboxProbe, contributors } = result.diagnostics;
  assert.deepEqual(
    [
      anchorHitboxProbe.before,
      anchorHitboxProbe.suppressed,
      anchorHitboxProbe.restored,
    ].map(({ bodyScrollWidth, anchorAfterCount }) => [
      bodyScrollWidth,
      anchorAfterCount,
    ]),
    [
      [295, 1],
      [288, 0],
      [295, 1],
    ],
  );
  assert.equal(contributors[0].after.right, "-8px");
  assert.equal(contributors[0].estimated, 7);
  assert.match(history[0], /a\.sl-anchor-link::after/u);
  assert.equal(history[1], "restored");
  assert.equal(element.scrollWidth, 295);
});

test("passing geometry never applies the probe; unavailable diagnostics still fail original geometry", () => {
  const passing = fakeReflow({ width: 289 });
  assert.equal(measureReflow(passing.element).pass, true);
  assert.deepEqual(passing.history, []);
  const unavailable = measureReflow(fakeReflow({ brokenStyle: true }).element);
  assert.equal(unavailable.pass, false);
  assert.equal(unavailable.bodyScrollWidth, 295);
  assert.deepEqual(unavailable.diagnostics, { result: "NOT_RUN" });
  const interrupted = fakeReflow({ brokenStyle: "during-probe" });
  const interruptedResult = measureReflow(interrupted.element);
  assert.equal(interruptedResult.pass, false);
  assert.equal(interruptedResult.bodyScrollWidth, 295);
  assert.equal(interrupted.history.at(-1), "restored");
  assert.equal(interrupted.element.scrollWidth, 295);
});

function fakeCapture({
  clipTop = 803,
  toolbarPresent = true,
  headerOccluded = false,
} = {}) {
  const calls = [];
  function bar(left, top, right, bottom) {
    return {
      getBoundingClientRect: () => ({
        left,
        top,
        right,
        bottom,
        width: right - left,
        height: bottom - top,
      }),
      contains(node) {
        return this === node;
      },
    };
  }
  const header = bar(0, 0, 390, 64);
  const toolbar = bar(0, 64, 390, 112);
  const win = {
    scrollX: 9,
    scrollY: 707,
    innerWidth: 390,
    innerHeight: 844,
    scrollTo(options) {
      calls.push(options);
      this.scrollX = options.left;
      this.scrollY = options.top;
    },
    requestAnimationFrame(callback) {
      calls.push("frame");
      queueMicrotask(callback);
    },
    getComputedStyle: () => ({
      position: "sticky",
      display: "flex",
      visibility: "visible",
      opacity: "1",
    }),
  };
  const doc = {
    defaultView: win,
    fonts: {
      get ready() {
        calls.push("fonts");
        return Promise.resolve();
      },
    },
    documentElement: { scrollWidth: 390, scrollHeight: 2400 },
    querySelectorAll(selector) {
      if (selector === "header.shell-header") return [header];
      assert.equal(selector, ".content-toolbar");
      return toolbarPresent ? [toolbar] : [];
    },
    elementFromPoint: (_x, y) =>
      y < 64 ? (headerOccluded ? null : header) : toolbar,
  };
  return {
    calls,
    win,
    element: {
      ownerDocument: doc,
      open: true,
      getBoundingClientRect: () => ({
        left: 16,
        top: clipTop,
        right: 374,
        bottom: 1590,
      }),
      querySelectorAll: (selector) => (selector === "details" ? [{}, {}] : []),
    },
  };
}

test("top capture settles scroll and verifies both sticky bars; reveal clip is below both", async () => {
  const { calls, win, element } = fakeCapture();
  const after = await stampTopCapture(element);
  assert.equal(after.scrollX, 0);
  assert.equal(after.scrollY, 0);
  assert.equal(after.disclosures, 2);
  assert.equal(after.openDisclosures, 0);
  assert.equal(after.shell.atTop, true);
  assert.equal(after.shell.header.bottom, 64);
  assert.equal(after.shell.toolbar.bottom, 112);
  assert.deepEqual(calls, [
    "fonts",
    { left: 0, top: 0, behavior: "instant" },
    "frame",
    "frame",
  ]);
  win.scrollY = 1000;
  const cropped = await stampTopCapture(element, true);
  assert.equal(cropped.revealed, true);
  assert.equal(cropped.withinDocument, true);
  assert.equal(cropped.belowShell, true);
  assert.deepEqual(cropped.clip, { x: 16, y: 803, width: 358, height: 787 });
});

test("below-header geometry alone does not qualify a clip; missing or occluded shell fails", async () => {
  const overlapped = await stampTopCapture(
    fakeCapture({ clipTop: 80 }).element,
    true,
  );
  assert.equal(overlapped.shell.atTop, true);
  assert.equal(overlapped.belowShell, false);
  for (const options of [{ toolbarPresent: false }, { headerOccluded: true }]) {
    const unavailable = await stampTopCapture(
      fakeCapture(options).element,
      true,
    );
    assert.equal(unavailable.shell.atTop, false);
    assert.equal(unavailable.belowShell, false);
  }
});

test("replacement deadline aborts a hung capture and does not return its late value", async () => {
  let finish;
  let signal;
  const waiting = captureWithBudget(20, async (received) => {
    signal = received;
    return new Promise((resolve) => {
      finish = resolve;
    });
  });
  assert.deepEqual(await waiting, { completed: false });
  assert.equal(signal.aborted, true);
  finish("not-retained");
  assert.deepEqual(
    await captureWithBudget(1000, async (active) => {
      assert.equal(active.aborted, false);
      return "scratch proof";
    }),
    { completed: true, value: "scratch proof" },
  );
});

function fakeOptionalPng(hook) {
  const filename = "captures/proof.png";
  const partial = "captures/.proof.png.partial";
  const bytes = Buffer.from([137, 80, 78, 71]);
  const files = new Map();
  const prior = { file: "required.png", bytes: 10 };
  const evidence = { file: filename, bytes: bytes.length };
  const captures = [prior];
  const controller = new AbortController();
  let pngBytes = prior.bytes;
  let now = 100;
  const pause = Promise.withResolvers();
  const resume = Promise.withResolvers();
  const retain = () =>
    retainOptionalPng(
      {
        filename,
        partial,
        bytes,
        signal: controller.signal,
        deadline: 200,
        register() {
          pngBytes += bytes.length;
          captures.push(evidence);
        },
      },
      {
        now: () => now,
        async writeFile(path, value) {
          files.set(path, value);
        },
        async rename(from, to) {
          if (hook === "rename") {
            pause.resolve();
            await resume.promise;
          }
          assert.ok(files.has(from));
          files.set(to, files.get(from));
          files.delete(from);
        },
        async rm(path) {
          if (path === partial && hook === "cleanup") {
            pause.resolve();
            await resume.promise;
          }
          files.delete(path);
        },
      },
    );
  return {
    filename,
    partial,
    files,
    prior,
    evidence,
    captures,
    controller,
    retain,
    pause,
    resume,
    expire() {
      now = 200;
    },
    get pngBytes() {
      return pngBytes;
    },
  };
}

for (const phase of ["rename", "cleanup"]) {
  test(`optional PNG abort during awaited ${phase} rolls back without registration`, async () => {
    const pending = fakeOptionalPng(phase);
    const result = pending.retain();
    await pending.pause.promise;
    assert.equal(pending.files.has(pending.filename), phase === "cleanup");
    const reason = new DOMException("Test deadline expired.", "TimeoutError");
    pending.controller.abort(reason);
    pending.resume.resolve();
    await assert.rejects(result, (error) => error === reason);
    assert.deepEqual([...pending.files], []);
    assert.deepEqual(pending.captures, [pending.prior]);
    assert.equal(pending.pngBytes, pending.prior.bytes);
  });
}

test("optional PNG uses the monotonic deadline even if abort delivery is still pending", async () => {
  const pending = fakeOptionalPng("cleanup");
  const result = pending.retain();
  await pending.pause.promise;
  pending.expire();
  assert.equal(pending.controller.signal.aborted, false);
  pending.resume.resolve();
  await assert.rejects(result, { name: "TimeoutError" });
  assert.deepEqual([...pending.files], []);
  assert.deepEqual(pending.captures, [pending.prior]);
  assert.equal(pending.pngBytes, pending.prior.bytes);
});

test("optional PNG within the deadline retains the same bytes and registers once", async () => {
  const pending = fakeOptionalPng();
  await pending.retain();
  assert.equal(pending.files.has(pending.partial), false);
  assert.deepEqual(
    pending.files.get(pending.filename),
    Buffer.from([137, 80, 78, 71]),
  );
  assert.deepEqual(pending.captures, [pending.prior, pending.evidence]);
  assert.equal(pending.pngBytes, pending.prior.bytes + pending.evidence.bytes);
});

test("the extra heading matrix completes all five widths without replacing original cold cases", () => {
  const expected = [
    [320, "light"],
    [390, "dark"],
    [768, "dark"],
    [1024, "light"],
    [1440, "light"],
  ];
  for (const [locale, traced, original] of [
    ["vi", false, f01ViewportCases.lesson],
    ["en", false, []],
    ["en", true, f01ViewportCases.fallback],
  ]) {
    const groups = headingReflowGroups(locale, traced);
    const extra = groups.flat();
    assert.ok(
      groups.every(
        (group) => new Set(group.map(([, theme]) => theme)).size <= 1,
      ),
    );
    assert.ok(
      extra.every(
        ([width, theme]) =>
          !original.some(
            ([priorWidth, priorTheme]) =>
              width === priorWidth && theme === priorTheme,
          ),
      ),
    );
    const union = [...original, ...extra];
    for (const item of expected)
      assert.ok(
        union.some(([width, theme]) => width === item[0] && theme === item[1]),
      );
    assert.equal(union.length, traced ? 7 : 5);
  }
});

test("permalink hit evidence checks both extended points beyond the link box", () => {
  const hitPoints = [];
  const overlay = {};
  const link = {
    ownerDocument: {
      defaultView: {
        getComputedStyle: (_node, pseudo) => {
          assert.equal(pseudo, "::after");
          return {
            left: "-8px",
            right: "-8px",
            top: "-4px",
            bottom: "-4px",
            position: "absolute",
            content: '""',
          };
        },
      },
      elementFromPoint(x, y) {
        hitPoints.push([x, y]);
        return x < 100 ? link : overlay;
      },
    },
    getBoundingClientRect: () => ({
      left: 100,
      right: 116,
      top: 200,
      width: 16,
      height: 20,
    }),
    contains: (node) => node === link,
  };
  const evidence = anchorPointerEvidence(link);
  assert.deepEqual(hitPoints, [
    [96, 210],
    [120, 210],
  ]);
  assert.deepEqual(evidence.insets, [-8, -8, -4, -4]);
  assert.equal(evidence.visibleLinkBox && evidence.activePseudo, true);
  assert.equal(evidence.start.ownsPoint, true);
  assert.equal(
    evidence.end.ownsPoint,
    false,
    "overlay does not belong to the original hit zone",
  );
});

const completedRequiredPngPhase = {
  requiredChecks: Array.from({ length: 87 }, () => ({ outcome: "PASS" })),
  expectedRequiredChecks: 87,
  requiredFinished: true,
  expired: false,
};

test("all 87 required PASS checks release the reserve for the observed full-size replacement", () => {
  const retainedBytes = 5_006_303;
  const missingPngBytes = 751_746;
  const total = retainedBytes + missingPngBytes;
  assert.equal(total, 5_758_049);
  assert.equal(replacementPngBudget(completedRequiredPngPhase), 6_291_456);
  assert.ok(total <= replacementPngBudget(completedRequiredPngPhase));
  assert.ok(
    total >
      replacementPngBudget({
        ...completedRequiredPngPhase,
        requiredFinished: false,
      }),
  );
});

test("incomplete, failed, unrun, and expired required phases still reserve all journey bytes", () => {
  const { requiredChecks } = completedRequiredPngPhase;
  for (const overrides of [
    { requiredFinished: false },
    { expired: true },
    { requiredChecks: requiredChecks.slice(1) },
    { requiredChecks: [...requiredChecks.slice(1), { outcome: "FAIL" }] },
    { requiredChecks: [...requiredChecks.slice(1), { outcome: "NOT_RUN" }] },
    { requiredChecks: [], expectedRequiredChecks: 0 },
  ]) {
    assert.equal(
      replacementPngBudget({ ...completedRequiredPngPhase, ...overrides }),
      5_505_024,
    );
  }
});

test("the final replacement can reach but never exceed the original aggregate cap", () => {
  const limit = replacementPngBudget(completedRequiredPngPhase);
  const used = 5_006_303;
  assert.ok(used + 1_285_153 <= limit);
  assert.ok(used + 1_285_154 > limit);
});

function fakeQuizRetention({ pauseAt, rejectCleanup = false } = {}) {
  const staging = "test-results/f01-quiz-staging-id";
  const dir = "test-results/lesson-quality/f01-quiz-witness";
  const prior = "test-results/lesson-quality/f01-mp";
  const proof = {
    manifest: { outcome: "PASS" },
    pngs: ["taking.png", "result.png", "review-question-2.png"],
  };
  const files = new Map([
    [staging, proof],
    [prior, "unchanged lesson evidence"],
  ]);
  const trace = [];
  const pause = Promise.withResolvers();
  const resume = Promise.withResolvers();
  let now = 100;
  const retain = () =>
    retainQuizWitness(
      {
        staging,
        dir,
        deadline: 200,
        async cleanup() {
          trace.push("cleanup pending");
          assert.equal(files.has(dir), false);
          if (pauseAt === "cleanup") {
            pause.resolve();
            await resume.promise;
          }
          if (rejectCleanup) throw new Error("fixture disposal failed");
          trace.push("cleanup settled");
        },
      },
      {
        now: () => now,
        async withBudget(milliseconds, cleanup) {
          assert.equal(milliseconds, 100);
          await cleanup();
          return { completed: true };
        },
        async rename(from, to) {
          assert.deepEqual(trace, ["cleanup pending", "cleanup settled"]);
          trace.push("rename");
          if (pauseAt === "rename") {
            pause.resolve();
            await resume.promise;
          }
          files.set(to, files.get(from));
          files.delete(from);
        },
        async rm(path) {
          trace.push("rollback");
          assert.equal(path, dir);
          files.delete(path);
        },
      },
    );
  return {
    staging,
    dir,
    prior,
    proof,
    files,
    trace,
    retain,
    pause,
    resume,
    expire: () => {
      now = 200;
    },
  };
}

test("Quiz publishes complete witness only after isolated cleanup settles", async () => {
  const run = fakeQuizRetention({ pauseAt: "cleanup" });
  const pending = run.retain();
  await run.pause.promise;
  assert.equal(run.files.has(run.dir), false);
  run.resume.resolve();
  await pending;
  assert.deepEqual(run.trace, ["cleanup pending", "cleanup settled", "rename"]);
  assert.equal(run.files.get(run.dir), run.proof);
  assert.equal(run.files.has(run.staging), false);
  assert.equal(run.files.get(run.prior), "unchanged lesson evidence");
});

test("Quiz never publishes after cleanup settles beyond monotonic deadline", async () => {
  const run = fakeQuizRetention({ pauseAt: "cleanup" });
  const pending = run.retain();
  await run.pause.promise;
  run.expire();
  run.resume.resolve();
  await assert.rejects(pending, { name: "TimeoutError" });
  assert.deepEqual(run.trace, ["cleanup pending", "cleanup settled"]);
  assert.equal(run.files.has(run.dir), false);
  assert.equal(run.files.has(run.staging), true);
  assert.equal(run.files.get(run.prior), "unchanged lesson evidence");
});

test("Quiz never publishes after rejected cleanup", async () => {
  const run = fakeQuizRetention({ rejectCleanup: true });
  await assert.rejects(run.retain(), /fixture disposal failed/u);
  assert.deepEqual(run.trace, ["cleanup pending"]);
  assert.equal(run.files.has(run.dir), false);
  assert.equal(run.files.get(run.prior), "unchanged lesson evidence");
});

test("Quiz joins and rolls back a rename finishing at its deadline", async () => {
  const run = fakeQuizRetention({ pauseAt: "rename" });
  const pending = run.retain();
  await run.pause.promise;
  run.expire();
  run.resume.resolve();
  await assert.rejects(pending, { name: "TimeoutError" });
  assert.deepEqual(run.trace, [
    "cleanup pending",
    "cleanup settled",
    "rename",
    "rollback",
  ]);
  assert.equal(run.files.has(run.dir), false);
  assert.equal(run.files.get(run.prior), "unchanged lesson evidence");
});

test("Quiz stops waiting for hung cleanup without giving it the upload destination", async () => {
  const active = Promise.withResolvers();
  const release = Promise.withResolvers();
  let renamed = false;
  const pending = retainQuizWitness(
    {
      staging: "private",
      dir: "upload",
      deadline: 200,
      async cleanup(signal) {
        active.resolve(signal);
        await release.promise;
      },
    },
    {
      now: () => 100,
      withBudget: (_remaining, cleanup) => captureWithBudget(30, cleanup),
      async rename() {
        renamed = true;
      },
      async rm() {},
    },
  );
  const signal = await active.promise;
  await assert.rejects(pending, { name: "TimeoutError" });
  assert.equal(signal.aborted, true);
  assert.equal(renamed, false);
  release.resolve();
  await Promise.resolve();
  assert.equal(renamed, false);
});

test("Quiz review measures the native fieldset flag and inherited input disabled state", () => {
  const lock = (localName, disabled, effectiveFlags) =>
    readQuizReviewLock({
      localName,
      disabled,
      querySelectorAll(selector) {
        assert.equal(selector, "input");
        return effectiveFlags.map((effective) => ({
          // Disabled by the fieldset, not an individual disabled attribute.
          disabled: false,
          matches(state) {
            assert.equal(state, ":disabled");
            return effective;
          },
        }));
      },
    });
  assert.deepEqual(lock("fieldset", true, [true, true, true, true]), {
    fieldsetDisabled: true,
    inputs: 4,
    disabledInputs: 4,
  });
  assert.deepEqual(lock("fieldset", true, [true, false]), {
    fieldsetDisabled: true,
    inputs: 2,
    disabledInputs: 1,
  });
  assert.deepEqual(lock("fieldset", false, [true, true]), {
    fieldsetDisabled: false,
    inputs: 2,
    disabledInputs: 2,
  });
  assert.deepEqual(lock("div", true, []), {
    fieldsetDisabled: false,
    inputs: 0,
    disabledInputs: 0,
  });
});
