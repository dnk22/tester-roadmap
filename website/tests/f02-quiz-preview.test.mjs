import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { crc32, deflateSync, gzipSync } from "node:zlib";
import { verifyQuizTopPng } from "./fixtures/lesson-quality/quiz-preview-png.mjs";
import {
  armQuizTopSync,
  finishQuizCapture,
  prepareQuizPreview,
  quizScrollSettled,
  settledQuizNavigator,
  verifyQuizReviewLock,
} from "./fixtures/lesson-quality/quiz-preview.mjs";
import {
  buildQuizPreviewSource,
  createPreviewRpc,
  fixtureReleaseSource,
  moduleId,
  quizPreviewTargets,
  takingQuestion,
} from "./fixtures/lesson-quality/quiz-preview-source.mjs";

const lessonId = "foundation-f02-sample";
const source = `---\nkind: lesson\nid: ${lessonId}\nmoduleId: ${moduleId}\nstatus: "draft"\n---\n\nExample text.\nstatus: "draft"\n`;
const scope = { scopeType: "MODULE", scopeId: moduleId };
const options = [
  { id: "a", content: "First choice" },
  { id: "b", content: "Second choice" },
];
const question = {
  id: "f02-fixture-q01",
  lessonId,
  type: "SINGLE_CHOICE",
  difficulty: "beginner",
  version: 1,
  status: "draft",
  content: "A question with a concrete scenario.",
  options,
  correctAnswers: ["b"],
  explanation: "Only included after submission.",
  references: [],
  translations: {
    en: {
      translatedFromVersion: 1,
      content: "English question",
      options,
      explanation: "English explanation remains withheld too.",
      references: [],
    },
  },
};
const args = {
  p_assessment: { purpose: "MODULE_QUIZ", scopeId: moduleId, version: 1 },
  p_questions: [
    {
      questionId: question.id,
      questionVersion: 1,
      selectedAnswerIds: ["a"],
    },
  ],
};
const serve = () =>
  createPreviewRpc({
    questions: [question, { ...question, id: "f02-fixture-q02" }],
    selections: [{ ...question, selectedAnswerIds: ["a"] }],
    lessonIds: [lessonId],
    assessment: { purpose: "MODULE_QUIZ", moduleId, version: 1, count: 1 },
  });

test("only authorized Draft profiles are selected; Published remains F02-only", () => {
  const unit = (id, status = "draft") => ({
    lesson: {
      source: source
        .replace(`moduleId: ${moduleId}`, `moduleId: ${id}`)
        .replace('status: "draft"', `status: "${status}"`),
    },
  });
  const f02 = { moduleId, sourceMode: "draft" };
  const f03 = { moduleId: "foundation-f03", sourceMode: "draft" };
  const f05 = { moduleId: "foundation-f05", sourceMode: "draft" };
  const f06 = { moduleId: "foundation-f06", sourceMode: "draft" };
  const f07 = { moduleId: "foundation-f07", sourceMode: "draft" };
  const published = { moduleId, sourceMode: "published-refinement" };
  assert.deepEqual(quizPreviewTargets([]), []);
  assert.deepEqual(quizPreviewTargets([unit(moduleId)]), [f02]);
  assert.deepEqual(
    quizPreviewTargets([unit("foundation-f03"), unit("foundation-f03")]),
    [f03],
  );
  assert.deepEqual(
    quizPreviewTargets([
      unit("foundation-f03", "published"),
      unit("foundation-f05", "published"),
      unit("foundation-f06", "published"),
      unit("foundation-f07", "published"),
      unit("other-module"),
    ]),
    [],
  );
  assert.deepEqual(
    quizPreviewTargets([unit("foundation-f03"), unit(moduleId)]),
    [f02, f03],
  );
  assert.deepEqual(
    quizPreviewTargets(
      [
        unit("foundation-f07"),
        unit("foundation-f06"),
        unit("foundation-f05"),
        unit("foundation-f06"),
        unit("foundation-f03"),
        unit(moduleId),
      ],
      true,
    ),
    [published, f03, f05, f06, f07],
  );
  const projected = fixtureReleaseSource(source, lessonId);
  assert.equal(
    projected,
    source.replace('status: "draft"', 'status: "published"'),
  );
  assert.throws(() => fixtureReleaseSource(source, "another-lesson"));
  assert.throws(() => fixtureReleaseSource(projected, lessonId));
});

