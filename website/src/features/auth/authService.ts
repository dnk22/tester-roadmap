import type { User, SupabaseClient } from "@supabase/supabase-js";
import type {
  AuthError,
  AuthResult,
  AuthUser,
  LoginCredentials,
  Registration,
} from "./authTypes.ts";

type Provider = Pick<
  SupabaseClient["auth"],
  | "signInWithPassword"
  | "signUp"
  | "signOut"
  | "getSession"
  | "onAuthStateChange"
>;
type Operation = "register" | "login" | "session" | "logout";

export function mapAuthError(
  error: {
    code?: string | undefined;
    status?: number | undefined;
    name: string;
  },
  operation: Operation,
): AuthError {
  if (
    error.status === 429 ||
    error.code === "over_request_rate_limit" ||
    error.code === "over_email_send_rate_limit"
  )
    return "authRateLimited";
  if (
    error.name === "AuthRetryableFetchError" ||
    error.name === "TypeError" ||
    error.status === 0 ||
    (error.status ?? 0) >= 500
  )
    return "authNetwork";
  switch (error.code) {
    case "invalid_credentials":
    case "email_not_confirmed":
      return "authInvalidCredentials";
    case "email_exists":
    case "user_already_exists":
      return operation === "register"
        ? "authSignupRejected"
        : "authInvalidCredentials";
    case "weak_password":
    case "validation_failed":
    case "email_address_invalid":
      return "authInvalidInput";
    case "signup_disabled":
    case "email_provider_disabled":
    case "unexpected_audience":
      return "authUnavailable";
    default:
      return "authFailed";
  }
}

function publicUser(user?: User): AuthUser | null {
  if (!user?.id || !user.email) return null;
  const rawName: unknown = user.user_metadata.display_name;
  return {
    id: user.id,
    email: user.email,
    displayName: typeof rawName === "string" ? rawName.trim().slice(0, 80) : "",
  };
}

async function attempt<T>(
  operation: Operation,
  action: () => Promise<AuthResult<T>>,
): Promise<AuthResult<T>> {
  try {
    return await action();
  } catch (error) {
    return {
      ok: false,
      reason:
        error instanceof Error ? mapAuthError(error, operation) : "authFailed",
    };
  }
}

export function createAuthService(
  provider: Provider,
  registrationEnabled: boolean,
) {
  return {
    register(
      { email, password, displayName }: Registration,
      registrationProofHash?: string,
    ): Promise<AuthResult<AuthUser>> {
      if (!registrationEnabled)
        return Promise.resolve({ ok: false, reason: "authUnavailable" });
      if (
        registrationProofHash !== undefined &&
        !/^[0-9a-f]{64}$/.test(registrationProofHash)
      )
        return Promise.resolve({ ok: false, reason: "authInvalidInput" });
      return attempt("register", async () => {
        const { data, error } = await provider.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
              ...(registrationProofHash === undefined
                ? {}
                : { testerlab_registration_proof_hash: registrationProofHash }),
            },
          },
        });
        if (error)
          return { ok: false, reason: mapAuthError(error, "register") };
        const user = publicUser(data.session?.user);
        return user
          ? { ok: true, value: user }
          : { ok: false, reason: "authSignupNoSession" };
      });
    },
    signIn({
      email,
      password,
    }: LoginCredentials): Promise<AuthResult<AuthUser>> {
      return attempt("login", async () => {
        const { data, error } = await provider.signInWithPassword({
          email,
          password,
        });
        if (error) return { ok: false, reason: mapAuthError(error, "login") };
        const user = publicUser(data.session?.user);
        return user
          ? { ok: true, value: user }
          : { ok: false, reason: "authFailed" };
      });
    },
    signOut(): Promise<AuthResult<null>> {
      return attempt("logout", async () => {
        const { error } = await provider.signOut({ scope: "local" });
        return error
          ? { ok: false, reason: mapAuthError(error, "logout") }
          : { ok: true, value: null };
      });
    },
    getCurrentUser(): Promise<AuthResult<AuthUser | null>> {
      return attempt("session", async () => {
        const { data, error } = await provider.getSession();
        return error
          ? { ok: false, reason: mapAuthError(error, "session") }
          : { ok: true, value: publicUser(data.session?.user) };
      });
    },
    subscribe(update: (user: AuthUser | null) => void) {
      const {
        data: { subscription },
      } = provider.onAuthStateChange((event, session) => {
        // getSession owns initialization because it also exposes errors.
        if (event !== "INITIAL_SESSION" && event !== "PASSWORD_RECOVERY")
          update(publicUser(session?.user));
      });
      return () => subscription.unsubscribe();
    },
  };
}
export type AuthService = ReturnType<typeof createAuthService>;
