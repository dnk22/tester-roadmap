import assert from "node:assert/strict";

export async function smokeHistoryStorage(page) {
  const r = await page.evaluate(async () => {
    const dir = "/src/features/data-core/";
    const { UserDataDatabase } = await import(dir + "local/dataDatabase.ts");
    const { createLocalHistoryRepository } = await import(
      dir + "history/localHistory.ts"
    );
    const { createLocalReviewRepository } = await import(
      dir + "review/localReview.ts"
    );
    const { createLocalPracticeRepository } = await import(
      dir + "practice/localPractice.ts"
    );
    const { createLocalArtifactsRepository, createLocalBookmarksRepository } =
      await import(dir + "practice/localCollections.ts");
    const db = new UserDataDatabase();
    const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
    const owner = {
      ownerKey: `guest:${id(950)}`,
      generation: id(951),
      isCurrent: () => true,
    };
    const lesson = "demo-request-response",
      practice = "demo-range-p1",
      question = "demo-request-q1";
    const scope = { scopeType: "LESSON", scopeId: lesson };
    const clock = Date.parse("2026-12-11T13:02:01.500Z");
    try {
      await db.open();
      await db.metadata.bulkPut([
        { key: "activeOwner", value: owner.ownerKey },
        { key: "dataGeneration", value: owner.generation },
      ]);
      const history = createLocalHistoryRepository(
        db,
        owner,
        (key) => key === lesson,
      );
      const quizzes = createLocalReviewRepository(
        db,
        owner,
        () => ({
          version: "1",
          questions: [
            {
              id: question,
              type: "single-choice",
              optionIds: ["compare-body", "status-only"],
              correctAnswerIds: ["compare-body"],
            },
          ],
        }),
        () => clock,
      );
      const practiceRepo = createLocalPracticeRepository(
        db,
        owner,
        (key) =>
          key === practice
            ? { engineKey: "range-check", version: "1", minimum: 1, maximum: 5 }
            : undefined,
        () => clock,
      );
      const bookmarks = createLocalBookmarksRepository(
        db,
        owner,
        () => true,
        () => clock,
      );
      const artifacts = createLocalArtifactsRepository(
        db,
        owner,
        () => true,
        () => clock,
      );
      const quiz = (attemptId, option) =>
        quizzes.submitQuiz({
          attemptId,
          ...scope,
          quizMode: "ALL",
          assessmentVersion: "1",
          startedAt: "2026-12-11T13:00:00Z",
          answers: [{ questionId: question, selectedAnswerIds: [option] }],
        });
      const write1 = await quiz(id(952), "compare-body");
      const write2 = await quiz(id(953), "status-only");
      await practiceRepo.submitPractice({
        attemptId: id(954),
        practiceId: practice,
        practiceVersion: "1",
        startedAt: "2026-12-11T13:00:00Z",
        submission: { kind: "RANGE", quantity: 5 },
      });
      await bookmarks.setBookmark({
        operationId: id(955),
        targetType: "LESSON",
        targetId: lesson,
        bookmarked: true,
      });
      await artifacts.saveArtifact({
        operationId: id(956),
        artifactId: id(957),
        practiceId: practice,
        artifactType: "NOTE",
        title: "Demo",
        content: { text: "not for activity timeline" },
        schemaVersion: 1,
      });
      const first = await history.getQuizHistory({ scope, limit: 1 });
      const second = first.ok
        ? await history.getQuizHistory({
            scope,
            limit: 1,
            cursor: first.value.nextCursor,
          })
        : first;
      const unscoped = first.ok
        ? await history.getQuizHistory({
            limit: 1,
            cursor: first.value.nextCursor,
          })
        : first;
      const detail = await history.getQuizAttemptDetail(id(953));
      await db.guestQuizAttempts.delete(id(952)); // simulate existing retention having pruned this attempt
      const pruned = await history.getQuizAttemptDetail(id(952));
      const progress = await history.getProgressSummary();
      const scoped = await history.getProgressSummary({
        scopeType: "PHASE",
        scopeId: "phase-01",
      });
      const day = await history.getDailyActivity("2026-12-11", "2026-12-11");
      const recent = await history.getRecentActivity();
      const cap = await history.getRecentActivity(3);
      const practiceHistory = await history.getPracticeHistory({
        practiceId: practice,
        limit: 1,
      });
      const before = await db.guestOperationReceipts.count();
      await db.metadata.put({ key: "dataGeneration", value: id(999) });
      const stale = await history.getRecentActivity();
      return {
        write1,
        write2,
        first,
        second,
        unscoped,
        detail,
        pruned,
        progress,
        scoped,
        day,
        recent,
        cap,
        practiceHistory,
        before,
        stale,
      };
    } finally {
      await db.delete();
    }
  });
  assert.equal(r.write1.ok && r.write1.value.passed, true);
  assert.equal(r.write2.ok && r.write2.value.passed, false);
  assert.equal(
    r.first.ok && r.first.value.items[0].id,
    "00000000-0000-4000-8000-000000000953",
  );
  assert.equal(
    r.second.ok && r.second.value.items[0].id,
    "00000000-0000-4000-8000-000000000952",
  );
  assert.deepEqual(r.unscoped, { ok: false, reason: "VALIDATION_ERROR" });
  assert.equal(r.detail.ok && r.detail.value.answers[0].isCorrect, false);
  assert.deepEqual(r.pruned, { ok: false, reason: "NOT_FOUND" });
  assert.equal(r.progress.ok && r.progress.value.quizSubmissions, 2);
  assert.equal(r.progress.ok && r.progress.value.completedLessons, 0);
  assert.equal(r.progress.ok && r.progress.value.learnPercentage, null);
  assert.equal(r.scoped.ok && r.scoped.value.quizSubmissions, null);
  assert.equal(r.day.ok && r.day.value[0].quizSubmissions, 2);
  assert.equal(r.day.ok && r.day.value[0].practiceSubmissions, 1);
  assert.equal(r.recent.ok && r.recent.value.length, 5);
  assert.equal(
    r.recent.ok && r.recent.value.some((item) => "content" in item.summary),
    false,
  );
  assert.equal(r.cap.ok && r.cap.value.length, 3);
  assert.equal(
    r.practiceHistory.ok && "resultSummary" in r.practiceHistory.value.items[0],
    false,
  );
  assert.equal(r.before, 5);
  assert.deepEqual(r.stale, { ok: false, reason: "CANCELLED" });
  console.log(
    "IndexedDB history: cursor, read-only detail, pruning-independent UTC totals, bounded timeline and owner fence passed.",
  );
}
