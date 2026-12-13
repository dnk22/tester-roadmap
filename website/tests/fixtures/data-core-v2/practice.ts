import type Dexie from "dexie";
import {
  dispatchOneTargetAccountPractice,
  disposeFailedTargetAccountPractice,
  enqueueTargetAccountPractice,
} from "../../../src/features/data-core/practice/accountPracticePersistenceV2.ts";
import { submitTargetGuestPractice } from "../../../src/features/data-core/practice/guestPracticePersistenceV2.ts";
import {
  practiceDraftMatchesSubmission,
  restoreTargetPracticeDraft,
  writeTargetPracticeDraft,
} from "../../../src/features/data-core/practice/practiceDraftsTargetV2.ts";
import { targetCacheKey } from "../../../src/features/data-core/sync/cacheV2.ts";
import type { TargetOwnerFence } from "../../../src/features/data-core/local/dataDatabaseV2.ts";
import type { AssessmentDefinition } from "../../../src/features/practice/registry/assessPracticeV2.ts";
import { packTargetMutation } from "../../../src/features/data-core/sync/pendingV2.ts";

const boundary = {
  id: "practice-1",
  version: 2,
  engineVersion: 1,
  type: "SIMULATOR",
  componentKey: "boundary-values",
  assessmentMethod: "AUTOMATIC",
  status: "published",
  config: { minimum: 42, maximum: 42, technique: "three-value" },
} satisfies AssessmentDefinition;
const observation = {
  ...boundary,
  id: "practice-observation",
  type: "DOCUMENTATION_EDITOR",
  componentKey: "system-observation",
  assessmentMethod: "UNASSESSED",
  config: { topics: ["cpu", "ram"], offerNotes: true },
} satisfies AssessmentDefinition;
const report = {
  ...boundary,
  id: "practice-report",
  type: "TESTING_SANDBOX",
  componentKey: "registration-report",
  assessmentMethod: "SELF_ASSESSMENT",
  config: {
    minimumAliasLength: 3,
    maximumAliasLength: 12,
    minimumAge: 18,
    maximumAge: 60,
    defects: ["accept-short-alias"],
  },
} satisfies AssessmentDefinition;
const reportData = {
  alias: "ab",
  age: "20",
  lastRun: { alias: "ab", age: 20 },
  report: {
    title: "Synthetic",
    steps: "Enter alias\nSubmit",
    expected: "Rejected",
    actual: "Accepted",
  },
  acknowledged: ["actual", "expected", "steps"],
};

function check(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}

