import Dexie from "dexie";
import { practiceScenarios } from "./practice.ts";
import { registryAcknowledgementScenarios } from "./registryAcknowledgement.ts";
import {
  DATA_DATABASE_NAME,
  DATA_DATABASE_STORES_V1,
  UserDataDatabase,
} from "../historical-v1/data-core/local/dataDatabase.ts";
import {
  registerTargetDataSchema,
  assertTargetOwner,
  type TargetOwnerFence,
} from "../../../src/features/data-core/local/dataDatabaseV2.ts";
import {
  targetQuizDraftKey,
  targetQuizDraftSchema,
} from "../../../src/features/data-core/local/draftsV2.ts";
import { readGuestQuizCatalogFacts } from "../../../src/features/data-core/review/quizCatalogFactsV2.ts";
import { submitTargetGuestQuiz } from "../../../src/features/data-core/review/guestQuizPersistenceV2.ts";
import { guestGradeResultSchema } from "../../../src/features/data-core/review/quizRpcContractsV2.ts";
import { recordFirstTargetModulePass } from "../../../src/features/data-core/local/modulePassV2.ts";
import {
  quizPrunePlan,
  jsonBytes,
  type GuestQuizRowV2,
} from "../../../src/features/data-core/history/historyV2.ts";
import { admitTargetMutation } from "../../../src/features/data-core/sync/pendingV2.ts";
import {
  createTargetRegistryQueue,
  enqueueTargetRegistryMutation,
  disposeRegistryHead,
  registryPendingNotice,
} from "../../../src/features/data-core/sync/registryQueueV2.ts";

import {
  dispatchOneTargetAccountQuiz,
  disposeFailedTargetAccountQuiz,
  enqueueTargetAccountQuiz,
} from "../../../src/features/data-core/review/accountQuizPersistenceV2.ts";
import { targetCacheKey } from "../../../src/features/data-core/sync/cacheV2.ts";

import { createContentRegistry } from "../../../src/features/content/contentRegistry.ts";
import {
  prepareTargetGuestQuizDraft,
  saveTargetAccountQuizAssignment,
  readTargetQuizDraft,
  editTargetQuizDraft,
} from "../../../src/features/data-core/review/quizAssignmentDraftV2.ts";

import type {
  AuthState,
  AuthUser,
} from "../../../src/features/auth/authTypes.ts";
import { createTargetAuthActions } from "../../../src/features/data-core/identity/targetAuthActions.ts";
import { createBrowserTransitionHost } from "../../../src/features/data-core/identity/browserTransitionHost.ts";
import { createTargetOwnerStorage } from "../../../src/features/data-core/identity/ownerStorageV2.ts";
import { captureGuestBusinessDataV2 } from "../../../src/features/data-core/identity/remoteGuestImportV2.ts";
import {
  planGuestImportV2,
  prepareGuestImportArgsV2,
} from "../../../src/features/data-core/identity/guestImportV2.ts";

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

async function targetOwnerBoundary() {
  const old = new UserDataDatabase();
  await old.open();
  old.close();

  const view = target();
  await view.open();
  let counter = 2000;
  const owners = createTargetOwnerStorage(view, () => id(++counter));
  const unowned = await owners.read();
  check(
    unowned.activeOwner === null && unowned.generation === null,
    "empty upgraded v1 cannot imitate an interrupted Account transition",
  );
  const guest = await owners.reconcile({ mode: "guest" });
  check(
    guest.activeOwner &&
      guest.activeOwner.startsWith("guest:") &&
      guest.generation,
    "the actual Guest was not adopted",
  );
  const original: TargetOwnerFence = {
    ownerKey: guest.activeOwner,
    generation: guest.generation,
    isCurrent: () => true,
  };
  await view.table("guestModuleQuizPasses").put({
    moduleId: "module-1",
    assessmentVersion: 1,
    passedAt: clock,
  });
  const token = await owners.begin(guest, async (tx) => {
    await assertTargetOwner(tx, original);
    return tx.table("guestModuleQuizPasses").count();
  });
  check(token.snapshot === 1, "capture and generation fence must be atomic");
  await reject(
    () =>
      view.transaction("r", "metadata", (tx) =>
        assertTargetOwner(tx, original),
      ),
    "a source generation passed the barrier",
  );
  await reject(() => owners.begin(guest), "a stale owner moved the barrier");
  const recovered = await owners.restore(token);
  check(
    recovered.guestId === guest.guestId &&
      recovered.generation !== guest.generation &&
      (await view.table("guestModuleQuizPasses").count()) === 1,
    "declined transition did not preserve Guest data",
  );
  const second = await owners.begin(recovered);
  const account = await owners.finish(second, {
    mode: "account",
    userId: id(4),
  });
  check(
    account.activeOwner === accountOwner &&
      account.guestId === null &&
      (await view.table("guestModuleQuizPasses").count()) === 0,
    "the v2 module pass survived an Account owner transition",
  );
  await reject(
    () => owners.restore(second),
    "a used Account barrier was restored",
  );
  view.close();
  return "empty v1 upgrade, atomic v2 owner capture, stale fence and module-pass isolation";
}

