import assert from "node:assert/strict";
import test from "node:test";
import { createStore } from "zustand/vanilla";
import { createAuthController } from "../src/features/auth/authStore.ts";
import type { AuthState } from "../src/features/auth/authTypes.ts";
import { createDataContext } from "./fixtures/historical-v1/data-core/dataContext.ts";
import {
  dataQueryKey,
  getBrowserQueryClient,
} from "./fixtures/historical-v1/data-core/dataQueryClient.ts";
import {
  mapAuthDataError,
  mapStorageError,
} from "../src/features/data-core/dataErrors.ts";

const guest = { status: "guest", user: null } as const;
const account = (id: string, displayName = id): AuthState => ({
  status: "authenticated",
  user: { id, displayName, email: "fixture@example.test" },
});

test("uses the existing null-service auth lifecycle and preserves guest identity within a document", async () => {
  const auth = createAuthController(async () => null);
  let scopesChanged = 0;
  const context = createDataContext(
    auth.store,
    () => "fixture-guest",
    () => scopesChanged++,
  );
  assert.equal(context.getSnapshot().mode, "initializing");
  await auth.initialize();
  const snapshot = context.getSnapshot();
  assert.deepEqual(snapshot, {
    mode: "guest",
    id: "fixture-guest",
    generation: 1,
  });
  await auth.initialize();
  assert.equal(context.getSnapshot(), snapshot);
  assert.equal(scopesChanged, 1);
  context.dispose();
  auth.dispose();
});

test("partitions guest and accounts and rejects stale scope even when returning to the same UID", () => {
  const auth = createStore<AuthState>(() => guest);
  let n = 0;
  let clears = 0;
  const context = createDataContext(
    auth,
    () => `guest-${++n}`,
    () => clears++,
  );
  const firstGuest = context.getSnapshot();
  assert.equal(firstGuest.mode, "guest");
  auth.setState(account("account-a"), true);
  assert.equal(context.isCurrent(firstGuest), false);
  const a = context.getSnapshot();
  assert.equal(a.mode, "account");
  assert.ok(context.isCurrent(a));
  const aKey = dataQueryKey(a, "learning", "lesson-one");
  auth.setState(account("account-a", "Renamed"), true);
  assert.equal(context.getSnapshot(), a);
  auth.setState(account("account-b"), true);
  const b = context.getSnapshot();
  assert.equal(b.mode, "account");
  assert.notDeepEqual(dataQueryKey(b, "learning", "lesson-one"), aKey);
  auth.setState(account("account-a"), true);
  const nextA = context.getSnapshot();
  assert.equal(nextA.mode, "account");
  assert.equal(context.isCurrent(a), false);
  assert.notDeepEqual(dataQueryKey(nextA, "learning", "lesson-one"), aKey);
  auth.setState(guest, true);
  const nextGuest = context.getSnapshot();
  assert.equal(nextGuest.mode, "guest");
  assert.notEqual(firstGuest.id, nextGuest.id);
  assert.equal(clears, 4);
  context.dispose();
  assert.equal(context.isCurrent(nextGuest), false);
});

test("auth error with retained user pauses data instead of falling back to guest or account", () => {
  const user = {
    id: "account-a",
    displayName: "A",
    email: "fixture@example.test",
  };
  const auth = createStore<AuthState>(() => ({
    status: "authenticated",
    user,
  }));
  const context = createDataContext(
    auth,
    () => {
      throw new Error("should not select guest");
    },
    () => {},
  );
  const existing = context.getSnapshot();
  assert.equal(existing.mode, "account");
  const notified: string[] = [];
  const unsubscribe = context.subscribe(() =>
    notified.push(context.getSnapshot().mode),
  );
  auth.setState({ status: "error", reason: "authNetwork", user }, true);
  assert.deepEqual(context.getSnapshot(), {
    mode: "error",
    reason: "NETWORK_ERROR",
    generation: 2,
  });
  assert.equal(context.isCurrent(existing), false);
  unsubscribe();
  auth.setState({ status: "initializing", user: null }, true);
  assert.deepEqual(notified, ["error"]);
  context.dispose();
});

test("maps safe errors without exposing provider or database messages", () => {
  assert.equal(mapAuthDataError("authRateLimited"), "RATE_LIMITED");
  assert.equal(mapAuthDataError("authFailed"), "INTERNAL_ERROR");
  assert.equal(
    mapStorageError(new DOMException("private detail", "QuotaExceededError")),
    "STORAGE_QUOTA",
  );
  assert.equal(
    mapStorageError({ name: "MissingAPIError" }),
    "STORAGE_UNAVAILABLE",
  );
  assert.equal(
    mapStorageError(new DOMException("private detail", "AbortError")),
    "CANCELLED",
  );
  assert.equal(mapStorageError("arbitrary private detail"), "INTERNAL_ERROR");
});

test("QueryClient is not created server-side and is shared when browser access is enabled", () => {
  assert.equal(getBrowserQueryClient(), undefined);
  Object.defineProperty(globalThis, "window", {
    value: {},
    configurable: true,
  });
  try {
    const first = getBrowserQueryClient();
    assert.ok(first);
    assert.equal(getBrowserQueryClient(), first);
    assert.equal(first.getDefaultOptions().mutations?.retry, false);
  } finally {
    Reflect.deleteProperty(globalThis, "window");
  }
});
