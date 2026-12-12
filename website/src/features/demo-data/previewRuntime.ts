import {
  auth,
  getBrowserRetryAfterTracker,
  getBrowserSupabaseClient,
} from "../auth/authRuntime.ts";
import { getBrowserQueryClient } from "../data-core/dataQueryClient.ts";
import { createBrowserLearningSyncHost } from "../data-core/identity/browserLearningSyncHost.ts";
import { UserDataDatabase } from "../data-core/local/dataDatabase.ts";
import { legacyDemoCatalog } from "./demoCatalog.ts";
import { isIsolatedLearningOrigin } from "./originGate.ts";

async function createRuntime() {
  try {
    const client = await getBrowserSupabaseClient();
    const retryAfter = getBrowserRetryAfterTracker();
    const queryClient = getBrowserQueryClient();
    if (!queryClient || (client && !retryAfter)) return undefined;
    const db = new UserDataDatabase();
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
      legacy: localStorage,
      legacyCatalog: legacyDemoCatalog,
      // Deployment-specific Vercel URLs are immutable and have never served
      // the old writer. Branch/DEV aliases cannot provide that guarantee.
      legacyReady: isIsolatedLearningOrigin,
      refreshIdentity: () => auth.initialize(true),
    });
    return { host, db, client };
  } catch {
    return undefined;
  }
}

let runtime: ReturnType<typeof createRuntime> | undefined;

export function getIsolatedDemoRuntime() {
  return isIsolatedLearningOrigin()
    ? (runtime ??= createRuntime())
    : Promise.resolve(undefined);
}

export type PreviewRuntime = NonNullable<
  Awaited<ReturnType<typeof createRuntime>>
>;
