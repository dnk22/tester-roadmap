import assert from "node:assert/strict";
import { test } from "node:test";
import {
  managedN02Publication,
  managedPublicationSql,
  verifyManagedN02DryRun,
} from "../scripts/content/managed-publication-plan.ts";
import { fingerprint } from "../scripts/content/publication-plan.ts";
import {
  bankQuestion,
  release,
} from "./fixtures/wc-int-01/publication-fixture.mjs";
import { manifestDigest } from "../src/features/content/manifest/canonicalManifest.ts";

const revision = "a".repeat(40);
const target = "local:5432/postgres";
const published = "published";
const modules = ["newbie-n01", "newbie-n02"].map((id) => ({
  id,
  domainId: "newbie",
  status: published,
}));
const lessons = modules.flatMap(({ id }, index) =>
  Array.from({ length: index ? 4 : 6 }, (_, lesson) => ({
    id: id + "-test-" + (lesson + 1),
    moduleId: id,
    version: 1,
    status: published,
  })),
);
const assessments = [
  ...modules.map(({ id }) => ({
    purpose: "MODULE_QUIZ",
    moduleId: id,
    questionCount: 10,
    version: 1,
  })),
  ...lessons.map(({ id }) => ({
    purpose: "LESSON_QUIZ",
    lessonId: id,
    questionCount: 10,
    version: 1,
  })),
];
const semantic = {
  schemaVersion: 1,
  domains: [{ id: "newbie", status: published }],
  modules,
  lessons,
  assessments,
  practices: [],
};
const manifest = release(revision, semantic);
const prior = {
  ...semantic,
  modules: modules.slice(0, 1),
  lessons: lessons.slice(0, 6),
  assessments: assessments.filter((row) =>
    (row.moduleId ?? row.lessonId).startsWith("newbie-n01"),
  ),
};
const questions = lessons.flatMap(({ id }, index) =>
  Array.from({ length: index < 6 ? 13 : 11 }, (_, question) =>
    bankQuestion({ id: id + "-q" + (question + 1), lessonId: id }),
  ),
);
const current = {
  fingerprint: "c".repeat(64),
  manifest: prior,
  questions: questions.slice(0, 78),
  state: {
    schemaVersion: 1,
    sourceRevision: "d".repeat(40),
    contentDigest: manifestDigest(prior),
    questionBankRevision: "2",
  },
};

function plan(input = {}) {
  return managedN02Publication(
    target,
    revision,
    input.manifest ?? manifest,
    input.current ?? current,
    input.questions ?? questions,
  );
}

test("N02 coordinated plan has exactly 54 additions and preserves prior bank", () => {
  const p = plan();
  assert.equal(p.review.kind, "COORDINATED");
  assert.equal(p.review.rows.length, 54);
  assert.ok(p.review.rows.every(({ action }) => action === "INSERT"));
  assert.equal(p.review.after.questionBankRevision, "3");
  assert.equal(p.effective.questions.length, 122);
  for (const q of current.questions)
    assert.deepEqual(
      p.effective.questions.find(({ id }) => id === q.id),
      q,
    );
  assert.match(
    managedPublicationSql("dry-run", p),
    /read only;[\s\S]*private\.publication_dry_run_v2/u,
  );
  assert.match(
    managedPublicationSql("apply", p),
    /read write;[\s\S]*private\.publication_apply_v2/u,
  );
});

test("an exact replay is a no-op; unsanctioned deltas and partial N02 are refused", () => {
  const p = plan();
  const active = {
    ...current,
    manifest: p.effective.manifest,
    questions: p.effective.questions,
    state: p.review.after,
  };
  assert.equal(plan({ current: active }).review.kind, "CODE_ONLY");
  assert.throws(
    () => plan({ questions: questions.slice(0, -1) }),
    /SOURCE_SCOPE/,
  );
  assert.throws(
    () =>
      plan({
        current: {
          ...current,
          questions: [...current.questions, p.changeSet[0].question],
        },
      }),
    /INCOMPLETE_DELTA/,
  );
  const extra = {
    ...manifest,
    domains: manifest.domains.map((row) => ({ ...row, status: "archived" })),
  };
  extra.contentDigest = manifestDigest(extra);
  assert.throws(() => plan({ manifest: extra }));
});

test("apply preparation requires exact reviewed server receipt and coverage", () => {
  const p = plan();
  const id = fingerprint(p.review);
  const validation = {
    checkedQuestions: 122,
    publishedLessons: 10,
    publishedModules: 2,
    maxLessonBytes: 2048,
    maxModuleBytes: 4096,
  };
  const result = { reviewFingerprint: id, validation };
  verifyManagedN02DryRun(result, p, id);
  assert.throws(
    () => verifyManagedN02DryRun(result, p, "b".repeat(64)),
    /FINGERPRINT/,
  );
  assert.throws(
    () =>
      verifyManagedN02DryRun(
        { ...result, validation: { ...validation, checkedQuestions: 78 } },
        p,
        id,
      ),
    /DRY_RUN_MISMATCH/,
  );
  assert.throws(
    () =>
      verifyManagedN02DryRun(
        { ...result, validation: { ...validation, maxModuleBytes: 2_097_153 } },
        p,
        id,
      ),
    /DRY_RUN_MISMATCH/,
  );
});
