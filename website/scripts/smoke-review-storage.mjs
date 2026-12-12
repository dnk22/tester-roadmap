import assert from "node:assert/strict";

export async function smokeReviewStorage(page) {
  const result = await page.evaluate(async () => {
    const modulePath = "/src/features/data-core/";
    const { UserDataDatabase } = await import(
      modulePath + "local/dataDatabase.ts"
    );
    const { createLocalReviewRepository } = await import(
      modulePath + "review/localReview.ts"
    );
    const guestId = "00000000-0000-4000-8000-000000000101";
    const generation = "00000000-0000-4000-8000-000000000102";
    const owner = {
      ownerKey: `guest:${guestId}`,
      generation,
      isCurrent: () => true,
    };
    const db = new UserDataDatabase();
    try {
      await db.open();
      await db.metadata.bulkAdd([
        { key: "activeOwner", value: owner.ownerKey },
        { key: "dataGeneration", value: generation },
      ]);
      const questions = ["a", "b", "c"].map((id) => ({
        id,
        type: "single-choice",
        optionIds: ["wrong", "correct"],
        correctAnswerIds: ["correct"],
      }));
      const catalog = (scope, id) =>
        scope === "PHASE" || id === "demo-two"
          ? { version: "1", questions: questions.slice(0, 2) }
          : { version: "1", questions };
      let at = Date.parse("2026-12-11T13:00:00.000Z");
      const repo = createLocalReviewRepository(db, owner, catalog, () => ++at);
      const submit = (id, scopeType, scopeId, values) =>
        repo.submitQuiz({
          attemptId: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
          scopeType,
          scopeId,
          quizMode: "ALL",
          assessmentVersion: "1",
          startedAt: "2026-12-11T12:59:00.000Z",
          answers: values.map(([questionId, choice]) => ({
            questionId,
            selectedAnswerIds: [choice],
          })),
        });
      const rightWrong = [
        ["a", "correct"],
        ["b", "wrong"],
      ];
      const first = await submit(103, "LESSON", "demo-two", rightWrong);
      const replay = await submit(
        103,
        "LESSON",
        "demo-two",
        [...rightWrong].reverse(),
      );
      const zero = await submit(104, "LESSON", "demo-two", [
        ["a", "wrong"],
        ["b", "wrong"],
      ]);
      const odd = await submit(105, "LESSON", "demo-three", [
        ...rightWrong,
        ["c", "wrong"],
      ]);
      const standalone = await submit(106, "PHASE", "phase-01", rightWrong);
      const stats = await repo.getQuestionProgress(["b", "a"]);
      const daily = await db.guestActivityDaily.get("2026-12-11");
      return { first, replay, zero, odd, standalone, stats, daily };
    } finally {
      await db.delete();
    }
  });
  assert.equal(result.first.ok && result.first.value.passed, true);
  assert.equal(result.first.ok && result.first.value.score, 50);
  assert.equal(
    result.replay.ok && result.replay.value.status,
    "ALREADY_PROCESSED",
  );
  assert.equal(result.zero.ok && result.zero.value.passed, false);
  assert.equal(
    result.zero.ok && result.zero.value.lessonProgress.status,
    "COMPLETED",
  );
  assert.equal(result.odd.ok && result.odd.value.passed, false);
  assert.equal(result.odd.ok && result.odd.value.lessonProgress, null);
  assert.equal(result.standalone.ok && result.standalone.value.passed, null);
  assert.equal(
    result.standalone.ok && result.standalone.value.lessonProgress,
    null,
  );
  assert.equal(
    result.stats.ok &&
      result.stats.value.find((row) => row.questionId === "a")?.attemptCount,
    4,
  );
  assert.deepEqual(result.daily, {
    activityDate: "2026-12-11",
    quizSubmissions: 4,
    lessonsCompleted: 1,
    questionsAnswered: 9,
    practiceSubmissions: 0,
  });
  console.log(
    "Dexie quiz: grade, 50%/odd/zero, no downgrade, receipt replay and question stats passed.",
  );
}
