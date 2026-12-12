import assert from "node:assert/strict";

export async function smokePracticeStorage(page) {
  const result = await page.evaluate(async () => {
    const dir = "/src/features/data-core/";
    const { UserDataDatabase } = await import(dir + "local/dataDatabase.ts");
    const { createLocalPracticeRepository } = await import(
      dir + "practice/localPractice.ts"
    );
    const { createLocalBookmarksRepository, createLocalArtifactsRepository } =
      await import(dir + "practice/localCollections.ts");
    const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
    const owner = {
      ownerKey: `guest:${id(200)}`,
      generation: id(201),
      isCurrent: () => true,
    };
    const practiceId = "demo-range-p1";
    const start = "2026-12-11T13:00:00.000Z";
    let at = Date.parse(start);
    const db = new UserDataDatabase();
    try {
      await db.open();
      await db.metadata.bulkAdd([
        { key: "activeOwner", value: owner.ownerKey },
        { key: "dataGeneration", value: owner.generation },
      ]);
      const practice = createLocalPracticeRepository(
        db,
        owner,
        (value) =>
          value === practiceId
            ? { engineKey: "range-check", version: "1", minimum: 1, maximum: 5 }
            : undefined,
        () => ++at,
      );
      const bookmarks = createLocalBookmarksRepository(
        db,
        owner,
        () => true,
        () => at,
      );
      const artifacts = createLocalArtifactsRepository(
        db,
        owner,
        (value) => value === practiceId,
        () => ++at,
      );
      const open = await practice.openPractice({
        practiceId,
        operationId: id(202),
      });
      const save = (operationId, artifactId, title) =>
        artifacts.saveArtifact({
          operationId,
          artifactId,
          practiceId,
          artifactType: "NOTE",
          title,
          content: { text: "Demo only" },
          schemaVersion: 1,
        });
      const saved = await save(id(203), id(204), "Test note");
      await save(id(211), id(212), "Second note");
      const pageOne = await artifacts.getArtifacts({ practiceId, limit: 1 });
      const pageTwo =
        pageOne.ok &&
        (await artifacts.getArtifacts({
          practiceId,
          limit: 1,
          cursor: pageOne.value.nextCursor,
        }));
      const submit = (attemptId, submission) =>
        practice.submitPractice({
          attemptId,
          practiceId,
          practiceVersion: "1",
          startedAt: start,
          submission,
        });
      const failed = await submit(id(205), { kind: "RANGE", quantity: 0 });
      const pass = await submit(id(206), { kind: "RANGE", quantity: 5 });
      const self = await submit(id(207), {
        kind: "SELF_ASSESSMENT",
        confirmed: true,
      });
      const replay = await submit(id(205), { kind: "RANGE", quantity: 0 });
      const bookmarked = await bookmarks.setBookmark({
        operationId: id(208),
        targetType: "PRACTICE",
        targetId: practiceId,
        bookmarked: true,
      });
      await bookmarks.setBookmark({
        operationId: id(209),
        targetType: "LESSON",
        targetId: "demo-request-response",
        bookmarked: true,
      });
      const first = await bookmarks.getBookmarks({ limit: 1 });
      const next =
        first.ok &&
        (await bookmarks.getBookmarks({
          limit: 1,
          cursor: first.value.nextCursor,
        }));
      await bookmarks.setBookmark({
        operationId: id(210),
        targetType: "PRACTICE",
        targetId: practiceId,
        bookmarked: false,
      });
      const oldReplay = await bookmarks.setBookmark({
        operationId: id(208),
        targetType: "PRACTICE",
        targetId: practiceId,
        bookmarked: true,
      });
      const finalBookmarks = await bookmarks.getBookmarks({
        targetType: "PRACTICE",
      });
      const removed = await artifacts.deleteArtifact({
        operationId: id(213),
        artifactId: id(204),
      });
      const restored = await save(id(214), id(204), "Restored note");
      const staleDelete = await artifacts.deleteArtifact({
        operationId: id(213),
        artifactId: id(204),
      });
      const detail = await artifacts.getArtifactDetail(id(204));
      const totals = await db.guestActivityDaily.get("2026-12-11");
      await db.metadata.put({ key: "dataGeneration", value: id(299) });
      const fenced = await artifacts.getArtifactDetail(id(204));
      return {
        open,
        saved,
        pageOne,
        pageTwo,
        failed,
        pass,
        self,
        replay,
        bookmarked,
        first,
        next,
        oldReplay,
        finalBookmarks,
        removed,
        restored,
        staleDelete,
        detail,
        totals,
        fenced,
      };
    } finally {
      await db.delete();
    }
  });
  assert.equal(
    result.open.ok && result.open.value.completionStatus,
    "IN_PROGRESS",
  );
  assert.equal(result.saved.ok && result.saved.value.content.text, "Demo only");
  assert.equal(
    result.pageOne.ok && "content" in result.pageOne.value.items[0],
    false,
  );
  assert.equal(
    result.pageTwo.ok && result.pageTwo.value.items[0].title,
    "Test note",
  );
  assert.equal(
    result.failed.ok && result.failed.value.completionStatus,
    "COMPLETED",
  );
  assert.equal(
    result.failed.ok && result.failed.value.assessmentResult,
    "FAILED",
  );
  assert.equal(result.pass.ok && result.pass.value.assessmentResult, "PASSED");
  assert.equal(
    result.self.ok && result.self.value.assessmentResult,
    "SELF_ASSESSED",
  );
  assert.equal(result.self.ok && result.self.value.score, null);
  assert.equal(
    result.replay.ok && result.replay.value.status,
    "ALREADY_PROCESSED",
  );
  assert.equal(
    result.bookmarked.ok && result.bookmarked.value.bookmarked,
    true,
  );
  assert.equal(
    result.first.ok && result.first.value.items[0].targetType,
    "PRACTICE",
  );
  assert.equal(
    result.next.ok && result.next.value.items[0].targetType,
    "LESSON",
  );
  assert.equal(
    result.oldReplay.ok && result.oldReplay.value.status,
    "ALREADY_PROCESSED",
  );
  assert.deepEqual(result.finalBookmarks, {
    ok: true,
    value: { items: [], nextCursor: null },
  });
  assert.equal(result.removed.ok && result.removed.value.deleted, true);
  assert.equal(
    result.restored.ok && result.restored.value.title,
    "Restored note",
  );
  assert.equal(
    result.staleDelete.ok && result.staleDelete.value.status,
    "ALREADY_PROCESSED",
  );
  assert.equal(result.detail.ok && result.detail.value.title, "Restored note");
  assert.equal(result.totals.practiceSubmissions, 3);
  assert.deepEqual(result.fenced, { ok: false, reason: "CANCELLED" });
  console.log(
    "Dexie practice, artifact and bookmark cursors: assessment, receipt replay, owner fence and desired state passed.",
  );
}
