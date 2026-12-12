import type { DataError } from "../dataErrors.ts";
import { isDataError, mapStorageError } from "../dataErrors.ts";
import type {
  PendingOperationRow,
  UserDataDatabase,
} from "../local/dataDatabase.ts";
import {
  unpackPendingRequest,
  type PendingRequest,
} from "./pendingContract.ts";
import {
  assertAccountFence,
  pendingForOwner,
  StaleAccountDataError,
  type AccountDataFence,
} from "./pendingStore.ts";
import { planPendingRetry, retryablePendingError } from "./retryPolicy.ts";
import { cacheAffectedBy } from "./syncInvalidation.ts";

type SendOutcome =
  { ok: true } | { ok: false; reason: DataError; retryAfterAt?: number };
type QueueLock = <T>(
  id: string,
  work: () => Promise<T>,
  signal?: AbortSignal,
) => Promise<T | undefined>;

type WorkerOptions = {
  exclusive: QueueLock;
  send(request: PendingRequest, signal: AbortSignal): Promise<SendOutcome>;
  online: () => boolean;
  changed?: () => void;
  confirmed?: (request: PendingRequest) => void;
  now?: () => number;
  requestTimeoutMs?: number;
};

type DrainResult = { confirmed: number } & (
  | { status: "EMPTY" | "BUSY" | "OFFLINE" | "STOPPED" }
  | { status: "WAITING"; nextRetryAt: number }
  | { status: "FAILED"; operationId: string; reason: DataError }
  | { status: "BLOCKED"; reason: DataError }
);
type DrainOptions = { signal?: AbortSignal; deadline?: number };

const stopSignal = (): SendOutcome => ({ ok: false, reason: "NETWORK_ERROR" });

async function boundedSend(
  notify: WorkerOptions["send"],
  request: PendingRequest,
  timeout: number,
  outer?: AbortSignal,
): Promise<SendOutcome> {
  const interruption = new AbortController();
  const handler = () => interruption.abort();
  outer?.addEventListener("abort", handler, { once: true });
  if (outer?.aborted) interruption.abort();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    // Once dispatched, timeout does not mean the write failed on the server.
    // Keep the original operation and retry only via its durable receipt.
    if (interruption.signal.aborted) return stopSignal();
    const abort = new Promise<SendOutcome>((resolve) => {
      interruption.signal.addEventListener(
        "abort",
        () => resolve(stopSignal()),
        { once: true },
      );
      timer = setTimeout(() => interruption.abort(), timeout);
    });
    const response = notify(request, interruption.signal)
      .then((outcome) => (interruption.signal.aborted ? stopSignal() : outcome))
      .catch(() => stopSignal());
    return await Promise.race([response, abort]);
  } finally {
    outer?.removeEventListener("abort", handler);
    if (timer !== undefined) clearTimeout(timer);
  }
}

function safeReason(error: unknown): DataError {
  return error instanceof StaleAccountDataError
    ? "CANCELLED"
    : mapStorageError(error);
}

function validPending(row: PendingOperationRow): PendingRequest | undefined {
  if (
    row.schemaVersion !== 1 ||
    !Number.isInteger(row.retryCount) ||
    row.retryCount < 0 ||
    row.retryCount > 3 ||
    (row.status !== "PENDING" && row.status !== "SYNCING") ||
    (row.nextRetryAt !== null &&
      (!Number.isSafeInteger(row.nextRetryAt) || row.nextRetryAt < 0)) ||
    !Number.isSafeInteger(row.createdAt) ||
    row.createdAt < 0 ||
    !Number.isSafeInteger(row.updatedAt) ||
    row.updatedAt < row.createdAt
  )
    return undefined;
  return unpackPendingRequest(row.operationId, row.operationType, row.payload);
}

