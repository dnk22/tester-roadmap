import assert from "node:assert/strict";

export async function smokeAccountSync(page) {
  const evidence = await page.evaluate(async () => {
    const dir = "/src/features/data-core/";
    const { UserDataDatabase } = await import(dir + "local/dataDatabase.ts");
    const { createPendingStore } = await import(dir + "sync/pendingStore.ts");
    const { createPendingWorker, tryBrowserQueueLock } = await import(
      dir + "sync/pendingWorker.ts"
    );
    const { createAccountCache } = await import(dir + "sync/accountCache.ts");
    const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
    const db = new UserDataDatabase();
    let bound = true;
    const owner = {
      userId: id(900),
      generation: id(901),
      isCurrent: () => bound,
    };
    let clock = 1_000;
    let online = false;
    let sendCount = 0;
    let phase = "timeout";
    const sent = [];
    let signalDispatch;
    const firstDispatch = new Promise((resolve) => {
      signalDispatch = resolve;
    });
    const acked = [];
    const queue = createPendingStore(db, owner, () => clock);
    const cache = createAccountCache(db, owner, () => clock);
    const school = { family: "lesson-status-map" };
    const question = {
      family: "question-progress",
      questionIds: ["demo-request-q1"],
    };
    const savedQuestion = {
      items: [
        {
          questionId: "demo-request-q1",
          lastQuestionVersion: "1",
          lastResult: "CORRECT",
          attemptCount: 1,
          correctCount: 1,
          incorrectCount: 0,
          firstAnsweredAt: "2026-12-11T13:00:00Z",
          lastAnsweredAt: "2026-12-11T13:00:00Z",
          updatedAt: "2026-12-11T13:00:00Z",
          privateFixture: "not a cache field",
        },
      ],
    };
    const worker = createPendingWorker(db, owner, {
      now: () => clock,
      online: () => online,
      requestTimeoutMs: 60,
      exclusive: tryBrowserQueueLock,
      confirmed: (request) => acked.push(request.kind),
      async send(request, signal) {
        sendCount++;
        sent.push(request.input.operationId ?? request.input.attemptId);
        if (phase === "timeout") {
          signalDispatch();
          return new Promise((resolve) =>
            signal.addEventListener(
              "abort",
              () => resolve({ ok: false, reason: "NETWORK_ERROR" }),
              { once: true },
            ),
          );
        }
        if (request.kind === "SET_BOOKMARK" && phase === "rate")
          return {
            ok: false,
            reason: "RATE_LIMITED",
            retryAfterAt: clock + 60_000,
          };
        if (phase === "stale") {
          await db.metadata.put({ key: "dataGeneration", value: id(999) });
          bound = false;
        }
        return { ok: true };
      },
    });
    try {
      await db.open();
      await db.metadata.bulkPut([
        { key: "activeOwner", value: `account:${owner.userId}` },
        { key: "dataGeneration", value: owner.generation },
      ]);
      const seed = await cache.save(
        school,
        { "demo-request-response": "IN_PROGRESS" },
        clock,
        () => true,
      );
      await cache.save(question, savedQuestion, clock, () => true);
      const projected = await cache.read(question);
      await queue.enqueue({
        kind: "OPEN_LESSON",
        input: { operationId: id(902), lessonId: "demo-request-response" },
      });
      await queue.enqueue({
        kind: "SET_BOOKMARK",
        input: {
          operationId: id(903),
          targetType: "LESSON",
          targetId: "demo-request-response",
          bookmarked: true,
        },
      });
      const offline = await worker.drain();
      const startsOffline = sendCount;
      const offlineHead = (await queue.list()).value[0];
      online = true;
      const ongoing = worker.drain();
      await firstDispatch;
      const concurrent = await worker.drain();
      const delayed = await ongoing;
      const afterTimeout = (await queue.list()).value[0];
      clock = delayed.nextRetryAt;
      phase = "rate";
      const waited = await worker.drain();
      const afterAckSchool = await cache.read(school);
      const afterAckQuestion = await cache.read(question);
      const held = await worker.drain();
      const sendsBeforeWindow = sendCount;
      clock = waited.nextRetryAt;
      await db.pendingOperations.update(id(903), {
        status: "SYNCING",
        retryCount: 2,
        updatedAt: clock,
      });
      const recovered = await worker.drain();
      clock = recovered.nextRetryAt;
      const failed = await worker.drain();
      const lastFailed = (await queue.list()).value[0];
      const early = await worker.retryFailed(id(903));
      clock = lastFailed.nextRetryAt;
      const retry = await worker.retryFailed(id(903));
      phase = "success";
      const finished = await worker.drain();
      const empty = await queue.list();

      const touched = await cache.save(
        school,
        { "demo-request-response": "COMPLETED" },
        clock,
        () => true,
      );
      const fetchedAt = clock;
      clock += 300_000;
      const stale = await cache.read(school);
      clock = fetchedAt + 24 * 60 * 60_000;
      const expired = await cache.read(school);
      const large = Object.fromEntries(
        Array.from({ length: 18_000 }, (_, n) => [
          "fixture-" + String(n).padStart(5, "0") + "x".repeat(105),
          "IN_PROGRESS",
        ]),
      );
      const savedBig = await cache.save(school, large, clock, () => true);
      clock++;
      const nextBig = await cache.save(
        { family: "bootstrap" },
        {
          lessonStatusMap: large,
          lastAccessedLessonId: null,
          updatedAt: "2026-12-11T13:00:00Z",
          summary: {
            completedLessons: 0,
            answeredQuestions: 0,
            completedPractices: 0,
            correctAnswers: 0,
            totalAnswers: 0,
          },
        },
        clock,
        () => true,
      );
      const oldEvicted = await cache.read(school);
      const obsoleteWrite = await cache.save(
        school,
        { "demo-request-response": "IN_PROGRESS" },
        clock,
        () => false,
      );
      const { QueryClient, onlineManager } =
        await import("/query-core/index.js");
      onlineManager.setOnline(true);
      const { createScopedAccountReads } = await import(
        dir + "sync/scopedAccountReads.ts"
      );
      const l1 = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      const scoped = createScopedAccountReads(db, owner, l1);
      let l1Calls = 0;
      const l1Fetch = async () => {
        l1Calls++;
        return { ok: true, value: { "demo-request-response": "COMPLETED" } };
      };
      const bounded = async (stage, operation) => {
        let timer;
        try {
          return await Promise.race([
            operation,
            new Promise((_resolve, reject) => {
              timer = setTimeout(
                () => reject(new Error(stage + " timed out")),
                4_000,
              );
            }),
          ]);
        } finally {
          clearTimeout(timer);
        }
      };
      const freshResult = await bounded(
        "fresh L1",
        scoped.load(school, l1Fetch),
      );
      const repeatResult = await bounded(
        "repeat L1",
        scoped.load(school, l1Fetch),
      );
      const blockedScope = { family: "phase-progress", phaseId: "phase-01" };
      let notifyLate, releaseLate;
      const reached = new Promise((finish) => {
        notifyLate = finish;
      });
      const release = new Promise((finish) => {
        releaseLate = finish;
      });
      const late = await Promise.resolve().then(() => {
        const pending = scoped.load(blockedScope, async () => {
          notifyLate();
          await release;
          return { ok: false, reason: "NETWORK_ERROR" };
        });
        return { pending };
      });
      await bounded(
        "late L1 start",
        Promise.race([
          reached,
          late.pending.then((early) => {
            throw new Error("Early query result: " + JSON.stringify(early));
          }),
        ]),
      );
      await bounded(
        "invalidate L1",
        scoped.invalidate(["phase-progress"], ["phase-progress"]),
      );
      releaseLate();
      const lateResult = await late.pending;
      scoped.dispose();
      await queue.enqueue({
        kind: "OPEN_LESSON",
        input: { operationId: id(904), lessonId: "demo-request-response" },
      });
      phase = "stale";
      const superseded = await worker.drain();
      const rowPreserved = await db.pendingOperations.get(id(904));
      const scopedRead = await cache.read(school);
      return {
        seed,
        projected,
        offline,
        startsOffline,
        offlineHead,
        retry,
        concurrent,
        delayed,
        afterTimeout,
        waited,
        afterAckSchool,
        afterAckQuestion,
        held,
        sendsBeforeWindow,
        recovered,
        failed,
        lastFailed,
        early,
        finished,
        empty,
        touched,
        fetchedAt,
        stale,
        expired,
        savedBig,
        nextBig,
        oldEvicted,
        obsoleteWrite,
        l1Calls,
        freshResult,
        repeatResult,
        lateResult,
        superseded,
        rowPreserved,
        scopedRead,
        acked,
        sent,
      };
    } finally {
      await db.delete();
    }
  });
  assert.equal(evidence.seed.ok && evidence.seed.value, true);
  assert.equal(
    evidence.projected.ok &&
      "privateFixture" in evidence.projected.value.value.items[0],
    false,
  );
  assert.equal(evidence.offline.status, "OFFLINE");
  assert.equal(evidence.startsOffline, 0);
  assert.equal(evidence.offlineHead.retryCount, 0);
  assert.equal(evidence.concurrent.status, "BUSY");
  assert.equal(evidence.delayed.nextRetryAt, 3000);
  assert.equal(evidence.afterTimeout.retryCount, 1);
  assert.equal(evidence.waited.confirmed, 1);
  assert.equal(evidence.waited.nextRetryAt, 63_000);
  assert.deepEqual(evidence.afterAckSchool, { ok: true, value: null });
  assert.equal(
    evidence.afterAckQuestion.ok &&
      evidence.afterAckQuestion.value.value.items.length,
    1,
  );
  assert.equal(evidence.held.status, "WAITING");
  assert.equal(evidence.sendsBeforeWindow, 3);
  assert.equal(evidence.recovered.nextRetryAt, 78_000);
  assert.equal(evidence.failed.status, "FAILED");
  assert.equal(evidence.lastFailed.retryCount, 3);
  assert.equal(evidence.lastFailed.nextRetryAt, 138_000);
  assert.equal(evidence.early, false);
  assert.equal(evidence.retry, true);
  assert.equal(evidence.finished.status, "EMPTY");
  assert.equal(evidence.empty.ok && evidence.empty.value.length, 0);
  assert.equal(evidence.touched.ok && evidence.touched.value, true);
  assert.equal(evidence.stale.ok && evidence.stale.value.stale, true);
  assert.equal(
    evidence.stale.ok && evidence.stale.value.updatedAt,
    evidence.fetchedAt,
  );
  assert.deepEqual(evidence.expired, { ok: true, value: null });
  assert.equal(evidence.savedBig.ok && evidence.savedBig.value, true);
  assert.equal(evidence.nextBig.ok && evidence.nextBig.value, true);
  assert.deepEqual(evidence.oldEvicted, { ok: true, value: null });
  assert.deepEqual(evidence.obsoleteWrite, { ok: false, reason: "CANCELLED" });
  assert.deepEqual(evidence.freshResult, {
    ok: true,
    value: { "demo-request-response": "COMPLETED" },
  });
  assert.deepEqual(evidence.repeatResult, evidence.freshResult);
  assert.equal(evidence.l1Calls, 1);
  assert.deepEqual(evidence.lateResult, { ok: false, reason: "CANCELLED" });

  assert.equal(evidence.superseded.status, "STOPPED");
  assert.equal(evidence.rowPreserved.status, "SYNCING");
  assert.deepEqual(evidence.scopedRead, { ok: false, reason: "CANCELLED" });
  assert.deepEqual(evidence.acked, ["OPEN_LESSON", "SET_BOOKMARK"]);
  assert.equal(evidence.sent[0], evidence.sent[1]);
  assert.equal(evidence.sent[2], evidence.sent[3]);
  assert.equal(evidence.sent[3], evidence.sent[4]);
  console.log(
    "Account sync: Web Lock, durable timeout/retry, Retry-After, offline and stale-owner fences, fresh/expired cache and 4 MiB eviction passed.",
  );
}
