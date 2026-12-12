import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Only run against a disposable local stack. The privileged key is used only
// to hard-delete the first disposable Auth user created by this run.
const {
  TESTERLAB_LOCAL_API,
  TESTERLAB_LOCAL_PUBLIC_KEY,
  TESTERLAB_LOCAL_SERVICE_ROLE_KEY,
} = process.env;
function requireCheck(passed, stage) {
  if (!passed) throw new Error(`Disposable stack check failed: ${stage}`);
}

requireCheck(
  TESTERLAB_LOCAL_API &&
    TESTERLAB_LOCAL_PUBLIC_KEY &&
    TESTERLAB_LOCAL_SERVICE_ROLE_KEY,
  "local config",
);
const url = new URL(TESTERLAB_LOCAL_API);
requireCheck(
  ["127.0.0.1", "::1", "[::1]", "localhost"].includes(url.hostname) &&
    ["http:", "https:"].includes(url.protocol) &&
    !url.username &&
    !url.password &&
    !TESTERLAB_LOCAL_PUBLIC_KEY.startsWith("sb_secret_"),
  "loopback public configuration",
);
// Legacy local CLI may label JWT keys as ANON_KEY / SERVICE_ROLE_KEY.
function keyRole(key) {
  try {
    const [, claims] = key.split(".");
    return JSON.parse(Buffer.from(claims, "base64url").toString("utf8")).role;
  } catch {
    return undefined;
  }
}
requireCheck(
  TESTERLAB_LOCAL_PUBLIC_KEY.startsWith("sb_publishable_") ||
    keyRole(TESTERLAB_LOCAL_PUBLIC_KEY) === "anon",
  "anonymous public key",
);
requireCheck(
  TESTERLAB_LOCAL_SERVICE_ROLE_KEY.startsWith("sb_secret_") ||
    keyRole(TESTERLAB_LOCAL_SERVICE_ROLE_KEY) === "service_role",
  "disposable local cleanup key",
);

const client = (key = TESTERLAB_LOCAL_PUBLIC_KEY) =>
  createClient(url.origin, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch(input, init) {
        const target = new URL(input instanceof Request ? input.url : input);
        requireCheck(target.origin === url.origin, "same loopback origin");
        return fetch(input, { ...init, redirect: "error" });
      },
    },
  });
const credentials = () => ({
  email: `testerlab-${randomUUID()}@example.com`,
  password: randomUUID(),
});
const a = client();
const b = client();
const guest = client();
const first = credentials();
const second = credentials();
const bootstrap = (tab) => tab.schema("api").rpc("get_bootstrap");
const lessonId = "demo-request-response";
const operation = { p_lesson_id: lessonId, p_operation_id: randomUUID() };
const open = (tab, args = operation) =>
  tab.schema("api").rpc("open_lesson", args);
const helperDenied = async (tab) => {
  const result = await tab.schema("private").rpc("current_auth_user_exists");
  return result.error?.code === "PGRST106";
};

try {
  const anonymous = await bootstrap(guest);
  requireCheck(
    anonymous.error && [401, 403].includes(anonymous.status),
    "anonymous read denial",
  );
  const anonymousWrite = await open(guest);
  requireCheck(
    anonymousWrite.error && [401, 403].includes(anonymousWrite.status),
    "anonymous write denial",
  );
  const sa = await a.auth.signUp(first);
  const sb = await b.auth.signUp(second);
  requireCheck(
    !sa.error &&
      !sb.error &&
      sa.data.session &&
      sb.data.session &&
      sa.data.user?.id !== sb.data.user?.id,
    "two real email signup sessions",
  );
  const refreshed = await a.auth.refreshSession();
  requireCheck(
    !refreshed.error && refreshed.data.session?.user.id === sa.data.user.id,
    "token refresh keeps authenticated identity",
  );
  const signedOutBeforeWrite = await a.auth.signOut({ scope: "local" });
  const emptySession = await a.auth.getSession();
  requireCheck(
    !signedOutBeforeWrite.error &&
      !emptySession.error &&
      emptySession.data.session === null,
    "SDK confirms local sign-out",
  );
  const restored = await a.auth.signInWithPassword(first);
  requireCheck(
    !restored.error && restored.data.user?.id === sa.data.user.id,
    "login restores the same test identity",
  );
  console.log(
    "Local Supabase Auth: separate signup, login, refresh and logout passed.",
  );

  const empty = await bootstrap(a);
  requireCheck(
    !empty.error && !empty.data.lessonStatusMap?.[lessonId],
    empty.error?.message === "UNAUTHENTICATED"
      ? "get_bootstrap rejected a verified account (UNAUTHENTICATED)"
      : "default demo state before open",
  );
  requireCheck(
    await helperDenied(a),
    "private helper is not exposed by PostgREST",
  );
  const recorded = await open(a);
  const repeated = await open(a);
  requireCheck(!recorded.error && !repeated.error, "owner open and replay");
  const [own, other] = await Promise.all([bootstrap(a), bootstrap(b)]);
  requireCheck(
    !own.error &&
      !other.error &&
      own.data.lessonStatusMap?.[lessonId] === "IN_PROGRESS" &&
      own.data.summary?.completedLessons === 0 &&
      !other.data.lessonStatusMap?.[lessonId],
    "A/B isolation and demo excluded from formal completion",
  );
  const signedOut = await a.auth.signOut({ scope: "local" });
  const afterLogout = await bootstrap(a);
  requireCheck(
    !signedOut.error &&
      afterLogout.error &&
      [401, 403].includes(afterLogout.status),
    "signed-out session cannot access account reads",
  );
  const signedBackIn = await a.auth.signInWithPassword(first);
  const afterLogin = await bootstrap(a);
  requireCheck(
    !signedBackIn.error &&
      signedBackIn.data.user?.id === sa.data.user.id &&
      !afterLogin.error &&
      afterLogin.data.lessonStatusMap?.[lessonId] === "IN_PROGRESS",
    "login loads the same account's persisted data",
  );
  const removed = await client(
    TESTERLAB_LOCAL_SERVICE_ROLE_KEY,
  ).auth.admin.deleteUser(signedBackIn.data.user.id, false);
  requireCheck(!removed.error, "hard-delete the first disposable Auth user");

  // The existing SDK session still holds its own, unexpired access token. The
  // Data API must reject this subject because its Auth row no longer exists.
  const originalSession = signedBackIn.data.session;
  const cachedSession = await a.auth.getSession();
  requireCheck(
    originalSession &&
      cachedSession.data.session?.access_token ===
        originalSession.access_token &&
      (originalSession.expires_at ?? 0) > Date.now() / 1000,
    "original unexpired token remains in SDK memory after deletion",
  );
  const deletedRead = await bootstrap(a);
  const deletedWrite = await open(a, {
    ...operation,
    p_operation_id: randomUUID(),
  });
  requireCheck(
    deletedRead.error?.message === "UNAUTHENTICATED" &&
      deletedWrite.error?.message === "UNAUTHENTICATED",
    "deleted-user token rejected at the account read and mutation boundary",
  );
  requireCheck(!(await bootstrap(b)).error, "second account remains usable");
} finally {
  await Promise.allSettled([
    a.auth.signOut({ scope: "local" }),
    b.auth.signOut({ scope: "local" }),
  ]);
}
console.log(
  "Local Supabase SDK: signup, login, refresh, logout, demo replay, A/B isolation, anonymous/helper denial, and deleted-user rejection passed.",
);
