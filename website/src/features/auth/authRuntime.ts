import type { AuthConfig } from "./authConfig.ts";
import { createAuthService } from "./authService.ts";
import { createAuthController } from "./authStore.ts";

declare const __TESTERLAB_PRODUCTION_DEPLOYMENT__: boolean;
declare const __TESTERLAB_AUTH_CONFIG__: AuthConfig | null;

export const authConfig = __TESTERLAB_AUTH_CONFIG__;
export const authRegistrationEnabled = !__TESTERLAB_PRODUCTION_DEPLOYMENT__;

export const auth = createAuthController(async () => {
  if (typeof window === "undefined" || !authConfig) return null;
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient(authConfig.url, authConfig.publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  return createAuthService(client.auth, authRegistrationEnabled);
});

if (import.meta.hot) import.meta.hot.dispose(auth.dispose);