test("Published F02 Quiz uses unchanged reviewed bank and assessment sources only", () => {
  const assessment = { purpose: "MODULE_QUIZ", moduleId, count: 1, version: 1 };
  const assessmentPath =
    "website/src/content/assessments/foundation-f02-module-quiz.json";
  const bankPath = "question-bank/foundation/f02/0001-sample.json";
  const route = "website/src/content/docs/learn/foundation/testing-in-sdlc/";
  const published = { ...question, status: "published" };
  const candidate = {
    [route + "_module.md"]: `---
kind: module
id: ${moduleId}
status: "published"
---
Example module.
`,
    [route + "_sample.md"]: fixtureReleaseSource(source, lessonId),
    [assessmentPath]: JSON.stringify(assessment),
    [bankPath]: JSON.stringify([{ question: published }]),
  };
  const base = { ...candidate };
  const reader = {
    paths: (ref, prefix) =>
      Object.keys(ref === "reviewed" ? base : candidate).filter((path) =>
        path.startsWith(prefix),
      ),
    read: (ref, path) => (ref === "reviewed" ? base : candidate)[path],
  };
  const routes = ["vi", "en"].map((shellLocale) => {
    const path = (shellLocale === "en" ? "/en" : "") + "/learn/f02/";
    return {
      path,
      shellLocale,
      status: "published",
      lessons: [{ path: path + "sample/", title: "Sample" }],
    };
  });
  const plan = {
    lessons: new Map([
      [
        lessonId + ":vi",
        routes.map(({ path, shellLocale }) => ({
          path: path + "sample/",
          shellLocale,
        })),
      ],
    ]),
    overviews: new Map(
      routes.map((route) => [moduleId + ":" + route.shellLocale, route]),
    ),
  };
  const bank = {
    manifest: {
      modules: [{ id: moduleId, status: "published" }],
      lessons: [{ id: lessonId, status: "published" }],
      assessments: [
        { purpose: "MODULE_QUIZ", moduleId, questionCount: 1, version: 1 },
      ],
    },
    questions: [published],
    parents: new Map([[lessonId, { moduleId }]]),
  };
  const build = (
    input = bank,
    options = { sourceMode: "published-refinement", base: "reviewed" },
  ) => buildQuizPreviewSource(reader, "candidate", input, plan, options);
  const result = build();
  assert.equal(result.sourceMode, "published-refinement");
  assert.deepEqual(
    result.sources.map(({ path }) => path),
    [assessmentPath, bankPath],
  );
  assert.deepEqual(
    result.selections.map(({ selectedAnswerIds }) => selectedAnswerIds),
    [["a"]],
  );
  assert.throws(() => build(bank, { sourceMode: "draft" }));
  assert.throws(
    () => build(bank, { sourceMode: "published-refinement" }),
    /comparison base/u,
  );
  assert.throws(() =>
    build({
      ...bank,
      questions: [{ ...published, explanation: "Different loaded bytes." }],
    }),
  );
  assert.throws(() => build({ ...bank, questions: [question] }));
  base[assessmentPath] += "\n";
  assert.throws(() => build(), /differs from the reviewed baseline/u);
  base[assessmentPath] = candidate[assessmentPath];
  base["question-bank/foundation/f02/0002-other.json"] = "[]";
  assert.throws(() => build(), /inventory changed/u);
});

test("normal Quiz route presence differs by source mode, but leakage checks never do", async () => {
  const normalDist = await mkdtemp(join(tmpdir(), "normal-quiz-"));
  try {
    const chapter = "/learn/f02/quiz/";
    const root = join(normalDist, chapter);
    await mkdir(root, { recursive: true });
    const index = join(root, "index.html");
    let reachCheckout = 0;
    const fixture = {
      checkout() {
        reachCheckout++;
        throw new Error("checkout reached");
      },
    };
    const route = {
      fixture,
      normalDist,
      data: {
        assessment: { moduleId },
        questions: [question],
        siteLessons: { vi: { chapter } },
        sourceMode: "published-refinement",
      },
    };
    await assert.rejects(prepareQuizPreview(route), { code: "ENOENT" });
    await writeFile(
      index,
      `<div data-canonical-chapter-quiz="${moduleId}"></div>`,
    );
    await assert.rejects(prepareQuizPreview(route), /checkout reached/u);
    assert.equal(reachCheckout, 1);
    await assert.rejects(
      prepareQuizPreview({
        ...route,
        data: { ...route.data, sourceMode: "draft" },
      }),
      /Normal build must not emit/u,
    );
    for (const sentinel of [
      "data-fixture-quiz",
      "fixture-only-test-public-key",
      question.id,
      question.explanation,
      question.translations.en.explanation,
    ]) {
      await writeFile(join(root, "leak.js"), sentinel);
      await assert.rejects(prepareQuizPreview(route), /fixture data reached/u);
    }
    await rm(join(root, "leak.js"));
    await writeFile(
      join(root, "search.pf_index"),
      gzipSync(question.explanation),
    );
    await assert.rejects(prepareQuizPreview(route), /fixture data reached/u);
    assert.equal(reachCheckout, 1);
  } finally {
    await rm(normalDist, { recursive: true, force: true });
  }
});

