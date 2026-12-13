import type { Dexie, Transaction } from "dexie";
import { isExactSelection } from "../../../utils/exactSelection.ts";
import {
  quizScopeSchema,
  type QuizScope,
} from "../../quiz/core/quizSchemas.ts";
import { ASSIGNMENT_BYTES, jsonBytes } from "../history/historyV2.ts";
import { isOperationId } from "../learning/lessonContract.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  targetQuizDraftSchema,
  type TargetQuizDraft,
} from "../local/draftsV2.ts";
import {
  decodeTargetCacheKey,
  shouldInvalidateTargetKey,
  targetInvalidation,
  type TargetCacheRow,
} from "../sync/cacheV2.ts";
import type { TargetDataError, TargetDataResult } from "../sync/errorsV2.ts";
import { tryBrowserQueueLock } from "../sync/pendingWorker.ts";
import { planPendingRetry } from "../sync/retryPolicy.ts";
import {
  admitTargetMutation,
  unpackTargetMutation,
  type TargetPendingRow,
} from "../sync/pendingV2.ts";
import {
  epochSchema,
  matchesAssignmentAnswers,
  type AccountQuizSubmit,
} from "./quizContractsV2.ts";
import {
  accountQuizRpcResultSchema,
  type AccountQuizRpcResult,
} from "./quizRpcContractsV2.ts";
import {
  DEFAULT_QUIZ_REQUEST_TIMEOUT_MS,
  withQuizRequestDeadline,
} from "./quizRequestDeadlineV2.ts";

const writeStores = ["metadata", "quizDrafts", "pendingOperations"];
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const inconsistent = { ok: false, reason: "INTERNAL_ERROR" } as const;

function ownerId(fence: TargetOwnerFence) {
  if (!fence.ownerKey.startsWith("account:")) return undefined;
  const id = fence.ownerKey.slice("account:".length);
  return isOperationId(id) ? id : undefined;
}