export function createPendingWorker(
  db: UserDataDatabase,
  owner: AccountDataFence,
  options: WorkerOptions,
) {
  const clock = options.now ?? Date.now;
  const timeout = options.requestTimeoutMs ?? 8_000;
  const notifyChange = () => {
    try {
      options.changed?.();
    } catch {
      /* durable state is already committed */
    }
  };
  const ackCallback = (request: PendingRequest) => {
    try {
      options.confirmed?.(request);
    } catch {
      /* reader can rehydrate the invalidated cache */
    }
  };

  async function head() {
    const row = await pendingForOwner(db, owner.userId).first();
    return row;
  }

  async function checkClaim(row: PendingOperationRow) {
    await assertAccountFence(db, owner);
    const actual = await db.pendingOperations.get(row.operationId);
    if (
      !actual ||
      actual.userId !== owner.userId ||
      actual.status !== "SYNCING" ||
      actual.updatedAt !== row.updatedAt ||
      actual.retryCount !== row.retryCount
    )
      throw new StaleAccountDataError();
    return actual;
  }

  async function confirm(row: PendingOperationRow, request: PendingRequest) {
    await db.transaction(
      "rw",
      [db.metadata, db.pendingOperations, db.accountCache],
      async () => {
        await checkClaim(row);
        const families = cacheAffectedBy(request.kind);
        const remove = await db.accountCache
          .where("userId")
          .equals(owner.userId)
          .and((item) =>
            families.some(
              (family) =>
                item.cacheKey === family ||
                item.cacheKey.startsWith(family + ":"),
            ),
          )
          .toArray();
        if (remove.length)
          await db.accountCache.bulkDelete(
            remove.map((item): [string, string] => [
              item.userId,
              item.cacheKey,
            ]),
          );
        await db.pendingOperations.delete(row.operationId);
      },
    );
    if (owner.isCurrent()) ackCallback(request);
    notifyChange();
  }

  async function storeOutcome(
    row: PendingOperationRow,
    failure: Extract<SendOutcome, { ok: false }>,
  ) {
    const at = Math.max(clock(), row.updatedAt);
    const result = planPendingRetry(
      row.retryCount,
      failure.reason,
      at,
      failure.retryAfterAt,
    );
    await db.transaction(
      "rw",
      [db.metadata, db.pendingOperations],
      async () => {
        const actual = await checkClaim(row);
        await db.pendingOperations.put({ ...actual, ...result, updatedAt: at });
      },
    );
    notifyChange();
    return result;
  }

  async function resetUnsent(row: PendingOperationRow) {
    await db.transaction(
      "rw",
      [db.metadata, db.pendingOperations],
      async () => {
        const actual = await checkClaim(row);
        await db.pendingOperations.put({
          ...actual,
          status: "PENDING",
          nextRetryAt: clock(),
        });
      },
    );
    notifyChange();
  }

  async function drainInside({
    signal,
    deadline,
  }: DrainOptions): Promise<DrainResult> {
    let confirmed = 0;
    const stopping = () =>
      signal?.aborted || (deadline !== undefined && clock() >= deadline);
    try {
      // This lock is held across the whole dispatch. A SYNCING row found on
      // entry belongs to an interrupted previous holder, never a live peer.
      let recover = true;
      while (owner.isCurrent() && !stopping()) {
        const action = await db.transaction(
          "rw",
          [db.metadata, db.pendingOperations],
          async () => {
            await assertAccountFence(db, owner);
            const row = await head();
            if (!row) return { kind: "EMPTY" as const };
            if (row.status === "FAILED") {
              return {
                kind: "FAILED" as const,
                operationId: row.operationId,
                reason: isDataError(row.lastErrorCode)
                  ? row.lastErrorCode
                  : ("INTERNAL_ERROR" as const),
              };
            }
            const request = validPending(row);
            if (!request) {
              await db.pendingOperations.put({
                ...row,
                status: "FAILED",
                nextRetryAt: null,
                lastErrorCode: "INTERNAL_ERROR",
                updatedAt: Math.max(clock(), row.updatedAt),
              });
              return {
                kind: "FAILED" as const,
                operationId: row.operationId,
                reason: "INTERNAL_ERROR" as const,
              };
            }
            if (row.status === "SYNCING") {
              if (!recover) throw new StaleAccountDataError();
              const at = Math.max(clock(), row.updatedAt);
              const outcome = planPendingRetry(
                row.retryCount,
                "NETWORK_ERROR",
                at,
              );
              await db.pendingOperations.put({
                ...row,
                ...outcome,
                updatedAt: at,
              });
              return outcome.status === "FAILED"
                ? {
                    kind: "FAILED" as const,
                    operationId: row.operationId,
                    reason: outcome.lastErrorCode,
                  }
                : {
                    kind: "WAITING" as const,
                    nextRetryAt: outcome.nextRetryAt,
                  };
            }
            if (!options.online()) return { kind: "OFFLINE" as const };
            if (row.nextRetryAt !== null && row.nextRetryAt > clock())
              return { kind: "WAITING" as const, nextRetryAt: row.nextRetryAt };
            const claim: PendingOperationRow = {
              ...row,
              status: "SYNCING",
              updatedAt: Math.max(clock(), row.updatedAt),
            };
            await db.pendingOperations.put(claim);
            return { kind: "SEND" as const, row: claim, request };
          },
        );
        recover = false;
        switch (action.kind) {
          case "EMPTY":
            return { status: "EMPTY", confirmed };
          case "OFFLINE":
            return { status: "OFFLINE", confirmed };
          case "WAITING":
            return {
              status: "WAITING",
              confirmed,
              nextRetryAt: action.nextRetryAt,
            };
          case "FAILED":
            return {
              status: "FAILED",
              confirmed,
              operationId: action.operationId,
              reason: action.reason,
            };
        }
        if (!owner.isCurrent()) return { status: "STOPPED", confirmed };
        if (stopping() || !options.online()) {
          // Once claimed but before actual dispatch, still no retry has run.
          await resetUnsent(action.row);
          return { status: stopping() ? "STOPPED" : "OFFLINE", confirmed };
        }
        notifyChange();
        const budget =
          deadline === undefined
            ? timeout
            : Math.min(timeout, Math.max(1, deadline - clock()));
        const result = await boundedSend(
          options.send,
          action.request,
          budget,
          signal,
        );
        if (!owner.isCurrent()) return { status: "STOPPED", confirmed };
        if (result.ok) {
          await confirm(action.row, action.request);
          confirmed++;
        } else {
          const outcome = await storeOutcome(action.row, result);
          return outcome.status === "PENDING"
            ? { status: "WAITING", confirmed, nextRetryAt: outcome.nextRetryAt }
            : {
                status: "FAILED",
                confirmed,
                operationId: action.row.operationId,
                reason: outcome.lastErrorCode,
              };
        }
      }
      return { status: "STOPPED", confirmed };
    } catch (error) {
      return { status: "BLOCKED", confirmed, reason: safeReason(error) };
    }
  }

  return {
    async drain(input: DrainOptions = {}): Promise<DrainResult> {
      if (!owner.isCurrent() || input.signal?.aborted)
        return { status: "STOPPED", confirmed: 0 };
      try {
        return (
          (await options.exclusive(
            owner.userId,
            () => drainInside(input),
            input.signal,
          )) ?? { status: "BUSY", confirmed: 0 }
        );
      } catch (error) {
        return input.signal?.aborted
          ? { status: "STOPPED", confirmed: 0 }
          : { status: "BLOCKED", confirmed: 0, reason: safeReason(error) };
      }
    },
    async retryFailed(operationId: string) {
      if (!owner.isCurrent()) return false;
      return (
        (await options.exclusive(owner.userId, () =>
          db.transaction(
            "rw",
            [db.metadata, db.pendingOperations],
            async () => {
              await assertAccountFence(db, owner);
              const row = await head();
              if (
                !row ||
                row.operationId !== operationId ||
                row.status !== "FAILED" ||
                !(
                  row.lastErrorCode === "NETWORK_ERROR" ||
                  row.lastErrorCode === "RATE_LIMITED"
                ) ||
                !retryablePendingError(row.lastErrorCode)
              )
                return false;
              const at = Math.max(clock(), row.updatedAt);
              if (row.nextRetryAt !== null && row.nextRetryAt > at)
                return false;
              await db.pendingOperations.put({
                ...row,
                status: "PENDING",
                retryCount: 0,
                updatedAt: at,
                nextRetryAt: at,
                lastErrorCode: null,
              });
              return true;
            },
          ),
        )) ?? false
      );
    },
    async discardFailed(operationId: string) {
      if (!owner.isCurrent()) return false;
      return (
        (await options.exclusive(owner.userId, () =>
          db.transaction(
            "rw",
            [db.metadata, db.pendingOperations],
            async () => {
              await assertAccountFence(db, owner);
              const row = await head();
              if (
                !row ||
                row.operationId !== operationId ||
                row.status !== "FAILED"
              )
                return false;
              await db.pendingOperations.delete(operationId);
              return true;
            },
          ),
        )) ?? false
      );
    },
  };
}

export function tryBrowserQueueLock<T>(
  userId: string,
  work: () => Promise<T>,
  signal?: AbortSignal,
): Promise<T | undefined> {
  if (signal?.aborted || typeof navigator === "undefined" || !navigator.locks)
    return Promise.resolve(undefined);
  // ifAvailable makes background polling nonblocking. Abort is handled by
  // drain itself; Web Locks does not allow signal with ifAvailable.
  return navigator.locks.request(
    "testerlab:pending:" + userId,
    { mode: "exclusive", ifAvailable: true },
    (lock) => (lock ? work() : undefined),
  );
}
