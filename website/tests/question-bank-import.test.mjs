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
