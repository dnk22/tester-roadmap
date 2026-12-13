import type { LessonProgress } from "../../../../../src/features/data-core/dataContracts.ts";
import {
  type DataError,
  mapStorageError,
} from "../../../../../src/features/data-core/dataErrors.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import {
  type GuestDataOwner,
  ObsoleteDataOwnerError,
  assertGuestOwner,
} from "../local/localOwner.ts";
import type { LearningRepository } from "../repositories.ts";
import {
  isContentId,
  isOperationId,
  LESSON_OPEN_INTERVAL_MS,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";

export function learningStorageError(error: unknown): DataError {
  return error instanceof ObsoleteDataOwnerError
    ? "CANCELLED"
    : mapStorageError(error);
}

function iso(timestamp: number) {
  return new Date(timestamp).toISOString();
}

async function lessonOpenHash(lessonId: string) {
  const payload = '["OPEN_LESSON", ' + JSON.stringify(lessonId) + "]";
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(payload),
  );
  return [...new Uint8Array(hash)]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
}

export function createLocalLearningRepository(
  db: UserDataDatabase,
  owner: GuestDataOwner,
  isKnownLesson: (id: string) => boolean,
  now = Date.now,
): LearningRepository {
  return {
    async getLessonStatusMap(lessonIds, options) {
      if (!owner.isCurrent() || options?.signal?.aborted)
        return { ok: false, reason: "CANCELLED" };
      if (lessonIds?.some((id) => !isContentId(id)))
        return { ok: false, reason: "VALIDATION_ERROR" };
      try {
        const rows = await db.transaction(
          "r",
          [db.guestLessonProgress, db.metadata],
          async () => {
            await assertGuestOwner(db, owner);
            return lessonIds
              ? db.guestLessonProgress.bulkGet([...new Set(lessonIds)])
              : db.guestLessonProgress.toArray();
          },
        );
        if (!owner.isCurrent() || options?.signal?.aborted)
          return { ok: false, reason: "CANCELLED" };
        return {
          ok: true,
          value: Object.fromEntries(
            rows.flatMap((row) => (row ? [[row.lessonId, row.status]] : [])),
          ),
        };
      } catch (error) {
        return { ok: false, reason: learningStorageError(error) };
      }
    },

    async openLesson({ lessonId, operationId }) {
      if (!owner.isCurrent()) return { ok: false, reason: "CANCELLED" };
      if (!isContentId(lessonId) || !isOperationId(operationId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      try {
        const payloadHash = await lessonOpenHash(lessonId);
        const result = await db.transaction(
          "rw",
          [db.guestLessonProgress, db.guestOperationReceipts, db.metadata],
          async () => {
            await assertGuestOwner(db, owner);
            const receipt = await db.guestOperationReceipts.get(operationId);
            if (receipt) {
              if (
                receipt.operationType !== "OPEN_LESSON" ||
                receipt.payloadHash !== payloadHash
              )
                return {
                  ok: false as const,
                  reason: "OPERATION_CONFLICT" as const,
                };
              return {
                ok: true as const,
                value: {
                  status: "ALREADY_PROCESSED" as const,
                  operationId,
                  processedAt: iso(receipt.processedAt),
                  resultReference: receipt.resultReference,
                },
              };
            }
            if (!isKnownLesson(lessonId))
              return {
                ok: false as const,
                reason: "CONTENT_NOT_FOUND" as const,
              };
            const current = await db.guestLessonProgress.get(lessonId);
            const at = now();
            const canRefresh =
              !current ||
              at >= current.lastAccessedAt + LESSON_OPEN_INTERVAL_MS;
            const next = current
              ? {
                  ...current,
                  lastAccessedAt: canRefresh ? at : current.lastAccessedAt,
                  updatedAt: canRefresh
                    ? Math.max(at, current.updatedAt)
                    : current.updatedAt,
                }
              : {
                  lessonId,
                  status: "IN_PROGRESS" as const,
                  startedAt: at,
                  completedAt: null,
                  lastAccessedAt: at,
                  updatedAt: at,
                };
            if (!owner.isCurrent()) throw new ObsoleteDataOwnerError();
            if (canRefresh) await db.guestLessonProgress.put(next);
            await db.guestOperationReceipts.add({
              operationId,
              operationType: "OPEN_LESSON",
              payloadHash,
              resultReference: null,
              processedAt: at,
            });
            const value: LessonProgress = {
              ...next,
              startedAt: iso(next.startedAt),
              completedAt:
                next.completedAt === null ? null : iso(next.completedAt),
              lastAccessedAt: iso(next.lastAccessedAt),
              updatedAt: iso(next.updatedAt),
            };
            return { ok: true as const, value };
          },
        );
        return owner.isCurrent() ? result : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return { ok: false, reason: learningStorageError(error) };
      }
    },
  };
}
