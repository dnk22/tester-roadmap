import type { SupabaseClient } from "@supabase/supabase-js";
import type Dexie from "dexie";
import type { Transaction } from "dexie";
import { liveQuery } from "dexie";
import type { QuizScope } from "../../quiz/core/quizSchemas.ts";
import type { ContentExpectation } from "../contentExpectationV2.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import { targetStorageError } from "../local/targetStorageError.ts";
import { dispatchOneTargetAccountPractice } from "../practice/accountPracticePersistenceV2.ts";
import type { PracticeRpcResult } from "../practice/practiceRpcContractsV2.ts";
import { createTargetPracticeRpc } from "../practice/practiceRpcV2.ts";
import { createTargetRegistryMutationRpc } from "../registryMutationRpcV2.ts";
import { dispatchOneTargetAccountQuiz } from "../review/accountQuizPersistenceV2.ts";
import type { AccountQuizRpcResult } from "../review/quizRpcContractsV2.ts";
import { createTargetQuizRpc } from "../review/quizRpcV2.ts";
import { targetErrorCode, type TargetDataResult } from "./errorsV2.ts";
import {
  admitTargetMutation,
  firstTargetPending,
  packTargetMutation,
  type PackedTargetMutation,
  type TargetPendingRow,
} from "./pendingV2.ts";
import {
  DEFAULT_DATA_REQUEST_TIMEOUT_MS,
  withDataRequestDeadline,
} from "./requestDeadlineV2.ts";
import {
  matchingRegistryRequest,
  readRegistryAcknowledgement,
  registryRequestFingerprint,
  unconfirmed,
  type RegistryMode,
  type RegistryResult,
} from "./registryAcknowledgementV2.ts";
import {
  createTargetRegistryQueue,
  disposeRegistryHead,
  registryPendingNotice,
  type RegistryDisposition,
  type RegistryPendingNotice,
  enqueueTargetRegistryMutation,
  type QueuedRegistryMutation,
} from "./registryQueueV2.ts";

const cancelled = { ok: false, reason: "CANCELLED" } as const;

