import Dexie from "dexie";
import {
  DATA_DATABASE_NAME,
  DATA_DATABASE_STORES_V1,
  UserDataDatabase,
} from "../../../src/features/data-core/local/dataDatabase.ts";
import {
  registerTargetDataSchema,
  assertTargetOwner,
  type TargetOwnerFence,
} from "../../../src/features/data-core/local/dataDatabaseV2.ts";
import { targetQuizDraftKey } from "../../../src/features/data-core/local/draftsV2.ts";
import { recordFirstTargetModulePass } from "../../../src/features/data-core/local/modulePassV2.ts";
import {
  quizPrunePlan,
  type GuestQuizRowV2,
} from "../../../src/features/data-core/history/historyV2.ts";
import { admitTargetMutation } from "../../../src/features/data-core/sync/pendingV2.ts";

const id = (number: number) =>
  "00000000-0000-4000-8000-" + String(number).padStart(12, "0");
const guest = id(1),
  generation = id(2),
  nextGeneration = id(3),
  account = id(4);
const clock = 1_765_584_000_000; // Arbitrary fixture epoch time
const guestOwner = `guest:${guest}` as const;
const accountOwner = `account:${account}` as const;

function check(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}
function target() {
  const db = new Dexie(DATA_DATABASE_NAME);
  registerTargetDataSchema(db, {
    catalog: {
      ids: {
        DOMAIN: new Set(["domain-1"]),
        MODULE: new Set(["module-1"]),
        LESSON: new Set(["lesson-1"]),
        QUESTION: new Set(["question-1"]),
        PRACTICE: new Set(["practice-1"]),
      },
    },
    newGeneration: () => nextGeneration,
  });
  return db;
}
function metadata(
  db: Dexie,
  owner: string,
  version: number,
  currentGeneration = generation,
) {
  return db
    .table("metadata")
    .bulkPut([
      { key: "schemaVersion", value: version },
      { key: "activeOwner", value: owner },
      { key: "dataGeneration", value: currentGeneration },
      ...(owner.startsWith("guest:") ? [{ key: "guestId", value: guest }] : []),
    ]);
}
async function reject(run: () => Promise<unknown>, detail: string) {
  let rejected = false;
  try {
    await run();
  } catch {
    rejected = true;
  }
  check(rejected, detail);
}

