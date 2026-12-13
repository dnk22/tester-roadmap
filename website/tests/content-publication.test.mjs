import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bankChangeSetSchema,
  createPublicationPlan,
  fingerprint,
  matchesPublishedPlan,
  publicationSnapshotSchema,
  verifyPublicationManifest,
} from "../scripts/content/publication-plan.ts";
import {
  bankQuestion,
  release,
  semantic,
} from "./fixtures/wc-int-01/publication-fixture.mjs";

const sourceRevision = "a".repeat(40);
const target = "local:6543/testerlab";
const request = { sourceRevision, target, initialize: false, questions: [] };
const initial = publicationSnapshotSchema.parse({
  state: null,
  fingerprint: "1".repeat(64),
  manifest: {
    schemaVersion: 1,
    domains: [],
    modules: [],
    lessons: [],
    assessments: [],
    practices: [],
  },
  questions: [],
});
const current = publicationSnapshotSchema.parse({
  state: {
    schemaVersion: 1,
    contentDigest: release(sourceRevision).contentDigest,
    sourceRevision,
    questionBankRevision: "9007199254740993",
  },
  manifest: semantic,
  questions: [bankQuestion()],
  fingerprint: "2".repeat(64),
});

test("publication initialization and replay bind complete proposed state, not just revision", () => {
  const plan = createPublicationPlan({
    ...request,
    initialize: true,
    current: initial,
    manifest: release(sourceRevision),
    questions: bankChangeSetSchema.parse([{ question: bankQuestion() }]),
  });
  assert.equal(plan.review.kind, "INITIALIZE");
  assert.equal(plan.review.after.questionBankRevision, "1");
  assert.equal(plan.review.expected, null);
  assert.ok(!JSON.stringify(plan.review).includes("Giải thích"));
  assert.ok(!JSON.stringify(plan.review).includes("correctAnswers"));
  assert.equal(
    matchesPublishedPlan({ ...current, state: plan.review.after }, plan.review),
    true,
  );
  assert.equal(
    matchesPublishedPlan(
      {
        ...current,
        state: plan.review.after,
        questions: [bankQuestion({ content: "different" })],
      },
      plan.review,
    ),
    false,
  );
  assert.throws(
    () =>
      createPublicationPlan({
        ...request,
        current: initial,
        manifest: release(sourceRevision),
      }),
    /explicit initialization/iu,
  );
  assert.throws(
    () => createPublicationPlan({ ...request, current, initialize: true }),
    /Cannot initialize/iu,
  );
});

test("bank plan preserves omitted rows and uses decimal bigint with exact review of cosmetic changes", () => {
  const next = bankQuestion({ content: "Updated wording" });
  const bank = bankChangeSetSchema.parse([
    { question: next, reviewedPresentation: true },
  ]);
  const plan = createPublicationPlan({ ...request, current, questions: bank });
  assert.equal(plan.review.kind, "BANK_ONLY");
  assert.equal(plan.review.after.questionBankRevision, "9007199254740994");
  assert.equal(plan.review.after.contentDigest, current.state.contentDigest);
  assert.equal(plan.review.after.sourceRevision, current.state.sourceRevision);
  assert.deepEqual(plan.review.affectedScopes, { lessons: 1, modules: 1 });
  assert.equal(plan.review.rows.length, 1);
  assert.equal(plan.review.rows[0].before, fingerprint(current.questions[0]));
  assert.equal(
    createPublicationPlan({ ...request, current }).effective.questions.length,
    1,
  );
  assert.equal(
    createPublicationPlan({ ...request, current }).review.kind,
    "CODE_ONLY",
  );
  assert.throws(
    () =>
      createPublicationPlan({
        ...request,
        current,
        questions: bankChangeSetSchema.parse([{ question: next }]),
      }),
    /reviewed classification/iu,
  );
  assert.throws(
    () =>
      createPublicationPlan({
        ...request,
        current,
        questions: bankChangeSetSchema.parse([
          {
            question: bankQuestion({ correctAnswers: ["second"] }),
            reviewedPresentation: true,
          },
        ]),
      }),
    /semantics changed/iu,
  );
  assert.throws(
    () =>
      createPublicationPlan({
        ...request,
        current: {
          ...current,
          state: {
            ...current.state,
            questionBankRevision: "9223372036854775807",
          },
        },
        questions: bank,
      }),
    /overflow/iu,
  );
});

