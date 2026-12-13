import type { LoginCredentials, Registration } from "./authTypes.ts";

export type FormError = "authInvalidInput" | "passwordMismatch";
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_DISPLAY_NAME_LENGTH = 80;

export function validateAuthInput(
  fields: {
    email: string;
    password: string;
    displayName: string;
    confirmation: string;
  },
  mode: "login" | "register",
):
  | { ok: true; value: LoginCredentials | Registration }
  | { ok: false; reason: FormError } {
  const email = fields.email.trim();
  const { password } = fields;
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email) ||
    !password
  )
    return { ok: false, reason: "authInvalidInput" };
  if (mode === "login") return { ok: true, value: { email, password } };

  const displayName = fields.displayName.trim();
  if (
    !displayName ||
    displayName.length > MAX_DISPLAY_NAME_LENGTH ||
    password.length < MIN_PASSWORD_LENGTH
  )
    return { ok: false, reason: "authInvalidInput" };
  if (password !== fields.confirmation)
    return { ok: false, reason: "passwordMismatch" };
  return { ok: true, value: { email, password, displayName } };
}

export function safeReturnPath(value: string | null, fallback = "/"): string {
  // Accept a local path only and reject ambiguous encodings in its path.
  if (
    !value?.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\x00-\x20\x7f]/u.test(value)
  )
    return fallback;
  try {
    const target = new URL(value, "https://testerlab.invalid");
    const path = decodeURIComponent(target.pathname);
    if (
      target.origin !== "https://testerlab.invalid" ||
      path.startsWith("//") ||
      /[\\%\x00-\x20\x7f]/u.test(path) ||
      path.split("/").some((segment) => segment === "." || segment === "..") ||
      /^\/(?:en\/)?(?:login|register)(?:\/|$)/iu.test(path)
    )
      return fallback;
    return target.pathname + target.search + target.hash;
  } catch {
    return fallback;
  }
}
