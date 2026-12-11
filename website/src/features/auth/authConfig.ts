export type AuthConfig = { url: string; publishableKey: string };

export function parseAuthConfig(
  rawUrl: unknown,
  rawKey: unknown,
): AuthConfig | null {
  if (typeof rawUrl !== "string" || typeof rawKey !== "string") return null;
  const publishableKey = rawKey.trim();
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/u.test(publishableKey)) return null;
  try {
    const url = new URL(rawUrl.trim());
    const hosted =
      url.protocol === "https:" &&
      /^[a-z0-9]+\.supabase\.co$/u.test(url.hostname) &&
      !url.port;
    const local =
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      !(hosted || local) ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      return null;
    return { url: url.origin, publishableKey };
  } catch {
    return null;
  }
}
