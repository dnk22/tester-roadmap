import {
  auth,
  getBrowserRetryAfterTracker,
  getBrowserSupabaseClient,
} from "../auth/authRuntime.ts";
import { getBrowserQueryClient } from "./dataQueryClient.ts";
import { createBrowserLearningSyncHost } from "./identity/browserLearningSyncHost.ts";
import { getUserDataDatabase } from "./local/dataDatabase.ts";

async function createRuntime() {
  try {
    const client = await getBrowserSupabaseClient();
    const retryAfter = getBrowserRetryAfterTracker();
    const queryClient = getBrowserQueryClient();
    const db = getUserDataDatabase();
    if (!db || !queryClient || (client && !retryAfter)) return undefined;
    const host = createBrowserLearningSyncHost({
      db,
      backend: client && retryAfter ? { client, retryAfter } : undefined,
      auth: {
        state: auth.store.getState,
        signIn: auth.signIn,
        register: auth.register,
        signOut: auth.signOut,
      },
      queryClient,
      refreshIdentity: () => auth.initialize(true),
    });
    return { host, db, client };
  } catch {
    return undefined;
  }
}

let runtime: ReturnType<typeof createRuntime> | undefined;

export function getBrowserDataRuntime() {
  if (typeof window === "undefined") return Promise.resolve(undefined);
  return (runtime ??= createRuntime());
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    void runtime?.then((current) => current?.host.dispose());
  });
}

export type DataRuntime = NonNullable<
  Awaited<ReturnType<typeof createRuntime>>
>;