export function practiceScenarios(context: {
  target: () => Dexie;
  seedOwner: (db: Dexie, owner: string) => Promise<unknown>;
  ids: (sequence: number) => string;
  now: number;
  guest: TargetOwnerFence;
  account: TargetOwnerFence;
}) {
  const { target, seedOwner, ids, now, guest, account } = context;

  async function using<T>(work: (db: Dexie) => Promise<T>) {
    const db = target();
    await db.open();
    try {
      return await work(db);
    } finally {
      db.close();
    }
  }

  async function editAndPrepare(
    db: Dexie,
    fence: TargetOwnerFence,
    sequence: number,
    definition: AssessmentDefinition,
    data: unknown,
    at = now,
  ) {
    const saved = await writeTargetPracticeDraft({
      db,
      fence,
      definition,
      change: { kind: "EDIT", expectedUpdatedAt: null, data },
      now: at,
    });
    check(saved.ok, "write real versioned practice form draft");
    const assessed = practiceDraftMatchesSubmission(
      definition,
      saved.value,
      ids(sequence),
    );
    check(assessed, "typed submission comes only from saved form");
    return {
      fence,
      definition,
      submission: assessed.submission,
      expectedUpdatedAt: saved.value.updatedAt,
      draft: saved.value,
    };
  }

  function receipt(attemptId: string) {
    return {
      status: "ALREADY_PROCESSED" as const,
      operationId: attemptId,
      resultReference: attemptId,
      processedAt: new Date(now + 1000).toISOString(),
    };
  }

  async function guestPracticeRetention() {
    return using(async (db) => {
      await seedOwner(db, guest.ownerKey);
      const item = await editAndPrepare(db, guest, 1000, observation, {
        observed: ["ram", "cpu"],
        note: "A note kept only in the draft",
      });
      const done = await submitTargetGuestPractice({
        db,
        ...item,
        now: () => now + 1,
      });
      check(
        done.ok &&
          done.value.kind === "COMMITTED" &&
          done.value.attempt.assessmentResult === "NOT_ASSESSED" &&
          !JSON.stringify(done.value.attempt).includes("A note"),
        "observation is unscored, no draft note in result",
      );
      const reportForm = await editAndPrepare(
        db,
        guest,
        1001,
        report,
        reportData,
      );
      const reportResult = await submitTargetGuestPractice({
        db,
        ...reportForm,
        now: () => now + 2,
      });
      check(
        reportResult.ok &&
          reportResult.value.kind === "COMMITTED" &&
          reportResult.value.attempt.assessmentResult === "SELF_ASSESSED" &&
          !JSON.stringify(reportResult.value.attempt).includes("Enter alias"),
        "report result retains no raw evidence",
      );
      await db.table("guestArtifacts").put({
        id: ids(1100),
        practiceId: boundary.id,
        artifactType: "NOTE",
        title: "Saved independently",
        schemaVersion: 1,
        content: { text: "Fixture note" },
        createdAt: now,
        updatedAt: now,
      });
      for (let i = 0; i < 51; i++) {
        const at = now + 3 + i;
        const input = await editAndPrepare(
          db,
          guest,
          1020 + i,
          boundary,
          { values: i === 50 ? [40] : [41, 42, 43] },
          at,
        );
        const accepted = await submitTargetGuestPractice({
          db,
          ...input,
          now: () => at,
        });
        check(
          accepted.ok && accepted.value.kind === "COMMITTED",
          "every valid Boundary attempt completes",
        );
      }
      const progress = await db.table("guestPracticeProgress").get(boundary.id);
      check(
        progress?.attemptCount === 51 &&
          progress.passedCount === 50 &&
          progress.failedCount === 1 &&
          progress.completedAt === now + 3 &&
          progress.latestAssessmentResult === "FAILED",
        "latest failure and first completion are independent",
      );
      const daily = (await db.table("guestActivityDaily").toArray())[0];
      check(
        daily?.practiceSubmissions === 53 &&
          (await db.table("guestPracticeAttempts").count()) === 50 &&
          (await db.table("guestArtifacts").count()) === 1,
        "retention preserves activity, counters and independent artifact",
      );
      const replay = await submitTargetGuestPractice({
        db,
        ...item,
        definition: { ...observation, version: 3 },
        now: () => now + 90,
      });
      check(
        replay.ok && replay.value.kind === "ALREADY_PROCESSED",
        "exact receipt survives pruning and version change",
      );
      const changed = await submitTargetGuestPractice({
        db,
        ...item,
        submission: {
          ...item.submission,
          submission: { observed: ["os"], confirmed: true },
        },
      });
      check(
        !changed.ok && changed.reason === "OPERATION_CONFLICT",
        "same ID with changed payload does not replay",
      );
      return "Practice Guest three methods, retained counters/artifact and exact replay after prune";
    });
  }

  async function guestPracticeRollback() {
    return using(async (db) => {
      await seedOwner(db, guest.ownerKey);
      const item = await editAndPrepare(db, guest, 1130, boundary, {
        values: [41, 42, 43],
      });
      db.table("guestActivityDaily").hook("creating", () => {
        throw new Error("fixture late atomic failure");
      });
      const result = await submitTargetGuestPractice({
        db,
        ...item,
        now: () => now + 5,
      });
      check(!result.ok, "storage failure rejects practice mutation");
      check(
        (await db.table("guestPracticeAttempts").count()) === 0 &&
          (await db.table("guestPracticeProgress").count()) === 0 &&
          (await db.table("guestOperationReceipts").count()) === 0 &&
          (await db.table("practiceDrafts").count()) === 1,
        "failed write keeps old draft and no claimed completion",
      );
      const updated = { ...boundary, version: 3 };
      const incompatible = await restoreTargetPracticeDraft(db, guest, updated);
      check(
        incompatible.ok && incompatible.value.kind === "INCOMPATIBLE",
        "old draft does not bind to a new definition silently",
      );
      const restarted = await writeTargetPracticeDraft({
        db,
        fence: guest,
        definition: updated,
        change: {
          kind: "RESTART_INCOMPATIBLE",
          expectedUpdatedAt: item.expectedUpdatedAt,
        },
        now: now + 10,
      });
      check(
        restarted.ok &&
          Array.isArray(restarted.value.data.values) &&
          restarted.value.data.values.length === 0 &&
          restarted.value.practiceVersion === 3,
        "explicit restart resets only draft",
      );
      return "Practice Guest atomic rollback and explicit incompatible-draft restart";
    });
  }

  async function seedPracticeRace() {
    return using(async (db) => {
      await seedOwner(db, account.ownerKey);
      const item = await editAndPrepare(db, account, 1170, boundary, {
        values: [41, 42, 43],
      });
      const queued = await enqueueTargetAccountPractice({
        db,
        ...item,
        now: now + 1,
      });
      check(
        queued.ok && queued.value === "ENQUEUED",
        "atomic Account form/queue admitted",
      );
      const duplicate = await enqueueTargetAccountPractice({
        db,
        ...item,
        now: now + 1,
      });
      check(
        duplicate.ok && duplicate.value === "ALREADY_QUEUED",
        "same immutable Practice operation does not duplicate",
      );
      const pending = await restoreTargetPracticeDraft(db, account, boundary);
      check(
        pending.ok &&
          pending.value.kind === "PENDING" &&
          pending.value.operationId === item.submission.attemptId,
        "read derives PENDING from the exact persisted queue",
      );
      const reset = await writeTargetPracticeDraft({
        db,
        fence: account,
        definition: boundary,
        change: { kind: "RESET", expectedUpdatedAt: item.expectedUpdatedAt },
        now: now + 2,
      });
      check(
        !reset.ok && reset.reason === "OPERATION_CONFLICT",
        "reset cannot discard pending Practice",
      );
      for (const [family, module] of [
        ["practice-progress", "module-1"],
        ["practice-progress", "other-module"],
        ["question-progress", "module-1"],
      ] as const) {
        const uid = account.ownerKey.slice(8);
        const key = targetCacheKey({
          userId: uid,
          generation: account.generation,
          family,
          scope: { scopeType: "MODULE", scopeId: module },
          contentDigest: "a".repeat(64),
          bankRevision: "1",
        });
        check(key, "expected cache scope");
        await db.table("accountCache").put({
          userId: uid,
          cacheKey: key.cacheKey,
          schemaVersion: 2,
          data: {},
          updatedAt: now,
          expiresAt: now + 86400000,
        });
      }
      return item.submission;
    });
  }

  let finish: (() => void) | undefined;
  async function holdPracticeAccountReply() {
    return using((db) =>
      dispatchOneTargetAccountPractice({
        db,
        fence: account,
        isOnline: () => true,
        now: () => now + 500,
        affectedScopes: [{ scopeType: "MODULE", scopeId: "module-1" }],
        send: async ({ attemptId }) => {
          await new Promise<void>((accept) => {
            finish = accept;
          });
          return { ok: true, value: receipt(attemptId) };
        },
      }),
    );
  }

  async function replaceDuringPracticeReply() {
    return using(async (db) => {
      const draft = await db
        .table("practiceDrafts")
        .get([account.ownerKey, boundary.id]);
      await db.table("practiceDrafts").put({
        ...draft,
        startedAt: now + 600,
        updatedAt: now + 600,
        data: { values: [40] },
      });
    });
  }

  async function verifyPracticeReply(shouldCommit: boolean) {
    return using(
      async (db) =>
        (await db.table("pendingOperations").count()) ===
          (shouldCommit ? 0 : 1) &&
        (await db.table("accountCache").count()) === (shouldCommit ? 2 : 3) &&
        Boolean(
          await db.table("practiceDrafts").get([account.ownerKey, boundary.id]),
        ),
    );
  }

  async function accountPracticeRetry() {
    await seedPracticeRace();
    return using(async (db) => {
      let at = now + 3;
      const arrange = {
        db,
        fence: account,
        now: () => at,
        isOnline: () => true,
      };
      const timeout = await dispatchOneTargetAccountPractice({
        ...arrange,
        timeoutMs: 8,
        send: () => new Promise(() => {}),
      });
      check(
        !timeout.ok && timeout.reason === "NETWORK_ERROR",
        "unknown timeout is retryable, not a success",
      );
      const queued = await db.table("pendingOperations").get(ids(1170));
      check(
        queued?.retryCount === 1 && queued.nextRetryAt === at + 2000,
        "existing retry period applied",
      );
      at += 4000;
      const malformed = await dispatchOneTargetAccountPractice({
        ...arrange,
        send: async () => ({
          ok: true,
          value: { ...receipt(ids(1170)), resultReference: ids(1171) },
        }),
      });
      check(
        !malformed.ok && malformed.reason === "INTERNAL_ERROR",
        "wrong receipt cannot clear Practice",
      );
      const failed = await restoreTargetPracticeDraft(db, account, boundary);
      check(
        failed.ok && failed.value.kind === "FAILED",
        "definite malformed response requires explicit disposition",
      );
      const cleared = await disposeFailedTargetAccountPractice({
        db,
        fence: account,
        attemptId: ids(1170),
        now: at + 1,
        action: "DISCARD_FAILED",
        expectedDraftUpdatedAt: failed.value.draft.updatedAt,
      });
      check(
        cleared.ok &&
          cleared.value.kind === "DISCARDED_RECONCILE" &&
          (await db.table("pendingOperations").count()) === 0 &&
          (await db.table("practiceDrafts").count()) === 0,
        "explicit discard removes exactly matching local pending work, never invents outcome",
      );
      return "Practice Account timeout, exact receipt denial and explicit disposition";
    });
  }

  async function accountPracticeQueueCap() {
    return using(async (db) => {
      await seedOwner(db, account.ownerKey);
      const item = await editAndPrepare(db, account, 1190, boundary, {
        values: [41, 42, 43],
      });
      const rows = Array.from({ length: 100 }, (_, i) => {
        const packed = packTargetMutation({
          kind: "OPEN_LESSON",
          input: { operationId: ids(1200 + i), lessonId: "lesson-1" },
        });
        check(packed, "seed a real queue operation");
        return {
          ...packed,
          userId: account.ownerKey.slice(8),
          status: "PENDING",
          retryCount: 0,
          createdAt: now,
          updatedAt: now,
          nextRetryAt: null,
          lastErrorCode: null,
        };
      });
      await db.table("pendingOperations").bulkAdd(rows);
      const admission = await enqueueTargetAccountPractice({
        db,
        ...item,
        now: now + 1,
      });
      check(
        !admission.ok && admission.reason === "STORAGE_QUOTA",
        "queue full blocks Practice admission",
      );
      const draft = await restoreTargetPracticeDraft(db, account, boundary);
      check(
        draft.ok &&
          draft.value.kind === "EDITING" &&
          (await db.table("pendingOperations").count()) === 100,
        "failed queue admission cannot freeze or mutate the form",
      );
      return "Practice Account queue capacity and draft rollback";
    });
  }

  async function seedGuestPracticeRace() {
    return using(async (db) => {
      await seedOwner(db, guest.ownerKey);
      const item = await editAndPrepare(db, guest, 1180, boundary, {
        values: [41, 42, 43],
      });
      return {
        expectedUpdatedAt: item.expectedUpdatedAt,
        submission: item.submission,
      };
    });
  }

  async function raceGuestPractice(
    input: Awaited<ReturnType<typeof seedGuestPracticeRace>>,
  ) {
    return using((db) =>
      submitTargetGuestPractice({
        db,
        fence: guest,
        definition: boundary,
        ...input,
        now: () => now + 50,
      }),
    );
  }

  async function verifyGuestPracticeRace(committed: boolean) {
    return using(async (db) => {
      const progress = await db.table("guestPracticeProgress").get(boundary.id);
      return (
        (await db.table("guestPracticeAttempts").count()) ===
          Number(committed) &&
        (await db.table("guestOperationReceipts").count()) ===
          Number(committed) &&
        Number(progress?.attemptCount ?? 0) === Number(committed)
      );
    });
  }

  async function accountWrongPracticeSelection() {
    await seedPracticeRace();
    return using(async (db) => {
      const at = new Date(now + 1000).toISOString();
      const response = await dispatchOneTargetAccountPractice({
        db,
        fence: account,
        isOnline: () => true,
        now: () => now + 99,
        send: async () => ({
          ok: true,
          value: {
            attemptId: ids(1170),
            practiceId: boundary.id,
            completionStatus: "COMPLETED",
            assessmentResult: "FAILED",
            score: null,
            resultSummary: {
              componentKey: "boundary-values",
              engineVersion: 1,
              selected: [40],
              expected: [41, 42, 43],
              missing: [41, 42, 43],
              extra: [40],
            },
            submittedAt: at,
            practiceProgress: {
              practiceId: boundary.id,
              completionStatus: "COMPLETED",
              latestAssessmentResult: "FAILED",
              attemptCount: 1,
              passedCount: 0,
              failedCount: 1,
              startedAt: at,
              completedAt: at,
              lastAttemptedAt: at,
              updatedAt: at,
            },
          },
        }),
      });
      check(
        !response.ok &&
          response.reason === "INTERNAL_ERROR" &&
          (await db.table("pendingOperations").count()) === 1 &&
          (await db.table("practiceDrafts").count()) === 1 &&
          (await db.table("accountCache").count()) === 3,
        "valid-looking feedback for different frozen choices cannot acknowledge the durable attempt",
      );
      return "Practice Account rejects feedback for different frozen selections";
    });
  }

  return {
    guestPracticeRetention,
    guestPracticeRollback,
    seedGuestPracticeRace,
    raceGuestPractice,
    verifyGuestPracticeRace,
    accountWrongPracticeSelection,
    seedPracticeRace,
    holdPracticeAccountReply,
    replaceDuringPracticeReply,
    verifyPracticeReply,
    practiceReplyReady: () => Boolean(finish),
    releasePracticeReply: () => finish?.(),
    accountPracticeRetry,
    accountPracticeQueueCap,
  };
}
