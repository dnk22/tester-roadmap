import assert from "node:assert/strict";
import { test } from "node:test";
import { importQuestionBank } from "../scripts/content/question-bank-import.mjs";
import {
  bankQuestion,
  release,
  semantic,
} from "./fixtures/wc-int-01/publication-fixture.mjs";

const sourceRevision = "a".repeat(40);
const initial = {
  state: {
    schemaVersion: 1,
    contentDigest: release(sourceRevision).contentDigest,
    sourceRevision,
    questionBankRevision: "1",
  },
  manifest: semantic,
  questions: [bankQuestion(), bankQuestion({ id: "question-left-alone" })],
  fingerprint: "2".repeat(64),
};

function fixture(overrides = {}) {
  let current = structuredClone(initial);
  const calls = [];
  const input = {
    dryRun: false,
    parents: new Map(
      semantic.lessons.map((l) => [
        l.id,
        {
          moduleId: l.moduleId,
          domainId: semantic.modules.find((m) => m.id === l.moduleId).domainId,
        },
      ]),
    ),
    questions: [bankQuestion({ version: 2, content: "New version" })],
    target: "local:54322/testerlab",
    sourceRevision,
    verifySource() {
      calls.push("source");
      return overrides.verifySource?.();
    },
    async query(operation, plan) {
      calls.push(operation);
      if (operation === "snapshot") return structuredClone(current);
      overrides[operation]?.();
      if (operation === "apply") {
        if (!overrides.withhold)
          current = {
            ...plan.effective,
            fingerprint: "3".repeat(64),
            state: plan.review.after,
          };
        return { status: "PUBLISHED" };
      }
      if (overrides.drift) current.fingerprint = "4".repeat(64);
    },
  };
  return {
    run: (over = {}) => importQuestionBank({ ...input, ...over }),
    calls,
    state: () => current,
  };
}

test("dry-run never applies, verifies unchanged snapshot and returns only counts", async () => {
  const f = fixture();
  const result = await f.run({ dryRun: true });
  assert.deepEqual(f.calls, ["snapshot", "dryRun", "snapshot"]);
  assert.equal(result.status, "DRY_RUN");
  assert.equal(result.revision, "1");
  assert.equal(result.plannedRevision, "2");
  assert.equal(result.updated, 1);
  assert.doesNotMatch(JSON.stringify(result), /New version|correctAnswers/u);
  assert.deepEqual(f.state(), initial);
});

test("apply verifies source, preserves absent questions, and repeat is a stable no-op", async () => {
  const f = fixture();
  const first = await f.run();
  assert.deepEqual(f.calls, [
    "snapshot",
    "dryRun",
    "source",
    "apply",
    "snapshot",
  ]);
  assert.equal(first.status, "APPLIED");
  assert.equal(f.state().questions.length, 2);
  assert.equal(
    f.state().questions.find(({ id }) => id === "question-left-alone")?.status,
    "published",
  );
  assert.equal(f.state().state.contentDigest, initial.state.contentDigest);
  const again = await f.run();
  assert.equal(again.status, "NO_CHANGE");
  assert.equal(again.revision, first.revision);
  assert.equal(again.unchanged, 1);
  assert.equal(f.calls.filter((x) => x === "apply").length, 1);
});

test("explicit archive, but not omission, changes published status", async () => {
  const f = fixture();
  const result = await f.run({
    questions: [bankQuestion({ status: "archived" })],
  });
  assert.equal(result.archived, 1);
  assert.equal(
    f.state().questions.filter((q) => q.status === "published").length,
    1,
  );
});

test("missing registry lesson, same-version edit and downgrade fail before apply", async () => {
  for (const [change, error] of [
    [{ lessonId: "missing-lesson" }, /absent from the target registry/u],
    [{ content: "Same version new wording" }, /reviewed classification/u],
  ]) {
    const f = fixture();
    await assert.rejects(f.run({ questions: [bankQuestion(change)] }), error);
    assert.deepEqual(f.calls, ["snapshot"]);
  }
  const f = fixture();
  await f.run();
  await assert.rejects(
    f.run({ questions: [bankQuestion()] }),
    /Decreasing question version/u,
  );
  assert.equal(f.calls.filter((x) => x === "apply").length, 1);
});

test("concurrent changes and rejected/uncertain apply cannot claim success or retry", async () => {
  await assert.rejects(
    fixture({ drift: true }).run({ dryRun: true }),
    /STALE_PLAN/u,
  );
  const stale = fixture({
    apply() {
      throw Error("PUBLICATION_STALE_PLAN");
    },
  });
  await assert.rejects(stale.run(), /STALE_PLAN/u);
  assert.equal(stale.calls.filter((x) => x === "apply").length, 1);
  assert.deepEqual(stale.state(), initial);
  const source = fixture({
    verifySource() {
      throw Error("stale source");
    },
  });
  await assert.rejects(source.run(), /stale source/u);
  assert.ok(!source.calls.includes("apply"));
  await assert.rejects(
    fixture({ withhold: true }).run(),
    /state not verified/u,
  );
});

test("a stale target lesson parent blocks before SQL dry-run", async () => {
  const f = fixture();
  await assert.rejects(
    f.run({
      parents: new Map([
        [bankQuestion().lessonId, { moduleId: "moved", domainId: "newbie" }],
      ]),
    }),
    /different parent/u,
  );
  assert.deepEqual(f.calls, ["snapshot"]);
});

test("valid drafts do not enter the plan even when their lesson is already deployed", async () => {
  const f = fixture();
  const published = bankQuestion({ id: "published-question" });
  const questions = [
    bankQuestion({ id: "draft-existing-lesson", status: "draft" }),
    bankQuestion({
      id: "draft-new-lesson",
      lessonId: "future-lesson",
      status: "draft",
    }),
    published,
  ];
  const dry = await f.run({ questions, dryRun: true });
  const positive = await fixture().run({
    questions: [published],
    dryRun: true,
  });
  assert.deepEqual(dry, positive);
  const result = await f.run({ questions, expectedPlan: dry.planFingerprint });
  assert.equal(result.inserted, 1);
  assert.deepEqual(
    f
      .state()
      .questions.map(({ id }) => id)
      .sort(),
    [...initial.questions, published].map(({ id }) => id).sort(),
  );
  const replay = await f.run({ questions });
  assert.equal(replay.status, "NO_CHANGE");
  assert.equal(replay.unchanged, 1);
});

test("draft-only imports are a no-op but cannot hide a released identity rollback", async () => {
  const f = fixture();
  const draft = bankQuestion({
    id: "new-draft",
    status: "draft",
    lessonId: "future-lesson",
  });
  assert.equal((await f.run({ questions: [draft] })).status, "NO_CHANGE");
  assert.deepEqual(f.state(), initial);
  assert.ok(!f.calls.includes("apply"));
  for (const status of ["published", "archived"]) {
    const target = fixture();
    target.state().questions[0].status = status;
    await assert.rejects(
      target.run({ questions: [bankQuestion({ status: "draft" })] }),
      /cannot return to draft/u,
    );
    assert.deepEqual(target.calls, ["snapshot"]);
  }
});

test("missing or inactive target ancestry cannot silently demote a published source", async () => {
  for (const scope of ["lessons", "modules", "domains"]) {
    for (const remove of [true, false]) {
      const f = fixture();
      const rows = f.state().manifest[scope];
      if (remove) rows.length = 0;
      else rows[0].status = "archived";
      await assert.rejects(
        f.run(),
        /absent from the target registry|different parent|invalid target publication ancestry/u,
      );
      assert.deepEqual(f.calls, ["snapshot"]);
    }
  }
});
