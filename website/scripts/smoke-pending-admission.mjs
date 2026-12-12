import assert from "node:assert/strict";

export async function smokePendingAdmission(page) {
  const result = await page.evaluate(async () => {
    const dir = "/src/features/data-core/";
    const { UserDataDatabase } = await import(dir + "local/dataDatabase.ts");
    const { createPendingStore } = await import(dir + "sync/pendingStore.ts");
    const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
    const db = new UserDataDatabase();
    const owner = {
      userId: id(400),
      generation: id(401),
      isCurrent: () => true,
    };
    const different = {
      userId: id(402),
      generation: owner.generation,
      isCurrent: () => true,
    };
    const queue = createPendingStore(db, owner, () => 42);
    const bookmark = (n, on = true) => ({
      kind: "SET_BOOKMARK",
      input: {
        operationId: id(n),
        targetType: "LESSON",
        targetId: "demo-request-response",
        bookmarked: on,
      },
    });
    try {
      await db.open();
      await db.metadata.bulkPut([
        { key: "activeOwner", value: `account:${owner.userId}` },
        { key: "dataGeneration", value: owner.generation },
      ]);
      const first = await queue.enqueue(bookmark(500));
      const same = await queue.enqueue(bookmark(500));
      const conflict = await queue.enqueue(bookmark(500, false));
      const other = await createPendingStore(db, different).list();
      for (let i = 1; i < 100; i++) {
        if (!(await queue.enqueue(bookmark(500 + i))).ok)
          throw new Error("Queue rejected an in-budget operation");
      }
      const over = await queue.enqueue(bookmark(600));
      const list = await queue.list();
      await db.pendingOperations.clear();
      for (let i = 0; i < 16; i++) {
        const a = await queue.enqueue({
          kind: "SAVE_ARTIFACT",
          input: {
            operationId: id(700 + i),
            artifactId: id(800 + i),
            artifactType: "NOTE",
            practiceId: "demo-range-p1",
            title: "Fixture",
            content: { text: "x".repeat(260000) },
            schemaVersion: 1,
          },
        });
        if (!a.ok) throw new Error("In-budget byte fixture rejected");
      }
      const tooManyBytes = await queue.enqueue({
        kind: "SAVE_ARTIFACT",
        input: {
          operationId: id(716),
          artifactId: id(816),
          artifactType: "NOTE",
          practiceId: "demo-range-p1",
          title: "Fixture",
          content: { text: "x".repeat(260000) },
          schemaVersion: 1,
        },
      });
      await db.metadata.put({ key: "dataGeneration", value: id(999) });
      const stale = await queue.enqueue(bookmark(900));
      return {
        first,
        same,
        conflict,
        other,
        over,
        firstListed: list.ok && list.value[0].operationId,
        count: list.ok && list.value.length,
        tooManyBytes,
        stale,
      };
    } finally {
      await db.delete();
    }
  });
  assert.equal(result.first.ok && result.first.alreadyQueued, false);
  assert.equal(result.same.ok && result.same.alreadyQueued, true);
  assert.deepEqual(result.conflict, {
    ok: false,
    reason: "OPERATION_CONFLICT",
  });
  assert.deepEqual(result.other, { ok: false, reason: "CANCELLED" });
  assert.deepEqual(result.over, { ok: false, reason: "QUEUE_FULL" });
  assert.equal(result.count, 100);
  assert.equal(result.firstListed, "00000000-0000-4000-8000-000000000500");
  assert.deepEqual(result.tooManyBytes, { ok: false, reason: "QUEUE_FULL" });
  assert.deepEqual(result.stale, { ok: false, reason: "CANCELLED" });
  console.log(
    "Dexie pending admission: immutable duplicate, FIFO key, 100 / 4 MiB limits and owner fence passed.",
  );
}
