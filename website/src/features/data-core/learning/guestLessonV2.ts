import type Dexie from "dexie";
import type { Transaction } from "dexie";
import type { JsonValue } from "../dataContracts.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import { bookmarkRowV2Schema, lessonRowV2Schema } from "../local/recordsV2.ts";
import { targetStorageError } from "../local/targetStorageError.ts";
import {
  epochSchema,
  operationIdSchema,
  targetContentId,
} from "../review/quizContractsV2.ts";
import type { TargetDataResult } from "../sync/errorsV2.ts";
import { LESSON_OPEN_INTERVAL_MS } from "./lessonContract.ts";

type Receipt = {
  operationId: string;
  operationType: string;
  payloadHash: string;
  resultReference: null;
  processedAt: number;
};
type Store = "guestLessonProgress" | "guestBookmarks";
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const success = { ok: true, value: null } as const;

export function createTargetGuestLesson(
  db: Dexie,
  fence: TargetOwnerFence,
  lessonId: string,
  now = Date.now,
) {
  const guest =
    fence.ownerKey.startsWith("guest:") &&
    targetContentId.safeParse(lessonId).success;
  async function mutate(
    store: Store,
    operationType: "OPEN_LESSON" | "SET_BOOKMARK",
    operationId: string,
    fields: readonly JsonValue[],
    apply: (tx: Transaction, at: number) => Promise<void>,
  ): Promise<TargetDataResult<null>> {
    if (!fence.isCurrent()) return cancelled;
    if (!guest || !operationIdSchema.safeParse(operationId).success)
      return invalid;
    try {
      const bytes = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(JSON.stringify([operationType, ...fields])),
      );
      const payloadHash = Array.from(new Uint8Array(bytes), (v) =>
        v.toString(16).padStart(2, "0"),
      ).join("");
      if (!fence.isCurrent()) return cancelled;
      const reply = await db.transaction(
        "rw",
        ["metadata", "guestOperationReceipts", store],
        async (tx) => {
          await assertTargetOwner(tx, fence);
          const receipts = tx.table<Receipt, string>("guestOperationReceipts");
          const found = await receipts.get(operationId);
          if (found)
            return found.operationType === operationType &&
              found.payloadHash === payloadHash &&
              found.resultReference === null
              ? success
              : { ok: false as const, reason: "OPERATION_CONFLICT" as const };
          const at = now();
          if (!epochSchema.safeParse(at).success) return invalid;
          await apply(tx, at);
          await receipts.add({
            operationId,
            operationType,
            payloadHash,
            resultReference: null,
            processedAt: at,
          });
          await assertTargetOwner(tx, fence);
          return success;
        },
      );
      return fence.isCurrent() ? reply : cancelled;
    } catch (error) {
      return { ok: false, reason: targetStorageError(error) };
    }
  }
  async function read() {
    if (!guest || !fence.isCurrent()) return undefined;
    try {
      return await db.transaction(
        "r",
        ["metadata", "guestLessonProgress", "guestBookmarks"],
        async (tx) => {
          await assertTargetOwner(tx, fence);
          const raw = await tx.table("guestLessonProgress").get(lessonId);
          const bookmark = await tx
            .table("guestBookmarks")
            .get(["LESSON", lessonId]);
          const parsed =
            raw === undefined ? undefined : lessonRowV2Schema.parse(raw);
          await assertTargetOwner(tx, fence);
          return {
            status: parsed?.status ?? ("NOT_STARTED" as const),
            bookmarked:
              bookmark !== undefined &&
              bookmarkRowV2Schema.parse(bookmark).targetId === lessonId,
          };
        },
      );
    } catch {
      return undefined;
    }
  }
  return {
    read,
    open: (operationId: string) =>
      mutate(
        "guestLessonProgress",
        "OPEN_LESSON",
        operationId,
        [lessonId],
        async (tx, at) => {
          const table = tx.table("guestLessonProgress");
          const raw = await table.get(lessonId);
          if (raw === undefined) {
            await table.add(
              lessonRowV2Schema.parse({
                lessonId,
                status: "IN_PROGRESS",
                startedAt: at,
                completedAt: null,
                lastAccessedAt: at,
                updatedAt: at,
              }),
            );
          } else {
            const row = lessonRowV2Schema.parse(raw);
            if (at >= row.lastAccessedAt + LESSON_OPEN_INTERVAL_MS)
              await table.put({
                ...row,
                lastAccessedAt: at,
                updatedAt: Math.max(at, row.updatedAt),
              });
          }
        },
      ),
    bookmark: (operationId: string, on: boolean) =>
      mutate(
        "guestBookmarks",
        "SET_BOOKMARK",
        operationId,
        ["LESSON", lessonId, on],
        async (tx, at) => {
          const table = tx.table("guestBookmarks");
          const key = ["LESSON", lessonId];
          if (!on) await table.delete(key);
          else if (!(await table.get(key)))
            await table.add(
              bookmarkRowV2Schema.parse({
                targetType: "LESSON",
                targetId: lessonId,
                createdAt: at,
              }),
            );
        },
      ),
  };
}