async function safeUpgrade() {
  const old = new UserDataDatabase();
  await old.open();
  await metadata(old, guestOwner, 1);
  localStorage.setItem("testerlab-fixture-preference", "vi");
  localStorage.setItem(
    "testerlab-fixture-sdk-sentinel",
    "synthetic-local-only",
  );
  await old.legacyMigrationEvidence.put({
    eventId: "fixture",
    kind: "obsolete",
    contentId: "lesson-1",
    at: clock,
    reason: "test",
    legacyPayload: {},
  });

  await old.guestLessonProgress.put({
    lessonId: "lesson-1",
    status: "COMPLETED",
    startedAt: clock,
    completedAt: clock,
    lastAccessedAt: clock,
    updatedAt: clock,
  });
  await old.accountCache.put({
    userId: account,
    cacheKey: "old",
    data: {},
    schemaVersion: 1,
    updatedAt: clock,
    expiresAt: clock + 123,
  });
  let changes = 0;
  old.on("versionchange", () => {
    changes++;
    old.close();
  });
  const view = target();
  await view.open();
  check(
    view.name === DATA_DATABASE_NAME && view.verno === 2,
    "upgrade must reuse database",
  );
  check(
    changes === 1 && !old.isOpen(),
    "old versionchange must close the old connection",
  );
  check(
    (await view.table("metadata").get("activeOwner")).value === guestOwner,
    "guest identity must survive",
  );
  check(
    (await view.table("metadata").get("guestId")).value === guest,
    "guest ID must survive",
  );
  check(
    (await view.table("metadata").get("dataGeneration")).value ===
      nextGeneration,
    "generation must rotate",
  );
  check(
    (await view.table("guestLessonProgress").get("lesson-1")).status ===
      "COMPLETED",
    "compatible progress must survive",
  );
  check(
    (await view.table("accountCache").count()) === 0,
    "schema 1 cache must be invalidated",
  );
  await reject(() => old.open(), "v1 connection must not reopen a v2 database");

  const actual = new Map(view.tables.map((table) => [table.name, table]));
  check(
    actual.size === 15 && !actual.has("legacyMigrationEvidence"),
    "physical store inventory differs",
  );
  for (const [name, keys] of Object.entries(DATA_DATABASE_STORES_V1)) {
    if (name === "legacyMigrationEvidence") continue;
    const schema = actual.get(name)?.schema;
    check(
      schema &&
        [schema.primKey.src, ...schema.indexes.map((index) => index.src)].join(
          ", ",
        ) === keys,
      "unchanged v1 keys/indexes differ for " + name,
    );
  }
  check(
    actual.get("guestModuleQuizPasses")?.schema.primKey.src ===
      "[moduleId+assessmentVersion]" &&
      actual.get("guestModuleQuizPasses")?.schema.indexes[0]?.src ===
        "moduleId",
    "module quiz pass indexes differ",
  );

  const fence: TargetOwnerFence = {
    ownerKey: guestOwner,
    generation: nextGeneration,
    isCurrent: () => true,
  };
  const pass = {
    moduleId: "module-1",
    assessmentVersion: 1,
    attemptId: id(5),
    passedAt: clock,
  };
  await view.transaction("rw", ["metadata", "guestModuleQuizPasses"], (tx) =>
    recordFirstTargetModulePass(tx, fence, pass),
  );
  const again = await view.transaction(
    "rw",
    ["metadata", "guestModuleQuizPasses"],
    (tx) =>
      recordFirstTargetModulePass(tx, fence, {
        ...pass,
        attemptId: id(6),
        passedAt: clock + 1,
      }),
  );
  check(
    again.attemptId === pass.attemptId,
    "later attempt must not replace the durable first pass",
  );
  const history = view.table<GuestQuizRowV2, string>("guestQuizAttempts");
  const sample: GuestQuizRowV2 = {
    id: id(5),
    purpose: "MODULE_QUIZ",
    scopeType: "MODULE",
    scopeId: "module-1",
    quizMode: "RANDOM",
    assessmentVersion: 1,
    totalQuestions: 1,
    correctAnswers: 1,
    incorrectAnswers: 0,
    startedAt: clock,
    submittedAt: clock + 1,
    answers: [
      {
        questionId: "question-1",
        questionVersion: 1,
        position: 1,
        selectedAnswerIds: ["a"],
        isCorrect: true,
        questionSnapshot: {
          lessonId: "lesson-1",
          locale: "vi",
          type: "SINGLE_CHOICE",
          content: "Ví dụ",
          explanation: "Ví dụ",
          options: [
            { id: "a", content: "Đúng" },
            { id: "b", content: "Sai" },
          ],
          correctAnswerIds: ["a"],
        },
      },
    ],
  };
  const rows = Array.from({ length: 101 }, (_, i) => ({
    ...sample,
    id: id(i + 5),
    submittedAt: clock + i + 1,
  }));
  await history.bulkAdd(rows);
  await history.bulkDelete(quizPrunePlan(rows).removeIds);
  check(
    (await history.get(pass.attemptId)) === undefined,
    "pruned attempt must be gone",
  );
  check(
    (await view.table("guestModuleQuizPasses").get(["module-1", 1]))
      .attemptId === pass.attemptId,
    "module pass must survive history pruning",
  );
  await reject(
    () =>
      view.transaction("rw", ["metadata"], (tx) =>
        assertTargetOwner(tx, { ...fence, generation }),
      ),
    "old generation must be denied",
  );
  view.close();
  return "compatible upgrade, v1/index preservation, versionchange, privacy, durable pass";
}

async function refusesIncompatible() {
  const old = new UserDataDatabase();
  await old.open();
  await metadata(old, guestOwner, 1);
  await old.guestQuestionProgress.put({
    questionId: "question-1",
    lastQuestionVersion: "1",
    lastResult: "CORRECT",
    attemptCount: 1,
    correctCount: 1,
    incorrectCount: 0,
    firstAnsweredAt: clock,
    lastAnsweredAt: clock,
    updatedAt: clock,
  });
  await old.legacyMigrationEvidence.add({
    eventId: "fixture",
    kind: "obsolete",
    contentId: "lesson-1",
    at: clock,
    reason: "fixture",
    legacyPayload: {},
  });
  await old.accountCache.put({
    userId: account,
    cacheKey: "kept-on-rollback",
    data: {},
    schemaVersion: 1,
    updatedAt: clock,
    expiresAt: clock + 100,
  });
  old.close();
  const next = target();
  let detail = "";
  try {
    await next.open();
  } catch (error) {
    detail = String(error);
  }
  check(
    detail.includes("guestQuestionProgress=1"),
    "must report incompatible counts without conversion",
  );
  const reopened = new UserDataDatabase();
  await reopened.open();
  check(
    reopened.verno === 1 && reopened.tables.length === 15,
    "failed upgrade must keep v1 schema",
  );
  check(
    (await reopened.guestQuestionProgress.get("question-1"))
      ?.lastQuestionVersion === "1",
    "must retain original row",
  );
  check(
    (await reopened.accountCache.count()) === 1 &&
      (await reopened.legacyMigrationEvidence.count()) === 1,
    "upgrade rollback must preserve cache and legacy evidence",
  );
  check(
    (await reopened.metadata.get("dataGeneration"))?.value === generation,
    "failed upgrade must keep v1 owner generation",
  );
  reopened.close();
  return "incompatible legacy data aborts and every original record survives";
}

