import Dexie, { type Transaction } from "dexie";
import { z } from "astro/zod";
import { practiceSubmissionSchema } from "../../practice/core/practiceSchemas.ts";
import type { JsonObject, OperationType } from "../dataContracts.ts";
import { jsonBytes } from "../history/historyV2.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  targetPracticeDraftSchema,
  targetQuizDraftSchema,
} from "../local/draftsV2.ts";
import {
  artifactBodySchema,
  artifactTypeSchema,
  bookmarkTypeSchema,
} from "../local/recordsV2.ts";
import { normalizeArtifact } from "../practice/practiceContract.ts";
import {
  accountQuizSubmitSchema,
  epochSchema,
  matchesAssignmentAnswers,
  operationIdSchema,
  targetContentId,
} from "../review/quizContractsV2.ts";
import { PENDING_BYTE_LIMIT, PENDING_LIMIT } from "./retryPolicy.ts";

export const targetMutationSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("OPEN_LESSON"),
    input: z.strictObject({
      operationId: operationIdSchema,
      lessonId: targetContentId,
    }),
  }),
  z.strictObject({
    kind: z.literal("OPEN_PRACTICE"),
    input: z.strictObject({
      operationId: operationIdSchema,
      practiceId: targetContentId,
    }),
  }),
  z.strictObject({
    kind: z.literal("SUBMIT_QUIZ"),
    input: accountQuizSubmitSchema,
  }),
  z.strictObject({
    kind: z.literal("SUBMIT_PRACTICE"),
    input: practiceSubmissionSchema,
  }),
  z.strictObject({
    kind: z.literal("DELETE_ARTIFACT"),
    input: z.strictObject({
      operationId: operationIdSchema,
      artifactId: operationIdSchema,
    }),
  }),
  z.strictObject({
    kind: z.literal("SET_BOOKMARK"),
    input: z.strictObject({
      operationId: operationIdSchema,
      targetType: bookmarkTypeSchema,
      targetId: targetContentId,
      bookmarked: z.boolean(),
    }),
  }),
  z.strictObject({
    kind: z.literal("SAVE_ARTIFACT"),
    input: z
      .strictObject({
        operationId: operationIdSchema,
        artifactId: operationIdSchema,
        practiceId: targetContentId,
        artifactType: artifactTypeSchema,
        title: z.string(),
        schemaVersion: z.literal(1),
        content: artifactBodySchema,
      })
      .refine((input) => normalizeArtifact(input) !== undefined),
  }),
]);
export type TargetMutation = z.infer<typeof targetMutationSchema>;
export type PackedTargetMutation = {
  operationId: string;
  operationType: OperationType;
  schemaVersion: 2;
  payload: JsonObject;
};

export function packTargetMutation(
  input: unknown,
): PackedTargetMutation | undefined {
  const checked = targetMutationSchema.safeParse(input);
  if (!checked.success) return undefined;
  const request = checked.data;
  if (request.kind === "SUBMIT_QUIZ" || request.kind === "SUBMIT_PRACTICE") {
    const { attemptId, ...payload } = request.input;
    return {
      operationId: attemptId,
      operationType: request.kind,
      schemaVersion: 2,
      payload,
    };
  }
  const { operationId, ...payload } = request.input;
  return {
    operationId,
    operationType: request.kind,
    schemaVersion: 2,
    payload,
  };
}

export function unpackTargetMutation(stored: PackedTargetMutation) {
  if (
    stored.schemaVersion !== 2 ||
    !stored.payload ||
    typeof stored.payload !== "object" ||
    "operationId" in stored.payload ||
    "attemptId" in stored.payload
  )
    return undefined;
  const field =
    stored.operationType === "SUBMIT_QUIZ" ||
    stored.operationType === "SUBMIT_PRACTICE"
      ? "attemptId"
      : "operationId";
  const parsed = targetMutationSchema.safeParse({
    kind: stored.operationType,
    input: { ...stored.payload, [field]: stored.operationId },
  });
  return parsed.success ? parsed.data : undefined;
}

export type TargetPendingRow = PackedTargetMutation & {
  userId: string;
  status: "PENDING" | "SYNCING" | "FAILED";
  retryCount: number;
  createdAt: number;
  updatedAt: number;
  nextRetryAt: number | null;
  lastErrorCode: string | null;
};

function samePayload(a: JsonObject[string], b: JsonObject[string]): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) || Array.isArray(b))
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((value, i) => samePayload(value, b[i]!))
    );
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.hasOwn(b, key) && samePayload(a[key]!, b[key]!))
  );
}

/** Called with the common per-UID browser lock held by the dispatcher. */
export async function firstTargetPending(tx: Transaction, userId: string) {
  const rows = await tx
    .table<TargetPendingRow, string>("pendingOperations")
    .where("[userId+createdAt]")
    .between([userId, 0], [userId, Number.MAX_SAFE_INTEGER], true, true)
    .toArray();
  return rows.toSorted(
    (a, b) =>
      a.createdAt - b.createdAt ||
      (a.operationId < b.operationId
        ? -1
        : a.operationId > b.operationId
          ? 1
          : 0),
  )[0];
}