test("prompt DTO allowlist excludes grading fields at base, translated and option levels", () => {
  const unexpected = {
    ...question,
    arbitrary: "cannot leak",
    options: [{ ...options[0], isCorrect: false }, options[1]],
    translations: {
      en: {
        ...question.translations.en,
        correctAnswers: ["b"],
        arbitrary: "cannot leak from a translation",
        options: [{ ...options[0], isCorrect: false }, options[1]],
      },
    },
  };
  const expected = {
    content: question.content,
    options,
    type: question.type,
    id: question.id,
    lessonId,
    version: 1,
    difficulty: "beginner",
    translations: {
      en: {
        ...Object.fromEntries(
          ["content", "translatedFromVersion", "options"].map((key) => [
            key,
            question.translations.en[key],
          ]),
        ),
      },
    },
  };
  assert.deepEqual(takingQuestion(unexpected), expected);
  assert.deepEqual(
    takingQuestion({ ...question, translations: null }).translations,
    null,
  );
});

function page(rpc, p_cursor) {
  return rpc.answer("get_published_questions", {
    p_scope: scope,
    p_cursor,
    p_limit: 1,
  });
}
test("fixture pagination and grade RPC fail closed outside the candidate scope and before submit", () => {
  const rpc = serve();
  assert.throws(() =>
    rpc.answer("get_question_bank_summary", {
      p_scope: { scopeType: "MODULE", scopeId: "foreign-module" },
    }),
  );
  assert.throws(() => rpc.answer("get_content_registry_state", {}));
  assert.throws(() => page(rpc, null));
  assert.throws(() => rpc.answer("grade_quiz", args));
  const summary = rpc.answer("get_question_bank_summary", { p_scope: scope });
  assert.deepEqual(summary.assessment, {
    version: 1,
    questionCount: 1,
    lessonIds: [lessonId],
  });
  const first = page(rpc, null);
  assert.deepEqual(first.questions, [takingQuestion(question)]);
  assert.throws(() => rpc.allowSubmit());
  assert.throws(() =>
    page(rpc, { ...first.nextCursor, questionBankRevision: "2" }),
  );
  const second = page(rpc, first.nextCursor);
  assert.equal(second.nextCursor, null);
  assert.deepEqual(
    second.questions.map(({ id }) => id),
    ["f02-fixture-q02"],
  );
  assert.throws(() => rpc.answer("grade_quiz", args));
  rpc.allowSubmit();
  assert.throws(() =>
    rpc.answer("grade_quiz", {
      ...args,
      p_questions: [{ ...args.p_questions[0], questionVersion: 2 }],
    }),
  );
  assert.throws(() =>
    rpc.answer("grade_quiz", {
      ...args,
      p_questions: [{ ...args.p_questions[0], questionId: "forged-question" }],
    }),
  );
  const grade = rpc.answer("grade_quiz", args);
  assert.equal(grade.score, 0);
  assert.equal(grade.correctAnswers, 0);
  assert.equal(grade.incorrectAnswers, 1);
  assert.equal(grade.questionResults[0].explanation, question.explanation);
  assert.deepEqual(grade.questionResults[0].correctAnswerIds, ["b"]);
  assert.deepEqual(rpc.calls, { summary: 1, bank: 2, grade: 1 });
  assert.throws(() => rpc.answer("grade_quiz", args));
  assert.throws(() => page(rpc, second.nextCursor));
});

