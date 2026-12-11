import type { SupabaseClient } from "@supabase/supabase-js";
import type { QueryClient } from "@tanstack/react-query";
import type { JsonObject } from "../dataContracts.ts";
import type { DataResult } from "../dataErrors.ts";
import { isOperationId } from "../learning/lessonContract.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import { mapRemoteError } from "../remoteErrors.ts";
import { createBrowserAccountSync } from "../sync/browserAccountSync.ts";
import type { RetryDeadlineReader } from "../sync/pendingDispatch.ts";
import { createBrowserTransitionHost } from "./browserTransitionHost.ts";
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
  client: SupabaseClient;
  auth: AuthBoundary;
  queryClient: QueryClient;
  retryAfter: RetryDeadlineReader;
  legacyReady: () => boolean;
  // Existing Auth controller refreshes from the same provider SDK under the lock.
  refreshIdentity: () => Promise<void>;
  legacy: Pick<Storage, "getItem" | "removeItem">;
}) {
  const host = createBrowserTransitionHost();
  const storage = createDataTransitionStorage(input.db, input.legacy);
  const importOnce = createOneShotGuestImport(input.client);
  let active:
    | {
        userId: string;
        generation: string;
        sync: ReturnType<typeof createBrowserAccountSync>;
        stop: () => void;
      }
    | undefined;
  let closed = false;

  const disposeActive = () => {
    const previous = active;
    active = undefined;
    previous?.stop();
  };

  const actions = createAuthDataActions({
    auth: input.auth,
    storage,
    importOnce,
    exclusive: (work) =>
      host.exclusive(async () => {
        // A test or product integration must explicitly confirm the old
        // localStorage writers are coordinated. This factory does not switch UI.
        if (closed || !input.legacyReady())
          throw new TransitionStorageError("LEGACY_PENDING");
        await input.refreshIdentity();
        return work();
      }),
    boundaryChanged: () => {
      disposeActive();
      input.queryClient.clear();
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
      snapshot.status !== "authenticated" ||
      snapshot.user.id !== userId
    )
      return undefined;
    if (active?.userId === userId && active.generation === generation)
      return active.sync;
    disposeActive();
    let owned = true;
    const sync = createBrowserAccountSync({
      db: input.db,
      client: input.client,
      queryClient: input.queryClient,
      retryAfter: input.retryAfter,
      owner: {
        userId,
        generation,
        isCurrent: () => {
          const state = input.auth.state();
          return (
            owned &&
            !closed &&
            state.status === "authenticated" &&
            state.user.id === userId
          );
        },
      },
      shareAuthGate: (work) => host.shared(work),
    });
    active = {
      userId,
      generation,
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
      if (result.status === "BLOCKED") disposeActive();
      return result;
    }
    const activeOwner = result.owner.activeOwner;
    if (
      activeOwner?.startsWith("account:") &&
      isOperationId(result.owner.generation)
    ) {
      const id = activeOwner.slice(8);
      if (isOperationId(id)) ensureAccount(id, result.owner.generation);
    } else {
      disposeActive();
    }
    return result;
  }

  const reconcile = async () => adopt(await actions.reconcile());
  const unsubscribe = host.subscribe(() => {
    if (!closed) void reconcile();
  });

  return {
    reconcile,
    account: () => active?.sync,

    async bootstrap(): Promise<DataResult<JsonObject>> {
      const session = active;
      if (!session) return { ok: false, reason: "CANCELLED" };
      return session.sync.reads.load(
        { family: "bootstrap" },
        async (signal) => {
          if (signal.aborted || active !== session)
            return { ok: false, reason: "CANCELLED" };
          const response = await input.client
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

    signIn: async (...args: Parameters<typeof actions.signIn>) =>
      adopt(await actions.signIn(...args)),
    register: async (...args: Parameters<typeof actions.register>) =>
      adopt(await actions.register(...args)),
    async signOut(...args: Parameters<typeof actions.signOut>) {
      const result = await actions.signOut(...args);
      if (result.status === "REJECTED") await reconcile();
      return adopt(result);
    },
    dispose() {
      closed = true;
      unsubscribe();
      host.close();
      disposeActive();
    },
  };
}
