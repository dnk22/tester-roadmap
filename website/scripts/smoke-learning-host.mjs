import assert from "node:assert/strict";

export async function smokeLearningHost(page) {
  const result = await page.evaluate(async () => {
    const base = "/src/features/data-core/";
    const { createBrowserLearningSyncHost } = await import(
      base + "identity/browserLearningSyncHost.ts"
    );
    const { createLocalLearningRepository } = await import(
      base + "learning/localLearning.ts"
    );
    const { UserDataDatabase } = await import(base + "local/dataDatabase.ts");
    const GUEST_KEY = "testerlab.guest.v1";
    const { QueryClient } = await import("/query-core/queryClient.js");
    const db = new UserDataDatabase();
    const lesson = "demo-lesson-1";
    const raw = "ignored legacy fixture";
    localStorage.setItem(GUEST_KEY, raw);
    localStorage.setItem("testerlab.locale", "en");
    let state = { status: "guest", user: null };
    let forbiddenAuthCalls = 0;
    const unexpectedCall = () => {
      forbiddenAuthCalls++;
      throw new Error("No account API in the missing-config case");
    };
    const host = createBrowserLearningSyncHost({
      db,
      auth: {
        state: () => state,
        signIn: unexpectedCall,
        signOut: unexpectedCall,
        register: unexpectedCall,
      },
      queryClient: new QueryClient(),
      refreshIdentity: async () => {},
    });
    try {
      const ready = await host.reconcile();
      const originalOwner = host.guest();
      const startsEmpty = (await db.guestLessonProgress.count()) === 0;
      const written = await host.runAsGuest((owner) =>
        createLocalLearningRepository(
          db,
          owner,
          (id) => id === lesson,
        ).openLesson({
          lessonId: lesson,
          operationId: crypto.randomUUID(),
        }),
      );
      const missingConfig = await host.register({
        email: "integration@example.invalid",
        password: "fixture-only-not-a-real-password",
        displayName: "Fixture",
      });

      const preserved = localStorage.getItem(GUEST_KEY) === raw;
      state = { status: "initializing", user: null };
      const unresolved = await host.reconcile();
      const noOwner = host.guest() === undefined;
      state = { status: "guest", user: null };
      const resumed = await host.reconcile();
      const userId = crypto.randomUUID();
      const ownerGeneration = crypto.randomUUID();
      await db.metadata.bulkPut([
        { key: "activeOwner", value: `account:${userId}` },
        { key: "dataGeneration", value: ownerGeneration },
      ]);
      await db.metadata.delete("guestId");
      await db.accountCache.add({
        userId,
        cacheKey: "fixture",
        data: {},
        schemaVersion: 1,
        updatedAt: Date.now(),
        expiresAt: Date.now() + 1000,
      });
      const offlineAccount = await host.reconcile();
      const accountPreserved =
        (await db.accountCache.count()) === 1 && host.guest() === undefined;
      return {
        offlineAccount,
        accountPreserved,
        ready: ready.status,
        startsEmpty,
        written: written.ok,
        missingConfig: missingConfig.reason,
        preserved,
        unresolved: unresolved.reason,
        noOwner,
        resumed: resumed.status,
        oldOwnerFenced: originalOwner?.isCurrent() === false,
        prefs: localStorage.getItem("testerlab.locale"),
        forbiddenAuthCalls,
      };
    } finally {
      host.dispose();
      db.close();
    }
  });
  assert.deepEqual(result, {
    ready: "READY",
    startsEmpty: true,
    offlineAccount: { status: "BLOCKED", reason: "STALE_OWNER" },
    accountPreserved: true,
    written: true,
    missingConfig: "authUnavailable",
    preserved: true,
    unresolved: "AUTH_UNRESOLVED",
    noOwner: true,
    resumed: "READY",
    oldOwnerFenced: true,
    prefs: "en",
    forbiddenAuthCalls: 0,
  });
  console.log(
    "Browser integration host: missing-config Guest, ignored legacy data and unresolved Auth passed.",
  );
}