test("capture finalization attempts every release and fails closed without raw diagnostics", async () => {
  const cases = [
    [],
    ["browser"],
    ["server"],
    ["fixture"],
    ["browser", "server", "fixture"],
  ];
  for (const failing of cases) {
    const state = { result: "FAIL", phase: "browser" };
    const attempted = [];
    const releases = ["browser", "server", "fixture"].map((resource) => [
      resource,
      async () => {
        // PASS cannot be reached before the last resource is released.
        assert.equal(state.result, "FAIL");
        attempted.push(resource);
        if (failing.includes(resource))
          throw new Error("private cleanup detail");
      },
    ]);
    await finishQuizCapture(state, true, releases);
    assert.deepEqual(attempted, ["browser", "server", "fixture"]);
    assert.equal(state.result, failing.length ? "FAIL" : "PASS");
    assert.equal(state.phase, failing.length ? "cleanup" : "browser");
    assert.deepEqual(
      state.cleanupFailures,
      failing.length ? failing : undefined,
    );
    assert.ok(!JSON.stringify(state).includes("private cleanup detail"));
  }
});

test("failed journey stays FAIL and a context-close rejection cannot become PASS", async () => {
  const incomplete = { result: "FAIL", phase: "answer" };
  let closed = false;
  await finishQuizCapture(incomplete, false, [
    [
      "context",
      () => {
        closed = true;
      },
    ],
  ]);
  assert.ok(closed);
  assert.deepEqual(incomplete, { result: "FAIL", phase: "answer" });
  const observed = { result: "FAIL", phase: "review" };
  await finishQuizCapture(observed, true, [
    [
      "context",
      () => {
        throw new Error("private context detail");
      },
    ],
  ]);
  assert.deepEqual(observed, {
    result: "FAIL",
    phase: "cleanup",
    cleanupFailures: ["context"],
  });
});

test("F02 review lock requires the native fieldset and every answer input effectively disabled", async () => {
  const fields = (localName, disabled, effective, count = 1) => ({
    count: async () => count,
    evaluate: async (read) =>
      read({
        localName,
        disabled,
        querySelectorAll(selector) {
          assert.equal(selector, "input");
          return effective.map((flag) => ({
            disabled: false,
            matches(state) {
              assert.equal(state, ":disabled");
              return flag;
            },
          }));
        },
      }),
  });
  assert.deepEqual(
    await verifyQuizReviewLock(
      fields("fieldset", true, [true, true, true, true]),
      4,
    ),
    { fieldsetDisabled: true, inputs: 4, disabledInputs: 4 },
  );
  for (const invalid of [
    fields("div", true, [true, true, true, true]),
    fields("fieldset", false, [true, true, true, true]),
    fields("fieldset", true, [true, true, true, false]),
    fields("fieldset", true, [true, true, true]),
    fields("fieldset", true, [true, true, true, true, true]),
    fields("fieldset", true, [], 0),
    fields("fieldset", true, [true, true, true, true], 2),
  ])
    await assert.rejects(verifyQuizReviewLock(invalid, 4));
  await assert.rejects(verifyQuizReviewLock(fields("fieldset", true, []), 0));
});

test("Quiz navigator snapshot waits for real visibility, opacity and native animation state", () => {
  const inspect = ({
    mobile = true,
    stage = "result",
    portal = mobile,
    open = mobile && stage === "result",
    displayed = !mobile || open,
    opacity = "1",
    animations = [],
    missing = false,
  } = {}) => {
    const panel = {
      matches: (selector) => {
        assert.equal(selector, ":popover-open");
        return open;
      },
      getAnimations: ({ subtree }) => {
        assert.equal(subtree, true);
        return animations;
      },
    };
    const navigator = {
      ...panel,
      closest(selector) {
        assert.equal(selector, ".qw-popup .tl-dropdown-panel");
        return portal ? panel : null;
      },
    };
    const state = runInNewContext(
      `(${settledQuizNavigator.toString()})(input)`,
      {
        input: { mobile, stage },
        document: { querySelector: () => (missing ? null : navigator) },
        getComputedStyle: () => ({
          opacity,
          display: displayed ? "grid" : "none",
        }),
      },
    );
    return state && JSON.parse(JSON.stringify(state));
  };
  const settled = inspect();
  assert.deepEqual(settled, {
    popover: true,
    open: true,
    displayed: true,
    opacity: 1,
    activeAnimations: 0,
  });
  assert.deepEqual(inspect({ stage: "review" }), {
    ...settled,
    open: false,
    displayed: false,
  });
  assert.deepEqual(inspect({ mobile: false }), {
    ...settled,
    popover: false,
    open: false,
  });
  for (const invalid of [
    { missing: true },
    { open: false },
    { displayed: false },
    { opacity: "0.85" },
    { animations: [{ playState: "running" }] },
    { animations: [{ playState: "paused", pending: true }] },
    { stage: "review", open: true },
    { stage: "review", displayed: true },
    { portal: false },
    { mobile: false, portal: true },
  ])
    assert.equal(inspect(invalid), false);
});

