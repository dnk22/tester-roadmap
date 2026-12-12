import type { SupabaseClient } from "@supabase/supabase-js";
import { createRetryAfterTracker } from "../data-core/sync/retryAfterTransport.ts";
import type { AuthConfig } from "./authConfig.ts";
import { createAuthService } from "./authService.ts";
import { createAuthController } from "./authStore.ts";

declare const __TESTERLAB_PRODUCTION_DEPLOYMENT__: boolean;
declare const __TESTERLAB_AUTH_CONFIG__: AuthConfig | null;

export const authConfig = __TESTERLAB_AUTH_CONFIG__;
export const authRegistrationEnabled = !__TESTERLAB_PRODUCTION_DEPLOYMENT__;

let browserClient: Promise<SupabaseClient> | undefined;
let retryAfter: ReturnType<typeof createRetryAfterTracker> | undefined;

export function getBrowserRetryAfterTracker() {
  return retryAfter;
}

export async function getBrowserSupabaseClient(): Promise<SupabaseClient | null> {
  if (typeof window === "undefined" || !authConfig) return null;
  const { url, publishableKey } = authConfig;
  browserClient ??= import("@supabase/supabase-js")
    .then(({ createClient }) => {
      retryAfter = createRetryAfterTracker(url);
      return createClient(url, publishableKey, {
        global: { fetch: retryAfter.fetch },
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      });
    })
    .catch((error: unknown) => {
      browserClient = undefined;
      retryAfter = undefined;
      throw error;
    });
  return browserClient;
}

export const auth = createAuthController(async () => {
  const client = await getBrowserSupabaseClient();
  return client
    ? createAuthService(client.auth, authRegistrationEnabled)
    : null;
});

if (import.meta.hot) import.meta.hot.dispose(auth.dispose);
