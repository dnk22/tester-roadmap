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
    const { GUEST_KEY } = await import("/src/utils/guestProgress.ts");
    const { QueryClient } = await import("/query-core/queryClient.js");
    const db = new UserDataDatabase();
    const guestId = crypto.randomUUID();
    const legacy = (kind, id) =>
      JSON.stringify({
        schemaVersion: 1,
        guestId,
        events: [
          {
            kind,
            id,
            eventId: crypto.randomUUID(),
            at: new Date().toISOString(),
          },
        ],
      });
    const lesson = "demo-lesson-1";
    const nextLesson = "demo-lesson-2";
    const source = legacy("lesson-completed", lesson);
    localStorage.setItem(GUEST_KEY, source);
    localStorage.setItem("testerlab.locale", "en");
    let state = { status: "guest", user: null };
    let coordinated = false;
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
      legacyCatalog: {
        isLesson: (id) => id === lesson || id === nextLesson,
        isPractice: () => false,
        getQuestion: () => undefined,
      },
      legacyReady: () => coordinated,
      legacy: localStorage,
      refreshIdentity: async () => {},
    });
    try {
      const withheld = await host.reconcile();
      const unverified = {
        reason: withheld.reason,
        rawRetained: localStorage.getItem(GUEST_KEY) === source,
        metadataRows: await db.metadata.count(),
      };
      coordinated = true;
      const ready = await host.reconcile();
      const originalOwner = host.guest();
      const migration = {
        ready: ready.status,
        sameOwner: originalOwner?.ownerKey === `guest:${guestId}`,
        status: (await db.guestLessonProgress.get(lesson))?.status,
        attempts: await db.guestQuizAttempts.count(),
        rawRemoved: localStorage.getItem(GUEST_KEY) === null,
      };
      const written = await host.runAsGuest((owner) =>
        createLocalLearningRepository(
          db,
          owner,
          (id) => id === nextLesson,
        ).openLesson({
          lessonId: nextLesson,
          operationId: crypto.randomUUID(),
        }),
      );
      const missingConfig = await host.register({
        email: "integration@example.invalid",
        password: "fixture-only-not-a-real-password",
        displayName: "Fixture",
      });

      const late = legacy("lesson-opened", nextLesson);
      localStorage.setItem(GUEST_KEY, late);
      const stale = await host.runAsGuest(unexpectedCall);
      const refused = await host.reconcile();
      const preserved = localStorage.getItem(GUEST_KEY) === late;
      const lateDidNotReplaceRows =
        (await db.guestLessonProgress.count()) === 2;

      localStorage.removeItem(GUEST_KEY);
      state = { status: "initializing", user: null };
      const unresolved = await host.reconcile();
      const noOwner = host.guest() === undefined;
      state = { status: "guest", user: null };
      const resumed = await host.reconcile();
      return {
        unverified,
        migration,
        written: written.ok,
        missingConfig: missingConfig.reason,
        stale: stale.reason,
        refused: refused.status,
        preserved,
        lateDidNotReplaceRows,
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
    unverified: {
      reason: "LEGACY_PENDING",
      rawRetained: true,
      metadataRows: 0,
    },
    migration: {
      ready: "READY",
      sameOwner: true,
      status: "IN_PROGRESS",
      attempts: 0,
      rawRemoved: true,
    },
    written: true,
    missingConfig: "authUnavailable",
    stale: "CANCELLED",
    refused: "BLOCKED",
    preserved: true,
    lateDidNotReplaceRows: true,
    unresolved: "AUTH_UNRESOLVED",
    noOwner: true,
    resumed: "READY",
    oldOwnerFenced: true,
    prefs: "en",
    forbiddenAuthCalls: 0,
  });
  console.log(
    "Browser integration host: missing-config Guest, guarded legacy cutover, stale writer and unresolved Auth passed.",
  );
}

export async function smokeAccountLearningHost(page) {
  const result = await page.evaluate(async () => {
    const base = "/src/features/data-core/";
    const { createBrowserLearningSyncHost } = await import(
      base + "identity/browserLearningSyncHost.ts"
    );
    const { UserDataDatabase } = await import(base + "local/dataDatabase.ts");
    const { GUEST_KEY } = await import("/src/utils/guestProgress.ts");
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
      JSON.stringify({
        schemaVersion: 1,
        guestId: crypto.randomUUID(),
        events: [
          {
            kind: "lesson-completed",
            id: demoId,
            eventId: crypto.randomUUID(),
            at: now,
          },
        ],
      }),
    );
    let state = { status: "guest", user: null };
    const calls = [];
    let legacyImportedAsStarted = false;
    const api = {
      rpc(name, args) {
        calls.push(name);
        return {
          abortSignal: async () => {
            if (name === "import_guest_data") {
              const rows = args.p_data.lessonProgress;
              legacyImportedAsStarted =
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
      legacyCatalog: {
        isLesson: (id) => id === demoId,
        isPractice: () => false,
        getQuestion: () => undefined,
      },
      legacyReady: () => true, // Isolated test origin with no pre-upgrade scripts.
      legacy: localStorage,
      refreshIdentity: async () => {},
    });
    try {
      const guest = await host.reconcile();
      const before = await host.bootstrap();
      const originOwner = host.guest();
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
        legacyImportedAsStarted,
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
    legacyImportedAsStarted: true,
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
    "Browser account host with simulated transport: migrated snapshot, one-shot import, cached bootstrap and confirmed logout cleanup passed.",
  );
}