// Genuine PNG bytes (RGB or RGBA), using the lossless None/Sub/Up/Average/Paeth
// scanline encodings. The shifted fixture models the actual mid-page header.
function headerPng(width, height, offset, channels = 3, filter = 0) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = channels === 3 ? 2 : 6;
  const chunk = (tag, body) => {
    const raw = Buffer.concat([Buffer.from(tag), body]);
    const crc = Buffer.alloc(4);
    const len = Buffer.alloc(4);
    len.writeUInt32BE(body.length);
    crc.writeUInt32BE(crc32(raw));
    return Buffer.concat([len, raw, crc]);
  };
  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  let previous = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(stride);
    for (let x = 0; x < width; x++) {
      const palette = [
        [255, 255, 255],
        [30, 60, 120],
        [225, 120, 10],
      ];
      const rgb =
        y >= offset + 1 && y < offset + 4 && x >= 2 && x < 6
          ? palette[(x + y - offset) % palette.length]
          : palette[0];
      row.set(rgb, x * channels);
      if (channels === 4) row[x * 4 + 3] = 255;
    }
    raw[y * (stride + 1)] = filter;
    for (let col = 0; col < stride; col++) {
      const a = col >= channels ? row[col - channels] : 0;
      const b = previous[col];
      const c = col >= channels ? previous[col - channels] : 0;
      const paeth = [a, b, c].reduce((best, value) =>
        Math.abs(a + b - c - value) < Math.abs(a + b - c - best) ? value : best,
      );
      const prediction = [0, a, b, Math.floor((a + b) / 2), paeth][filter];
      raw[y * (stride + 1) + col + 1] = (row[col] - prediction + 256) % 256;
    }
    previous = row;
  }
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

test("actual PNG top witness rejects a vertically displaced header and blank reference", () => {
  const viewport = { width: 12, height: 6 };
  const anchor = { x: 2, y: 1, width: 4, height: 3 };
  const reference = headerPng(12, 6, 0);
  const baseline = verifyQuizTopPng(
    reference,
    headerPng(12, 15, 0),
    anchor,
    viewport,
  );
  assert.equal(baseline.comparedPixels, 12);
  assert.equal(baseline.distinctColors, 3);
  for (const channels of [3, 4]) {
    for (const filter of [0, 1, 2, 3, 4]) {
      const valid = headerPng(12, 15, 0, channels, filter);
      assert.equal(
        verifyQuizTopPng(reference, valid, anchor, viewport).rgbaSha256,
        baseline.rgbaSha256,
      );
      assert.throws(
        () =>
          verifyQuizTopPng(
            reference,
            headerPng(12, 15, 5, channels, filter),
            anchor,
            viewport,
          ),
        /actual full-page PNG/u,
      );
    }
  }
  assert.throws(() =>
    verifyQuizTopPng(
      reference.subarray(0, -1),
      headerPng(12, 15, 0),
      anchor,
      viewport,
    ),
  );
  const blank = headerPng(12, 6, 6);
  assert.throws(
    () => verifyQuizTopPng(blank, headerPng(12, 15, 8), anchor, viewport),
    /reference logo crop/u,
  );
});

test("top capture waits for native focus and scroll to stay settled for six frames", async () => {
  async function run({ atTop = true, initialY = 0, shiftAt, focusAt } = {}) {
    const window = { scrollX: 0, scrollY: initialY };
    const document = { activeElement: {}, fonts: { ready: Promise.resolve() } };
    let frames = 0;
    const result = await runInNewContext(
      `(${quizScrollSettled.toString()})(atTop)`,
      {
        atTop,
        document,
        window,
        requestAnimationFrame(callback) {
          frames++;
          if (frames === shiftAt) window.scrollY += 388;
          if (frames === focusAt) document.activeElement = {};
          callback();
        },
      },
    );
    return { result, frames };
  }
  assert.deepEqual(await run(), { result: true, frames: 6 });
  assert.deepEqual(await run({ initialY: 388 }), { result: false, frames: 0 });
  assert.deepEqual(await run({ atTop: false, initialY: 388 }), {
    result: true,
    frames: 6,
  });
  assert.deepEqual(await run({ shiftAt: 3 }), { result: false, frames: 3 });
  assert.deepEqual(await run({ focusAt: 4 }), { result: false, frames: 4 });
});

