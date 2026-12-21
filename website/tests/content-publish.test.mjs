import assert from "node:assert/strict";
import { test } from "node:test";
import { publishModule } from "../scripts/content/publish-module.mjs";
import { publishAutomatically } from "../scripts/content/publish-automatic.mjs";
import {
  bankQuestion,
  release,
  semantic,
} from "./fixtures/wc-int-01/publication-fixture.mjs";

const revision = "a".repeat(40);
const initial = {
  state: {
    schemaVersion: 1,
    contentDigest: release(revision).contentDigest,
    sourceRevision: revision,
    questionBankRevision: "2",
  },
  manifest: semantic,
  questions: [bankQuestion()],
  fingerprint: "2".repeat(64),
};
function validation(plan) {
  return {
    checkedQuestions: plan.effective.questions.length,
    publishedLessons: plan.effective.manifest.lessons.filter(
      ({ status }) => status === "published",
    ).length,
    publishedModules: plan.effective.manifest.modules.filter(
      ({ status }) => status === "published",
    ).length,
    maxLessonBytes: 1024,
    maxModuleBytes: 1024,
  };
}

function fixture(moduleId = "newbie-n02", lessonCount = 4, perLesson = 11) {
  const lessons = Array.from({ length: lessonCount }, (_, i) => ({
    id: moduleId + "-lesson-" + (i + 1),
    moduleId,
    version: 1,
    status: "published",
  }));
  const manifest = release(revision, {
    ...semantic,
    modules: [
      ...semantic.modules,
      { id: moduleId, domainId: "test-domain", status: "published" },
    ],
    lessons: [...semantic.lessons, ...lessons],
    assessments: [
      ...semantic.assessments,
      ...lessons.map(({ id }) => ({
        purpose: "LESSON_QUIZ",
        lessonId: id,
        questionCount: 1,
        version: 1,
      })),
      {
        purpose: "MODULE_QUIZ",
        moduleId,
        questionCount: lessonCount,
        version: 1,
      },
    ],
  });
  const questions = [
    ...initial.questions,
    ...lessons.flatMap(({ id }) =>
      Array.from({ length: perLesson }, (_, i) =>
        bankQuestion({ id: id + "-q-" + (i + 1), lessonId: id }),
      ),
    ),
    bankQuestion({
      id: "future-draft",
      lessonId: "draft-lesson",
      status: "draft",
    }),
  ];
  let current = structuredClone(initial);
  const calls = [];
  const options = {
    manifest,
    questions,
    sourceRevision: revision,
    target: "local:54322/testerlab",
    dryRun: true,
    verifySource() {
      calls.push("source");
    },
    async query(operation, plan) {
      calls.push(operation);
      if (operation === "snapshot") return structuredClone(current);
      if (operation === "apply") {
        current = {
          ...plan.effective,
          state: plan.review.after,
          fingerprint: "3".repeat(64),
        };
        return { status: "PUBLISHED" };
      }
      return validation(plan);
    },
  };
  return {
    run: (overrides = {}) => publishModule({ ...options, ...overrides }),
    options,
    calls,
    state: () => current,
  };
}

test("N02-shaped dry-run, verified apply and no-op", async () => {
  const f = fixture();
  const dry = await f.run();
  assert.equal(dry.status, "DRY_RUN");
  assert.deepEqual(dry.inserted, {
    domain: 0,
    module: 1,
    lesson: 4,
    assessment: 5,
    practice: 0,
    question: 44,
  });
  assert.deepEqual(f.state(), initial);
  assert.doesNotMatch(JSON.stringify(dry), /correctAnswers|Tiếng Việt/u);
  const result = await f.run({
    dryRun: false,
    expectedPlan: dry.planFingerprint,
  });
  assert.equal(result.status, "APPLIED");
  assert.equal(f.state().questions.length, 45);
  assert.deepEqual(
    f.state().questions.find(({ id }) => id === "test-question"),
    initial.questions[0],
  );
  assert.equal((await f.run()).status, "NO_CHANGE");
  assert.equal(f.calls.filter((call) => call === "apply").length, 1);
});

