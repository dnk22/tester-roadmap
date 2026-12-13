import type {
  JsonValue,
  MutationResult,
  OperationType,
} from "../../../../../src/features/data-core/dataContracts.ts";
import type {
  DataError,
  DataResult,
} from "../../../../../src/features/data-core/dataErrors.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import { assertGuestOwner, type GuestDataOwner } from "../local/localOwner.ts";

type PracticeStore =
  | "guestPracticeProgress"
  | "guestPracticeAttempts"
  | "guestActivityDaily"
  | "guestBookmarks"
  | "guestArtifacts";

export class LocalPracticeError extends Error {
  constructor(readonly reason: DataError) {
    super(reason);
  }
}

export function iso(at: number) {
  return new Date(at).toISOString();
}

export function canonicalUtc(value: string) {
  return value
    .replace(/\+00:00$/, "Z")
    .replace(
      /(?:\.(\d{1,6}))?Z$/,
      (_match, fraction: string | undefined) =>
        "." + (fraction ?? "").padEnd(6, "0") + "Z",
    );
}

async function hashPayload(payload: JsonValue[]) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify(payload)),
  );
  return [...new Uint8Array(digest)]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
}

function err(error: unknown): DataResult<never> {
  return {
    ok: false,
    reason:
      error instanceof LocalPracticeError
        ? error.reason
        : learningStorageError(error),
  };
}

export function localPracticeAccess(
  db: UserDataDatabase,
  owner: GuestDataOwner,
  now: () => number,
) {
  return {
    async mutate<T>(
      input: {
        id: string;
        kind: OperationType;
        payload: JsonValue[];
        stores: PracticeStore[];
      },
      apply: (at: number) => Promise<{ value: T; reference?: string }>,
    ): Promise<DataResult<MutationResult<T>>> {
      if (!owner.isCurrent()) return { ok: false, reason: "CANCELLED" };
      try {
        const hash = await hashPayload([input.kind, ...input.payload]);
        const result = await db.transaction(
          "rw",
          [
            db.metadata,
            db.guestOperationReceipts,
            ...input.stores.map((name) => db[name]),
          ],
          async (): Promise<DataResult<MutationResult<T>>> => {
            await assertGuestOwner(db, owner);
            const previous = await db.guestOperationReceipts.get(input.id);
            if (previous) {
              if (
                previous.operationType !== input.kind ||
                previous.payloadHash !== hash
              )
                return { ok: false, reason: "OPERATION_CONFLICT" };
              return {
                ok: true,
                value: {
                  status: "ALREADY_PROCESSED",
                  operationId: input.id,
                  processedAt: iso(previous.processedAt),
                  resultReference: previous.resultReference,
                },
              };
            }
            const at = now();
            const outcome = await apply(at);
            await assertGuestOwner(db, owner);
            await db.guestOperationReceipts.add({
              operationId: input.id,
              operationType: input.kind,
              payloadHash: hash,
              processedAt: at,
              resultReference: outcome.reference ?? null,
            });
            return { ok: true, value: outcome.value };
          },
        );
        return owner.isCurrent() ? result : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return err(error);
      }
    },

    async read<T>(
      store: PracticeStore,
      signal: AbortSignal | undefined,
      apply: () => Promise<T>,
    ): Promise<DataResult<T>> {
      const current = () => owner.isCurrent() && !signal?.aborted;
      if (!current()) return { ok: false, reason: "CANCELLED" };
      try {
        const value = await db.transaction(
          "r",
          [db.metadata, db[store]],
          async () => {
            await assertGuestOwner(db, owner);
            return await apply();
          },
        );
        return current()
          ? { ok: true, value }
          : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return err(error);
      }
    },
  };
}
