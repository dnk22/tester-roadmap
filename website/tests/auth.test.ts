import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAuthConfig } from "../src/features/auth/authConfig.ts";
import {
  safeReturnPath,
  validateAuthInput,
} from "../src/features/auth/authInput.ts";
import {
  mapAuthError,
  type AuthService,
} from "../src/features/auth/authService.ts";
import { createAuthController } from "../src/features/auth/authStore.ts";
import type { AuthResult, AuthUser } from "../src/features/auth/authTypes.ts";

const person: AuthUser = {
  id: "demo-a",
  displayName: "Demo A",
  email: "demo-a@example.test",
};
const second: AuthUser = {
  id: "demo-b",
  displayName: "Demo B",
  email: "demo-b@example.test",
};
const configKey = "sb_publishable_TEST_FIXTURE";
const registration = {
  displayName: "  Demo A  ",
  email: "  demo-a@example.test ",
  password: "  p4ssword  ",
  confirmation: "  p4ssword  ",
};

function fakeService(overrides: Partial<AuthService> = {}) {
  const listeners = new Set<(user: AuthUser | null) => void>();
  let subscribeCount = 0;
  const service: AuthService = {
    subscribe(listener) {
      subscribeCount++;
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getCurrentUser: async () => ({ ok: true, value: null }),
    register: async () => ({ ok: true, value: person }),
    signIn: async () => ({ ok: true, value: person }),
    signOut: async () => ({ ok: true, value: null }),
    ...overrides,
  };
  return {
    service,
    emit(user: AuthUser | null) {
      for (const listener of listeners) listener(user);
    },
    counts: () => [subscribeCount, listeners.size],
  };
}

function deferred<T>() {
  let resolve: (value: T) => void = () =>
    assert.fail("Deferred promise was not initialized");
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

test("auth config accepts modern publishable keys for hosted and loopback projects", () => {
  assert.deepEqual(
    parseAuthConfig(" https://testerlabdemo.supabase.co/ ", configKey),
    { url: "https://testerlabdemo.supabase.co", publishableKey: configKey },
  );
  assert.equal(
    parseAuthConfig("http://127.0.0.1:54321", configKey)?.url,
    "http://127.0.0.1:54321",
  );
  for (const url of [
    undefined,
    "https://other.test",
    "http://testerlabdemo.supabase.co",
    "https://testerlabdemo.supabase.co/auth/v1",
    "https://user:password@testerlabdemo.supabase.co",
    "https://testerlabdemo.supabase.co/?key=a",
  ])
    assert.equal(parseAuthConfig(url, configKey), null);
  for (const key of [
    undefined,
    "sb_secret_TEST_FIXTURE",
    "legacy.jwt.example",
    "sb_publishable_bad/key",
  ])
    assert.equal(
      parseAuthConfig("https://testerlabdemo.supabase.co", key),
      null,
    );
});

test("return path accepts only safe relative navigation and blocks auth loops", () => {
  assert.equal(
    safeReturnPath("/learn/demo/?from=review#intro"),
    "/learn/demo/?from=review#intro",
  );
  for (const target of [
    null,
    "https://outside.test",
    "//outside.test",
    "/\\outside.test",
    "/%2Foutside.test",
    "/%5Coutside.test",
    "/%252Foutside.test",
    "/%00",
    "/LOGIN/",
    "/register?from=learn",
    "/%6cogin/",
    "/learn/../login/",
    "/learn/%2e%2e/register/",
    "/\t/outside.test",
  ])
    assert.equal(safeReturnPath(target), "/", String(target));
});

test("registration trims only identity fields and validates exact confirmation", () => {
  assert.deepEqual(validateAuthInput(registration, "register"), {
    ok: true,
    value: {
      displayName: "Demo A",
      email: registration.email.trim(),
      password: registration.password,
    },
  });
  assert.deepEqual(
    validateAuthInput(
      { ...registration, confirmation: registration.password.trim() },
      "register",
    ),
    { ok: false, reason: "passwordMismatch" },
  );
  for (const change of [
    { displayName: "  " },
    { displayName: "a".repeat(81) },
    { email: "invalid" },
    { password: "1234567" },
  ])
    assert.deepEqual(
      validateAuthInput({ ...registration, ...change }, "register"),
      { ok: false, reason: "authInvalidInput" },
    );
  assert.deepEqual(
    validateAuthInput({ ...registration, password: "old" }, "login"),
    { ok: true, value: { email: registration.email.trim(), password: "old" } },
  );
});

test("error mapping translates known categories without returning provider text", () => {
  assert.equal(
    mapAuthError(
      { code: "invalid_credentials", name: "AuthApiError" },
      "login",
    ),
    "authInvalidCredentials",
  );
  assert.equal(
    mapAuthError(
      { code: "user_already_exists", name: "AuthApiError" },
      "register",
    ),
    "authSignupRejected",
  );
  assert.equal(
    mapAuthError({ status: 429, name: "AuthApiError" }, "login"),
    "authRateLimited",
  );
  assert.equal(
    mapAuthError({ status: 503, name: "AuthApiError" }, "session"),
    "authNetwork",
  );
  assert.equal(mapAuthError({ name: "TypeError" }, "login"), "authNetwork");
  assert.equal(
    mapAuthError({ code: "signup_disabled", name: "AuthApiError" }, "register"),
    "authUnavailable",
  );
  assert.equal(
    mapAuthError({ name: "AuthUnknownError" }, "logout"),
    "authFailed",
  );
});

test("missing provider falls back to guest and no fake login", async () => {
  const control = createAuthController(async () => null);
  await control.initialize();
  assert.deepEqual(control.store.getState(), { status: "guest", user: null });
  assert.deepEqual(await control.signIn(registration), {
    ok: false,
    reason: "authUnavailable",
  });
});

test("concurrent bootstrap uses one subscription; later provider event beats a stale restore", async () => {
  const session = deferred<AuthResult<AuthUser | null>>();
  const started = deferred<void>();
  const mock = fakeService({
    getCurrentUser: () => {
      started.resolve(undefined);
      return session.promise;
    },
  });
  const control = createAuthController(async () => mock.service);
  const first = control.initialize();
  assert.equal(control.initialize(), first);
  await started.promise;
  mock.emit(second);
  session.resolve({ ok: true, value: person });
  await first;
  assert.deepEqual(control.store.getState(), {
    status: "authenticated",
    user: second,
  });
  assert.deepEqual(mock.counts(), [1, 1]);
  mock.emit(null);
  assert.equal(control.store.getState().status, "guest");
  control.dispose();
  assert.deepEqual(mock.counts(), [1, 0]);
});

test("session lookup failure keeps account state isolated until recovery", async () => {
  let failed = false;
  const mock = fakeService({
    getCurrentUser: async () =>
      failed
        ? { ok: false, reason: "authNetwork" }
        : { ok: true, value: person },
  });
  const control = createAuthController(async () => mock.service);
  await control.initialize();
  failed = true;
  await control.initialize(true);
  assert.deepEqual(control.store.getState(), {
    status: "error",
    reason: "authNetwork",
    user: person,
  });
  failed = false;
  await control.initialize(true);
  assert.equal(control.store.getState().status, "authenticated");
  assert.deepEqual(mock.counts(), [1, 1]);
});

test("failed sign-out leaves account intact; confirmed sign-out clears it", async () => {
  let failed = true;
  const mock = fakeService({
    signOut: async () =>
      failed ? { ok: false, reason: "authNetwork" } : { ok: true, value: null },
  });
  const control = createAuthController(async () => mock.service);
  await control.signIn(registration);
  assert.deepEqual(await control.signOut(), {
    ok: false,
    reason: "authNetwork",
  });
  assert.equal(control.store.getState().user?.id, person.id);
  failed = false;
  await control.signOut();
  assert.equal(control.store.getState().status, "guest");
});

test("pending submissions are not duplicated", async () => {
  const result = deferred<AuthResult<AuthUser>>();
  const mock = fakeService({ signIn: () => result.promise });
  const control = createAuthController(async () => mock.service);
  const signIn = control.signIn(registration);
  assert.deepEqual(await control.signIn(registration), {
    ok: false,
    reason: "authPending",
  });
  result.resolve({ ok: true, value: person });
  assert.deepEqual(await signIn, { ok: true, value: person });
  assert.equal(control.store.getState().user?.id, person.id);
});