test("future module derived without fixed IDs or counts", async () => {
  const f = fixture("future-module", 2, 3);
  const dry = await f.run();
  assert.equal(dry.moduleId, "future-module");
  assert.equal(dry.inserted.lesson, 2);
  assert.equal(dry.inserted.question, 6);
  assert.equal(dry.inserted.assessment, 3);
});

test("unrelated bank drift and missing coverage fail", async () => {
  const f = fixture();
  await assert.rejects(
    f.run({
      questions: [
        bankQuestion({ version: 2 }),
        ...f.options.questions.slice(1),
      ],
    }),
    /UNRELATED_BANK_DRIFT/u,
  );
  await assert.rejects(
    f.run({
      questions: f.options.questions.filter(
        ({ lessonId }) => lessonId !== "newbie-n02-lesson-1",
      ),
    }),
    /INCOMPLETE_MODULE/u,
  );
  assert.ok(!f.calls.includes("apply"));
});

test("apply requires matching plan and current source", async () => {
  const f = fixture();
  await assert.rejects(f.run({ dryRun: false }), /expected-plan/u);
  const dry = await f.run();
  await assert.rejects(
    f.run({ dryRun: false, expectedPlan: "0".repeat(64) }),
    /STALE_PLAN/u,
  );
  await assert.rejects(
    f.run({
      dryRun: false,
      expectedPlan: dry.planFingerprint,
      verifySource() {
        throw Error("stale source");
      },
    }),
    /stale source/u,
  );
  assert.ok(!f.calls.includes("apply"));
});

test("partial registry cannot be silently repaired", async () => {
  const f = fixture();
  const partial = {
    ...initial,
    manifest: {
      ...semantic,
      modules: [
        ...semantic.modules,
        { id: "newbie-n02", domainId: "test-domain", status: "published" },
      ],
    },
  };
  await assert.rejects(
    f.run({ query: async () => partial }),
    /active database registry differs/u,
  );
  assert.ok(!f.calls.includes("apply"));
});

test("unknown apply result must not report success or retry", async () => {
  const f = fixture();
  const dry = await f.run();
  let applies = 0;
  await assert.rejects(
    f.run({
      dryRun: false,
      expectedPlan: dry.planFingerprint,
      async query(operation, plan) {
        if (operation === "snapshot") return structuredClone(initial);
        if (operation === "apply") {
          applies++;
          return { status: "PUBLISHED" };
        }
        return validation(plan);
      },
    }),
    /state not verified/u,
  );
  assert.equal(applies, 1);
});

test("a reviewed PROD plan cannot be applied to a different project", async () => {
  const f = fixture();
  const first = await f.run({ target: "prod:abcdefghijklmnopqrst" });
  const second = await f.run({ target: "prod:bcdefghijklmnopqrstu" });
  assert.notEqual(first.planFingerprint, second.planFingerprint);
  await assert.rejects(
    f.run({
      target: "prod:bcdefghijklmnopqrstu",
      dryRun: false,
      expectedPlan: first.planFingerprint,
    }),
    /STALE_PLAN/u,
  );
  assert.ok(!f.calls.includes("apply"));
});

test("bank-only lane is explicit only for an identical registry", async () => {
  const f = fixture();
  await assert.rejects(
    f.run({
      manifest: release(revision),
      questions: [bankQuestion({ version: 2 })],
    }),
    /^Error: PUBLICATION_BANK_ONLY_REQUIRED$/u,
  );
  assert.ok(!f.calls.includes("apply"));
});

function existingUpdate(options) {
  return {
    ...options,
    existingModuleId: "test-module",
    manifest: release(revision, {
      ...semantic,
      lessons: semantic.lessons.map((lesson) => ({ ...lesson, version: 2 })),
    }),
    questions: [
      bankQuestion({ version: 2 }),
      bankQuestion({
        id: "future-draft",
        lessonId: "draft-lesson",
        status: "draft",
      }),
    ],
  };
}

