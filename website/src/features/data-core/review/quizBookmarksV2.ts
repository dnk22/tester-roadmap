import type Dexie from "dexie";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import { bookmarkRowV2Schema } from "../local/recordsV2.ts";
import type { TargetDataResult } from "../sync/errorsV2.ts";
import {
  epochSchema,
  operationIdSchema,
  targetContentId,
} from "./quizContractsV2.ts";

type BookmarkReceipt = {
  operationId: string;
  operationType: string;
  payloadHash: string;
  resultReference: string | null;
  processedAt: number;
};
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;

/** Called after eligibility was checked for additions. Removing an old
 * bookmark is allowed even when its question has been archived. */
export async function setGuestQuizBookmark(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  id: string;
  operationId: string;
  bookmarked: boolean;
  now: number;
}): Promise<TargetDataResult<null>> {
  const { db, fence, id, operationId, bookmarked, now } = input;
  if (!fence.isCurrent()) return cancelled;
  if (
    !fence.ownerKey.startsWith("guest:") ||
    !targetContentId.safeParse(id).success ||
    !operationIdSchema.safeParse(operationId).success ||
    !epochSchema.safeParse(now).success
  )
    return invalid;
  try {
    const hash = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(JSON.stringify(["QUESTION", id, bookmarked])),
    );
    if (!fence.isCurrent()) return cancelled;
    const payloadHash = Array.from(new Uint8Array(hash), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    const result = await db.transaction(
      "rw",
      ["metadata", "guestBookmarks", "guestOperationReceipts"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const receipts = tx.table<BookmarkReceipt, string>(
          "guestOperationReceipts",
        );
        const prior = await receipts.get(operationId);
        if (prior) {
          return prior.operationType === "SET_BOOKMARK" &&
            prior.payloadHash === payloadHash
            ? ({ ok: true, value: null } as const)
            : ({ ok: false, reason: "OPERATION_CONFLICT" } as const);
        }
        const target = tx.table("guestBookmarks");
        const key = ["QUESTION", id];
        if (!bookmarked) await target.delete(key);
        else {
          const row: unknown = await target.get(key);
          if (row === undefined)
            await target.add(
              bookmarkRowV2Schema.parse({
                targetType: "QUESTION",
                targetId: id,
                createdAt: now,
              }),
            );
          else {
            const saved = bookmarkRowV2Schema.parse(row);
            if (saved.targetType !== "QUESTION" || saved.targetId !== id)
              return invalid;
          }
        }
        await receipts.add({
          operationId,
          operationType: "SET_BOOKMARK",
          payloadHash,
          resultReference: null,
          processedAt: now,
        });
        await assertTargetOwner(tx, fence);
        return { ok: true, value: null } as const;
      },
    );
    return fence.isCurrent() ? result : cancelled;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}