function eventPort<T>() {
  const listeners = new Set<(value: T) => void>();
  return {
    subscribe(listener: (value: T) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    publish(value: T) {
      for (const listener of listeners) {
        try {
          listener(value);
        } catch {
          /* one view cannot stop durable work */
        }
      }
    },
  };
}

/** One scheduler for an Account generation. Each engine adapter acquires the
 * same per-UID Web Lock and rechecks the actual head inside its transaction. */
export function createBrowserTargetQueue(input: {
  db: Dexie;
  client: SupabaseClient;
  fence: TargetOwnerFence;
  expectation: ContentExpectation;
  shared<T>(work: () => Promise<T>): Promise<T>;
  retryAfter(operationId: string): number | undefined;
  lessonScopes(id: string): readonly QuizScope[] | undefined;
  practiceScopes(id: string): readonly QuizScope[] | undefined;
  onAcknowledgement(cacheKeys: readonly string[]): void;
  onRegistryDisposition(event: RegistryDisposition): void;
}) {
  const { db, client, fence, expectation } = input;
  const uid = fence.ownerKey.slice(8);
  const online = () => typeof navigator !== "undefined" && navigator.onLine;
  const abort = new AbortController();
  const active = () => !abort.signal.aborted && fence.isCurrent();
  const stores = ["metadata", "pendingOperations"];
  const quiz = createTargetQuizRpc(client);
  const practice = createTargetPracticeRpc(client);
  const pendingNotice = eventPort<RegistryPendingNotice | undefined>();
  const registryDisposition = eventPort<RegistryDisposition>();
  function publishDisposition(event: RegistryDisposition) {
    registryDisposition.publish(event);
    input.onRegistryDisposition(event);
  }
  let latestNotice: RegistryPendingNotice | undefined;
  const quizConfirmed = eventPort<AccountQuizRpcResult>();
  const practiceConfirmed = eventPort<PracticeRpcResult>();
  const registry = createTargetRegistryQueue(db, fence, {
    online,
    send: createTargetRegistryMutationRpc(client, expectation, active),
    retryAfter: input.retryAfter,
    scopes(operation) {
      if (operation.kind === "OPEN_LESSON")
        return input.lessonScopes(operation.input.lessonId) ?? [];
      if (operation.kind === "OPEN_PRACTICE")
        return input.practiceScopes(operation.input.practiceId) ?? [];
      return [];
    },
  });
  function tracked<T>(id: string, result: TargetDataResult<T>) {
    return !result.ok && result.reason === "RATE_LIMITED"
      ? { ...result, retryAfterAt: input.retryAfter(id) }
      : result;
  }
  async function head() {
    return db.transaction("r", stores, async (tx) => {
      await assertTargetOwner(tx, fence);
      return firstTargetPending(tx, uid);
    });
  }
  async function process(row: TargetPendingRow, signal: AbortSignal) {
    if (row.operationType === "SUBMIT_QUIZ") {
      const result = await dispatchOneTargetAccountQuiz({
        db,
        fence,
        isOnline: online,
        signal,
        resolveAncestors: input.lessonScopes,
        send: async (operation, signal) =>
          tracked<AccountQuizRpcResult>(
            operation.attemptId,
            await quiz.submitAccount(operation, signal),
          ),
      });
      if (result.ok && result.value !== "IDLE" && active()) {
        quizConfirmed.publish(result.value.result);
        input.onAcknowledgement(result.value.affectedCacheKeys);
      }
      return result.ok && result.value !== "IDLE";
    }
    if (row.operationType === "SUBMIT_PRACTICE") {
      const result = await dispatchOneTargetAccountPractice({
        db,
        fence,
        isOnline: online,
        signal,
        resolveAffectedScopes: input.practiceScopes,
        send: async (operation, signal) =>
          tracked(
            operation.attemptId,
            await practice.submit(operation, expectation, signal),
          ),
      });
      if (result.ok && result.value !== "IDLE" && active()) {
        practiceConfirmed.publish(result.value.result);
        input.onAcknowledgement(result.value.affectedCacheKeys);
      }
      return result.ok && result.value !== "IDLE";
    }
    const result = await registry.dispatch(signal);
    if (result.ok && result.value && active()) {
      publishDisposition({
        kind: "confirmed",
        operationId: result.value.operationId,
      });
      input.onAcknowledgement(result.value.cacheKeys);
    }
    return result.ok && result.value !== null;
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  let working: Promise<boolean> | undefined;
  const wakeAfter = (delay: number) => {
    clearTimeout(timer);
    timer =
      active() && online()
        ? setTimeout(() => {
            timer = undefined;
            void kick();
          }, delay)
        : undefined;
  };
  async function drain(background: boolean, deadline?: AbortSignal) {
    const signal = deadline
      ? AbortSignal.any([deadline, abort.signal])
      : abort.signal;
    // Each awaited iteration must either remove the exact head or stop.
    for (
      let count = 0;
      count < (background ? 1 : 100) && active() && !signal.aborted;
      count++
    ) {
      const row = await head();
      if (!row) return true;
      if (!online() || row.status === "FAILED") return false;
      const delay = (row.nextRetryAt ?? 0) - Date.now();
      if (delay > 0) {
        if (background) wakeAfter(Math.min(delay, 60_000));
        return false;
      }
      if (!(await process(row, signal))) {
        const next = await head();
        if (!next) return true;
        if (background && next.status !== "FAILED")
          wakeAfter(
            Math.max(
              250,
              Math.min(
                (next.nextRetryAt ?? Date.now() + 750) - Date.now(),
                60_000,
              ),
            ),
          );
        return false;
      }
    }
    if (!active() || signal.aborted) return false;
    const next = await head();
    if (background && next && next.status !== "FAILED")
      wakeAfter(
        Math.max(
          250,
          Math.min((next.nextRetryAt ?? Date.now()) - Date.now(), 60_000),
        ),
      );
    return !next;
  }
  function kick(): Promise<boolean> {
    if (!active() || !online()) return Promise.resolve(false);
    if (!working)
      working = input
        .shared(() => drain(true))
        .catch(() => false)
        .finally(() => {
          working = undefined;
          if (timer === undefined && active() && online())
            void head()
              .then((saved) => {
                if (
                  saved &&
                  saved.status !== "FAILED" &&
                  timer === undefined &&
                  !working
                )
                  wakeAfter(
                    Math.max(
                      250,
                      Math.min(
                        (saved.nextRetryAt ?? Date.now()) - Date.now(),
                        60_000,
                      ),
                    ),
                  );
              })
              .catch(() => {});
        });
    return working;
  }

  const observed = liveQuery(head).subscribe({
    next: (row) => {
      latestNotice = active() ? registryPendingNotice(row) : undefined;
      pendingNotice.publish(latestNotice);
      if (active() && !working) void kick();
    },
    error: () => {
      clearTimeout(timer);
    },
  });
  window.addEventListener("online", kick);
  window.addEventListener("focus", kick);

  const enqueue = (request: QueuedRegistryMutation) =>
    input.shared(() =>
      enqueueTargetRegistryMutation(db, fence, request, Date.now()),
    );

  async function enqueueLessonOpen(
    lessonId: string,
    operationId: string,
  ): Promise<TargetDataResult<"pending">> {
    if (!active()) return cancelled;
    const admitted = await enqueue({
      kind: "OPEN_LESSON",
      input: { lessonId, operationId },
    });
    if (!active()) return cancelled;
    if (!admitted.ok) return admitted;
    void kick();
    return { ok: true, value: "pending" };
  }

  const resultStores = [...stores, "accountCache"];
  async function readCommit(
    tx: Transaction,
    packed: PackedTargetMutation,
    fingerprint: string,
  ): Promise<RegistryResult<"confirmed"> | undefined> {
    const key = packed.operationId;
    const proof = await readRegistryAcknowledgement(
      tx,
      fence,
      key,
      fingerprint,
      Date.now(),
    );
    if (proof === "confirmed") return { ok: true, value: "confirmed" };
    if (proof === "discarded") return unconfirmed("discarded");
    if (proof === "conflict")
      return { ok: false, reason: "OPERATION_CONFLICT" };
    const row = await tx
      .table<TargetPendingRow, string>("pendingOperations")
      .get(key);
    if (!row) return undefined;
    if (row.userId !== uid || !matchingRegistryRequest(row, packed))
      return { ok: false, reason: "OPERATION_CONFLICT" };
    if (row.status === "FAILED")
      return { ok: false, reason: targetErrorCode(row.lastErrorCode) };
    return unconfirmed("pending");
  }

  async function commit(
    request: QueuedRegistryMutation,
    signal?: AbortSignal,
    mode: RegistryMode = "start",
  ): Promise<RegistryResult<"confirmed">> {
    const requestSignal = signal
      ? AbortSignal.any([abort.signal, signal])
      : abort.signal;
    const current = () => active() && !requestSignal.aborted;
    if (!current()) return cancelled;
    const packed = packTargetMutation(request);
    if (!packed || request.kind === "OPEN_LESSON")
      return { ok: false, reason: "VALIDATION_ERROR" };
    try {
      const fingerprint = await registryRequestFingerprint(packed);
      if (!current()) return cancelled;
      const admitted = await withDataRequestDeadline(
        (deadline) =>
          input
            .shared(() =>
              db.transaction(
                "rw",
                resultStores,
                async (tx): Promise<RegistryResult<"confirmed">> => {
                  if (!current() || deadline.aborted) return cancelled;
                  const known = await readCommit(tx, packed, fingerprint);
                  if (!current() || deadline.aborted) return cancelled;
                  if (known) return known;
                  // An expired/lost acknowledgement is no authority to resurrect work.
                  if (mode === "resume") return unconfirmed("unknown");
                  const state = await admitTargetMutation(
                    tx,
                    fence,
                    request,
                    Date.now(),
                  );
                  if (state === "CONFLICT")
                    return { ok: false, reason: "OPERATION_CONFLICT" };
                  if (state === "QUEUE_FULL")
                    return { ok: false, reason: "STORAGE_QUOTA" };
                  if (state === "INVALID")
                    return { ok: false, reason: "VALIDATION_ERROR" };
                  return unconfirmed("pending");
                },
              ),
            )
            .catch((error): RegistryResult<"confirmed"> => ({
              ok: false,
              reason: targetStorageError(error),
            })),
        DEFAULT_DATA_REQUEST_TIMEOUT_MS,
        requestSignal,
      );
      if (!current()) return cancelled;
      if (!admitted.ok && admitted.reason === "NETWORK_ERROR")
        return unconfirmed("unknown");
      if (admitted.ok || admitted.reason !== "REGISTRY_PENDING" || !online())
        return admitted;
      void kick();
      // IDB reconciliation also works when the dispatching tab disappears or
      // its BroadcastChannel message is absent, late, or out of order.
      return await new Promise<RegistryResult<"confirmed">>((resolve) => {
        let latest: RegistryResult<"confirmed"> = admitted;
        let subscription: { unsubscribe(): void } | undefined;
        let settled = false;
        const timeout = setTimeout(
          () => finish(latest),
          DEFAULT_DATA_REQUEST_TIMEOUT_MS,
        );
        const cancel = () => finish(cancelled);
        function finish(result: RegistryResult<"confirmed">) {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          subscription?.unsubscribe();
          requestSignal.removeEventListener("abort", cancel);
          resolve(current() ? result : cancelled);
        }
        requestSignal.addEventListener("abort", cancel, { once: true });
        if (!current()) return cancel();
        subscription = liveQuery(() =>
          db.transaction("r", resultStores, (tx) =>
            readCommit(tx, packed, fingerprint),
          ),
        ).subscribe({
          next(observed) {
            latest = observed ?? unconfirmed("unknown");
            if (latest.ok || latest.reason !== "REGISTRY_PENDING")
              finish(latest);
          },
          error(error) {
            finish(
              targetStorageError(error) === "CANCELLED"
                ? cancelled
                : unconfirmed("unknown"),
            );
          },
        });
        if (settled) subscription.unsubscribe();
      });
    } catch (error) {
      return current()
        ? { ok: false, reason: targetStorageError(error) }
        : cancelled;
    }
  }

  return {
    kick,
    commit,
    enqueueLessonOpen,
    async isLessonOpenPending(operationId: string) {
      if (!active()) return undefined;
      try {
        const row = await db.transaction("r", stores, async (tx) => {
          await assertTargetOwner(tx, fence);
          return tx
            .table<TargetPendingRow, string>("pendingOperations")
            .get(operationId);
        });
        if (active())
          return row?.userId === uid && row.operationType === "OPEN_LESSON";
      } catch {
        // An unavailable store is not evidence that the operation is absent.
      }
      return undefined;
    },
    observeRegistryDisposition: registryDisposition.subscribe,
    receiveRegistryDisposition(event: RegistryDisposition) {
      if (active()) registryDisposition.publish(event);
    },
    observeRegistryFailure(
      listener: (notice: RegistryPendingNotice | undefined) => void,
    ) {
      listener(latestNotice);
      return pendingNotice.subscribe(listener);
    },
    async disposeRegistryFailure(
      operationId: string,
      action: "retry" | "discard",
    ) {
      const changed = await input
        .shared(() => disposeRegistryHead({ db, fence, operationId, action }))
        .catch(() => false);
      if (changed && active()) {
        if (action === "discard")
          publishDisposition({ kind: "discarded", operationId });
        void kick();
      }
      return changed;
    },
    subscribeQuiz: quizConfirmed.subscribe,
    subscribePractice: practiceConfirmed.subscribe,
    // The caller already owns the *exclusive* Auth gate. Do not reenter the
    // shared gate or join a pump waiting behind this logout.
    flushUnderExclusive: () =>
      drain(false, AbortSignal.timeout(5_000)).catch(() => false),
    dispose() {
      abort.abort();
      clearTimeout(timer);
      observed.unsubscribe();
      window.removeEventListener("online", kick);
      window.removeEventListener("focus", kick);
    },
  };
}
