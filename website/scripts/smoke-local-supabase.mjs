import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Only run against a disposable local stack. No administrator key is used;
// the caller destroys the entire local test stack after validation.
const { TESTERLAB_LOCAL_API, TESTERLAB_LOCAL_PUBLIC_KEY } = process.env;
function requireCheck(passed, stage) {
  if (!passed) throw new Error(`Disposable stack check failed: ${stage}`);
}

requireCheck(TESTERLAB_LOCAL_API && TESTERLAB_LOCAL_PUBLIC_KEY, "local config");
const url = new URL(TESTERLAB_LOCAL_API);
requireCheck(
  ["127.0.0.1", "::1", "[::1]", "localhost"].includes(url.hostname) &&
    ["http:", "https:"].includes(url.protocol) &&
    !url.username &&
    !url.password &&
    !TESTERLAB_LOCAL_PUBLIC_KEY.startsWith("sb_secret_"),
  "loopback public configuration",
);
// Legacy local CLI may label a JWT as ANON_KEY. Never accept a privileged one.
if (!TESTERLAB_LOCAL_PUBLIC_KEY.startsWith("sb_publishable_")) {
  let role;
  try {
    const claims = TESTERLAB_LOCAL_PUBLIC_KEY.split(".")[1];
    role = JSON.parse(Buffer.from(claims, "base64url").toString("utf8")).role;
  } catch {
    throw new Error("Disposable stack check failed: local key format");
  }
  requireCheck(role === "anon", "anonymous public key");
}

const client = () =>
  createClient(url.origin, TESTERLAB_LOCAL_PUBLIC_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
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
const open = (tab) => tab.schema("api").rpc("open_lesson", operation);

try {
  const anonymous = await bootstrap(guest);
  requireCheck(
    anonymous.error && [401, 403].includes(anonymous.status),
    "anonymous read denial",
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
} finally {
  await Promise.allSettled([
    a.auth.signOut({ scope: "local" }),
    b.auth.signOut({ scope: "local" }),
  ]);
}
console.log(
  "Local Supabase SDK: signup, login, refresh, logout, demo write/replay, and A/B isolation passed.",
);