test("explicit existing-module mixed update only changes scoped versions", async () => {
  const f = fixture();
  const next = existingUpdate(f.options);
  const dry = await f.run(next);
  assert.equal(dry.status, "DRY_RUN");
  assert.deepEqual(dry.updated, {
    lessons: ["test-lesson"],
    questions: ["test-question"],
  });
  assert.equal(
    Object.values(dry.inserted).reduce((a, b) => a + b),
    0,
  );
  assert.equal(dry.beforeContentDigest, initial.state.contentDigest);
  assert.equal(dry.beforeRevision, "2");
  assert.equal(dry.plannedRevision, "3");
  assert.doesNotMatch(JSON.stringify(dry), /correctAnswers|Tiếng Việt/u);
  await assert.rejects(
    f.run({ ...next, dryRun: false, expectedPlan: "0".repeat(64) }),
    /STALE_PLAN/u,
  );
  assert.equal(
    (await f.run({ ...next, dryRun: false, expectedPlan: dry.planFingerprint }))
      .status,
    "APPLIED",
  );
  assert.equal(f.state().questions.length, 1);
  assert.equal((await f.run(next)).status, "NO_CHANGE");
  assert.equal(f.calls.filter((call) => call === "apply").length, 1);
});

test("existing-module mode rejects new, missing, moved or non-increasing question rows", async () => {
  for (const [questions, reason] of [
    [
      [bankQuestion({ version: 2 }), bankQuestion({ id: "inserted" })],
      /UNSUPPORTED_BANK_UPDATE/u,
    ],
    [[], /MISSING_BANK_ROW/u],
    [
      [bankQuestion({ version: 2, lessonId: "other-lesson" })],
      /UNSUPPORTED_BANK_UPDATE/u,
    ],
    [
      [bankQuestion({ content: "changed without version" })],
      /UNSUPPORTED_BANK_UPDATE/u,
    ],
    [
      [bankQuestion({ version: 2, status: "archived" })],
      /UNSUPPORTED_BANK_UPDATE/u,
    ],
  ]) {
    const f = fixture();
    await assert.rejects(
      f.run({ ...existingUpdate(f.options), questions }),
      reason,
    );
    assert.deepEqual(f.calls, ["snapshot"]);
  }
});

test("existing-module mode rejects other registry changes and unknown module", async () => {
  const f = fixture();
  const next = existingUpdate(f.options);
  await assert.rejects(
    f.run({ ...next, manifest: f.options.manifest }),
    /UNSUPPORTED_REGISTRY_UPDATE/u,
  );
  await assert.rejects(
    f.run({ ...next, existingModuleId: "not-published" }),
    /EXISTING_MODULE_REQUIRED/u,
  );
  assert.deepEqual(f.calls, ["snapshot", "snapshot"]);
});

const canonicalBefore = {
  manifest: release(revision),
  questions: initial.questions,
};
const testParents = new Map([
  ["test-lesson", { moduleId: "test-module", domainId: "test-domain" }],
]);
function automatic(f, overrides = {}) {
  return publishAutomatically({
    ...f.options,
    previous: canonicalBefore,
    parents: testParents,
    ...overrides,
  });
}

test("automatic classifier uses one exact predecessor and existing planner for all three paths", async () => {
  const bank = {
    manifest: canonicalBefore.manifest,
    questions: [
      bankQuestion({ version: 2 }),
      bankQuestion({ id: "additional-question" }),
    ],
  };
  for (const [name, overrides, expectedRevision] of [
    ["module", () => ({}), "3"],
    ["bank", () => bank, "3"],
    ["existing-module", (f) => existingUpdate(f.options), "3"],
    [
      "existing-module",
      (f) => ({
        manifest: existingUpdate(f.options).manifest,
        questions: initial.questions,
      }),
      "2",
    ],
  ]) {
    const f = fixture();
    const opts = overrides(f);
    const plan = await automatic(f, opts);
    assert.equal(plan.lane, name);
    assert.equal(plan.status, "DRY_RUN");
    assert.equal(plan.plannedRevision, expectedRevision);
    assert.deepEqual(f.state(), initial);
    assert.doesNotMatch(JSON.stringify(plan), /correctAnswers|Tiếng Việt/u);
    const applied = await automatic(f, {
      ...opts,
      dryRun: false,
      expectedPlan: plan.planFingerprint,
    });
    assert.equal(applied.status, "APPLIED");
    assert.equal(f.state().state.questionBankRevision, expectedRevision);
    const replay = await automatic(f, opts);
    assert.equal(replay.lane, "no-change");
    assert.equal(replay.status, "NO_CHANGE");
    assert.equal(replay.beforeRevision, expectedRevision);
    assert.equal(f.calls.filter((call) => call === "apply").length, 1);
  }
});

