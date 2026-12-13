import Dexie from "dexie";
import type { Transaction } from "dexie";
import type {
  JsonValue,
  PageInput,
  SaveArtifactRequest,
} from "../dataContracts.ts";
import { attemptBoundary, attemptPage } from "../history/attemptCursor.ts";
import { ARTIFACT_BYTES, jsonBytes } from "../history/historyV2.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  artifactRowV2Schema,
  bookmarkRowV2Schema,
  practiceAttemptRowV2Schema,
  practiceProgressRowV2Schema,
} from "../local/recordsV2.ts";
import {
  epochSchema,
  operationIdSchema,
  targetContentId,
} from "../review/quizContractsV2.ts";
import type { TargetDataResult } from "../sync/errorsV2.ts";
import { artifactBoundary, artifactPage } from "./collectionCursor.ts";
import { targetPracticeDetailSchema } from "./practiceRpcContractsV2.ts";
import { normalizeArtifact } from "./practiceContract.ts";

const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const notFound = { ok: false, reason: "NOT_FOUND" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const conflict = { ok: false, reason: "OPERATION_CONFLICT" } as const;
const success = { ok: true, value: null } as const;
type Mutation =
  "OPEN_PRACTICE" | "SET_BOOKMARK" | "SAVE_ARTIFACT" | "DELETE_ARTIFACT";
type Receipt = {
  operationId: string;
  operationType: string;
  payloadHash: string;
  resultReference: string | null;
  processedAt: number;
};
type Store =
  | "guestPracticeProgress"
  | "guestBookmarks"
  | "guestArtifacts"
  | "guestPracticeAttempts";
const toDate = (epoch: number) => new Date(epoch).toISOString();

async function fingerprint(operation: Mutation, payload: readonly JsonValue[]) {
  const result = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify([operation, ...payload])),
  );
  return Array.from(new Uint8Array(result), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export function guestPracticeAccessV2({
  db,
  fence,
  practiceId,
  now = Date.now,
}: {
  db: Dexie;
  fence: TargetOwnerFence;
  practiceId: string;
  now?: () => number;
}) {
  const isGuest =
    fence.ownerKey.startsWith("guest:") &&
    targetContentId.safeParse(practiceId).success;
  async function read<T>(
    store: Store,
    apply: (tx: Transaction) => Promise<TargetDataResult<T>>,
    signal?: AbortSignal,
  ): Promise<TargetDataResult<T>> {
    const active = {
      ...fence,
      isCurrent: () => fence.isCurrent() && !signal?.aborted,
    };
    if (!active.isCurrent()) return cancelled;
    if (!isGuest) return invalid;
    try {
      const result = await db.transaction(
        "r",
        ["metadata", store],
        async (tx) => {
          await assertTargetOwner(tx, active);
          const value = await apply(tx);
          await assertTargetOwner(tx, active);
          return value;
        },
      );
      return active.isCurrent() ? result : cancelled;
    } catch (error) {
      return { ok: false, reason: learningStorageError(error) };
    }
  }
  async function mutate(
    store: Store,
    kind: Mutation,
    id: string,
    key: string | null,
    payload: readonly JsonValue[],
    apply: (tx: Transaction, at: number) => Promise<TargetDataResult<null>>,
  ): Promise<TargetDataResult<null>> {
    if (!fence.isCurrent()) return cancelled;
    if (!isGuest || !operationIdSchema.safeParse(id).success) return invalid;
    try {
      const hash = await fingerprint(kind, payload);
      if (!fence.isCurrent()) return cancelled;
      const reply = await db.transaction(
        "rw",
        ["metadata", "guestOperationReceipts", store],
        async (tx) => {
          await assertTargetOwner(tx, fence);
          const receipts = tx.table<Receipt, string>("guestOperationReceipts");
          const previous = await receipts.get(id);
          if (previous)
            return previous.operationType === kind &&
              previous.payloadHash === hash &&
              previous.resultReference === key
              ? success
              : conflict;
          const at = now();
          if (!epochSchema.safeParse(at).success) return invalid;
          const next = await apply(tx, at);
          if (!next.ok) return next;
          await receipts.add({
            operationId: id,
            operationType: kind,
            payloadHash: hash,
            resultReference: key,
            processedAt: at,
          });
          await assertTargetOwner(tx, fence);
          return success;
        },
      );
      return fence.isCurrent() ? reply : cancelled;
    } catch (error) {
      return { ok: false, reason: learningStorageError(error) };
    }
  }

  return {
    open: (operationId: string) =>
      mutate(
        "guestPracticeProgress",
        "OPEN_PRACTICE",
        operationId,
        null,
        [practiceId],
        async (tx, at) => {
          const table = tx.table("guestPracticeProgress");
          const raw: unknown = await table.get(practiceId);
          if (raw === undefined) {
            await table.add(
              practiceProgressRowV2Schema.parse({
                practiceId,
                completionStatus: "IN_PROGRESS",
                latestAssessmentResult: "NOT_ASSESSED",
                attemptCount: 0,
                passedCount: 0,
                failedCount: 0,
                startedAt: at,
                completedAt: null,
                lastAttemptedAt: null,
                updatedAt: at,
              }),
            );
          } else if (
            practiceProgressRowV2Schema.parse(raw).practiceId !== practiceId
          )
            return conflict;
          return success;
        },
      ),
    progress: (signal?: AbortSignal) =>
      read(
        "guestPracticeProgress",
        async (tx) => {
          const raw: unknown = await tx
            .table("guestPracticeProgress")
            .get(practiceId);
          if (raw === undefined) return { ok: true, value: null };
          const row = practiceProgressRowV2Schema.parse(raw);
          return {
            ok: true,
            value: {
              ...row,
              startedAt: toDate(row.startedAt),
              updatedAt: toDate(row.updatedAt),
              completedAt:
                row.completedAt === null ? null : toDate(row.completedAt),
              lastAttemptedAt:
                row.lastAttemptedAt === null
                  ? null
                  : toDate(row.lastAttemptedAt),
            },
          };
        },
        signal,
      ),
    bookmark: (signal?: AbortSignal) =>
      read(
        "guestBookmarks",
        async (tx) => {
          const raw: unknown = await tx
            .table("guestBookmarks")
            .get(["PRACTICE", practiceId]);
          if (raw === undefined) return { ok: true, value: false };
          const row = bookmarkRowV2Schema.safeParse(raw);
          return row.success &&
            row.data.targetType === "PRACTICE" &&
            row.data.targetId === practiceId
            ? { ok: true, value: true }
            : conflict;
        },
        signal,
      ),
    setBookmark: (operationId: string, bookmarked: boolean) =>
      mutate(
        "guestBookmarks",
        "SET_BOOKMARK",
        operationId,
        null,
        ["PRACTICE", practiceId, bookmarked],
        async (tx, at) => {
          const table = tx.table("guestBookmarks"),
            key = ["PRACTICE", practiceId];
          if (!bookmarked) await table.delete(key);
          else if ((await table.get(key)) === undefined)
            await table.add(
              bookmarkRowV2Schema.parse({
                targetType: "PRACTICE",
                targetId: practiceId,
                createdAt: at,
              }),
            );
          return success;
        },
      ),
    saveArtifact(request: SaveArtifactRequest) {
      const incoming = normalizeArtifact(request);
      if (
        !incoming ||
        incoming.practiceId !== practiceId ||
        jsonBytes(incoming.content) > ARTIFACT_BYTES
      )
        return Promise.resolve(invalid);
      return mutate(
        "guestArtifacts",
        "SAVE_ARTIFACT",
        incoming.operationId,
        incoming.artifactId,
        [
          practiceId,
          incoming.artifactId,
          incoming.artifactType,
          incoming.title,
          incoming.schemaVersion,
          incoming.content,
        ],
        async (tx, at) => {
          const table = tx.table("guestArtifacts");
          const raw: unknown = await table.get(incoming.artifactId);
          const previous =
            raw === undefined ? undefined : artifactRowV2Schema.parse(raw);
          if (
            previous &&
            (previous.practiceId !== practiceId ||
              previous.artifactType !== incoming.artifactType)
          )
            return conflict;
          await table.put(
            artifactRowV2Schema.parse({
              id: incoming.artifactId,
              practiceId,
              artifactType: incoming.artifactType,
              title: incoming.title,
              schemaVersion: incoming.schemaVersion,
              content: incoming.content,
              createdAt: previous?.createdAt ?? at,
              updatedAt: Math.max(at, previous?.updatedAt ?? at),
            }),
          );
          return success;
        },
      );
    },
    deleteArtifact: (operationId: string, id: string) =>
      !operationIdSchema.safeParse(id).success
        ? Promise.resolve(invalid)
        : mutate(
            "guestArtifacts",
            "DELETE_ARTIFACT",
            operationId,
            id,
            [practiceId, id],
            async (tx) => {
              const table = tx.table("guestArtifacts");
              const raw: unknown = await table.get(id);
              if (
                raw !== undefined &&
                artifactRowV2Schema.parse(raw).practiceId !== practiceId
              )
                return notFound;
              if (raw !== undefined) await table.delete(id);
              return success;
            },
          ),
    artifacts(input: PageInput = {}, signal?: AbortSignal) {
      const boundary = artifactBoundary({ ...input, practiceId }, [
        "guest",
        "v2",
        fence.ownerKey,
        fence.generation,
      ]);
      if (!boundary) return Promise.resolve(invalid);
      return read(
        "guestArtifacts",
        async (tx) => {
          const table = tx.table("guestArtifacts"),
            index = "[updatedAt+id]";
          const after = boundary.after;
          const rows = await (
            after
              ? table.where(index).below([Date.parse(after[0]), after[1]])
              : table.orderBy(index)
          )
            .reverse()
            .filter((entry) => entry.practiceId === practiceId)
            .limit(boundary.limit + 1)
            .toArray();
          return {
            ok: true,
            value: artifactPage(
              boundary,
              rows.map((item) => {
                const { content: _body, ...row } =
                  artifactRowV2Schema.parse(item);
                return {
                  ...row,
                  createdAt: toDate(row.createdAt),
                  updatedAt: toDate(row.updatedAt),
                };
              }),
            ),
          };
        },
        signal,
      );
    },
    artifact(id: string, signal?: AbortSignal) {
      if (!operationIdSchema.safeParse(id).success)
        return Promise.resolve(invalid);
      return read(
        "guestArtifacts",
        async (tx) => {
          const raw: unknown = await tx.table("guestArtifacts").get(id);
          if (raw === undefined) return notFound;
          const detail = artifactRowV2Schema.parse(raw);
          return detail.practiceId === practiceId
            ? {
                ok: true,
                value: {
                  ...detail,
                  createdAt: toDate(detail.createdAt),
                  updatedAt: toDate(detail.updatedAt),
                },
              }
            : notFound;
        },
        signal,
      );
    },
    attempts(input: PageInput = {}, signal?: AbortSignal) {
      const boundary = attemptBoundary(
        "guest",
        "practice",
        ["v2", fence.ownerKey, fence.generation, practiceId],
        input,
      );
      if (!boundary) return Promise.resolve(invalid);
      return read(
        "guestPracticeAttempts",
        async (tx) => {
          const after = boundary.after;
          const rows = await tx
            .table("guestPracticeAttempts")
            .where("[practiceId+submittedAt+id]")
            .between(
              [practiceId, Dexie.minKey, Dexie.minKey],
              after
                ? [practiceId, Date.parse(after[0]), after[1]]
                : [practiceId, Dexie.maxKey, Dexie.maxKey],
              true,
              false,
            )
            .reverse()
            .limit(boundary.limit + 1)
            .toArray();
          return {
            ok: true,
            value: attemptPage(
              boundary,
              rows.map((raw) => {
                const row = practiceAttemptRowV2Schema.parse(raw);
                const { resultSummary: _summary, ...summary } = row;
                return {
                  ...summary,
                  startedAt: toDate(row.startedAt),
                  submittedAt: toDate(row.submittedAt),
                };
              }),
            ),
          };
        },
        signal,
      );
    },
    attempt(id: string, signal?: AbortSignal) {
      if (!operationIdSchema.safeParse(id).success)
        return Promise.resolve(invalid);
      return read(
        "guestPracticeAttempts",
        async (tx) => {
          const raw: unknown = await tx.table("guestPracticeAttempts").get(id);
          if (raw === undefined) return notFound;
          const detail = practiceAttemptRowV2Schema.parse(raw);
          if (detail.practiceId !== practiceId) return notFound;
          const parsed = targetPracticeDetailSchema.safeParse({
            ...detail,
            startedAt: toDate(detail.startedAt),
            submittedAt: toDate(detail.submittedAt),
          });
          return parsed.success ? { ok: true, value: parsed.data } : invalid;
        },
        signal,
      );
    },
  };
}