async function freshAndQueue() {
  const db = target();
  await db.open();
  check(
    (await db.table("metadata").get("schemaVersion")).value === 2,
    "fresh target metadata",
  );
  await metadata(db, accountOwner, 2, nextGeneration);
  const identity = {
    purpose: "LESSON_QUIZ" as const,
    scope: { scopeType: "LESSON" as const, scopeId: "lesson-1" },
    mode: "RANDOM" as const,
    assessmentVersion: 1,
  };
  const draftKey = targetQuizDraftKey(identity);
  const draft = {
    ...identity,
    ownerKey: accountOwner,
    draftKey,
    attemptId: id(20),
    currentQuestionIndex: 0,
    questions: [
      {
        questionId: "question-1",
        questionVersion: 1,
        lessonId: "lesson-1",
        type: "SINGLE_CHOICE",
        content: "Fixture",
        options: [
          { id: "a", content: "First" },
          { id: "b", content: "Second" },
        ],
      },
    ],
    answers: { "question-1": ["a"] },
    createdAt: clock,
    expiresAt: clock + 604_800_000,
    updatedAt: clock,
    submissionState: "EDITING",
  };
  await db.table("quizDrafts").add(draft);
  const fence: TargetOwnerFence = {
    ownerKey: accountOwner,
    generation: nextGeneration,
    isCurrent: () => true,
  };
  const req = {
    kind: "SUBMIT_QUIZ",
    input: {
      attemptId: draft.attemptId,
      answers: [{ questionId: "question-1", selectedAnswerIds: ["a"] }],
    },
  };
  const enqueue = (
    current = fence,
    request = req,
    expectation = { key: draftKey, updatedAt: clock },
  ) =>
    db.transaction(
      "rw",
      ["metadata", "pendingOperations", "quizDrafts", "practiceDrafts"],
      (tx) => admitTargetMutation(tx, current, request, clock + 1, expectation),
    );
  const table = db.table("pendingOperations");
  await table.bulkPut(
    Array.from({ length: 100 }, (_, i) => ({
      operationId: id(i + 1000),
      userId: account,
      createdAt: clock,
      operationType: "OPEN_LESSON",
      payload: { lessonId: "lesson-1" },
      schemaVersion: 2,
      status: "PENDING",
      retryCount: 0,
      updatedAt: clock,
      nextRetryAt: null,
      lastErrorCode: null,
    })),
  );
  check(
    (await enqueue()) === "QUEUE_FULL",
    "bounded queue must refuse new rows",
  );
  check(
    (await db.table("quizDrafts").get([accountOwner, draftKey]))
      .submissionState === "EDITING",
    "queue cap must not freeze the draft",
  );
  await table.clear();
  await table.bulkPut(
    Array.from({ length: 17 }, (_, i) => ({
      operationId: id(i + 3000),
      userId: account,
      createdAt: clock,
      operationType: "SAVE_ARTIFACT",
      payload: {
        artifactId: id(i + 3000),
        practiceId: "practice-1",
        artifactType: "NOTE",
        title: "Fixture",
        schemaVersion: 1,
        content: { text: "ă".repeat(126_000) },
      },
      schemaVersion: 2,
      status: "PENDING",
      retryCount: 0,
      updatedAt: clock,
      nextRetryAt: null,
      lastErrorCode: null,
    })),
  );
  check(
    (await enqueue()) === "QUEUE_FULL",
    "4 MiB cap must refuse before the count cap",
  );
  check(
    (await db.table("quizDrafts").get([accountOwner, draftKey]))
      .submissionState === "EDITING",
    "byte cap must also leave the editing draft intact",
  );
  await table.clear();
  let checks = 0;
  await reject(
    () => enqueue({ ...fence, isCurrent: () => ++checks < 4 }),
    "aborted admission must reject",
  );
  check(
    (await table.count()) === 0 &&
      (await db.table("quizDrafts").get([accountOwner, draftKey]))
        .submissionState === "EDITING",
    "late identity loss must roll back both queue and draft",
  );
  check((await enqueue()) === "ENQUEUED", "expected ordered answer admission");
  check(
    (await table.count()) === 1 &&
      (await db.table("quizDrafts").get([accountOwner, draftKey]))
        .submissionState === "SUBMIT_PENDING",
    "queue plus matching draft must commit atomically",
  );
  check(
    JSON.stringify((await table.get(draft.attemptId)).payload) ===
      JSON.stringify({ answers: req.input.answers }),
    "stored payload must exclude authority",
  );
  check(
    (await enqueue()) === "ALREADY_QUEUED",
    "idempotent immutable re-admission",
  );
  check(
    (await enqueue(fence, {
      ...req,
      input: {
        ...req.input,
        answers: [{ questionId: "question-1", selectedAnswerIds: ["b"] }],
      },
    })) === "CONFLICT",
    "different payload for same attempt must not mutate the queued answer",
  );
  await db.table("practiceDrafts").add({
    ownerKey: accountOwner,
    practiceId: "practice-1",
    practiceVersion: 1,
    componentKey: "system-observation",
    engineVersion: 1,
    draftSchemaVersion: 1,
    data: { checked: true },
    startedAt: clock,
    updatedAt: clock,
  });
  const attempt = {
    kind: "SUBMIT_PRACTICE",
    input: {
      attemptId: id(21),
      practiceId: "practice-1",
      practiceVersion: 1,
      engineVersion: 1,
      startedAt: new Date(clock).toISOString(),
      submission: { checked: true },
    },
  };
  const practice = (request: unknown) =>
    db.transaction(
      "rw",
      ["metadata", "pendingOperations", "practiceDrafts"],
      (tx) =>
        admitTargetMutation(tx, fence, request, clock + 1, {
          key: "practice-1",
          updatedAt: clock,
        }),
    );
  check(
    (await practice({
      ...attempt,
      input: { ...attempt.input, engineVersion: 2 },
    })) === "CONFLICT",
    "practice draft must match the submission engine version",
  );
  check(
    (await practice(attempt)) === "ENQUEUED" && (await table.count()) === 2,
    "practice payload must be captured immutably with the matching draft",
  );
  check(
    (await practice({
      ...attempt,
      input: { ...attempt.input, attemptId: id(22) },
    })) === "CONFLICT",
    "same unresolved practice draft must not generate a second queued attempt",
  );
  const otherTab = target();
  await otherTab.open();
  await metadata(otherTab, `account:${id(6)}`, 2, id(7));
  await reject(
    () => enqueue(),
    "late write from prior identity must be rejected",
  );
  check((await table.count()) === 2, "no stale write or extra queue material");
  otherTab.close();
  db.close();
  return "fresh schema, queue cap, atomic freeze/rollback, idempotency and stale owner fence";
}

let blocker: IDBDatabase | undefined;
let sawVersionChange = false;
let sawBlocked = false;

async function openBlocker() {
  const old = new UserDataDatabase();
  await old.open();
  await metadata(old, accountOwner, 1);
  old.close();
  await new Promise<void>((resolve, rejectOpening) => {
    const request = indexedDB.open(DATA_DATABASE_NAME);
    request.onerror = () => rejectOpening(request.error);
    request.onsuccess = () => {
      blocker = request.result;
      blocker.onversionchange = () => {
        sawVersionChange = true;
      };
      resolve();
    };
  });
}
async function runBlockedUpgrade() {
  const db = target();
  db.on("blocked", () => {
    sawBlocked = true;
  });
  await db.open();
  const valid =
    (await db.table("metadata").get("activeOwner")).value === accountOwner;
  db.close();
  return valid;
}
Object.assign(window, {
  testerlabV2: {
    safeUpgrade,
    refusesIncompatible,
    freshAndQueue,
    openBlocker,
    runBlockedUpgrade,
    closeBlocker: () => blocker?.close(),
    sawVersionChange: () => sawVersionChange,
    sawBlocked: () => sawBlocked,
  },
});
