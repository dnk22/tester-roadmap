import type { Dexie, Transaction } from "dexie";
import {
  assessPracticeV2,
  resolvePracticePersistence,
  type AssessmentDefinition,
} from "../../practice/registry/assessPracticeV2.ts";
import { jsonBytes, PRACTICE_RESULT_BYTES } from "../history/historyV2.ts";
import { learningStorageError } from "../learning/localLearning.ts";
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
  targetErrorCode,
  type TargetDataError,
  type TargetDataResult,
} from "../sync/errorsV2.ts";
import type { TargetPendingRow } from "../sync/pendingV2.ts";
import { canonicalPracticeUtc } from "./practiceRpcContractsV2.ts";

export const PRACTICE_DRAFT_STORES = [
  "metadata",
  "practiceDrafts",
  "pendingOperations",
];
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const conflict = { ok: false, reason: "OPERATION_CONFLICT" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const stale = { ok: false, reason: "CONTENT_VERSION_MISMATCH" } as const;

export function practiceDraftMatchesDefinition(
  row: TargetPracticeDraft,
  definition: AssessmentDefinition,
) {
  const codec = resolvePracticePersistence(definition)?.draft;
  return Boolean(
    codec &&
    row.practiceId === definition.id &&
    row.practiceVersion === definition.version &&
    row.componentKey === definition.componentKey &&
    row.engineVersion === definition.engineVersion &&
    row.draftSchemaVersion === codec.version &&
    codec.normalize(definition.config, row.data) &&
    jsonBytes(row.data) <= PRACTICE_RESULT_BYTES,
  );
}

export function practiceDraftMatchesSubmission(
  definition: AssessmentDefinition,
  draft: TargetPracticeDraft,
  attemptId: string,
) {
  if (!practiceDraftMatchesDefinition(draft, definition)) return undefined;
  const codec = resolvePracticePersistence(definition)?.draft;
  const payload = codec?.submission(draft.data);
  return assessPracticeV2(definition, {
    attemptId,
    practiceId: draft.practiceId,
    practiceVersion: draft.practiceVersion,
    engineVersion: draft.engineVersion,
    startedAt: new Date(draft.startedAt).toISOString(),
    submission: payload,
  });
}

export async function pendingPracticeForDraft(
  tx: Transaction,
  fence: TargetOwnerFence,
  draft: TargetPracticeDraft,
) {
  if (!fence.ownerKey.startsWith("account:")) return undefined;
  const uid = fence.ownerKey.slice("account:".length);
  return tx
    .table<TargetPendingRow, string>("pendingOperations")
    .where("[userId+createdAt]")
    .between([uid, 0], [uid, Number.MAX_SAFE_INTEGER], true, true)
    .filter(
      (row) =>
        row.operationType === "SUBMIT_PRACTICE" &&
        row.payload.practiceId === draft.practiceId &&
        typeof row.payload.startedAt === "string" &&
        canonicalPracticeUtc(row.payload.startedAt) ===
          canonicalPracticeUtc(new Date(draft.startedAt).toISOString()),
    )
    .first();
}

type PracticeDraftRead =
  | { kind: "ABSENT" }
  | { kind: "EDITING" | "INCOMPATIBLE"; draft: TargetPracticeDraft }
  | { kind: "PENDING"; draft: TargetPracticeDraft; operationId: string }
  | {
      kind: "FAILED";
      draft: TargetPracticeDraft;
      operationId: string;
      reason: TargetDataError;
    };

export async function restoreTargetPracticeDraft(
  db: Dexie,
  fence: TargetOwnerFence,
  definition: AssessmentDefinition,
): Promise<TargetDataResult<PracticeDraftRead>> {
  if (!fence.isCurrent()) return cancelled;
  try {
    const result = await db.transaction(
      "r",
      PRACTICE_DRAFT_STORES,
      async (tx): Promise<PracticeDraftRead> => {
        await assertTargetOwner(tx, fence);
        const row: unknown = await tx
          .table("practiceDrafts")
          .get([fence.ownerKey, definition.id]);
        if (row === undefined) return { kind: "ABSENT" };
        const draft = targetPracticeDraftSchema.parse(row);
        const pending = await pendingPracticeForDraft(tx, fence, draft);
        if (pending)
          return pending.status === "FAILED"
            ? {
                kind: "FAILED",
                draft,
                operationId: pending.operationId,
                reason: targetErrorCode(pending.lastErrorCode),
              }
            : { kind: "PENDING", draft, operationId: pending.operationId };

        return {
          kind: practiceDraftMatchesDefinition(draft, definition)
            ? "EDITING"
            : "INCOMPATIBLE",
          draft,
        };
      },
    );
    return fence.isCurrent() ? { ok: true, value: result } : cancelled;
  } catch (error) {
    return fence.isCurrent()
      ? { ok: false, reason: learningStorageError(error) }
      : cancelled;
  }
}

/** Reset and incompatible restart replace only the editable draft, never saved evidence. */
export async function writeTargetPracticeDraft(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  definition: AssessmentDefinition;
  change:
    | { kind: "EDIT"; expectedUpdatedAt: number | null; data: unknown }
    | { kind: "RESET" | "RESTART_INCOMPATIBLE"; expectedUpdatedAt: number };
  now: number;
}): Promise<TargetDataResult<TargetPracticeDraft>> {
  const { db, fence, definition, change, now } = input;
  const codec = resolvePracticePersistence(definition)?.draft;
  if (!fence.isCurrent()) return cancelled;
  if (!codec || !epochSchema.safeParse(now).success) return invalid;
  const data = codec.normalize(
    definition.config,
    change.kind === "EDIT" ? change.data : codec.blank(),
  );
  if (!data || jsonBytes(data) > PRACTICE_RESULT_BYTES) return invalid;
  try {
    const result = await db.transaction(
      "rw",
      PRACTICE_DRAFT_STORES,
      async (tx): Promise<TargetDataResult<TargetPracticeDraft>> => {
        await assertTargetOwner(tx, fence);
        const store = tx.table("practiceDrafts");
        const raw: unknown = await store.get([fence.ownerKey, definition.id]);
        const previous =
          raw === undefined ? undefined : targetPracticeDraftSchema.parse(raw);
        if (
          (previous?.updatedAt ?? null) !== change.expectedUpdatedAt ||
          (previous && (await pendingPracticeForDraft(tx, fence, previous)))
        )
          return conflict;
        if (previous) {
          const compatible = practiceDraftMatchesDefinition(
            previous,
            definition,
          );
          if (!compatible && change.kind !== "RESTART_INCOMPATIBLE")
            return stale;
          if (compatible && change.kind === "RESTART_INCOMPATIBLE")
            return conflict;
        } else if (change.kind !== "EDIT") return conflict;
        const next = targetPracticeDraftSchema.safeParse({
          ownerKey: fence.ownerKey,
          practiceId: definition.id,
          practiceVersion: definition.version,
          componentKey: definition.componentKey,
          engineVersion: definition.engineVersion,
          draftSchemaVersion: codec.version,
          data,
          startedAt:
            change.kind === "EDIT" ? (previous?.startedAt ?? now) : now,
          updatedAt: previous ? Math.max(previous.updatedAt + 1, now) : now,
        });
        if (!next.success) return invalid;
        await store.put(next.data);
        await assertTargetOwner(tx, fence);
        return { ok: true, value: next.data };
      },
    );
    return fence.isCurrent() ? result : cancelled;
  } catch (error) {
    return fence.isCurrent()
      ? { ok: false, reason: learningStorageError(error) }
      : cancelled;
  }
}
