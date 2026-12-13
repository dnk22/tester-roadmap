import type { SupabaseClient } from "@supabase/supabase-js";
import type { QueryClient } from "@tanstack/react-query";
import type { OperationType } from "../../../../../src/features/data-core/dataContracts.ts";
import { isJsonRecord } from "../../../../../src/features/data-core/learning/lessonContract.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import {
  createPendingDispatch,
  type RetryDeadlineReader,
} from "./pendingDispatch.ts";
import { createPendingStore, type AccountDataFence } from "./pendingStore.ts";
import type { PendingRequest } from "./pendingContract.ts";
import { createPendingWorker, tryBrowserQueueLock } from "./pendingWorker.ts";
import { cacheAffectedBy } from "./syncInvalidation.ts";
import {
  createScopedAccountReads,
  type ReadFamily,
} from "./scopedAccountReads.ts";

const CHANNEL = "testerlab:account-sync:v1";
const FLUSH_WINDOW = 5_000;
const LOCK_BUSY_RECHECK = 750;
const MAX_TIMER = 2_147_483_647;

const OPERATIONS: readonly OperationType[] = [
  "OPEN_LESSON",
  "SUBMIT_QUIZ",
  "OPEN_PRACTICE",
  "SUBMIT_PRACTICE",
  "SET_BOOKMARK",
  "SAVE_ARTIFACT",
  "DELETE_ARTIFACT",
];

function queryFamilies(kind: OperationType): readonly ReadFamily[] {
  switch (kind) {
    case "SET_BOOKMARK":
      return ["bookmarks", "activity"];
    case "SAVE_ARTIFACT":
    case "DELETE_ARTIFACT":
      return ["artifacts", "activity"];
    case "SUBMIT_QUIZ":
      return [...cacheAffectedBy(kind), "quiz-history", "activity"];
    case "SUBMIT_PRACTICE":
      return [...cacheAffectedBy(kind), "practice-history", "activity"];
    default:
      return cacheAffectedBy(kind);
  }
}

type SharedMutationGate = <T>(work: () => Promise<T>) => Promise<T>;

