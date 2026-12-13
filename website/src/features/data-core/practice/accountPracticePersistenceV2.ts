import { bumpTargetReadEpoch } from "../sync/readEpochV2.ts";
import type { Dexie, Transaction } from "dexie";
import type { AssessmentDefinition } from "../../practice/registry/assessPracticeV2.ts";
import {
  quizScopeSchema,
  type QuizScope,
} from "../../quiz/core/quizSchemas.ts";
import { isOperationId } from "../learning/lessonContract.ts";
import { targetStorageError } from "../local/targetStorageError.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  targetPracticeDraftSchema,
  type TargetPracticeDraft,
} from "../local/draftsV2.ts";
import { epochSchema } from "../review/quizContractsV2.ts";
import {
  decodeTargetCacheKey,
  shouldInvalidateTargetKey,
  targetInvalidation,
  type TargetCacheRow,
} from "../sync/cacheV2.ts";
import type { TargetDataError, TargetDataResult } from "../sync/errorsV2.ts";
import {
  admitTargetMutation,
  firstTargetPending,
  sameTargetPendingClaim,
  unpackTargetMutation,
  type TargetPendingRow,
} from "../sync/pendingV2.ts";
import { tryBrowserQueueLock } from "../sync/queueLock.ts";
import {
  withDataRequestDeadline,
  DEFAULT_DATA_REQUEST_TIMEOUT_MS,
} from "../sync/requestDeadlineV2.ts";
import { planPendingRetry } from "../sync/retryPolicy.ts";
import {
  PRACTICE_DRAFT_STORES,
  practiceDraftMatchesSubmission,
} from "./practiceDraftsTargetV2.ts";
import {
  canonicalPracticeUtc,
  practiceRpcResultSchema,
  type PracticeRpcResult,
} from "./practiceRpcContractsV2.ts";
import {
  sameFrozenPracticeInput,
  submittedSummaryMatches,
  targetPracticeSubmissionSchema,
} from "./practiceSubmissionTargetV2.ts";

const cancelled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const conflict = { ok: false, reason: "OPERATION_CONFLICT" } as const;
const inconsistent = { ok: false, reason: "INTERNAL_ERROR" } as const;
const idle = { ok: true, value: "IDLE" } as const;

type Submission = ReturnType<typeof targetPracticeSubmissionSchema.parse>;

function accountId(fence: TargetOwnerFence) {
  const uid = fence.ownerKey.slice("account:".length);
  return fence.ownerKey.startsWith("account:") && isOperationId(uid)
    ? uid
    : undefined;
}
function draftKey(fence: TargetOwnerFence, submission: Submission) {
  return [fence.ownerKey, submission.practiceId];
}

async function findFrozenDraft(
  tx: Transaction,
  fence: TargetOwnerFence,
  submission: Submission,
) {
  const parsed = targetPracticeDraftSchema.safeParse(
    await tx.table("practiceDrafts").get(draftKey(fence, submission)),
  );
  return parsed.success &&
    parsed.data.practiceVersion === submission.practiceVersion &&
    parsed.data.engineVersion === submission.engineVersion &&
    canonicalPracticeUtc(new Date(parsed.data.startedAt).toISOString()) ===
      canonicalPracticeUtc(submission.startedAt)
    ? parsed.data
    : undefined;
}

/** Admission and the durable edit/reset lock are the same IndexedDB transaction. */
export async function enqueueTargetAccountPractice(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  definition: AssessmentDefinition;
  submission: unknown;
  expectedUpdatedAt: number;
  now: number;
}): Promise<TargetDataResult<"ENQUEUED" | "ALREADY_QUEUED">> {
  const { db, fence, definition, expectedUpdatedAt, now } = input;
  if (!fence.isCurrent()) return cancelled;
  const request = targetPracticeSubmissionSchema.safeParse(input.submission);
  if (
    !accountId(fence) ||
    !request.success ||
    !epochSchema.safeParse(now).success
  )
    return invalid;
  const submission = request.data;
  try {
    const result = await db.transaction(
      "rw",
      PRACTICE_DRAFT_STORES,
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const draft = await findFrozenDraft(tx, fence, submission);
        if (
          !draft ||
          draft.updatedAt !== expectedUpdatedAt ||
          now < draft.startedAt
        )
          return conflict;
        const bound = practiceDraftMatchesSubmission(
          definition,
          draft,
          submission.attemptId,
        );
        if (!bound || !sameFrozenPracticeInput(submission, bound.submission))
          return invalid;
        const admitted = await admitTargetMutation(
          tx,
          fence,
          { kind: "SUBMIT_PRACTICE", input: bound.submission },
          now,
          { key: draft.practiceId, updatedAt: draft.updatedAt },
        );
        if (admitted === "ENQUEUED" || admitted === "ALREADY_QUEUED")
          return { ok: true, value: admitted } as const;
        return admitted === "CONFLICT"
          ? conflict
          : admitted === "QUEUE_FULL"
            ? ({ ok: false, reason: "STORAGE_QUOTA" } as const)
            : invalid;
      },
    );
    return fence.isCurrent() ? result : cancelled;
  } catch (error) {
    return fence.isCurrent()
      ? { ok: false, reason: targetStorageError(error) }
      : cancelled;
  }
}