test("capture-only top synchronization is bounded and never corrects after disarm", () => {
  function fixture({ initialY = 0, maxCorrections = 2 } = {}) {
    const listeners = new Set();
    const events = () => ({
      addEventListener(name, handler) {
        listeners.add(name + ":" + String(handler));
      },
      removeEventListener(name, handler) {
        listeners.delete(name + ":" + String(handler));
      },
    });
    const root = { scrollLeft: 0, scrollTop: initialY };
    const document = { activeElement: {}, scrollingElement: root, ...events() };
    const window = {
      ...events(),
      scrollX: 0,
      scrollY: initialY,
      innerWidth: 1440,
      innerHeight: 900,
      visualViewport: {
        ...events(),
        width: 1440,
        height: 900,
        offsetTop: 0,
        offsetLeft: 0,
        scale: 1,
      },
      scrollTo(args) {
        assert.equal(args.left, 0);
        assert.equal(args.top, 0);
        assert.equal(args.behavior, "instant");
        calls++;
        window.scrollY = root.scrollTop = 0;
      },
    };
    let clock = 100;
    let pending;
    let scheduledTimer;
    let calls = 0;
    const controller = runInNewContext(
      `(${armQuizTopSync.toString()})({maxMs: 1000, maxCorrections})`,
      {
        maxCorrections,
        document,
        window,
        performance: { now: () => clock },
        requestAnimationFrame(callback) {
          pending = callback;
          return 1;
        },
        cancelAnimationFrame() {
          pending = undefined;
        },
        setTimeout(callback) {
          scheduledTimer = callback;
          return 1;
        },
        clearTimeout() {
          scheduledTimer = undefined;
        },
      },
    );
    return {
      document,
      window,
      step(y, elapsed = 20) {
        clock += elapsed;
        window.scrollY = root.scrollTop = y;
        pending?.();
      },
      expire() {
        clock += 1000;
        scheduledTimer?.();
      },
      stop() {
        const actual = controller.stop();
        assert.equal(listeners.size, 0);
        assert.equal(pending, undefined);
        assert.equal(scheduledTimer, undefined);
        return actual;
      },
      calls: () => calls,
    };
  }

  const passing = fixture();
  passing.step(324);
  assert.equal(passing.window.scrollY, 0);
  const complete = passing.stop();
  assert.equal(complete.failure, null);
  assert.equal(complete.corrections, 1);
  assert.deepEqual(
    Array.from(complete.observations, ({ kind }) => kind),
    ["initial", "frame", "corrected", "final"],
  );
  passing.step(99);
  assert.equal(passing.window.scrollY, 99);
  assert.equal(passing.calls(), 1);

  const excessive = fixture({ maxCorrections: 1 });
  excessive.step(324);
  excessive.step(324);
  assert.equal(excessive.stop().failure, "correction-budget");
  assert.equal(excessive.calls(), 1);
  assert.equal(excessive.window.scrollY, 324);

  const initial = fixture({ initialY: 40 });
  assert.equal(initial.stop().failure, "initial-not-top");
  assert.equal(initial.calls(), 0);

  const focus = fixture();
  focus.document.activeElement = {};
  focus.step(324);
  assert.equal(focus.stop().failure, "state-changed");
  assert.equal(focus.calls(), 0);

  const viewport = fixture();
  viewport.window.visualViewport.width--;
  viewport.step(324);
  assert.equal(viewport.stop().failure, "state-changed");
  assert.equal(viewport.calls(), 0);

  const time = fixture();
  time.expire();
  time.step(324);
  assert.equal(time.stop().failure, "time-budget");
  assert.equal(time.calls(), 0);

  const late = fixture();
  late.window.scrollY = late.document.scrollingElement.scrollTop = 324;
  assert.equal(late.stop().failure, "final-state");
  assert.equal(late.calls(), 0);
});
