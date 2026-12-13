import Dexie from "dexie";
import type {
  DataError,
  DataResult,
} from "../../../../../src/features/data-core/dataErrors.ts";
import { mapStorageError } from "../../../../../src/features/data-core/dataErrors.ts";
import { isOperationId } from "../../../../../src/features/data-core/learning/lessonContract.ts";
import type {
  PendingOperationRow,
  UserDataDatabase,
} from "../local/dataDatabase.ts";
import { packPendingRequest, type PendingRequest } from "./pendingContract.ts";
import {
  PENDING_BYTE_LIMIT,
  PENDING_LIMIT,
} from "../../../../../src/features/data-core/sync/retryPolicy.ts";

export type AccountDataFence = {
  userId: string;
  generation: string;
  isCurrent: () => boolean;
};

export class StaleAccountDataError extends Error {}

export async function assertAccountFence(
  db: UserDataDatabase,
  owner: AccountDataFence,
) {
  const [active, generation] = await db.metadata.bulkGet([
    "activeOwner",
    "dataGeneration",
  ]);
  if (
    !isOperationId(owner.userId) ||
    !isOperationId(owner.generation) ||
    !owner.isCurrent() ||
    active?.value !== `account:${owner.userId}` ||
    generation?.value !== owner.generation
  )
    throw new StaleAccountDataError();
}

type EnqueueResult =
  | { ok: true; operationId: string; alreadyQueued: boolean }
  | { ok: false; reason: DataError | "QUEUE_FULL" };

function rowWeight(row: PendingOperationRow) {
  // Reserve the fixed envelope (IDs, timestamps, status and error code) so
  // later retry bookkeeping does not grow the row beyond the admitted limit.
  return new TextEncoder().encode(JSON.stringify(row.payload)).byteLength + 512;
}

export function pendingForOwner(db: UserDataDatabase, userId: string) {
  return db.pendingOperations
    .where("[userId+createdAt]")
    .between([userId, Dexie.minKey], [userId, Dexie.maxKey], true, true);
}

function safeReason(error: unknown): DataError {
  return error instanceof StaleAccountDataError
    ? "CANCELLED"
    : mapStorageError(error);
}

export function createPendingStore(
  db: UserDataDatabase,
  owner: AccountDataFence,
  now = Date.now,
) {
  return {
    async enqueue(request: PendingRequest): Promise<EnqueueResult> {
      if (!owner.isCurrent()) return { ok: false, reason: "CANCELLED" };
      const normalized = packPendingRequest(request);
      if (!normalized) return { ok: false, reason: "VALIDATION_ERROR" };
      try {
        const result: EnqueueResult = await db.transaction(
          "rw",
          [db.metadata, db.pendingOperations],
          async () => {
            await assertAccountFence(db, owner);
            const { id, kind, payload } = normalized;
            const old = await db.pendingOperations.get(id);
            if (old) {
              if (
                old.userId !== owner.userId ||
                old.operationType !== kind ||
                JSON.stringify(old.payload) !== JSON.stringify(payload)
              )
                return { ok: false, reason: "OPERATION_CONFLICT" };
              return { ok: true, operationId: id, alreadyQueued: true };
            }
            const at = now();
            const row: PendingOperationRow = {
              operationId: id,
              userId: owner.userId,
              operationType: kind,
              payload,
              schemaVersion: 1,
              status: "PENDING",
              retryCount: 0,
              createdAt: at,
              updatedAt: at,
              nextRetryAt: at,
              lastErrorCode: null,
            };
            const current = await pendingForOwner(db, owner.userId)
              .limit(PENDING_LIMIT)
              .toArray();
            if (
              current.length >= PENDING_LIMIT ||
              current.reduce(
                (sum, entry) => sum + rowWeight(entry),
                rowWeight(row),
              ) > PENDING_BYTE_LIMIT
            )
              return { ok: false, reason: "QUEUE_FULL" };
            await assertAccountFence(db, owner);
            await db.pendingOperations.add(row);
            return { ok: true, operationId: id, alreadyQueued: false };
          },
        );
        return owner.isCurrent() ? result : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return { ok: false, reason: safeReason(error) };
      }
    },

    async list(): Promise<DataResult<PendingOperationRow[]>> {
      if (!owner.isCurrent()) return { ok: false, reason: "CANCELLED" };
      try {
        const value = await db.transaction(
          "r",
          [db.metadata, db.pendingOperations],
          async () => {
            await assertAccountFence(db, owner);
            return pendingForOwner(db, owner.userId)
              .limit(PENDING_LIMIT)
              .toArray();
          },
        );
        return owner.isCurrent()
          ? { ok: true, value }
          : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return { ok: false, reason: safeReason(error) };
      }
    },
  };
}
