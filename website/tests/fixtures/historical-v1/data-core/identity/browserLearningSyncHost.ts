import type { SupabaseClient } from "@supabase/supabase-js";
import type { QueryClient } from "@tanstack/react-query";
import type { JsonObject } from "../../../../../src/features/data-core/dataContracts.ts";
import type { DataResult } from "../../../../../src/features/data-core/dataErrors.ts";
import { isOperationId } from "../../../../../src/features/data-core/learning/lessonContract.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import type { GuestDataOwner } from "../local/localOwner.ts";
import { mapRemoteError } from "../../../../../src/features/data-core/remoteErrors.ts";
import { createBrowserAccountSync } from "../sync/browserAccountSync.ts";
import type { RetryDeadlineReader } from "../sync/pendingDispatch.ts";
import { createBrowserTransitionHost } from "../../../../../src/features/data-core/identity/browserTransitionHost.ts";
import {
  createDataTransitionStorage,
  TransitionStorageError,
} from "./dataTransitionStorage.ts";
import { createOneShotGuestImport } from "./remoteGuestImport.ts";
import {
  createAuthDataActions,
  type AuthBoundary,
} from "./transitionActions.ts";

export function createBrowserLearningSyncHost(input: {
  db: UserDataDatabase;
  backend?: {
    client: SupabaseClient;
    retryAfter: RetryDeadlineReader;
  };
  auth: AuthBoundary;
  queryClient: QueryClient;
  // Existing Auth controller refreshes from the same provider SDK under the lock.
  refreshIdentity: () => Promise<void>;
}) {
  const host = createBrowserTransitionHost();
  const storage = createDataTransitionStorage(input.db);
  const { backend } = input;
  const importOnce = backend
    ? createOneShotGuestImport(backend.client)
    : async () => ({ status: "UNKNOWN" as const });
  let active:
    | {
        userId: string;
        generation: string;
        isCurrent: () => boolean;
        sync: ReturnType<typeof createBrowserAccountSync>;
        stop: () => void;
      }
    | undefined;
  let guest: GuestDataOwner | undefined;
  let closed = false;

  const disposeActive = () => {
    const previous = active;
    active = undefined;
    previous?.stop();
  };
  const invalidate = () => {
    guest = undefined;
    disposeActive();
    input.queryClient.clear();
  };

  const actions = createAuthDataActions({
    auth: input.auth,
    storage,
    importOnce,
    exclusive: (work) =>
      host.exclusive(async () => {
        if (closed) throw new TransitionStorageError("STALE_OWNER");
        await input.refreshIdentity();
        if (closed) throw new TransitionStorageError("STALE_OWNER");
        if (!backend) {
          // No provider cannot confirm a logout. A fresh Guest is safe, but
          // an existing or interrupted Account boundary must stay fenced.
          const previous = await storage.read();
          const accountFence =
            previous.activeOwner?.startsWith("account:") ||
            (previous.activeOwner === null &&
              previous.generation !== null &&
              previous.guestId === null);
          if (accountFence || input.auth.state().status === "authenticated")
            throw new TransitionStorageError("STALE_OWNER");
        }
        return work();
      }),
    boundaryChanged: () => {
      invalidate();
      host.notify();
    },
    flushPending: async (userId) => {
      if (active?.userId === userId) return active.sync.flush();
      // A fresh Account may not have rendered any personal panels yet. Do
      // not claim it has no unsynced work until its durable store was checked.
      const current = await storage.read();
      if (
        current.activeOwner !== `account:${userId}` ||
        !isOperationId(current.generation)
      )
        return false;
      const session = ensureAccount(userId, current.generation);
      return session ? session.flush() : false;
    },
  });

  function ensureAccount(userId: string, generation: string) {
    const snapshot = input.auth.state();
    if (
      closed ||
      !backend ||
      snapshot.status !== "authenticated" ||
      snapshot.user.id !== userId
    )
      return undefined;
    if (active?.userId === userId && active.generation === generation)
      return active.sync;
    disposeActive();
    let owned = true;
    const isCurrent = () => {
      const state = input.auth.state();
      return (
        owned &&
        !closed &&
        state.status === "authenticated" &&
        state.user.id === userId
      );
    };
    const sync = createBrowserAccountSync({
      db: input.db,
      client: backend.client,
      queryClient: input.queryClient,
      retryAfter: backend.retryAfter,
      owner: { userId, generation, isCurrent },
      shareAuthGate: (work) => host.shared(work),
    });
    active = {
      userId,
      generation,
      isCurrent,
      sync,
      stop: () => {
        owned = false;
        sync.dispose();
      },
    };
    return sync;
  }

  type ActionResult = Awaited<ReturnType<typeof actions.reconcile>>;
  function adopt(result: ActionResult) {
    if (result.status !== "READY") {
      if (result.status === "BLOCKED") invalidate();
      return result;
    }
    const { activeOwner, guestId, generation } = result.owner;
    if (!isOperationId(generation)) {
      invalidate();
      return { status: "BLOCKED", reason: "STALE_OWNER" } as const;
    }
    if (activeOwner?.startsWith("account:")) {
      guest = undefined;
      const id = activeOwner.slice(8);
      if (!isOperationId(id) || !ensureAccount(id, generation)) {
        invalidate();
        return { status: "BLOCKED", reason: "STALE_OWNER" } as const;
      }
    } else if (
      isOperationId(guestId) &&
      activeOwner === `guest:${guestId}` &&
      input.auth.state().status === "guest"
    ) {
      disposeActive();
      if (guest?.generation !== generation) {
        const owner: GuestDataOwner = {
          ownerKey: `guest:${guestId}`,
          generation,
          isCurrent: () =>
            !closed && guest === owner && input.auth.state().status === "guest",
        };
        guest = owner;
      }
    } else {
      invalidate();
      return { status: "BLOCKED", reason: "STALE_OWNER" } as const;
    }
    return result;
  }

  const reconcile = async () => adopt(await actions.reconcile());
  const unsubscribe = host.subscribe(() => {
    if (!closed) {
      invalidate();
      void reconcile();
    }
  });
  const unavailable = {
    status: "REJECTED",
    reason: "authUnavailable",
  } as const;
  async function runAuth(action: () => Promise<ActionResult>) {
    if (!backend) return unavailable;
    const result = await action();
    // A rejected attempt can rotate the durable generation even when Auth
    // did not change. Adopt the restored owner before resuming UI reads.
    if (result.status === "REJECTED" || result.status === "SNAPSHOT_TOO_LARGE")
      await reconcile();
    return adopt(result);
  }

  return {
    reconcile,
    account: () => (active?.isCurrent() ? active.sync : undefined),
    guest: () => (guest?.isCurrent() ? guest : undefined),

    async runAsGuest<T>(
      run: (owner: GuestDataOwner) => Promise<DataResult<T>>,
    ): Promise<DataResult<T>> {
      try {
        return await host.shared(async () => {
          const owner = guest;
          if (!owner?.isCurrent()) return { ok: false, reason: "CANCELLED" };
          const result = await run(owner);
          return owner.isCurrent()
            ? result
            : { ok: false, reason: "CANCELLED" };
        });
      } catch {
        return { ok: false, reason: "STORAGE_UNAVAILABLE" };
      }
    },

    async bootstrap(): Promise<DataResult<JsonObject>> {
      const session = active;
      if (!session?.isCurrent() || !backend)
        return { ok: false, reason: "CANCELLED" };
      return session.sync.reads.load(
        { family: "bootstrap" },
        async (signal) => {
          if (signal.aborted || active !== session)
            return { ok: false, reason: "CANCELLED" };
          const response = await backend.client
            .schema("api")
            .rpc("get_bootstrap")
            .abortSignal(signal);
          if (signal.aborted || active !== session)
            return { ok: false, reason: "CANCELLED" };
          if (response.error)
            return {
              ok: false,
              reason: mapRemoteError(response.error, response.status),
            };
          return { ok: true, value: response.data };
        },
      );
    },

    signIn: (...args: Parameters<typeof actions.signIn>) =>
      runAuth(() => actions.signIn(...args)),
    register: (...args: Parameters<typeof actions.register>) =>
      runAuth(() => actions.register(...args)),
    signOut: (...args: Parameters<typeof actions.signOut>) =>
      runAuth(() => actions.signOut(...args)),
    dispose() {
      closed = true;
      unsubscribe();
      host.close();
      invalidate();
    },
  };
}