export function sameTargetPendingClaim(
  actual: TargetPendingRow,
  claim: TargetPendingRow,
) {
  return (
    actual.userId === claim.userId &&
    actual.operationId === claim.operationId &&
    actual.schemaVersion === claim.schemaVersion &&
    actual.operationType === claim.operationType &&
    actual.status === "SYNCING" &&
    claim.status === "SYNCING" &&
    actual.createdAt === claim.createdAt &&
    actual.updatedAt === claim.updatedAt &&
    actual.retryCount === claim.retryCount &&
    samePayload(actual.payload, claim.payload)
  );
}

type DraftExpectation = {
  key: string;
  updatedAt: number;
};
type Admission =
  "ENQUEUED" | "ALREADY_QUEUED" | "INVALID" | "CONFLICT" | "QUEUE_FULL";

// Caller owns a single rw transaction over metadata, pendingOperations and
// the matching draft store. No network, hashing or UI side effects inside.
export async function admitTargetMutation(
  tx: Transaction,
  fence: TargetOwnerFence,
  input: unknown,
  now: number,
  expected?: DraftExpectation,
): Promise<Admission> {
  const request = targetMutationSchema.safeParse(input);
  const packed = packTargetMutation(input);
  if (
    !request.success ||
    !packed ||
    !epochSchema.safeParse(now).success ||
    !fence.ownerKey.startsWith("account:")
  )
    return "INVALID";
  await assertTargetOwner(tx, fence);
  const userId = fence.ownerKey.slice("account:".length);
  const table = tx.table<TargetPendingRow, string>("pendingOperations");
  const existing = await table.get(packed.operationId);
  if (existing)
    return existing.userId === userId &&
      existing.schemaVersion === 2 &&
      existing.operationType === packed.operationType &&
      samePayload(existing.payload, packed.payload)
      ? "ALREADY_QUEUED"
      : "CONFLICT";

  const row: TargetPendingRow = {
    ...packed,
    userId,
    status: "PENDING",
    retryCount: 0,
    createdAt: now,
    updatedAt: now,
    nextRetryAt: null,
    lastErrorCode: null,
  };
  const others = await table
    .where("[userId+createdAt]")
    .between([userId, Dexie.minKey], [userId, Dexie.maxKey], true, true)
    .toArray();
  if (
    others.length >= PENDING_LIMIT ||
    others.reduce((sum, item) => sum + jsonBytes(item), jsonBytes(row)) >
      PENDING_BYTE_LIMIT
  )
    return "QUEUE_FULL";

  try {
    const mutation = request.data;
    if (mutation.kind === "SUBMIT_QUIZ") {
      if (!expected) return "INVALID";
      const drafts = tx.table("quizDrafts");
      const draft = targetQuizDraftSchema.safeParse(
        await drafts.get([fence.ownerKey, expected.key]),
      );
      if (
        !draft.success ||
        draft.data.updatedAt !== expected.updatedAt ||
        draft.data.attemptId !== packed.operationId ||
        draft.data.expiresAt <= now ||
        now < draft.data.createdAt ||
        draft.data.submissionState !== "EDITING" ||
        !matchesAssignmentAnswers(
          draft.data.questions,
          mutation.input.answers,
        ) ||
        !mutation.input.answers.every((answer, index) =>
          samePayload(
            answer.selectedAnswerIds,
            draft.data.questions[index]?.options
              .filter(({ id }) =>
                draft.data.answers[answer.questionId]?.includes(id),
              )
              .map(({ id }) => id) ?? [],
          ),
        )
      )
        return "CONFLICT";
      await assertTargetOwner(tx, fence);
      await drafts.put({
        ...draft.data,
        submissionState: "SUBMIT_PENDING",
        answers: Object.fromEntries(
          mutation.input.answers.map(({ questionId, selectedAnswerIds }) => [
            questionId,
            selectedAnswerIds,
          ]),
        ),
        // An edit may advance the compare-and-swap token within one clock tick.
        updatedAt: Math.max(now, draft.data.updatedAt),
      });
    } else if (mutation.kind === "SUBMIT_PRACTICE") {
      if (!expected || expected.key !== mutation.input.practiceId)
        return "INVALID";
      const draft = targetPracticeDraftSchema.safeParse(
        await tx.table("practiceDrafts").get([fence.ownerKey, expected.key]),
      );
      if (
        !draft.success ||
        draft.data.updatedAt !== expected.updatedAt ||
        draft.data.practiceVersion !== mutation.input.practiceVersion ||
        draft.data.engineVersion !== mutation.input.engineVersion ||
        Date.parse(mutation.input.startedAt) !== draft.data.startedAt
      )
        return "CONFLICT";
      if (
        others.some(
          (item) =>
            item.operationType === "SUBMIT_PRACTICE" &&
            item.payload.practiceId === draft.data.practiceId &&
            typeof item.payload.startedAt === "string" &&
            Date.parse(item.payload.startedAt) === draft.data.startedAt,
        )
      )
        return "CONFLICT";
      // The queue row is the immutable submitted practice snapshot. UI edits that
      // could change it remain deferred to the .5 integration.
    }
    await assertTargetOwner(tx, fence);
    await table.add(row);
    await assertTargetOwner(tx, fence);
    return "ENQUEUED";
  } catch (error) {
    tx.abort();
    throw error;
  }
}