async function targetAuthRegistration() {
  const view = target();
  await view.open();
  const host = createBrowserTransitionHost();
  try {
    const owners = createTargetOwnerStorage(view);
    const user: AuthUser = {
      id: account,
      email: "fixture@example.test",
      displayName: "Fixture",
    };
    let state: AuthState = { status: "guest", user: null };
    let attempts = 0;
    let imports = 0;
    let signsOut = 0;
    let enqueueAtFinalDrain = false;
    const actions = createTargetAuthActions({
      db: view,
      storage: owners,
      auth: {
        state: () => state,
        signIn: async () => ({ ok: false, reason: "authInvalidCredentials" }),
        register: async (_fields, proofHash) => {
          attempts++;
          check(
            /^[a-f0-9]{64}$/u.test(proofHash ?? ""),
            "signup did not receive an in-memory registration proof hash",
          );
          const barrier = await owners.read();
          check(
            !barrier.activeOwner && barrier.guestId,
            "Guest owner was not fenced before SDK signup",
          );
          state = { status: "authenticated", user };
          return { ok: true, value: user };
        },
        signOut: async () => {
          signsOut++;
          state = { status: "guest", user: null };
          return { ok: true, value: null };
        },
      },
      expectation: { schemaVersion: 1, contentDigest: "a".repeat(64) },
      exclusive: host.exclusive,
      canAdopt: () => true,
      boundaryChanged: () => {},
      flushPending: async (owner) => {
        if (!enqueueAtFinalDrain) return false;
        check(
          owner.activeOwner === accountOwner && owner.generation,
          "missing Account fence",
        );
        const added = await enqueueTargetRegistryMutation(
          view,
          {
            ownerKey: accountOwner,
            generation: owner.generation,
            isCurrent: () => true,
          },
          {
            kind: "OPEN_LESSON",
            input: { operationId: id(743), lessonId: "lesson-1" },
          },
          clock,
        );
        check(added.ok, "late operation was not durably stored");
        return true; // the read before this interleaving saw an empty queue
      },
      newImport: () => async (args, isCurrent) => {
        imports++;
        check(isCurrent(), "registration import used an obsolete account");
        check(
          args.p_data.lessonProgress.length === 1 &&
            args.p_schema_version === 2,
          "did not freeze the actual v2 Guest snapshot",
        );
        return {
          status: "IMPORTED",
          importId: args.p_import_id,
          importedAt: new Date(clock).toISOString(),
        };
      },
    });
    const ready = await actions.reconcile();
    check(
      ready.status === "READY" && ready.owner.activeOwner?.startsWith("guest:"),
      "Guest not confirmed",
    );
    await view.table("guestLessonProgress").put({
      lessonId: "lesson-1",
      status: "IN_PROGRESS",
      startedAt: clock,
      completedAt: null,
      lastAccessedAt: clock,
      updatedAt: clock,
    });
    const fields = {
      email: user.email,
      password: "fixture-only-password",
      displayName: user.displayName,
    };
    const registered = await actions.register(fields);
    check(
      registered.status === "READY" &&
        registered.guestImport?.status === "IMPORTED" &&
        registered.owner.activeOwner === accountOwner &&
        attempts === 1 &&
        imports === 1,
      "exactly one verified Account signup/import did not commit",
    );
    check(
      (await view.table("guestLessonProgress").count()) === 0,
      "registration kept Guest rows under the Account owner",
    );
    check(
      (await actions.register(fields)).status === "BLOCKED",
      "existing Account was offered Guest import",
    );
    check(
      (await actions.signOut()).status === "PENDING_DISCARD_REQUIRED" &&
        signsOut === 0,
      "unconfirmed queue was dropped before explicit approval",
    );
    enqueueAtFinalDrain = true;
    check(
      (await actions.signOut()).status === "PENDING_DISCARD_REQUIRED" &&
        signsOut === 0 &&
        (await view.table("pendingOperations").count()) === 1,
      "the final atomic logout guard lost a newly queued operation",
    );
    const signedOut = await actions.signOut(true);
    check(
      signedOut.status === "READY" &&
        signedOut.owner.activeOwner?.startsWith("guest:") &&
        signedOut.owner.generation !== ready.owner.generation,
      "explicit logout did not adopt a fresh Guest generation",
    );
    return "IndexedDB Auth boundary: atomic Guest capture, one-shot import and no logout of newly queued work without consent";
  } finally {
    host.close();
    view.close();
  }
}

