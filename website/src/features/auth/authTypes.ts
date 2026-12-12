export type AuthUser = { id: string; email: string; displayName: string };
export type LoginCredentials = { email: string; password: string };
export type Registration = LoginCredentials & { displayName: string };

export type AuthError =
  | "authUnavailable"
  | "authInvalidInput"
  | "authInvalidCredentials"
  | "authSignupRejected"
  | "authSignupNoSession"
  | "authRateLimited"
  | "authNetwork"
  | "authPending"
  | "authFailed";

export type AuthResult<T> =
  { ok: true; value: T } | { ok: false; reason: AuthError };

export type AuthState =
  | { status: "initializing" | "guest"; user: null }
  | { status: "authenticated"; user: AuthUser }
  | { status: "error"; user: AuthUser | null; reason: AuthError };
