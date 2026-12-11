import assert from "node:assert/strict";

// Runs against real Dexie/IndexedDB in a fresh Chromium context, not a fake DB.
export async function smokeLearningStorage(page) {
  const result = await page.evaluate(async () => {
    const modulePath = "/src/features/data-core/";
    const { UserDataDatabase } = await import(
      modulePath + "local/dataDatabase.ts"
    );
    const { createLocalLearningRepository } = await import(
      modulePath + "learning/localLearning.ts"
    );
    const { migrateLegacyGuest } = await import(
      modulePath + "learning/legacyMigration.ts"
    );
    const guestId = "00000000-0000-4000-8000-000000000001";
    const generation = "00000000-0000-4000-8000-000000000002";
    const lesson = "demo-request-response";
    const another = "demo-markdown";
    const at = "2026-12-11T13:00:00.000Z";
    let current = true;
    const owner = {
      ownerKey: `guest:${guestId}`,
      generation,
      isCurrent: () => current,
    };
    const catalog = {
      isLesson: (id) => [lesson, another].includes(id),
      isPractice: () => false,
      getQuestion: () => undefined,
    };
    const db = new UserDataDatabase();
    try {
      await db.open();
      await db.metadata.bulkAdd([
        { key: "activeOwner", value: owner.ownerKey },
        { key: "dataGeneration", value: generation },
      ]);
      let now = Date.parse(at);
      const repo = createLocalLearningRepository(
        db,
        owner,
        catalog.isLesson,
        () => now,
      );
      const before = await repo.getLessonStatusMap();
      let source = JSON.stringify({
        schemaVersion: 1,
        guestId,
        events: [
          {
            eventId: "00000000-0000-4000-8000-000000000010",
            id: lesson,
            kind: "lesson-completed",
            at,
          },
        ],
      });
      let removeFails = true;
      const legacy = {
        getItem: () => source,
        removeItem: () => {
          if (removeFails) throw new Error("interrupted after database commit");
          source = null;
        },
      };
      const exclusive = (work) => work();
      const interrupted = await migrateLegacyGuest(
        db,
        owner,
        catalog,
        legacy,
        exclusive,
      );
      const evidence = await db.legacyMigrationEvidence.count();
      await db.metadata.update("dataGeneration", {
        value: "cross-tab-rollover",
      });
      const oldOwner = await repo.getLessonStatusMap();
      await db.metadata.update("dataGeneration", { value: generation });
      removeFails = false;
      const newSource = source;
      source = JSON.stringify({ schemaVersion: 1, guestId, events: [] });
      const changed = await migrateLegacyGuest(
        db,
        owner,
        catalog,
        legacy,
        exclusive,
      );
      const changedPreserved = source !== null;
      source = newSource;
      const resumed = await migrateLegacyGuest(
        db,
        owner,
        catalog,
        legacy,
        exclusive,
      );
      const after = await repo.getLessonStatusMap();

      now += 750;
      const id = "00000000-0000-4000-8000-000000000011";
      const first = await repo.openLesson({
        lessonId: another,
        operationId: id,
      });
      const replay = await repo.openLesson({
        lessonId: another,
        operationId: id,
      });
      const conflict = await repo.openLesson({
        lessonId: lesson,
        operationId: id,
      });
      const receipts = await db.guestOperationReceipts.count();
      current = false;
      const fenced = await repo.openLesson({
        lessonId: another,
        operationId: crypto.randomUUID(),
      });

      return {
        before,
        after,
        first,
        replay,
        conflict,
        receipts,
        fenced,
        interrupted,
        evidence,
        resumed,
        changed,
        changedPreserved,
        oldOwner,
        sourceCleared: source === null,
      };
    } finally {
      await db.delete();
    }
  });
  assert.deepEqual(result.before, { ok: true, value: {} });
  assert.deepEqual(result.after, {
    ok: true,
    value: { "demo-request-response": "IN_PROGRESS" },
  });
  assert.equal(result.interrupted, "STORAGE_FAILED");
  assert.equal(result.changed, "SOURCE_CHANGED");
  assert.equal(result.changedPreserved, true);
  assert.equal(result.resumed, "MIGRATED");
  assert.equal(result.sourceCleared, true);
  assert.equal(result.evidence, 1);
  assert.equal(result.first.ok && result.first.value.status, "IN_PROGRESS");
  assert.equal(
    result.replay.ok && result.replay.value.status,
    "ALREADY_PROCESSED",
  );
  assert.deepEqual(result.conflict, {
    ok: false,
    reason: "OPERATION_CONFLICT",
  });
  assert.deepEqual(result.fenced, { ok: false, reason: "CANCELLED" });
  assert.deepEqual(result.oldOwner, { ok: false, reason: "CANCELLED" });
  assert.equal(result.receipts, 1);
  console.log(
    "Dexie learning: legacy recovery, changed source preserved, idempotent open and owner fence passed.",
  );
}
