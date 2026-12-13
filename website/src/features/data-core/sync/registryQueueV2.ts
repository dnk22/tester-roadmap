import { bumpTargetReadEpoch } from "./readEpochV2.ts";
import type Dexie from "dexie";
import type { QuizScope } from "../../quiz/core/quizSchemas.ts";
import { targetStorageError } from "../local/targetStorageError.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  decodeTargetCacheKey,
  shouldInvalidateTargetKey,
  type TargetCacheRow,
} from "./cacheV2.ts";
import type { TargetDataError, TargetDataResult } from "./errorsV2.ts";
import {
  admitTargetMutation,
  firstTargetPending,
  sameTargetPendingClaim,
  unpackTargetMutation,
  type TargetMutation,
  type TargetPendingRow,
} from "./pendingV2.ts";
import { tryBrowserQueueLock } from "./queueLock.ts";
import {
  registryRequestFingerprint,
  storeRegistryAcknowledgement,
} from "./registryAcknowledgementV2.ts";
import {
  DEFAULT_DATA_REQUEST_TIMEOUT_MS,
  withDataRequestDeadline,
} from "./requestDeadlineV2.ts";
import { planPendingRetry } from "./retryPolicy.ts";

export type QueuedRegistryMutation = Exclude<
  TargetMutation,
  { kind: "SUBMIT_QUIZ" | "SUBMIT_PRACTICE" }
>;
export type RegistryDisposition = Readonly<{
  operationId: string;
  kind: "confirmed" | "discarded";
}>;

type Confirmation = {
  operationId: string;
  value: unknown;
  cacheKeys: readonly string[];
};
type Claim = { row: TargetPendingRow; operation: QueuedRegistryMutation };

const stores = ["metadata", "pendingOperations"];
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;

function storageFailure(fence: TargetOwnerFence, error: unknown) {
  return fence.isCurrent()
    ? { ok: false as const, reason: targetStorageError(error) }
    : cancelled;
}

export async function enqueueTargetRegistryMutation(
  db: Dexie,
  fence: TargetOwnerFence,
  operation: QueuedRegistryMutation,
  now: number,
): Promise<TargetDataResult<"ENQUEUED" | "ALREADY_QUEUED">> {
  try {
    const result = await db.transaction("rw", stores, (tx) =>
      admitTargetMutation(tx, fence, operation, now),
    );
    switch (result) {
      case "ENQUEUED":
      case "ALREADY_QUEUED":
        return { ok: true, value: result };
      case "CONFLICT":
        return { ok: false, reason: "OPERATION_CONFLICT" };
      case "QUEUE_FULL":
        return { ok: false, reason: "STORAGE_QUOTA" };
      default:
        return invalid;
    }
  } catch (error) {
    return storageFailure(fence, error);
  }
}

function retry(
  row: TargetPendingRow,
  reason: TargetDataError,
  now: number,
  earliest?: number,
) {
  if (reason === "RATE_LIMITED" || reason === "NETWORK_ERROR")
    return planPendingRetry(row.retryCount, reason, now, earliest);
  return {
    status: "FAILED" as const,
    nextRetryAt: null,
    lastErrorCode: reason,
  };
}