type Claim = {
  row: TargetPendingRow;
  submission: Submission;
  draft?: TargetPracticeDraft;
};

async function claimPractice(
  db: Dexie,
  fence: TargetOwnerFence,
  uid: string,
  now: number,
) {
  return db.transaction(
    "rw",
    PRACTICE_DRAFT_STORES,
    async (tx): Promise<TargetDataResult<Claim | null>> => {
      await assertTargetOwner(tx, fence);
      const head = await firstTargetPending(tx, uid);
      if (
        !head ||
        head.operationType !== "SUBMIT_PRACTICE" ||
        head.status === "FAILED" ||
        (head.nextRetryAt !== null && head.nextRetryAt > now)
      )
        return { ok: true, value: null };
      const unpacked = unpackTargetMutation(head);
      if (
        unpacked?.kind !== "SUBMIT_PRACTICE" ||
        !Number.isInteger(head.retryCount) ||
        head.retryCount < 0 ||
        head.retryCount > 3 ||
        !epochSchema.safeParse(now).success ||
        !epochSchema.safeParse(head.updatedAt).success ||
        head.updatedAt < head.createdAt ||
        now < head.updatedAt
      )
        return inconsistent;
      const queue = tx.table<TargetPendingRow, string>("pendingOperations");
      if (head.status === "SYNCING") {
        await queue.put({
          ...head,
          ...planPendingRetry(head.retryCount, "NETWORK_ERROR", now),
          updatedAt: now,
        });
        await assertTargetOwner(tx, fence);
        return { ok: true, value: null };
      }
      const draft = await findFrozenDraft(tx, fence, unpacked.input);
      const row = { ...head, status: "SYNCING" as const, updatedAt: now };
      await queue.put(row);
      await assertTargetOwner(tx, fence);
      return { ok: true, value: { row, submission: unpacked.input, draft } };
    },
  );
}

async function invalidatePractice(
  tx: Transaction,
  uid: string,
  fence: TargetOwnerFence,
  scopes?: readonly QuizScope[],
) {
  const cache = tx.table<TargetCacheRow, [string, string]>("accountCache");
  const invalidated = (
    await cache.where("userId").equals(uid).toArray()
  ).filter((row) => {
    const key = decodeTargetCacheKey(row.cacheKey);
    if (
      !key ||
      row.schemaVersion !== 2 ||
      key.queryKey[1] !== uid ||
      key.queryKey[2] !== fence.generation
    )
      return false;
    return scopes?.length
      ? shouldInvalidateTargetKey(key, "practice", scopes)
      : (targetInvalidation.practice as readonly string[]).includes(
          key.queryKey[4],
        );
  });
  if (invalidated.length)
    await cache.bulkDelete(invalidated.map(({ cacheKey }) => [uid, cacheKey]));
  return invalidated.map(({ cacheKey }) => cacheKey);
}

function confirmationMatches(result: PracticeRpcResult, claim: Claim) {
  const { submission, draft } = claim;
  if ("status" in result)
    return (
      result.operationId === submission.attemptId &&
      result.resultReference === submission.attemptId
    );
  return (
    result.attemptId === submission.attemptId &&
    result.practiceId === submission.practiceId &&
    result.resultSummary.engineVersion === submission.engineVersion &&
    (!draft || result.resultSummary.componentKey === draft.componentKey) &&
    submittedSummaryMatches(submission.submission, result.resultSummary) &&
    canonicalPracticeUtc(result.submittedAt) >=
      canonicalPracticeUtc(submission.startedAt)
  );
}