export async function enqueueTargetAccountQuiz(
  db: Dexie,
  fence: TargetOwnerFence,
  draft: TargetQuizDraft,
  now: number,
): Promise<TargetDataResult<"ENQUEUED" | "ALREADY_QUEUED">> {
  if (!fence.isCurrent()) return cancelled;
  const parsed = targetQuizDraftSchema.safeParse(draft);
  if (
    !ownerId(fence) ||
    !parsed.success ||
    parsed.data.ownerKey !== fence.ownerKey
  )
    return invalid;
  const {
    draftKey,
    attemptId,
    updatedAt,
    questions,
    answers: selections,
  } = parsed.data;
  const answers = questions.map((question) => ({
    questionId: question.questionId,
    selectedAnswerIds: question.options
      .filter(({ id }) => selections[question.questionId]?.includes(id))
      .map(({ id }) => id),
  }));
  if (!matchesAssignmentAnswers(questions, answers)) return invalid;
  try {
    const result = await db.transaction("rw", writeStores, (tx) =>
      admitTargetMutation(
        tx,
        fence,
        { kind: "SUBMIT_QUIZ", input: { attemptId, answers } },
        now,
        { key: draftKey, updatedAt },
      ),
    );
    if (!fence.isCurrent()) return cancelled;
    if (result === "ENQUEUED" || result === "ALREADY_QUEUED")
      return { ok: true, value: result };
    return {
      ok: false,
      reason:
        result === "CONFLICT"
          ? "OPERATION_CONFLICT"
          : result === "QUEUE_FULL"
            ? "STORAGE_QUOTA"
            : "VALIDATION_ERROR",
    };
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

export type PendingQuizClaim = Readonly<{
  row: TargetPendingRow;
  submission: AccountQuizSubmit;
  draft?: TargetQuizDraft;
}>;

function matchesClaimedAnswers(
  draft: TargetQuizDraft,
  submission: AccountQuizSubmit,
) {
  return (
    draft.attemptId === submission.attemptId &&
    draft.submissionState === "SUBMIT_PENDING" &&
    matchesAssignmentAnswers(draft.questions, submission.answers) &&
    submission.answers.every((answer) =>
      isExactSelection(
        draft.answers[answer.questionId] ?? [],
        answer.selectedAnswerIds,
      ),
    )
  );
}

async function getMatchingDraft(
  tx: Transaction,
  fence: TargetOwnerFence,
  submission: AccountQuizSubmit,
) {
  const rows = await tx
    .table("quizDrafts")
    .where("ownerKey")
    .equals(fence.ownerKey)
    .toArray();
  for (const row of rows) {
    const parsed = targetQuizDraftSchema.safeParse(row);
    if (parsed.success && matchesClaimedAnswers(parsed.data, submission))
      return parsed.data;
  }
  return undefined;
}

function validQueueRow(row: TargetPendingRow, now: number) {
  return (
    (row.status === "PENDING" || row.status === "SYNCING") &&
    Number.isSafeInteger(row.retryCount) &&
    row.retryCount >= 0 &&
    row.retryCount <= 3 &&
    epochSchema.safeParse(row.createdAt).success &&
    epochSchema.safeParse(row.updatedAt).success &&
    row.updatedAt >= row.createdAt &&
    row.updatedAt <= now &&
    (row.nextRetryAt === null || epochSchema.safeParse(row.nextRetryAt).success)
  );
}

/** Only the common owner-lock holder calls this. Never leapfrog another engine's work. */
export async function claimTargetAccountQuiz(
  db: Dexie,
  fence: TargetOwnerFence,
  now: number,
): Promise<TargetDataResult<PendingQuizClaim | null>> {
  const userId = ownerId(fence);
  if (!userId || !epochSchema.safeParse(now).success) return invalid;
  try {
    return await db.transaction(
      "rw",
      writeStores,
      async (tx): Promise<TargetDataResult<PendingQuizClaim | null>> => {
        await assertTargetOwner(tx, fence);
        const table = tx.table<TargetPendingRow, string>("pendingOperations");
        const rows = await table
          .where("[userId+createdAt]")
          .between([userId, 0], [userId, Number.MAX_SAFE_INTEGER], true, true)
          .toArray();
        const first = rows.toSorted(
          (a, b) =>
            a.createdAt - b.createdAt ||
            (a.operationId < b.operationId
              ? -1
              : a.operationId > b.operationId
                ? 1
                : 0),
        )[0];
        if (
          !first ||
          first.operationType !== "SUBMIT_QUIZ" ||
          !validQueueRow(first, now) ||
          (first.nextRetryAt !== null && first.nextRetryAt > now)
        )
          return { ok: true, value: null };
        const operation = unpackTargetMutation(first);
        if (operation?.kind !== "SUBMIT_QUIZ") return inconsistent;
        if (first.status === "SYNCING") {
          // We now hold the common UID lock, so this is an interrupted dispatch,
          // not a second sender. Recover with the same ID and existing timer.
          await table.put({
            ...first,
            ...planPendingRetry(first.retryCount, "NETWORK_ERROR", now),
            updatedAt: now,
          });
          await assertTargetOwner(tx, fence);
          return { ok: true, value: null };
        }
        const draft = await getMatchingDraft(tx, fence, operation.input);
        // A fixed assignment may already be expired, but a prior server receipt
        // still wins; do not pre-delete it before the RPC can reconcile.
        const row = { ...first, status: "SYNCING" as const, updatedAt: now };
        await table.put(row);
        await assertTargetOwner(tx, fence);
        return { ok: true, value: { row, submission: operation.input, draft } };
      },
    );
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

function sameRow(a: TargetPendingRow, b: TargetPendingRow) {
  return (
    a.userId === b.userId &&
    a.operationId === b.operationId &&
    a.schemaVersion === b.schemaVersion &&
    a.operationType === b.operationType &&
    a.status === "SYNCING" &&
    b.status === "SYNCING" &&
    a.updatedAt === b.updatedAt &&
    a.createdAt === b.createdAt &&
    a.retryCount === b.retryCount &&
    JSON.stringify(a.payload) === JSON.stringify(b.payload)
  );
}

function resultMatches(reply: AccountQuizRpcResult, claim: PendingQuizClaim) {
  const { attemptId, answers } = claim.submission;
  if ("status" in reply)
    return (
      reply.operationId === attemptId && reply.resultReference === attemptId
    );
  const byId = new Map(
    reply.questionResults.map((item) => [item.questionId, item]),
  );
  if (
    reply.attemptId !== attemptId ||
    reply.totalQuestions !== answers.length ||
    !answers.every((answer) => {
      const item = byId.get(answer.questionId);
      return (
        item &&
        isExactSelection(answer.selectedAnswerIds, item.selectedAnswerIds)
      );
    })
  )
    return false;
  if (!claim.draft) return true; // Do not invent original UI history; callers can read retained own detail.
  const { draft } = claim;
  return (
    (reply.passed === null) === (draft.purpose === "CUSTOM_QUIZ") &&
    reply.questionResults.length === draft.questions.length &&
    draft.questions.every((question, position) => {
      const item = reply.questionResults[position];
      return (
        item &&
        item.questionId === question.questionId &&
        item.questionVersion === question.questionVersion &&
        item.lessonId === question.lessonId &&
        item.options.length === question.options.length &&
        question.options.every(
          ({ id }, index) => item.options[index]?.id === id,
        ) &&
        (question.type !== "SINGLE_CHOICE" ||
          item.correctAnswerIds.length === 1)
      );
    })
  );
}

async function invalidateQuizCache(
  tx: Transaction,
  userId: string,
  fence: TargetOwnerFence,
  affected: readonly QuizScope[],
): Promise<string[]> {
  const cache = tx.table<TargetCacheRow, [string, string]>("accountCache");
  const removed = (await cache.where("userId").equals(userId).toArray()).filter(
    (row) => {
      const key = decodeTargetCacheKey(row.cacheKey);
      if (
        !key ||
        row.schemaVersion !== 2 ||
        key.queryKey[1] !== userId ||
        key.queryKey[2] !== fence.generation
      )
        return false;
      return affected.length === 0
        ? (targetInvalidation.quiz as readonly string[]).includes(
            key.queryKey[4],
          )
        : shouldInvalidateTargetKey(key, "quiz", affected);
    },
  );
  if (removed.length)
    await cache.bulkDelete(removed.map(({ cacheKey }) => [userId, cacheKey]));
  return removed.map(({ cacheKey }) => cacheKey);
}

export async function reconcileTargetAccountQuiz(
  db: Dexie,
  fence: TargetOwnerFence,
  claim: PendingQuizClaim,
  input: unknown,
  ancestorScopes: readonly QuizScope[] = [],
): Promise<
  TargetDataResult<{
    result: AccountQuizRpcResult;
    affectedCacheKeys: string[];
  }>
> {
  if (!fence.isCurrent() || ownerId(fence) !== claim.row.userId)
    return cancelled;
  const decoded = accountQuizRpcResultSchema.safeParse(input);
  if (
    !decoded.success ||
    jsonBytes(decoded.data) > ASSIGNMENT_BYTES ||
    !resultMatches(decoded.data, claim)
  )
    return inconsistent;
  const result = decoded.data;
  const affected: QuizScope[] = [...ancestorScopes];
  if (claim.draft) {
    affected.push(claim.draft.scope);
    for (const { lessonId } of claim.draft.questions)
      affected.push({ scopeType: "LESSON", scopeId: lessonId });
  }
  if (!("status" in result)) {
    for (const { lessonId } of result.questionResults)
      affected.push({ scopeType: "LESSON", scopeId: lessonId });
  }
  if (affected.some((scope) => !quizScopeSchema.safeParse(scope).success))
    return invalid;

  try {
    return await db.transaction(
      "rw",
      [...writeStores, "accountCache"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const pending = tx.table<TargetPendingRow, string>("pendingOperations");
        const actual = await pending.get(claim.row.operationId);
        if (!actual || !sameRow(actual, claim.row)) return cancelled;
        const affectedCacheKeys = await invalidateQuizCache(
          tx,
          claim.row.userId,
          fence,
          affected,
        );
        const stillMatching = await getMatchingDraft(
          tx,
          fence,
          claim.submission,
        );
        if (stillMatching)
          await tx
            .table("quizDrafts")
            .delete([fence.ownerKey, stillMatching.draftKey]);
        await pending.delete(claim.row.operationId);
        await assertTargetOwner(tx, fence);
        return {
          ok: true,
          value: {
            result,
            affectedCacheKeys,
          },
        } as const;
      },
    );
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

async function storeQuizDispatchFailure(
  db: Dexie,
  fence: TargetOwnerFence,
  claim: PendingQuizClaim,
  at: number,
  reason: TargetDataError,
  retryAfterAt?: number,
  unsent = false,
) {
  await db.transaction("rw", ["metadata", "pendingOperations"], async (tx) => {
    await assertTargetOwner(tx, fence);
    const table = tx.table<TargetPendingRow, string>("pendingOperations");
    const current = await table.get(claim.row.operationId);
    if (!current || !sameRow(current, claim.row)) return;
    const retry = unsent
      ? {
          status: "PENDING" as const,
          retryCount: current.retryCount,
          nextRetryAt: current.nextRetryAt,
          lastErrorCode: current.lastErrorCode,
        }
      : reason === "NETWORK_ERROR" || reason === "RATE_LIMITED"
        ? planPendingRetry(current.retryCount, reason, at, retryAfterAt)
        : {
            status: "FAILED" as const,
            retryCount: current.retryCount,
            nextRetryAt: null,
            lastErrorCode: reason,
          };
    await table.put({
      ...current,
      ...retry,
      updatedAt: Math.max(current.updatedAt, at),
    });
    await assertTargetOwner(tx, fence);
  });
}

type SendResult = TargetDataResult<AccountQuizRpcResult> & {
  retryAfterAt?: number;
};
/**
 * One inactive Quiz turn under the same lock used by the Account queue. Non-Quiz
 * work stays FIFO for the common host; this function never installs a worker.
 */
type QuizDispatchOutcome =
  | "IDLE"
  | {
      kind: "CONFIRMED";
      result: AccountQuizRpcResult;
      affectedCacheKeys: string[];
    };

export async function dispatchOneTargetAccountQuiz(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  isOnline: () => boolean;
  now?: () => number;
  timeoutMs?: number;
  signal?: AbortSignal;
  send: (
    answers: AccountQuizSubmit,
    signal: AbortSignal,
  ) => Promise<SendResult>;
  ancestorScopes?: readonly QuizScope[];
}): Promise<TargetDataResult<QuizDispatchOutcome>> {
  const { db, send, isOnline, signal } = input;
  const fence = {
    ...input.fence,
    isCurrent: () => input.fence.isCurrent() && !signal?.aborted,
  };
  const userId = ownerId(fence);
  const now = input.now ?? Date.now;
  const timeout = input.timeoutMs ?? DEFAULT_QUIZ_REQUEST_TIMEOUT_MS;
  const idle = { ok: true, value: "IDLE" } as const;
  if (!userId || !Number.isSafeInteger(timeout) || timeout < 1) return invalid;
  if (!fence.isCurrent()) return cancelled;
  if (!isOnline()) return idle;
  try {
    const worked = await tryBrowserQueueLock(
      userId,
      async (): Promise<TargetDataResult<QuizDispatchOutcome>> => {
        if (!fence.isCurrent()) return cancelled;
        if (!isOnline()) return idle;
        const claim = await claimTargetAccountQuiz(db, fence, now());
        if (!claim.ok) return claim;
        if (!claim.value) return idle;
        if (!isOnline()) {
          await storeQuizDispatchFailure(
            db,
            fence,
            claim.value,
            now(),
            "NETWORK_ERROR",
            undefined,
            true,
          );
          return idle;
        }
        const work = claim.value;
        const result = await withQuizRequestDeadline(
          (abort) => send(work.submission, abort),
          timeout,
          signal,
        );
        if (!fence.isCurrent()) return cancelled;
        if (!result.ok) {
          await storeQuizDispatchFailure(
            db,
            fence,
            claim.value,
            now(),
            result.reason,
            epochSchema.safeParse(result.retryAfterAt).success
              ? result.retryAfterAt
              : undefined,
          );
          return fence.isCurrent() ? result : cancelled;
        }
        const confirmed = await reconcileTargetAccountQuiz(
          db,
          fence,
          claim.value,
          result.value,
          input.ancestorScopes,
        );
        if (!confirmed.ok) {
          if (confirmed.reason === "INTERNAL_ERROR" && fence.isCurrent())
            await storeQuizDispatchFailure(
              db,
              fence,
              claim.value,
              now(),
              confirmed.reason,
            );
          return confirmed;
        }
        if (!fence.isCurrent()) return cancelled;
        return { ok: true, value: { kind: "CONFIRMED", ...confirmed.value } };
      },
      signal,
    );
    return worked ?? idle;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

/** Explicit user action only. Terminal replacement never runs from a timer or an automatic retry. */
type QuizDisposition =
  | "REQUEUED"
  | "CLEARED_FOR_RESTART"
  | { kind: "DISCARDED_RECONCILE"; affectedCacheKeys: string[] };

export async function disposeFailedTargetAccountQuiz(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  attemptId: string;
  draftKey: string;
  action:
    "RETRY_SAME_ATTEMPT" | "RESTART_EXPIRED_ASSIGNMENT" | "DISCARD_FAILED";
  now: number;
}): Promise<TargetDataResult<QuizDisposition>> {
  const { db, fence, attemptId, draftKey, action, now } = input;
  const userId = ownerId(fence);
  if (
    !userId ||
    !isOperationId(attemptId) ||
    !epochSchema.safeParse(now).success
  )
    return invalid;
  if (!fence.isCurrent()) return cancelled;
  try {
    const result = await tryBrowserQueueLock(userId, () =>
      db.transaction(
        "rw",
        [...writeStores, "accountCache"],
        async (tx): Promise<TargetDataResult<QuizDisposition>> => {
          await assertTargetOwner(tx, fence);
          const pending = tx.table<TargetPendingRow, string>(
            "pendingOperations",
          );
          const target = await pending.get(attemptId);
          if (!target || target.userId !== userId || target.status !== "FAILED")
            return invalid;
          const operation = unpackTargetMutation(target);
          if (
            operation?.kind !== "SUBMIT_QUIZ" ||
            operation.input.attemptId !== attemptId
          )
            return invalid;
          const drafts = tx.table("quizDrafts");
          const current = targetQuizDraftSchema.safeParse(
            await drafts.get([fence.ownerKey, draftKey]),
          );
          const matched =
            current.success &&
            matchesClaimedAnswers(current.data, operation.input)
              ? current.data
              : undefined;
          if (action === "DISCARD_FAILED") {
            // A failed local acknowledgement does not prove the server did
            // not commit. Clear the confirmed-read cache and require refetch.
            const affectedCacheKeys = await invalidateQuizCache(
              tx,
              userId,
              fence,
              [],
            );
            const discardedDraft =
              matched ?? (await getMatchingDraft(tx, fence, operation.input));
            if (discardedDraft)
              await drafts.delete([fence.ownerKey, discardedDraft.draftKey]);
            await pending.delete(attemptId);
            await assertTargetOwner(tx, fence);
            return {
              ok: true,
              value: { kind: "DISCARDED_RECONCILE", affectedCacheKeys },
            };
          }
          if (!matched) return invalid;

          if (action === "RETRY_SAME_ATTEMPT") {
            if (
              target.lastErrorCode !== "NETWORK_ERROR" &&
              target.lastErrorCode !== "RATE_LIMITED"
            )
              return invalid;
            const serverAt =
              target.lastErrorCode === "RATE_LIMITED"
                ? target.nextRetryAt
                : null;
            await pending.put({
              ...target,
              status: "PENDING",
              retryCount: 0,
              updatedAt: Math.max(now, target.updatedAt),
              nextRetryAt:
                serverAt !== null && serverAt > now ? serverAt : null,
              lastErrorCode: null,
            });
            await assertTargetOwner(tx, fence);
            return { ok: true, value: "REQUEUED" };
          }
          if (action !== "RESTART_EXPIRED_ASSIGNMENT") return invalid;
          if (
            target.lastErrorCode !== "ASSIGNMENT_EXPIRED" &&
            target.lastErrorCode !== "ASSIGNMENT_REVOKED" &&
            target.lastErrorCode !== "ASSIGNMENT_UNAVAILABLE"
          )
            return invalid;
          await drafts.delete([fence.ownerKey, draftKey]);
          await pending.delete(attemptId);
          await assertTargetOwner(tx, fence);
          return { ok: true, value: "CLEARED_FOR_RESTART" };
        },
      ),
    );
    return fence.isCurrent() ? (result ?? cancelled) : cancelled;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}