export function createBrowserAccountSync(input: {
  db: UserDataDatabase;
  client: SupabaseClient;
  queryClient: QueryClient;
  owner: AccountDataFence;
  retryAfter: RetryDeadlineReader;
  shareAuthGate: SharedMutationGate;
}) {
  const { db, client, queryClient, owner } = input;
  const lifecycle = new AbortController();
  const send = createPendingDispatch(
    client,
    () => owner.isCurrent() && !lifecycle.signal.aborted,
    input.retryAfter,
  );
  const pending = createPendingStore(db, owner);
  const reads = createScopedAccountReads(db, owner, queryClient);
  const channel =
    typeof BroadcastChannel === "undefined"
      ? undefined
      : new BroadcastChannel(CHANNEL);
  const watchers = new Set<() => void>();
  let scheduled: ReturnType<typeof setTimeout> | undefined;
  let wakeAt: number | undefined;
  let running = false;
  let paused = 0;

  const live = () => owner.isCurrent() && !lifecycle.signal.aborted;
  const publish = (
    message: { kind: "queue" } | { kind: "mutation"; operation: OperationType },
  ) => {
    if (live())
      channel?.postMessage({ ...message, generation: owner.generation });
  };
  const onLocalQueueChange = () => {
    if (!live()) return;
    for (const fn of watchers) fn();
  };
  const worker = createPendingWorker(db, owner, {
    exclusive: tryBrowserQueueLock,
    send,
    online: () => typeof navigator !== "undefined" && navigator.onLine,
    changed: () => {
      onLocalQueueChange();
      publish({ kind: "queue" });
    },
    confirmed: (request) => {
      void reads.invalidate(queryFamilies(request.kind));
      publish({ kind: "mutation", operation: request.kind });
    },
  });

  function cancelTimer() {
    if (scheduled !== undefined) clearTimeout(scheduled);
    scheduled = undefined;
    wakeAt = undefined;
  }

  function wake(after = Date.now()) {
    if (!live() || paused) return;
    const at = Math.max(Date.now(), after);
    if (wakeAt !== undefined && wakeAt <= at) return;
    cancelTimer();
    wakeAt = at;
    scheduled = setTimeout(
      () => {
        scheduled = undefined;
        wakeAt = undefined;
        void run();
      },
      Math.min(MAX_TIMER, Math.max(0, at - Date.now())),
    );
  }

  async function run() {
    if (!live() || paused) return;
    if (running) {
      wake(Date.now() + LOCK_BUSY_RECHECK);
      return;
    }
    running = true;
    try {
      const result = await worker.drain({ signal: lifecycle.signal });
      if (result.status === "WAITING") wake(result.nextRetryAt);
      if (result.status === "BUSY") wake(Date.now() + LOCK_BUSY_RECHECK);
    } finally {
      running = false;
    }
  }

  const peer = (event: MessageEvent<unknown>) => {
    if (
      !live() ||
      !isJsonRecord(event.data) ||
      event.data.generation !== owner.generation
    )
      return;
    if (event.data.kind === "queue") {
      onLocalQueueChange();
      wake();
    } else if (event.data.kind === "mutation") {
      const received = event.data.operation;
      const operation = OPERATIONS.find((value) => value === received);
      if (operation)
        void reads.invalidate(
          queryFamilies(operation),
          cacheAffectedBy(operation),
        );
    }
  };
  channel?.addEventListener("message", peer);
  const onOnline = () => wake();
  const onFocus = () => {
    if (document.visibilityState === "visible") wake();
  };
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onFocus);
  wake();

  type Queued = Awaited<ReturnType<typeof pending.enqueue>>;

  return {
    reads,
    list: pending.list,
    subscribe(fn: () => void) {
      watchers.add(fn);
      return () => {
        watchers.delete(fn);
      };
    },
    async enqueue(request: PendingRequest): Promise<Queued> {
      if (!live()) return { ok: false, reason: "CANCELLED" };
      try {
        const outcome = await input.shareAuthGate(() =>
          live()
            ? pending.enqueue(request)
            : Promise.resolve({
                ok: false as const,
                reason: "CANCELLED" as const,
              }),
        );
        if (outcome.ok) {
          onLocalQueueChange();
          publish({ kind: "queue" });
          wake();
        }
        return outcome;
      } catch {
        return { ok: false, reason: "STORAGE_UNAVAILABLE" };
      }
    },

    async retryFailed(operationId: string) {
      if (!live()) return false;
      const accepted = await input.shareAuthGate(() =>
        worker.retryFailed(operationId),
      );
      if (accepted) {
        onLocalQueueChange();
        publish({ kind: "queue" });
        wake();
      }
      return accepted;
    },

    async discardFailed(operationId: string) {
      if (!live()) return false;
      const accepted = await input.shareAuthGate(() =>
        worker.discardFailed(operationId),
      );
      if (accepted) {
        onLocalQueueChange();
        publish({ kind: "queue" });
        wake();
      }
      return accepted;
    },

    // Called by the Auth action while it holds the exclusive auth gate.
    // Enqueue requires the shared gate so no new writes race the bound flush.
    async flush() {
      if (!live()) return false;
      const deadline = Date.now() + FLUSH_WINDOW;
      paused++;
      cancelTimer();
      try {
        while (live() && Date.now() < deadline) {
          const result = await worker.drain({
            deadline,
            signal: lifecycle.signal,
          });
          if (result.status === "EMPTY") return true;
          if (result.status !== "BUSY" && result.status !== "WAITING")
            return false;
          const next =
            result.status === "WAITING" ? result.nextRetryAt : Date.now() + 125;
          if (next >= deadline) return false;
          await new Promise<void>((finish) =>
            setTimeout(finish, Math.max(0, next - Date.now())),
          );
        }
        return false;
      } finally {
        paused--;
        wake();
      }
    },

    dispose() {
      lifecycle.abort();
      cancelTimer();
      channel?.close();
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onFocus);
      watchers.clear();
      reads.dispose();
    },
  };
}