async function acknowledgePractice(
  db: Dexie,
  fence: TargetOwnerFence,
  uid: string,
  claim: Claim,
  result: PracticeRpcResult,
  scopes?: readonly QuizScope[],
) {
  return db.transaction(
    "rw",
    [...PRACTICE_DRAFT_STORES, "accountCache"],
    async (tx) => {
      await assertTargetOwner(tx, fence);
      const pending = tx.table<TargetPendingRow, string>("pendingOperations");
      const actual = await pending.get(claim.row.operationId);
      if (!actual || !sameTargetPendingClaim(actual, claim.row))
        return cancelled;
      const draft = await findFrozenDraft(tx, fence, claim.submission);
      if (
        draft &&
        claim.draft &&
        draft.updatedAt === claim.draft.updatedAt &&
        JSON.stringify(draft.data) === JSON.stringify(claim.draft.data)
      ) {
        await tx
          .table("practiceDrafts")
          .delete(draftKey(fence, claim.submission));
      }
      const affectedCacheKeys = await invalidatePractice(
        tx,
        uid,
        fence,
        scopes,
      );
      await pending.delete(claim.row.operationId);
      await bumpTargetReadEpoch(tx);
      await assertTargetOwner(tx, fence);
      return {
        ok: true,
        value: { kind: "CONFIRMED", result, affectedCacheKeys },
      } as const;
    },
  );
}

async function saveDispatchFailure(
  db: Dexie,
  fence: TargetOwnerFence,
  claim: Claim,
  at: number,
  reason: TargetDataError,
  retryAfterAt?: number,
  unsent = false,
) {
  await db.transaction("rw", ["metadata", "pendingOperations"], async (tx) => {
    await assertTargetOwner(tx, fence);
    const queue = tx.table<TargetPendingRow, string>("pendingOperations");
    const current = await queue.get(claim.row.operationId);
    if (!current || !sameTargetPendingClaim(current, claim.row)) return;
    at = Math.max(at, current.updatedAt);
    const retry = unsent
      ? { status: "PENDING" as const }
      : reason === "NETWORK_ERROR" || reason === "RATE_LIMITED"
        ? planPendingRetry(current.retryCount, reason, at, retryAfterAt)
        : {
            status: "FAILED" as const,
            lastErrorCode: reason,
            nextRetryAt: null,
          };
    await queue.put({ ...current, ...retry, updatedAt: at });
    await assertTargetOwner(tx, fence);
  });
}

type Receive = TargetDataResult<PracticeRpcResult> & { retryAfterAt?: number };
type Dispatch =
  | "IDLE"
  | {
      kind: "CONFIRMED";
      result: PracticeRpcResult;
      affectedCacheKeys: string[];
    };

/** One step of the common worker, never installs a competing timer/sender. */
export async function dispatchOneTargetAccountPractice(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  isOnline: () => boolean;
  now?: () => number;
  timeoutMs?: number;
  signal?: AbortSignal;
  send: (request: Submission, signal: AbortSignal) => Promise<Receive>;
  affectedScopes?: readonly QuizScope[];
  resolveAffectedScopes?: (
    practiceId: string,
  ) => readonly QuizScope[] | undefined;
}): Promise<TargetDataResult<Dispatch>> {
  const { db, isOnline, send, signal } = input;
  const fence = {
    ...input.fence,
    isCurrent: () => input.fence.isCurrent() && !signal?.aborted,
  };
  const uid = accountId(fence);
  const now = input.now ?? Date.now;
  const timeout = input.timeoutMs ?? DEFAULT_DATA_REQUEST_TIMEOUT_MS;
  if (!uid || !Number.isSafeInteger(timeout) || timeout < 1) return invalid;
  if (!fence.isCurrent()) return cancelled;
  if (!isOnline()) return idle;
  try {
    const result = await tryBrowserQueueLock(
      uid,
      async (): Promise<TargetDataResult<Dispatch>> => {
        if (!fence.isCurrent()) return cancelled;
        if (!isOnline()) return idle;
        const next = await claimPractice(db, fence, uid, now());
        if (!next.ok) return next;
        const claim = next.value;
        if (!claim) return idle;
        if (!isOnline()) {
          await saveDispatchFailure(
            db,
            fence,
            claim,
            now(),
            "NETWORK_ERROR",
            undefined,
            true,
          );
          return idle;
        }
        const response = await withDataRequestDeadline(
          (abort) => send(claim.submission, abort),
          timeout,
          signal,
        );
        if (!fence.isCurrent()) return cancelled;
        if (!response.ok) {
          await saveDispatchFailure(
            db,
            fence,
            claim,
            now(),
            response.reason,
            epochSchema.safeParse(response.retryAfterAt).success
              ? response.retryAfterAt
              : undefined,
          );
          return response;
        }
        const confirmation = practiceRpcResultSchema.safeParse(response.value);
        if (
          !confirmation.success ||
          !confirmationMatches(confirmation.data, claim)
        ) {
          await saveDispatchFailure(db, fence, claim, now(), "INTERNAL_ERROR");
          return inconsistent;
        }
        // The FIFO head is not necessarily the currently visible practice.
        // Resolve from the claimed payload; unknown ancestry invalidates the
        // Practice family rather than accidentally keeping another scope stale.
        const affected = input.resolveAffectedScopes
          ? input.resolveAffectedScopes(claim.submission.practiceId)
          : input.affectedScopes;
        const validScopes = affected?.every(
          (scope) => quizScopeSchema.safeParse(scope).success,
        )
          ? affected
          : undefined;
        const ack = await acknowledgePractice(
          db,
          fence,
          uid,
          claim,
          confirmation.data,
          validScopes,
        );
        return fence.isCurrent() ? ack : cancelled;
      },
      signal,
    );
    return fence.isCurrent() ? (result ?? idle) : cancelled;
  } catch (error) {
    return fence.isCurrent()
      ? { ok: false, reason: targetStorageError(error) }
      : cancelled;
  }
}

