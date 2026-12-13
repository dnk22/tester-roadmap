import type Dexie from "dexie";
import type { Transaction } from "dexie";
import { z } from "astro/zod";
import { createQuizRequestSchema } from "../../quiz/core/quizSchemas.ts";
import {
  bankRevisionSchema,
  contentExpectationSchema,
  type ContentExpectation,
} from "../contentExpectationV2.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  targetQuizDraftSchema,
  type TargetQuizDraft,
} from "../local/draftsV2.ts";
import type { TargetDataResult } from "../sync/errorsV2.ts";
import { epochSchema, operationIdSchema } from "./quizContractsV2.ts";

const intentSchema = z.strictObject({
  ownerKey: z.string(),
  draftKey: z.string(),
  updatedAt: epochSchema,
  generation: operationIdSchema,
  request: createQuizRequestSchema,
  stage: z.enum(["RESERVED", "SENT"]),
  expectation: contentExpectationSchema,
  bankRevision: bankRevisionSchema,
  replaces: operationIdSchema.optional(),
});
type Intent = z.infer<typeof intentSchema>;
const prefix = "@create:";
const maxUncertainCreates = 20;
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const conflict = { ok: false, reason: "OPERATION_CONFLICT" } as const;

/**
 * Persist only the no-content create request in the existing owner-scoped
 * draft store. A separate key cannot be mistaken for a valid quiz draft. Its
 * fenced UUID survives a reload after the server committed but the ACK was lost.
 */
export async function readAccountQuizCreate(
  db: Dexie,
  fence: TargetOwnerFence,
  key: string,
): Promise<TargetDataResult<Intent | null>> {
  if (!fence.isCurrent()) return cancelled;
  if (!fence.ownerKey.startsWith("account:")) return invalid;
  try {
    const result = await db.transaction(
      "r",
      ["metadata", "quizDrafts"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const raw: unknown = await tx
          .table("quizDrafts")
          .get([fence.ownerKey, prefix + key]);
        await assertTargetOwner(tx, fence);
        if (raw === undefined) return { ok: true, value: null } as const;
        const row = intentSchema.safeParse(raw);
        return row.success &&
          row.data.ownerKey === fence.ownerKey &&
          row.data.generation === fence.generation &&
          row.data.draftKey === prefix + key
          ? ({ ok: true, value: row.data } as const)
          : conflict;
      },
    );
    return fence.isCurrent() ? result : cancelled;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

export async function reserveAccountQuizCreate(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  key: string;
  request: unknown;
  expectation: ContentExpectation;
  bankRevision: string;
  replaces?: string;
  now: number;
}): Promise<TargetDataResult<{ intent: Intent; replay: boolean }>> {
  const { db, fence, key } = input;
  if (!fence.isCurrent()) return cancelled;
  const value = intentSchema.safeParse({
    ownerKey: fence.ownerKey,
    generation: fence.generation,
    draftKey: prefix + key,
    updatedAt: input.now,
    request: input.request,
    stage: "RESERVED",
    expectation: input.expectation,
    bankRevision: input.bankRevision,
    replaces: input.replaces,
  });
  if (!fence.ownerKey.startsWith("account:") || !value.success) return invalid;
  try {
    const response = await db.transaction(
      "rw",
      ["metadata", "quizDrafts"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const drafts = tx.table("quizDrafts");
        const keyTuple = [fence.ownerKey, value.data.draftKey];
        const previous: unknown = await drafts.get(keyTuple);
        if (previous !== undefined) {
          const parsed = intentSchema.safeParse(previous);
          if (
            !parsed.success ||
            parsed.data.ownerKey !== fence.ownerKey ||
            parsed.data.draftKey !== value.data.draftKey ||
            parsed.data.generation !== fence.generation ||
            parsed.data.replaces !== value.data.replaces
          )
            return conflict;
          return {
            ok: true,
            value: { intent: parsed.data, replay: true },
          } as const;
        }
        const current: unknown = await drafts.get([fence.ownerKey, key]);
        if (current !== undefined || input.replaces) {
          const saved = targetQuizDraftSchema.safeParse(current);
          if (
            !saved.success ||
            saved.data.attemptId !== input.replaces ||
            saved.data.submissionState !== "EDITING"
          )
            return conflict;
        }
        const count = await drafts
          .where("[ownerKey+draftKey]")
          .between(
            [fence.ownerKey, prefix],
            [fence.ownerKey, prefix + "\uffff"],
            true,
            false,
          )
          .limit(maxUncertainCreates)
          .count();
        if (count >= maxUncertainCreates)
          return { ok: false, reason: "ASSIGNMENT_LIMIT_REACHED" } as const;
        await drafts.add(value.data);
        await assertTargetOwner(tx, fence);
        return {
          ok: true,
          value: { intent: value.data, replay: false },
        } as const;
      },
    );
    return fence.isCurrent() ? response : cancelled;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

export async function transitionAccountQuizCreate(
  db: Dexie,
  fence: TargetOwnerFence,
  intent: Intent,
  action: "SEND" | "CLEAR_UNSENT" | "CLEAR_TERMINAL",
): Promise<TargetDataResult<null>> {
  if (!fence.isCurrent()) return cancelled;
  try {
    const result = await db.transaction(
      "rw",
      ["metadata", "quizDrafts"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const drafts = tx.table("quizDrafts");
        const key = [fence.ownerKey, intent.draftKey];
        const row = intentSchema.safeParse(await drafts.get(key));
        if (
          !row.success ||
          row.data.generation !== fence.generation ||
          row.data.request.attemptId !== intent.request.attemptId
        )
          return conflict;
        if (action === "SEND") {
          if (row.data.stage === "RESERVED")
            await drafts.put({ ...row.data, stage: "SENT" });
        } else if (
          action === "CLEAR_TERMINAL" ||
          row.data.stage === "RESERVED"
        ) {
          await drafts.delete(key);
        }
        await assertTargetOwner(tx, fence);
        return { ok: true, value: null } as const;
      },
    );
    return fence.isCurrent() ? result : cancelled;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

/** Completes the durable reservation inside the very transaction that saves
 * the fixed assignment. An interruption cannot leave a completed journal. */
export function finalizeAccountQuizCreate(
  fence: TargetOwnerFence,
  intent: Intent,
) {
  return async (tx: Transaction, draft: TargetQuizDraft) => {
    if (
      draft.attemptId !== intent.request.attemptId ||
      draft.ownerKey !== fence.ownerKey ||
      intent.draftKey !== prefix + draft.draftKey ||
      intent.generation !== fence.generation
    )
      throw new Error(
        "Account create reservation does not match the saved assignment.",
      );
    const table = tx.table("quizDrafts");
    const key = [fence.ownerKey, intent.draftKey];
    const stored: unknown = await table.get(key);
    if (stored === undefined) return;
    const same = intentSchema.safeParse(stored);
    if (
      !same.success ||
      same.data.request.attemptId !== draft.attemptId ||
      same.data.generation !== fence.generation
    )
      throw new Error("Account create reservation changed before save.");
    await table.delete(key);
  };
}