test("complete manifest requires intentional retention and version on module membership swap", () => {
  const newLesson = { ...semantic.lessons[0], id: "second-lesson" };
  const changed = {
    ...semantic,
    lessons: [{ ...semantic.lessons[0], status: "archived" }, newLesson],
    assessments: [
      ...semantic.assessments,
      { ...semantic.assessments[0], lessonId: newLesson.id },
    ],
  };
  assert.throws(
    () =>
      createPublicationPlan({
        ...request,
        current,
        manifest: release(sourceRevision, {
          ...semantic,
          lessons: [newLesson],
        }),
      }),
    /Explicit archive/iu,
  );
  assert.throws(
    () =>
      createPublicationPlan({
        ...request,
        current,
        manifest: release(sourceRevision, changed),
      }),
    /Assessment membership/iu,
  );
  changed.assessments = changed.assessments.map((row) =>
    row.purpose === "MODULE_QUIZ" ? { ...row, version: 2 } : row,
  );
  assert.equal(
    createPublicationPlan({
      ...request,
      current,
      manifest: release(sourceRevision, changed),
    }).review.kind,
    "CONTENT_ONLY",
  );
});

test("invalid durable registry or incompatible local definition is rejected", () => {
  assert.throws(
    () =>
      createPublicationPlan({
        ...request,
        current: {
          ...current,
          state: { ...current.state, contentDigest: "f".repeat(64) },
        },
      }),
    /recorded digest/iu,
  );
  assert.throws(
    () =>
      verifyPublicationManifest(
        release(sourceRevision, {
          ...semantic,
          practices: [
            {
              id: "test-practice",
              moduleId: "test-module",
              lessonIds: ["test-lesson"],
              componentKey: "unsupported",
              engineVersion: 1,
              version: 1,
              assessmentMethod: "AUTOMATIC",
              config: {},
              status: "published",
            },
          ],
        }),
      ),
    /Invalid canonical practice/iu,
  );
  assert.throws(() =>
    bankChangeSetSchema.parse([
      {
        question: bankQuestion({
          translations: {
            en: {
              ...bankQuestion().translations.en,
              options: [
                { id: "first", content: "First" },
                { id: "third", content: "Third" },
              ],
            },
          },
        }),
      },
    ]),
  );
});

test("both released and archived identities must survive each release", () => {
  for (const status of ["published", "archived"]) {
    const prior = {
      ...semantic,
      lessons: semantic.lessons.map((lesson) => ({ ...lesson, status })),
    };
    const priorState = {
      ...current,
      manifest: prior,
      state: {
        ...current.state,
        contentDigest: release(sourceRevision, prior).contentDigest,
      },
    };
    const draft = {
      ...prior,
      lessons: prior.lessons.map((lesson) => ({ ...lesson, status: "draft" })),
    };
    assert.throws(
      () => verifyPublicationManifest(release(sourceRevision, draft)),
      /Draft rows are excluded/,
    );
    assert.throws(
      () =>
        createPublicationPlan({
          ...request,
          current: priorState,
          manifest: release(sourceRevision, draft),
        }),
      /Known lesson rows cannot return to draft/,
    );
    assert.throws(
      () =>
        createPublicationPlan({
          ...request,
          current: priorState,
          manifest: release(sourceRevision, { ...prior, lessons: [] }),
        }),
      /Explicit archive required/,
    );
  }
});
