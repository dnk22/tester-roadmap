import type Dexie from "dexie";
import { isExactSelection } from "../../../utils/exactSelection.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import type { TargetQuizDraft } from "../local/draftsV2.ts";
import { targetErrorCode, type TargetDataResult } from "../sync/errorsV2.ts";
import {
  unpackTargetMutation,
  type TargetPendingRow,
} from "../sync/pendingV2.ts";
import { matchesAssignmentAnswers } from "./quizContractsV2.ts";

type View =
  | null
  | (Pick<TargetPendingRow, "status" | "nextRetryAt"> & {
      reason: ReturnType<typeof targetErrorCode> | null;
    });
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;

export async function readTargetQuizPending(
  db: Dexie,
  fence: TargetOwnerFence,
  draft: TargetQuizDraft,
): Promise<TargetDataResult<View>> {
  if (!fence.isCurrent()) return cancelled;
  if (
    !fence.ownerKey.startsWith("account:") ||
    draft.ownerKey !== fence.ownerKey
  )
    return invalid;
  try {
    const result = await db.transaction(
      "r",
      ["metadata", "pendingOperations"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const row: TargetPendingRow | undefined = await tx
          .table("pendingOperations")
          .get(draft.attemptId);
        await assertTargetOwner(tx, fence);
        if (!row) return { ok: true, value: null } as const;
        const operation = unpackTargetMutation(row);
        if (
          !operation ||
          operation.kind !== "SUBMIT_QUIZ" ||
          draft.attemptId !== operation.input.attemptId ||
          row.userId !== fence.ownerKey.slice("account:".length) ||
          !matchesAssignmentAnswers(draft.questions, operation.input.answers) ||
          !operation.input.answers.every((item) =>
            isExactSelection(
              draft.answers[item.questionId] ?? [],
              item.selectedAnswerIds,
            ),
          )
        ) {
          return { ok: false, reason: "OPERATION_CONFLICT" } as const;
        }
        return {
          ok: true,
          value: {
            status: row.status,
            nextRetryAt: row.nextRetryAt,
            reason: row.lastErrorCode
              ? targetErrorCode(row.lastErrorCode)
              : null,
          },
        } as const;
      },
    );
    return fence.isCurrent() ? result : cancelled;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}