export function createTargetRegistryQueue(
  db: Dexie,
  owner: TargetOwnerFence,
  settings: {
    send: (
      operation: QueuedRegistryMutation,
      signal: AbortSignal,
    ) => Promise<TargetDataResult<unknown>>;
    online: () => boolean;
    retryAfter: (uuid: string) => number | undefined;
    scopes: (operation: QueuedRegistryMutation) => readonly QuizScope[];
    now?: () => number;
  },
) {
  const clock = settings.now ?? Date.now;
  const uid = owner.ownerKey.startsWith("account:")
    ? owner.ownerKey.slice(8)
    : "";

  async function claim(fence: TargetOwnerFence): Promise<Claim | undefined> {
    const now = clock();
    return db.transaction("rw", stores, async (tx) => {
      await assertTargetOwner(tx, fence);
      const pending = tx.table<TargetPendingRow, string>("pendingOperations");
      const head = await firstTargetPending(tx, uid);
      if (
        !head ||
        head.operationType === "SUBMIT_QUIZ" ||
        head.operationType === "SUBMIT_PRACTICE" ||
        head.status === "FAILED" ||
        (head.nextRetryAt !== null && head.nextRetryAt > now)
      )
        return undefined;
      const operation = unpackTargetMutation(head);
      if (
        !operation ||
        operation.kind === "SUBMIT_QUIZ" ||
        operation.kind === "SUBMIT_PRACTICE" ||
        !Number.isSafeInteger(head.retryCount) ||
        head.retryCount < 0 ||
        head.retryCount > 3
      ) {
        await pending.put({
          ...head,
          status: "FAILED",
          updatedAt: now,
          lastErrorCode: "INTERNAL_ERROR",
        });
        return undefined;
      }
      if (head.status === "SYNCING") {
        await pending.put({
          ...head,
          ...retry(head, "NETWORK_ERROR", now),
          updatedAt: now,
        });
        return undefined;
      }
      const row = { ...head, status: "SYNCING" as const, updatedAt: now };
      await pending.put(row);
      await assertTargetOwner(tx, fence);
      return { row, operation };
    });
  }

  async function settle(
    fence: TargetOwnerFence,
    work: Claim,
    reply: TargetDataResult<unknown>,
    unsent = false,
  ): Promise<TargetDataResult<Confirmation | null>> {
    const fingerprint =
      reply.ok && work.operation.kind !== "OPEN_LESSON"
        ? await registryRequestFingerprint(work.row)
        : undefined;
    return db.transaction("rw", [...stores, "accountCache"], async (tx) => {
      await assertTargetOwner(tx, fence);
      const pending = tx.table<TargetPendingRow, string>("pendingOperations");
      const current = await pending.get(work.row.operationId);
      if (!current || !sameTargetPendingClaim(current, work.row))
        return cancelled;
      if (!reply.ok) {
        const now = clock();
        const earliest =
          reply.reason === "RATE_LIMITED"
            ? settings.retryAfter(current.operationId)
            : undefined;
        await pending.put({
          ...current,
          ...(unsent
            ? { status: "PENDING" as const }
            : retry(current, reply.reason, now, earliest)),
          updatedAt: now,
        });
        return reply;
      }

      const kind = work.operation.kind;
      const event =
        kind === "OPEN_LESSON"
          ? "lesson"
          : kind === "OPEN_PRACTICE"
            ? "practice"
            : undefined;
      const scopes = event ? settings.scopes(work.operation) : [];
      const cache = tx.table<TargetCacheRow, [string, string]>("accountCache");
      const affected = event
        ? (await cache.where("userId").equals(uid).toArray()).filter((row) => {
            const key = decodeTargetCacheKey(row.cacheKey);
            return (
              key?.queryKey[2] === fence.generation &&
              shouldInvalidateTargetKey(key, event, scopes)
            );
          })
        : [];
      await pending.delete(current.operationId);
      await bumpTargetReadEpoch(tx);
      if (affected.length)
        await cache.bulkDelete(affected.map(({ cacheKey }) => [uid, cacheKey]));
      if (fingerprint)
        await storeRegistryAcknowledgement(
          tx,
          fence,
          current.operationId,
          { state: "confirmed", fingerprint },
          clock(),
        );
      await assertTargetOwner(tx, fence);
      return {
        ok: true,
        value: {
          operationId: current.operationId,
          value: reply.value,
          cacheKeys: affected.map(({ cacheKey }) => cacheKey),
        },
      };
    });
  }

  async function dispatch(
    signal?: AbortSignal,
  ): Promise<TargetDataResult<Confirmation | null>> {
    const fence = {
      ...owner,
      isCurrent: () => owner.isCurrent() && !signal?.aborted,
    };
    const idle = { ok: true, value: null } as const;
    if (!uid) return invalid;
    if (!fence.isCurrent()) return cancelled;
    if (!settings.online()) return idle;
    try {
      const result = await tryBrowserQueueLock(
        uid,
        async () => {
          const work = await claim(fence);
          if (!work) return idle;
          if (!settings.online())
            return settle(
              fence,
              work,
              { ok: false, reason: "NETWORK_ERROR" },
              true,
            );
          const reply = await withDataRequestDeadline(
            (abort) => settings.send(work.operation, abort),
            DEFAULT_DATA_REQUEST_TIMEOUT_MS,
            signal,
          );
          if (!fence.isCurrent()) return cancelled;
          return settle(fence, work, reply);
        },
        signal,
      );
      return fence.isCurrent() ? (result ?? idle) : cancelled;
    } catch (error) {
      return storageFailure(fence, error);
    }
  }

  return { dispatch };
}

export type RegistryPendingNotice = {
  id: string;
  retryable: boolean;
  earliest: number | null;
};
export function registryPendingNotice(
  row: TargetPendingRow | undefined,
): RegistryPendingNotice | undefined {
  if (
    !row ||
    row.status !== "FAILED" ||
    row.operationType === "SUBMIT_QUIZ" ||
    row.operationType === "SUBMIT_PRACTICE"
  )
    return undefined;
  return {
    id: row.operationId,
    retryable:
      row.lastErrorCode === "NETWORK_ERROR" ||
      row.lastErrorCode === "RATE_LIMITED",
    earliest: row.nextRetryAt,
  };
}

export async function disposeRegistryHead(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  operationId: string;
  action: "retry" | "discard";
  now?: () => number;
}): Promise<boolean> {
  const { db, fence, operationId, action } = input;
  if (!fence.isCurrent() || !fence.ownerKey.startsWith("account:"))
    return false;
  const uid = fence.ownerKey.slice(8);
  try {
    return (
      (await tryBrowserQueueLock(uid, () =>
        db.transaction("rw", [...stores, "accountCache"], async (tx) => {
          await assertTargetOwner(tx, fence);
          const row = await firstTargetPending(tx, uid);
          const notice = registryPendingNotice(row);
          if (!row || !notice || notice.id !== operationId) return false;
          const table = tx.table<TargetPendingRow, string>("pendingOperations");
          const now = (input.now ?? Date.now)();
          if (action === "discard") {
            await table.delete(notice.id);
            if (row.operationType !== "OPEN_LESSON")
              await storeRegistryAcknowledgement(
                tx,
                fence,
                notice.id,
                { state: "discarded" },
                now,
              );
          } else {
            if (
              !notice.retryable ||
              (notice.earliest !== null && notice.earliest > now)
            )
              return false;
            await table.put({
              ...row,
              status: "PENDING",
              retryCount: 0,
              lastErrorCode: null,
              nextRetryAt: null,
              updatedAt: now,
            });
          }
          await assertTargetOwner(tx, fence);
          return true;
        }),
      )) ?? false
    );
  } catch {
    return false;
  }
}