test("automatic classifier fails closed on missing rows, stale fingerprints and same-module accumulated drift", async () => {
  const f = fixture();
  const next = existingUpdate(f.options);
  await assert.rejects(
    automatic(f, { ...next, questions: [] }),
    /MISSING_BANK_ROW/u,
  );
  await assert.rejects(
    automatic(f, {
      ...next,
      previous: {
        ...canonicalBefore,
        questions: [bankQuestion({ version: 2 })],
      },
      questions: [bankQuestion({ version: 3 })],
    }),
    /ACCUMULATED_TARGET_DRIFT/u,
  );
  const plan = await automatic(f, next);
  await assert.rejects(
    automatic(f, { ...next, dryRun: false, expectedPlan: "0".repeat(64) }),
    /STALE_PLAN/u,
  );
  assert.doesNotMatch(JSON.stringify(plan), /correctAnswers/u);
  assert.equal(f.calls.includes("apply"), false);
});

test("automatic classifier rejects multiple registry modules and mixed unrelated bank changes", async () => {
  const f = fixture();
  await assert.rejects(
    automatic(f, {
      questions: [
        bankQuestion({ version: 2 }),
        ...f.options.questions.slice(1),
      ],
    }),
    /UNRELATED_BANK_DRIFT/u,
  );
  const secondFixture = fixture("newbie-n03");
  const combined = release(revision, {
    ...semantic,
    modules: [
      ...f.options.manifest.modules,
      ...secondFixture.options.manifest.modules.filter(
        ({ id }) => id === "newbie-n03",
      ),
    ],
    lessons: [
      ...f.options.manifest.lessons,
      ...secondFixture.options.manifest.lessons.filter(
        ({ moduleId }) => moduleId === "newbie-n03",
      ),
    ],
    assessments: [
      ...f.options.manifest.assessments,
      ...secondFixture.options.manifest.assessments.filter(
        ({ lessonId, moduleId }) =>
          moduleId === "newbie-n03" || lessonId?.startsWith("newbie-n03-"),
      ),
    ],
  });
  await assert.rejects(
    automatic(f, {
      manifest: combined,
      questions: [
        ...f.options.questions,
        ...secondFixture.options.questions.slice(1, -1),
      ],
    }),
    /UNSUPPORTED_AUTOMATIC_DELTA/u,
  );
  const firstPlan = await f.run();
  await f.run({ dryRun: false, expectedPlan: firstPlan.planFingerprint });
  const prior = f.state();
  const pair = release(revision, {
    ...prior.manifest,
    lessons: prior.manifest.lessons.map((lesson) => ({
      ...lesson,
      version: ["test-lesson", "newbie-n02-lesson-1"].includes(lesson.id)
        ? lesson.version + 1
        : lesson.version,
    })),
  });
  await assert.rejects(
    automatic(f, {
      manifest: pair,
      questions: prior.questions,
      previous: {
        manifest: release(revision, prior.manifest),
        questions: prior.questions,
      },
    }),
    /UNSUPPORTED_AUTOMATIC_DELTA/u,
  );
  assert.equal(f.calls.filter((call) => call === "apply").length, 1);
});

test("automatic apply requires a reviewed fingerprint and remains DEV-only", async () => {
  const f = fixture();
  await assert.rejects(
    automatic(f, { target: "prod" }),
    /PUBLICATION_AUTOMATIC_DEV_ONLY/u,
  );
  await assert.rejects(
    automatic(f, { dryRun: false }),
    /PUBLICATION_AUTOMATIC_PLAN_REQUIRED/u,
  );
  assert.deepEqual(f.calls, []);
});