async function commonRegistryPending() {
  const view = target();
  await view.open();
  try {
    await metadata(view, accountOwner, 2);
    const fence: TargetOwnerFence = {
      ownerKey: accountOwner,
      generation,
      isCurrent: () => true,
    };
    const first = id(701),
      second = id(702);
    check(
      (
        await enqueueTargetRegistryMutation(
          view,
          fence,
          {
            kind: "OPEN_LESSON",
            input: { operationId: first, lessonId: "lesson-1" },
          },
          clock,
        )
      ).ok,
      "lesson registry operation not queued",
    );
    check(
      (
        await enqueueTargetRegistryMutation(
          view,
          fence,
          {
            kind: "OPEN_PRACTICE",
            input: { operationId: second, practiceId: "practice-1" },
          },
          clock + 1,
        )
      ).ok,
      "practice registry operation not queued",
    );

    let online = false,
      tick = clock + 1;
    const sent: string[] = [];
    let failure: "NETWORK_ERROR" | "CONTENT_VERSION_MISMATCH" | undefined;
    const queue = createTargetRegistryQueue(view, fence, {
      online: () => online,
      now: () => tick,
      send: async (operation) => {
        sent.push(operation.input.operationId);
        if (failure) return { ok: false, reason: failure };
        return sent.length === 1
          ? { ok: false, reason: "RATE_LIMITED" }
          : { ok: true, value: { confirmed: true } };
      },
      retryAfter: () => clock + 7000,
      scopes: (operation) =>
        operation.kind === "OPEN_LESSON"
          ? [{ scopeType: "LESSON", scopeId: "lesson-1" }]
          : [],
    });
    const cacheSpec = {
      userId: account,
      generation,
      family: "lesson-status-map" as const,
      contentDigest: "a".repeat(64),
      bankRevision: "1",
    };
    for (const scopeId of ["lesson-1", "other-lesson"]) {
      const key = targetCacheKey({
        ...cacheSpec,
        scope: { scopeType: "LESSON", scopeId },
      });
      check(key, "fixture cache key");
      await view.table("accountCache").put({
        userId: account,
        cacheKey: key.cacheKey,
        schemaVersion: 2,
        data: {},
        updatedAt: clock,
        expiresAt: clock + 86_400_000,
      });
    }
    const offline = await queue.dispatch();
    check(
      offline.ok && !offline.value && sent.length === 0,
      "offline must not affect the only FIFO head",
    );
    online = true;
    const rate = await queue.dispatch();
    check(
      !rate.ok && rate.reason === "RATE_LIMITED",
      "did not record an actual rate failure",
    );
    tick = clock + 6999;
    const waiting = await queue.dispatch();
    check(
      waiting.ok && waiting.value === null && sent.join(",") === first,
      "scheduled Retry-After was bypassed",
    );
    tick = clock + 7000;
    const confirmation = await queue.dispatch();
    check(
      confirmation.ok &&
        confirmation.value?.operationId === first &&
        confirmation.value.cacheKeys.length === 1,
      "confirmed result did not invalidate the exact affected scope",
    );
    const next = await queue.dispatch();
    check(
      next.ok &&
        next.value?.operationId === second &&
        sent.join(",") === [first, first, second].join(","),
      "FIFO or operation identity changed",
    );
    const remaining = await view.table("accountCache").toArray();
    const unrelated = targetCacheKey({
      ...cacheSpec,
      scope: { scopeType: "LESSON", scopeId: "other-lesson" },
    });
    check(
      (await view.table("pendingOperations").count()) === 0 &&
        remaining.length === 2 &&
        remaining.some((row) => row.cacheKey === unrelated?.cacheKey) &&
        remaining.some(
          (row) =>
            row.cacheKey.endsWith(second) && row.data.state === "confirmed",
        ),
      "affected-only invalidation must retain the unrelated read and the exact Practice acknowledgement",
    );
    const pending = view.table("pendingOperations");
    const add = (operationId: string, now: number) =>
      enqueueTargetRegistryMutation(
        view,
        fence,
        {
          kind: "OPEN_LESSON",
          input: { operationId, lessonId: "lesson-1" },
        },
        now,
      );
    const failedId = id(703),
      laterId = id(704);
    const dispose = (operationId: string, action: "retry" | "discard") =>
      disposeRegistryHead({
        db: view,
        fence,
        operationId,
        action,
        now: () => tick,
      });
    check(
      (await add(failedId, tick)).ok && (await add(laterId, tick + 1)).ok,
      "fixture could not admit the next pair",
    );
    failure = "CONTENT_VERSION_MISMATCH";
    const failed = await queue.dispatch();
    check(
      !failed.ok && failed.reason === failure,
      "terminal mismatch went unnoticed",
    );
    const failedHead = await pending.get(failedId);
    check(
      registryPendingNotice(failedHead)?.id === failedId &&
        registryPendingNotice(failedHead)?.retryable === false,
      "failed head notice was not exact",
    );
    check(
      !(await dispose(laterId, "discard")) &&
        !(await dispose(failedId, "retry")),
      "wrong entry was discarded or a terminal mismatch was retried",
    );
    const stopped = await queue.dispatch();
    check(
      stopped.ok &&
        stopped.value === null &&
        (await pending.get(laterId))?.status === "PENDING",
      "later work bypassed the failed head",
    );
    check(
      await dispose(failedId, "discard"),
      "explicit discard did not settle the exact failed head",
    );
    failure = undefined;
    const cleared = await queue.dispatch();
    check(
      cleared.ok && cleared.value?.operationId === laterId,
      "valid operation did not resume after exact discard",
    );

    const transientId = id(705);
    check(
      (await add(transientId, tick)).ok,
      "fixture transient operation was not queued",
    );
    const transient = await pending.get(transientId);
    await pending.put({
      ...transient,
      status: "FAILED",
      retryCount: 3,
      lastErrorCode: "NETWORK_ERROR",
      nextRetryAt: tick + 10,
    });
    check(
      !(await dispose(transientId, "retry")),
      "manual retry bypassed earliest time",
    );
    tick += 10;
    check(
      await dispose(transientId, "retry"),
      "eligible transient retry was rejected",
    );
    const replayed = await queue.dispatch();
    check(
      replayed.ok && replayed.value?.operationId === transientId,
      "manual retry did not reuse the original operation ID",
    );
    check((await pending.count()) === 0, "settled work left pending entries");
    return "same-ID registry retry, exact cache scope, terminal head discard and manual retry preserve FIFO";
  } finally {
    view.close();
  }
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

function fixtureQuizDraft(sequence: number) {
  const shape = {
    purpose: "MODULE_QUIZ" as const,
    scope: { scopeType: "MODULE" as const, scopeId: "module-1" },
    mode: "RANDOM" as const,
    assessmentVersion: 2,
  };
  return targetQuizDraftSchema.parse({
    ...shape,
    ownerKey: guestOwner,
    draftKey: targetQuizDraftKey(shape),
    attemptId: id(sequence),
    createdAt: clock,
    updatedAt: clock,
    expiresAt: clock + 7 * 86400000,
    currentQuestionIndex: 0,
    submissionState: "EDITING",
    answers: { "question-1": ["a"] },
    questions: [
      {
        questionId: "question-1",
        questionVersion: 2,
        lessonId: "lesson-1",
        type: "SINGLE_CHOICE",
        content: "  Original VI",
        options: [
          { id: "a", content: "Có" },
          { id: "b", content: "Không" },
        ],
        translations: {
          en: {
            translatedFromVersion: 2,
            content: "  Original EN ",
            options: [
              { id: "a", content: "Yes" },
              { id: "b", content: "No" },
            ],
          },
        },
      },
    ],
  });
}

const fixtureGrade = guestGradeResultSchema.parse({
  totalQuestions: 1,
  correctAnswers: 1,
  incorrectAnswers: 0,
  score: 100,
  questionResults: [
    {
      questionId: "question-1",
      questionVersion: 2,
      lessonId: "lesson-1",
      content: "Later VI wording",
      options: [
        { id: "a", content: "New VI A" },
        { id: "b", content: "New VI B" },
      ],
      selectedAnswerIds: ["a"],
      correctAnswerIds: ["a"],
      isCorrect: true,
      explanation: "VI feedback",
      references: [],
      translations: {
        en: {
          translatedFromVersion: 2,
          content: "Later EN wording",
          options: [
            { id: "a", content: "New A" },
            { id: "b", content: "New B" },
          ],
          explanation: "EN feedback",
          references: [],
        },
      },
    },
  ],
});
let releaseQuizGrade: (() => void) | undefined;
const stableGuestFence: TargetOwnerFence = {
  ownerKey: guestOwner,
  generation,
  isCurrent: () => true,
};

async function seedGuestQuizRace(sequence = 31) {
  const db = target();
  await db.open();
  await metadata(db, guestOwner, 2);
  await db.table("quizDrafts").put(fixtureQuizDraft(sequence));
  db.close();
}

async function raceGuestGrade(sequence = 31) {
  const db = target();
  await db.open();
  try {
    return await submitTargetGuestQuiz({
      db,
      fence: stableGuestFence,
      draft: fixtureQuizDraft(sequence),
      locale: "en",
      now: () => clock + 500,
      grade: async () => {
        await new Promise<void>((resolve) => {
          releaseQuizGrade = resolve;
        });
        return { ok: true, value: fixtureGrade };
      },
    });
  } finally {
    db.close();
  }
}

async function guestReplayAfterPrune() {
  const db = target();
  await db.open();
  try {
    check(
      (await db.table("guestQuizAttempts").count()) === 1,
      "one committed Guest attempt",
    );
    check(
      (await db.table("guestModuleQuizPasses").count()) === 1,
      "one first module pass",
    );
    check(
      (await db.table("guestQuestionProgress").get("question-1"))
        .attemptCount === 1,
      "lifetime counter once",
    );
    check(
      (await db.table("guestActivityDaily").toArray())[0]?.quizSubmissions ===
        1,
      "UTC counters once",
    );
    check(
      (await db.table("quizDrafts").count()) === 0,
      "only matched draft removed",
    );
    check(
      (await db.table("pendingOperations").count()) === 0,
      "Guest never enqueues",
    );
    await db.table("guestQuizAttempts").delete(id(31));
    return await submitTargetGuestQuiz({
      db,
      fence: stableGuestFence,
      draft: fixtureQuizDraft(31),
      locale: "vi",
      now: () => clock + 600,
      grade: async () => {
        throw new Error("Guest replay must not request a new grade");
      },
    });
  } finally {
    db.close();
  }
}

async function guestGradeFallback() {
  await seedGuestQuizRace(32);
  const db = target();
  await db.open();
  try {
    const draft = fixtureQuizDraft(32);
    const base = { db, fence: stableGuestFence, draft, now: () => clock + 500 };
    const unavailable = await submitTargetGuestQuiz({
      ...base,
      locale: "en",
      grade: async () => ({ ok: false, reason: "NETWORK_ERROR" }),
    });
    check(
      !unavailable.ok && unavailable.reason === "NETWORK_ERROR",
      "offline preserved draft",
    );
    const frozen = targetQuizDraftSchema.parse(
      await db.table("quizDrafts").get([guestOwner, draft.draftKey]),
    );
    check(
      frozen.submissionLocale === "en" &&
        frozen.submissionState === "SUBMIT_PENDING",
      "locale and choices pinned",
    );
    check(
      (await db.table("guestQuizAttempts").count()) === 0,
      "no offline progress or history",
    );
    const first = fixtureGrade.questionResults[0];
    check(first, "required fixture feedback");
    const confirmed = await submitTargetGuestQuiz({
      ...base,
      locale: "vi",
      grade: async () => ({
        ok: true,
        value: {
          ...fixtureGrade,
          questionResults: [{ ...first, translations: null }],
        },
      }),
    });
    check(
      confirmed.ok && confirmed.value.kind === "COMMITTED",
      "Guest retry should commit",
    );
    const stored = confirmed.value.history.answers[0]?.questionSnapshot;
    check(
      stored?.locale === "vi" &&
        stored.content === "  Original VI" &&
        stored.explanation === "VI feedback",
      "ensure original VI presentation and current VI feedback, not mixed languages",
    );
    check(
      confirmed.value.fallbackQuestionIds.join() === "question-1",
      "explicit fallback after pinned EN",
    );
    return "Guest offline retains frozen draft; retry preserves original localized data and signals fallback";
  } finally {
    db.close();
  }
}

async function guestQuizCatalogFacts() {
  await seedGuestQuizRace(37);
  const db = target();
  await db.open();
  try {
    const confirmed = await submitTargetGuestQuiz({
      db,
      fence: stableGuestFence,
      draft: fixtureQuizDraft(37),
      locale: "en",
      now: () => clock + 500,
      grade: async () => ({ ok: true, value: fixtureGrade }),
    });
    check(
      confirmed.ok && confirmed.value.kind === "COMMITTED",
      "requires real confirmed Guest facts",
    );
    await db.table("guestBookmarks").bulkPut([
      {
        targetType: "QUESTION",
        targetId: "question-1",
        createdAt: clock + 600,
      },
      {
        targetType: "LESSON",
        targetId: "other-question",
        createdAt: clock + 600,
      },
    ]);
    const read = readGuestQuizCatalogFacts(db, stableGuestFence);
    const received = await read(["question-1", "other-question"]);
    check(
      received.ok &&
        received.value.size === 1 &&
        received.value.get("question-1")?.bookmarked &&
        received.value.get("question-1")?.lastResult === "CORRECT",
      "real read uses exact question IDs and bookmark type",
    );
    await metadata(db, guestOwner, 2, nextGeneration);
    const stale = await read(["question-1"]);
    check(
      !stale.ok && stale.reason === "CANCELLED",
      "old owner generation cannot obtain facts",
    );
    return "Quiz Catalog Guest facts use actual IndexedDB and reject the previous owner generation";
  } finally {
    db.close();
  }
}

async function guestImportCapture() {
  await seedGuestQuizRace(36);
  const db = target();
  await db.open();
  const fence = { ownerKey: guestOwner, generation };
  const expectation = { schemaVersion: 1, contentDigest: "d".repeat(64) };
  const wire = {
    importId: id(369),
    registrationProof: "a".repeat(43),
    expectation,
  };
  try {
    const draftsOnly = await captureGuestBusinessDataV2(db, stableGuestFence);
    check(
      draftsOnly.ok &&
        Object.values(draftsOnly.value).every((rows) => rows.length === 0),
      "unsaved drafts are not exportable business data",
    );
    const grade = await submitTargetGuestQuiz({
      db,
      fence: stableGuestFence,
      draft: fixtureQuizDraft(36),
      locale: "en",
      now: () => clock + 500,
      grade: async () => ({ ok: true, value: fixtureGrade }),
    });
    check(
      grade.ok && grade.value.kind === "COMMITTED",
      "fixture needs a completed guest attempt",
    );
    const saved = grade.value.history;
    const snapshot = saved.answers[0]?.questionSnapshot;
    check(snapshot, "full original presentation required");
    snapshot.content += "a".repeat(16384 - jsonBytes(snapshot));
    await db.table("guestQuizAttempts").put(saved);
    const captured = await captureGuestBusinessDataV2(db, stableGuestFence);
    check(
      captured.ok &&
        captured.value.quizAttempts.length === 1 &&
        captured.value.questionProgress.length === 1,
      "only confirmed local facts are exported",
    );
    const plan = await planGuestImportV2(captured.value, fence, expectation);
    check(
      plan.status === "compact" && plan.removedSnapshots === 1,
      "old JSONB per-item boundary needs consent",
    );
    check(
      !(await prepareGuestImportArgsV2(captured.value, fence, wire)),
      "no silent compaction",
    );
    const approved = await prepareGuestImportArgsV2(captured.value, fence, {
      ...wire,
      compactConsentKey: plan.consentKey,
    });
    check(
      approved?.p_data.quizAttempts[0]?.answers[0]?.questionSnapshot === null &&
        approved.p_data.moduleQuizPasses.length === 1,
      "compact only presentation and keep durable pass",
    );
    const original = await db.table("guestQuizAttempts").get(saved.id);
    check(
      original?.answers[0]?.questionSnapshot.content.length ===
        snapshot.content.length,
      "preview and prepare must not mutate IndexedDB",
    );
    await metadata(db, guestOwner, 2, nextGeneration);
    const stale = await captureGuestBusinessDataV2(db, stableGuestFence);
    check(
      !stale.ok && stale.reason === "CANCELLED",
      "old owner generation cannot recapture",
    );
    const newFence = { ...fence, generation: nextGeneration };
    check(
      !(await prepareGuestImportArgsV2(captured.value, newFence, {
        ...wire,
        compactConsentKey: plan.consentKey,
      })),
      "consent cannot cross owner generations",
    );
    return "Guest Import captures confirmed IndexedDB facts only and compact consent is owner-generation fenced";
  } finally {
    db.close();
  }
}

async function guestGradeAtomicFailure() {
  await seedGuestQuizRace(34);
  const db = target();
  await db.open();
  try {
    const draft = fixtureQuizDraft(34);
    db.table("guestActivityDaily").hook("creating", () => {
      throw new Error("fixture Guest activity write failure");
    });
    const failed = await submitTargetGuestQuiz({
      db,
      fence: stableGuestFence,
      draft,
      locale: "en",
      now: () => clock + 500,
      grade: async () => ({ ok: true, value: fixtureGrade }),
    });
    check(!failed.ok, "the forced activity-store failure must reject");
    for (const name of [
      "guestQuizAttempts",
      "guestQuestionProgress",
      "guestModuleQuizPasses",
      "guestOperationReceipts",
    ]) {
      check(
        (await db.table(name).count()) === 0,
        "transaction leaves no partial " + name,
      );
    }
    const frozen = targetQuizDraftSchema.parse(
      await db.table("quizDrafts").get([guestOwner, draft.draftKey]),
    );
    check(
      frozen.submissionState === "SUBMIT_PENDING",
      "failed commit keeps the exact frozen draft",
    );
    return "Guest activity write failure rolls back history, progress, pass and receipt";
  } finally {
    db.close();
  }
}

async function moveGuestGeneration() {
  const db = target();
  await db.open();
  await metadata(db, accountOwner, 2, nextGeneration);
  db.close();
}
async function verifyNoLateGuestGrade() {
  const db = target();
  await db.open();
  const okay =
    (await db.table("guestQuizAttempts").count()) === 0 &&
    (await db.table("guestQuestionProgress").count()) === 0;
  db.close();
  return okay;
}

const safeAccountFence: TargetOwnerFence = {
  ownerKey: accountOwner,
  generation,
  isCurrent: () => true,
};
function accountQuizFixture(sequence: number) {
  return targetQuizDraftSchema.parse({
    ...fixtureQuizDraft(sequence),
    ownerKey: accountOwner,
  });
}
function acknowledgedQuiz(attemptId: string) {
  return {
    status: "ALREADY_PROCESSED" as const,
    operationId: attemptId,
    resultReference: attemptId,
    processedAt: new Date(clock + 1000).toISOString(),
  };
}

async function seedAccountQuiz(sequence: number, differentScope = false) {
  const db = target();
  await db.open();
  await metadata(db, accountOwner, 2);
  const initial = accountQuizFixture(sequence);
  const scope = differentScope
    ? { scopeType: "MODULE" as const, scopeId: "other-module" }
    : initial.scope;
  const sample = {
    ...initial,
    scope,
    draftKey: targetQuizDraftKey({ ...initial, scope }),
  };
  const saved = await saveTargetAccountQuizAssignment({
    db,
    fence: safeAccountFence,
    assignment: {
      attemptId: sample.attemptId,
      purpose: sample.purpose,
      scope: sample.scope,
      mode: sample.mode,
      assessmentVersion: sample.assessmentVersion,
      questions: sample.questions,
      createdAt: new Date(sample.createdAt).toISOString(),
      expiresAt: new Date(sample.expiresAt).toISOString(),
    },
  });
  check(
    saved.ok && Object.keys(saved.value.answers).length === 0,
    "fresh saved Account assignment starts ungraded and empty",
  );
  const edit = await editTargetQuizDraft({
    db,
    fence: safeAccountFence,
    draftKey: sample.draftKey,
    attemptId: sample.attemptId,
    expectedUpdatedAt: saved.value.updatedAt,
    questionIndex: 0,
    answers: sample.answers,
    now: clock + 1,
  });
  check(edit.ok, "actual Account draft edit before queue");
  const stale = await editTargetQuizDraft({
    db,
    fence: safeAccountFence,
    draftKey: sample.draftKey,
    attemptId: sample.attemptId,
    expectedUpdatedAt: saved.value.updatedAt,
    questionIndex: 0,
    answers: {},
    now: clock + 2,
  });
  check(
    !stale.ok && stale.reason === "OPERATION_CONFLICT",
    "stale edit cannot overwrite the current draft",
  );
  const restored = await readTargetQuizDraft(
    db,
    safeAccountFence,
    sample.draftKey,
  );
  check(
    restored.ok && restored.value?.answers["question-1"]?.[0] === "a",
    "fenced Account restore retains selected IDs",
  );
  const secondEdit = await editTargetQuizDraft({
    db,
    fence: safeAccountFence,
    draftKey: sample.draftKey,
    attemptId: sample.attemptId,
    expectedUpdatedAt: edit.value.updatedAt,
    questionIndex: 0,
    answers: sample.answers,
    now: clock + 1,
  });
  check(
    secondEdit.ok && secondEdit.value.updatedAt > clock + 1,
    "same-tick edits advance the CAS token",
  );
  const draft = secondEdit.value;
  const state = await enqueueTargetAccountQuiz(
    db,
    safeAccountFence,
    draft,
    clock + 1,
  );
  check(
    state.ok && state.value === "ENQUEUED",
    "Account atomically enqueues and freezes",
  );
  const pending = await readTargetQuizDraft(
    db,
    safeAccountFence,
    sample.draftKey,
  );
  check(
    pending.ok && pending.value?.submissionState === "SUBMIT_PENDING",
    "queue freezes the same draft",
  );
  const frozenEdit = await editTargetQuizDraft({
    db,
    fence: safeAccountFence,
    draftKey: sample.draftKey,
    attemptId: sample.attemptId,
    expectedUpdatedAt: pending.value.updatedAt,
    questionIndex: 0,
    answers: {},
    now: clock + 2,
  });
  check(
    !frozenEdit.ok && frozenEdit.reason === "OPERATION_CONFLICT",
    "editing cannot mutate the frozen payload",
  );
  const repeat = await enqueueTargetAccountQuiz(
    db,
    safeAccountFence,
    draft,
    clock + 1,
  );
  check(
    repeat.ok && repeat.value === "ALREADY_QUEUED",
    "same Account attempt enqueues once",
  );
  db.close();
}

async function accountQuizTimeoutReplay() {
  await seedAccountQuiz(40);
  const db = target();
  await db.open();
  const draft = accountQuizFixture(40),
    table = db.table("pendingOperations");
  try {
    const offline = await dispatchOneTargetAccountQuiz({
      db,
      fence: safeAccountFence,
      isOnline: () => false,
      now: () => clock + 2,
      send: async () => {
        throw new Error("offline cannot dispatch");
      },
    });
    check(
      offline.ok &&
        offline.value === "IDLE" &&
        (await table.get(draft.attemptId)).retryCount === 0,
      "offline must not consume a retry",
    );
    const lost = await dispatchOneTargetAccountQuiz({
      db,
      fence: safeAccountFence,
      isOnline: () => true,
      now: () => clock + 3,
      timeoutMs: 6,
      send: async () => new Promise(() => {}),
    });
    check(
      !lost.ok && lost.reason === "NETWORK_ERROR",
      "timeout is unknown server result",
    );
    const updated = await table.get(draft.attemptId);
    check(
      updated.retryCount === 1 &&
        updated.nextRetryAt === clock + 2003 &&
        updated.status === "PENDING",
      "same ID payload stays queued with bounded retry",
    );
    const afterExpiry = clock + 8 * 86400000;
    const acknowledged = await dispatchOneTargetAccountQuiz({
      db,
      fence: safeAccountFence,
      isOnline: () => true,
      now: () => afterExpiry,
      send: async (request) => {
        check(
          request.attemptId === draft.attemptId,
          "replay sends exact original ID",
        );
        return { ok: true, value: acknowledgedQuiz(draft.attemptId) };
      },
    });
    check(
      acknowledged.ok &&
        acknowledged.value !== "IDLE" &&
        acknowledged.value.result &&
        "status" in acknowledged.value.result,
      "prior receipt succeeds after assignment expiry",
    );
    check(
      (await table.count()) === 0 &&
        (await db.table("quizDrafts").count()) === 0,
      "exact pending and draft acknowledged",
    );
    return "Account offline, timeout and durable receipt after expiry";
  } finally {
    db.close();
  }
}

async function accountQuizInvalidReceipt() {
  await seedAccountQuiz(41);
  await seedAccountQuiz(47, true);
  const db = target();
  await db.open();
  try {
    const idOfAttempt = accountQuizFixture(41).attemptId;
    const result = await dispatchOneTargetAccountQuiz({
      db,
      fence: safeAccountFence,
      isOnline: () => true,
      now: () => clock + 3,
      send: async () => ({
        ok: true,
        value: { ...acknowledgedQuiz(idOfAttempt), resultReference: id(99) },
      }),
    });
    check(
      !result.ok && result.reason === "INTERNAL_ERROR",
      "invalid receipt must fail safe",
    );
    const drafts = db.table("quizDrafts");
    const queue = db.table("pendingOperations");
    check(
      (await queue.count()) === 2 && (await drafts.count()) === 2,
      "invalid receipt cannot purge pending or frozen draft",
    );
    let calls = 0;
    const dispatch = () =>
      dispatchOneTargetAccountQuiz({
        db,
        fence: safeAccountFence,
        isOnline: () => true,
        now: () => clock + 5,
        send: async ({ attemptId }) => {
          calls += 1;
          check(
            attemptId === id(47),
            "only the later attempt is eligible after disposition",
          );
          return { ok: true, value: acknowledgedQuiz(attemptId) };
        },
      });
    const stopped = await dispatch();
    check(
      stopped.ok && stopped.value === "IDLE" && calls === 0,
      "FAILED head cannot be skipped",
    );
    const discarded = await disposeFailedTargetAccountQuiz({
      db,
      fence: safeAccountFence,
      attemptId: idOfAttempt,
      draftKey: accountQuizFixture(41).draftKey,
      action: "DISCARD_FAILED",
      now: clock + 4,
    });
    check(
      discarded.ok &&
        typeof discarded.value === "object" &&
        discarded.value.kind === "DISCARDED_RECONCILE" &&
        (await queue.count()) === 1 &&
        (await drafts.count()) === 1,
      "explicit discard removes only failed local work and requires authoritative reconciliation",
    );
    const later = await dispatch();
    check(
      later.ok && later.value !== "IDLE" && Number(calls) === 1,
      "remaining operation drains after explicit discard",
    );
    return "Account invalid receipt retains the FIFO head until explicit, owner-fenced discard";
  } finally {
    db.close();
  }
}

async function seedAccountQuizRace() {
  await seedAccountQuiz(42);
  const db = target();
  await db.open();
  for (const [family, scopeId] of [
    ["question-progress", "module-1"],
    ["question-progress", "other-module"],
    ["practice-progress", "module-1"],
    ["question-progress", "lesson-1"],
  ] as const) {
    const key = targetCacheKey({
      userId: account,
      generation,
      family,
      scope: {
        scopeType: scopeId === "lesson-1" ? "LESSON" : "MODULE",
        scopeId,
      },
      contentDigest: "a".repeat(64),
      bankRevision: "1",
    });
    check(key, "cache key exists");
    await db.table("accountCache").add({
      userId: account,
      cacheKey: key.cacheKey,
      data: {},
      schemaVersion: 2,
      updatedAt: clock,
      expiresAt: clock + 86400000,
    });
  }
  db.close();
}

let releaseAccountQuiz: (() => void) | undefined;
async function raceAccountConfirm() {
  const db = target();
  await db.open();
  try {
    return await dispatchOneTargetAccountQuiz({
      db,
      fence: safeAccountFence,
      isOnline: () => true,
      now: () => clock + 500,
      send: async ({ attemptId }) => {
        await new Promise<void>((resolve) => {
          releaseAccountQuiz = resolve;
        });
        return { ok: true, value: acknowledgedQuiz(attemptId) };
      },
    });
  } finally {
    db.close();
  }
}
async function replaceAccountQuizDraft() {
  const db = target();
  await db.open();
  await db.table("quizDrafts").put(accountQuizFixture(43));
  db.close();
}
async function verifyAccountRace() {
  const db = target();
  await db.open();
  const row = await db
    .table("quizDrafts")
    .get([accountOwner, accountQuizFixture(43).draftKey]);
  const pending = await db.table("pendingOperations").count();
  const remaining = (await db.table("accountCache").toArray()).map(
    ({ cacheKey }) => cacheKey,
  );
  db.close();
  const expected = (["question-progress", "practice-progress"] as const).map(
    (family) =>
      targetCacheKey({
        userId: account,
        generation,
        family,
        scope: {
          scopeType: "MODULE",
          scopeId: family === "question-progress" ? "other-module" : "module-1",
        },
        contentDigest: "a".repeat(64),
        bankRevision: "1",
      })?.cacheKey,
  );
  return (
    row?.attemptId === id(43) &&
    pending === 0 &&
    remaining.length === 2 &&
    expected.every((key) => key !== undefined && remaining.includes(key))
  );
}

async function accountQuizRetryAfter() {
  await seedAccountQuiz(45);
  const db = target();
  await db.open();
  try {
    const retryAt = clock + 24_000;
    const result = await dispatchOneTargetAccountQuiz({
      db,
      fence: safeAccountFence,
      isOnline: () => true,
      now: () => clock + 100,
      send: async () => ({
        ok: false,
        reason: "RATE_LIMITED",
        retryAfterAt: retryAt,
      }),
    });
    check(
      !result.ok && result.reason === "RATE_LIMITED",
      "preserve server rate-limit outcome",
    );
    const row = await db
      .table("pendingOperations")
      .get(accountQuizFixture(45).attemptId);
    check(
      row.retryCount === 1 &&
        row.nextRetryAt === retryAt &&
        row.status === "PENDING",
      "bounded retry must not precede verified Retry-After",
    );
    return "Account Retry-After delays the same immutable operation";
  } finally {
    db.close();
  }
}

async function accountQuizTerminal() {
  await seedAccountQuiz(44);
  const db = target();
  await db.open();
  try {
    const data = {
      db,
      fence: safeAccountFence,
      isOnline: () => true,
      now: () => clock + 20,
    };
    const bad = await dispatchOneTargetAccountQuiz({
      ...data,
      send: async () => ({ ok: false, reason: "ASSIGNMENT_REVOKED" }),
    });
    check(
      !bad.ok && bad.reason === "ASSIGNMENT_REVOKED",
      "explicit assignment terminal reason",
    );
    const row = await db
      .table("pendingOperations")
      .get(accountQuizFixture(44).attemptId);
    check(
      row.status === "FAILED" &&
        row.retryCount === 0 &&
        row.nextRetryAt === null,
      "terminal errors do not auto retry",
    );
    const idle = await dispatchOneTargetAccountQuiz({
      ...data,
      send: async () => {
        throw new Error("terminal must not dispatch again");
      },
    });
    check(
      idle.ok && idle.value === "IDLE",
      "terminal result preserved without resend",
    );
    const failed = accountQuizFixture(44);
    const cleared = await disposeFailedTargetAccountQuiz({
      db,
      fence: safeAccountFence,
      attemptId: failed.attemptId,
      draftKey: failed.draftKey,
      action: "RESTART_EXPIRED_ASSIGNMENT",
      now: clock + 21,
    });
    check(
      cleared.ok && cleared.value === "CLEARED_FOR_RESTART",
      "only an explicit restart clears the failed draft",
    );
    check(
      (await db.table("pendingOperations").count()) === 0 &&
        (await db.table("quizDrafts").count()) === 0,
      "terminal draft and row cleared atomically",
    );
    return "Account terminal failure is inert until explicit restart";
  } finally {
    db.close();
  }
}
async function moveAccountGeneration() {
  const db = target();
  await db.open();
  await metadata(db, accountOwner, 2, nextGeneration);
  db.close();
}
async function verifyAccountGeneration() {
  const db = target();
  await db.open();
  const queue = await db.table("pendingOperations").count();
  const cache = await db.table("accountCache").count();
  db.close();
  return queue === 1 && cache === 4;
}

async function guestAssignmentFromWholeBank(replaceSequence?: number) {
  const db = target();
  await db.open();
  try {
    await metadata(db, guestOwner, 2);
    const metadataInput = (
      kind: string,
      id: string,
      order: number,
      extra: Record<string, unknown>,
    ) => ({
      source: id + ".mdx",
      data: {
        kind,
        id,
        order,
        slug: id,
        title: id,
        description: id,
        status: "published",
        ...extra,
      },
    });
    const registry = createContentRegistry([
      metadataInput("domain", "domain-1", 1, {
        group: "foundational-knowledge",
      }),
      metadataInput("module", "module-1", 1, { domainId: "domain-1" }),
      metadataInput("lesson", "lesson-1", 1, {
        moduleId: "module-1",
        version: 2,
      }),
      metadataInput("lesson", "lesson-2", 2, {
        moduleId: "module-1",
        version: 2,
      }),
    ]);
    const scope = { scopeType: "MODULE" as const, scopeId: "module-1" };
    const item = (id: string, lessonId: string) => ({
      id,
      lessonId,
      version: 2,
      type: "SINGLE_CHOICE",
      difficulty: "beginner",
      content: "Fixture",
      options: [
        { id: "a", content: "A" },
        { id: "b", content: "B" },
      ],
      translations: null,
    });
    const first = {
      questionBankRevision: "4",
      questions: [item("q-a", "lesson-1")],
      nextCursor: { scope, afterId: "q-a", questionBankRevision: "4" },
    };
    const second = {
      questionBankRevision: "4",
      questions: [item("q-b", "lesson-2"), item("q-c", "lesson-2")],
      nextCursor: null,
    };
    let pages = 0;
    const config = {
      db,
      registry,
      fence: stableGuestFence,
      replaceAttemptId:
        replaceSequence === undefined ? undefined : id(replaceSequence),
      random: () => 0,
      now: () => clock,
      request: {
        purpose: "MODULE_QUIZ",
        moduleId: "module-1",
        attemptId: id(50),
      },
      assessment: {
        purpose: "MODULE_QUIZ",
        moduleId: "module-1",
        version: 2,
        count: 1,
      },
    };
    const created = await prepareTargetGuestQuizDraft({
      ...config,
      loadPage: async (_scope, cursor) => {
        pages++;
        return { ok: true, value: cursor ? second : first };
      },
    });
    check(
      created.ok && created.value.questions.length === 2,
      "module selects one per lesson after loading second page",
    );
    check(
      pages === 2 && (await db.table("quizDrafts").count()) === 1,
      "only the full selection made one draft",
    );
    const saved = (await db.table("quizDrafts").toArray())[0];
    check(
      saved.questions.length === 2 && !JSON.stringify(saved).includes("q-c"),
      "no whole bank is persisted",
    );
    const restored = await prepareTargetGuestQuizDraft({
      ...config,
      loadPage: async () => {
        throw new Error("same attempt must not resample from the bank");
      },
    });
    check(
      restored.ok && restored.value.attemptId === created.value.attemptId,
      "fixed local Guest attempt is restored",
    );
    return "Guest scoped COMPLETE revision pages, module coverage, draft only and no resampling";
  } finally {
    db.close();
  }
}

async function guestGradeDeadline() {
  await seedGuestQuizRace(35);
  const db = target();
  await db.open();
  try {
    const draft = fixtureQuizDraft(35);
    const sameTick = await editTargetQuizDraft({
      db,
      fence: stableGuestFence,
      draftKey: draft.draftKey,
      attemptId: draft.attemptId,
      expectedUpdatedAt: draft.updatedAt,
      questionIndex: 0,
      answers: draft.answers,
      now: draft.updatedAt,
    });
    check(
      sameTick.ok && sameTick.value.updatedAt > draft.updatedAt,
      "Guest CAS advances within the same tick",
    );
    const pending = await submitTargetGuestQuiz({
      db,
      fence: stableGuestFence,
      draft: sameTick.value,
      locale: "en",
      now: () => draft.updatedAt,
      timeoutMs: 8,
      grade: async () => new Promise(() => {}),
    });
    check(
      !pending.ok && pending.reason === "NETWORK_ERROR",
      "bounded Guest deadline",
    );
    const frozen = targetQuizDraftSchema.parse(
      await db.table("quizDrafts").get([guestOwner, draft.draftKey]),
    );
    check(
      frozen.submissionState === "SUBMIT_PENDING" &&
        frozen.submissionLocale === "en",
      "timeout does not discard pinned draft",
    );
    check(
      (await db.table("guestQuizAttempts").count()) === 0 &&
        (await db.table("guestOperationReceipts").count()) === 0,
      "timeout is not confirmation or local progress",
    );
    return "Guest deadline retains the exact frozen draft without fabricating result";
  } finally {
    db.close();
  }
}

async function accountManualRetry() {
  await seedAccountQuiz(46);
  const db = target();
  await db.open();
  try {
    const draft = accountQuizFixture(46),
      pending = db.table("pendingOperations");
    const existing = await pending.get(draft.attemptId);
    await pending.put({
      ...existing,
      status: "FAILED",
      retryCount: 3,
      nextRetryAt: clock + 40_000,
      lastErrorCode: "RATE_LIMITED",
    });
    const result = await disposeFailedTargetAccountQuiz({
      db,
      fence: safeAccountFence,
      attemptId: draft.attemptId,
      draftKey: draft.draftKey,
      action: "RETRY_SAME_ATTEMPT",
      now: clock + 500,
    });
    check(
      result.ok && result.value === "REQUEUED",
      "manual action requeues that exact failed attempt",
    );
    const restored = await pending.get(draft.attemptId);
    check(
      restored.retryCount === 0 &&
        restored.status === "PENDING" &&
        restored.nextRetryAt === clock + 40_000 &&
        JSON.stringify(restored.payload) === JSON.stringify(existing.payload),
      "manual same-ID retry respects rate-limit time and immutable payload",
    );
    return "Account explicit manual retry preserves the same operation and server delay";
  } finally {
    db.close();
  }
}
async function verifyGuestRestart() {
  const db = target();
  await db.open();
  const drafts = await db.table("quizDrafts").toArray();
  const attempts = await db.table("guestQuizAttempts").count();
  db.close();
  return (
    attempts === 0 && drafts.length === 1 && drafts[0]?.attemptId === id(50)
  );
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
    ...registryAcknowledgementScenarios(
      target,
      (db) => metadata(db, accountOwner, 2),
      safeAccountFence,
    ),
    ...practiceScenarios({
      target,
      seedOwner: (db, owner) => metadata(db, owner, 2),
      ids: id,
      now: clock,
      guest: stableGuestFence,
      account: safeAccountFence,
    }),
    safeUpgrade,
    targetOwnerBoundary,
    targetAuthRegistration,
    commonRegistryPending,
    refusesIncompatible,
    freshAndQueue,
    seedGuestQuizRace,
    raceGuestGrade,
    guestReplayAfterPrune,
    guestGradeFallback,
    guestGradeAtomicFailure,
    guestImportCapture,
    guestQuizCatalogFacts,
    guestGradeDeadline,
    accountManualRetry,
    verifyGuestRestart,
    accountQuizTimeoutReplay,
    accountQuizInvalidReceipt,
    accountQuizTerminal,
    accountQuizRetryAfter,
    guestAssignmentFromWholeBank,
    moveAccountGeneration,
    verifyAccountGeneration,
    seedAccountQuizRace,
    raceAccountConfirm,
    replaceAccountQuizDraft,
    verifyAccountRace,
    accountConfirmReady: () => Boolean(releaseAccountQuiz),
    releaseAccountQuiz: () => releaseAccountQuiz?.(),
    moveGuestGeneration,
    verifyNoLateGuestGrade,
    quizGradeReady: () => Boolean(releaseQuizGrade),
    releaseQuizGrade: () => releaseQuizGrade?.(),
    openBlocker,
    runBlockedUpgrade,
    closeBlocker: () => blocker?.close(),
    sawVersionChange: () => sawVersionChange,
    sawBlocked: () => sawBlocked,
  },
});