type FailedPracticeDisposition =
  | { kind: "REQUEUED" }
  | { kind: "DISCARDED_RECONCILE"; affectedCacheKeys: string[] };

/** No timer may clear failed work. Discard never implies that the server did not write. */
export async function disposeFailedTargetAccountPractice(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  attemptId: string;
  expectedDraftUpdatedAt?: number;
  now: number;
  action: "RETRY_SAME_ATTEMPT" | "DISCARD_FAILED";
}): Promise<TargetDataResult<FailedPracticeDisposition>> {
  const { db, fence, attemptId, action, now } = input;
  const uid = accountId(fence);
  if (!uid || !isOperationId(attemptId) || !epochSchema.safeParse(now).success)
    return invalid;
  if (!fence.isCurrent()) return cancelled;
  try {
    const result = await tryBrowserQueueLock(uid, () =>
      db.transaction(
        "rw",
        [...PRACTICE_DRAFT_STORES, "accountCache"],
        async (tx): Promise<TargetDataResult<FailedPracticeDisposition>> => {
          await assertTargetOwner(tx, fence);
          const head = await firstTargetPending(tx, uid);
          if (
            !head ||
            head.operationId !== attemptId ||
            head.status !== "FAILED"
          )
            return conflict;
          const mutation = unpackTargetMutation(head);
          if (mutation?.kind !== "SUBMIT_PRACTICE") return conflict;
          const queue = tx.table<TargetPendingRow, string>("pendingOperations");
          if (action === "RETRY_SAME_ATTEMPT") {
            if (
              head.lastErrorCode !== "NETWORK_ERROR" &&
              head.lastErrorCode !== "RATE_LIMITED"
            )
              return invalid;
            await queue.put({
              ...head,
              status: "PENDING",
              lastErrorCode: null,
              retryCount: 0,
              updatedAt: Math.max(now, head.updatedAt),
              nextRetryAt:
                head.lastErrorCode === "RATE_LIMITED" &&
                head.nextRetryAt !== null &&
                head.nextRetryAt > now
                  ? head.nextRetryAt
                  : null,
            });
            await assertTargetOwner(tx, fence);
            return { ok: true, value: { kind: "REQUEUED" } };
          }
          if (action !== "DISCARD_FAILED") return invalid;
          const matched = await findFrozenDraft(tx, fence, mutation.input);
          if (matched && matched.updatedAt === input.expectedDraftUpdatedAt)
            await tx
              .table("practiceDrafts")
              .delete(draftKey(fence, mutation.input));
          const affectedCacheKeys = await invalidatePractice(tx, uid, fence);
          await queue.delete(attemptId);
          await assertTargetOwner(tx, fence);
          return {
            ok: true,
            value: { kind: "DISCARDED_RECONCILE", affectedCacheKeys },
          };
        },
      ),
    );
    return fence.isCurrent() ? (result ?? cancelled) : cancelled;
  } catch (error) {
    return fence.isCurrent()
      ? { ok: false, reason: targetStorageError(error) }
      : cancelled;
  }
}
