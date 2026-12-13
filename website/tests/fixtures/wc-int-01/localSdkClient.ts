import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

/** Adapt only the absent gateway prefix. Real native PostgREST handles all requests. */
export function createLocalSdkClient(url: URL, disposableToken?: string) {
  assert.equal(url.protocol, "http:");
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.pathname, "/");
  assert.ok(url.port);
  const inertKey = "inert-wire-fixture-key";
  const rewrite: typeof fetch = (input, init) => {
    const target = new URL(
      input instanceof Request ? input.url : String(input),
    );
    assert.equal(target.origin, url.origin);
    assert.ok(target.pathname.startsWith("/rest/v1/"));
    target.pathname = target.pathname.slice("/rest/v1".length);
    const headers = new Headers(init?.headers);
    if (headers.get("authorization") === "Bearer " + inertKey)
      headers.delete("authorization");
    return fetch(target, { ...init, headers });
  };
  return createClient(url.origin, inertKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    ...(disposableToken ? { accessToken: async () => disposableToken } : {}),
    global: { fetch: rewrite },
  });
}