export async function smokeAccountLearningHost(page) {
  const result = await page.evaluate(async () => {
    const base = "/src/features/data-core/";
    const { createBrowserLearningSyncHost } = await import(
      base + "identity/browserLearningSyncHost.ts"
    );
    const { UserDataDatabase } = await import(base + "local/dataDatabase.ts");
    const GUEST_KEY = "testerlab.guest.v1";
    const { QueryClient } = await import("/query-core/queryClient.js");
    const db = new UserDataDatabase();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const now = new Date().toISOString();
    const demoId = "demo-lesson-fixture";
    const user = { id: crypto.randomUUID() };
    localStorage.setItem(
      GUEST_KEY,
      "must never enter the registration snapshot",
    );
    let state = { status: "guest", user: null };
    const calls = [];
    let indexedDbImportedAsStarted = false;
    const api = {
      rpc(name, args) {
        calls.push(name);
        return {
          abortSignal: async () => {
            if (name === "import_guest_data") {
              const rows = args.p_data.lessonProgress;
              indexedDbImportedAsStarted =
                rows.length === 1 &&
                rows[0].lessonId === demoId &&
                rows[0].status === "IN_PROGRESS" &&
                args.p_data.quizAttempts.length === 0;
              return {
                data: {
                  importId: args.p_import_id,
                  status: "IMPORTED",
                  importedAt: now,
                },
              };
            }
            if (name === "get_bootstrap")
              return {
                data: {
                  lessonStatusMap: {},
                  summary: {
                    completedLessons: 0,
                    answeredQuestions: 0,
                    completedPractices: 0,
                    correctAnswers: 0,
                    totalAnswers: 0,
                  },
                  lastAccessedLessonId: null,
                  updatedAt: now,
                },
              };
            throw new Error("Unexpected simulated RPC");
          },
        };
      },
    };
    const host = createBrowserLearningSyncHost({
      db,
      backend: {
        client: {
          schema: (name) => {
            if (name !== "api") throw new Error("Unexpected schema");
            return api;
          },
        },
        retryAfter: { take: () => undefined },
      },
      auth: {
        state: () => state,
        signIn: async () => {
          calls.push("rejectedSignIn");
          return { ok: false, reason: "authInvalidCredentials" };
        },
        register: async (_fields, proofHash) => {
          if (!/^[0-9a-f]{64}$/.test(proofHash))
            throw new Error("Missing bound proof");
          calls.push("register");
          state = { status: "authenticated", user };
          return { ok: true, value: user };
        },
        signOut: async () => {
          calls.push("signOut");
          state = { status: "guest", user: null };
          return { ok: true, value: null };
        },
      },
      queryClient,
      refreshIdentity: async () => {},
    });
    try {
      const guest = await host.reconcile();
      const before = await host.bootstrap();
      const originOwner = host.guest();
      const at = Date.parse(now);
      await db.guestLessonProgress.add({
        lessonId: demoId,
        status: "IN_PROGRESS",
        startedAt: at,
        completedAt: null,
        lastAccessedAt: at,
        updatedAt: at,
      });
      const refused = await host.signIn({
        email: "integration@example.invalid",
        password: "fixture-only-not-a-real-password",
      });
      const failedAuthRetained =
        refused.status === "REJECTED" &&
        host.guest()?.ownerKey === originOwner?.ownerKey &&
        host.guest()?.generation !== originOwner?.generation &&
        (await db.guestLessonProgress.count()) === 1;
      const signed = await host.register({
        email: "integration@example.invalid",
        password: "fixture-only-not-a-real-password",
        displayName: "Fixture",
      });
      const twoReads = [await host.bootstrap(), await host.bootstrap()];
      const guestCleared = (await db.guestLessonProgress.count()) === 0;
      const cachePersisted = (await db.accountCache.count()) === 1;
      const oldGuestFenced = originOwner?.isCurrent() === false;
      const out = await host.signOut();
      const after = await host.bootstrap();
      return {
        guest: guest.status,
        noGuestApi: before.reason,
        failedAuthRetained,
        import: signed.guestImport?.status,
        indexedDbImportedAsStarted,
        twoReads: twoReads.every((value) => value.ok),
        guestCleared,
        oldGuestFenced,
        cachePersisted,
        out: out.status,
        freshGuest: host.guest()?.ownerKey !== originOwner?.ownerKey,
        accountCacheCleared: (await db.accountCache.count()) === 0,
        noAccountReadAfterLogout: after.reason,
        calls,
      };
    } finally {
      host.dispose();
      db.close();
    }
  });
  assert.deepEqual(result, {
    guest: "READY",
    noGuestApi: "CANCELLED",
    failedAuthRetained: true,
    import: "IMPORTED",
    indexedDbImportedAsStarted: true,
    twoReads: true,
    guestCleared: true,
    oldGuestFenced: true,
    cachePersisted: true,
    out: "READY",
    freshGuest: true,
    accountCacheCleared: true,
    noAccountReadAfterLogout: "CANCELLED",
    calls: [
      "rejectedSignIn",
      "register",
      "import_guest_data",
      "get_bootstrap",
      "signOut",
    ],
  });
  console.log(
    "Browser account host with simulated transport: IndexedDB snapshot, one-shot import, cached bootstrap and confirmed logout cleanup passed.",
  );
}
