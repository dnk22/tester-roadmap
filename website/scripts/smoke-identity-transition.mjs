import assert from "node:assert/strict";

export async function smokeIdentityTransition(page) {
  const peer = await page.context().newPage();
  try {
    await peer.goto(page.url());
    await peer.evaluate(async () => {
      const { createBrowserTransitionHost } =
        await import("/src/features/data-core/identity/browserTransitionHost.ts");
      globalThis.ownerPeerUpdates = 0;
      const host = createBrowserTransitionHost();
      host.subscribe(() => {
        globalThis.ownerPeerUpdates++;
      });
      globalThis.transitionFixtureHost = host;
    });
    await page.evaluate(async () => {
      const { createBrowserTransitionHost } =
        await import("/src/features/data-core/identity/browserTransitionHost.ts");
      const host = createBrowserTransitionHost();
      await host.exclusive(async () => host.notify());
      host.close();
    });
    await peer.waitForFunction(() => globalThis.ownerPeerUpdates === 1);
  } finally {
    await peer.close();
  }
  const result = await page.evaluate(async () => {
    const base = "/src/features/data-core/";
    const { UserDataDatabase } = await import(base + "local/dataDatabase.ts");
    const { createDataTransitionStorage } = await import(
      base + "identity/dataTransitionStorage.ts"
    );
    const { createAuthDataActions } = await import(
      base + "identity/transitionActions.ts"
    );
    const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
    const identity = {
      id: id(251),
      email: "identity@example.test",
      displayName: "Fixture",
    };
    const db = new UserDataDatabase();
    const storage = createDataTransitionStorage(db);
    let state = { status: "guest", user: null };
    const setGuest = () => {
      state = { status: "guest", user: null };
    };
    const setAccount = () => {
      state = { status: "authenticated", user: identity };
    };
    let signInSucceeds = false;
    let flushSucceeds = false;
    let proofHash;
    let fences = 0;
    let called = 0;
    let seed;
    const actions = createAuthDataActions({
      auth: {
        state: () => state,
        async signIn() {
          if (!signInSucceeds)
            return { ok: false, reason: "authInvalidCredentials" };
          setAccount();
          return { ok: true, value: identity };
        },
        async register(_fields, hash) {
          proofHash = hash;
          setAccount();
          return { ok: true, value: identity };
        },
        async signOut() {
          setGuest();
          return { ok: true, value: null };
        },
      },
      storage,
      exclusive: (work) =>
        navigator.locks.request(
          "testerlab-data-transition-test",
          { mode: "exclusive" },
          work,
        ),
      boundaryChanged: () => {
        fences++;
      },
      flushPending: async () => flushSucceeds,
      importOnce: async (input, isCurrent) => {
        called++;
        const digest = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(input.registrationProof),
        );
        const hash = [...new Uint8Array(digest)]
          .map((n) => n.toString(16).padStart(2, "0"))
          .join("");
        seed = {
          keys: Object.keys(input.data).sort(),
          size: input.data.lessonProgress.length,
          extraExcluded: input.data.lessonProgress.every(
            (item) => !("extraFixtureField" in item),
          ),
          pending: (await storage.read()).activeOwner === null,
          isCurrent: isCurrent(),
          hashed: hash === proofHash,
        };
        return { status: "UNKNOWN" };
      },
    });

    localStorage.setItem("testerlab.theme", "dark");
    localStorage.setItem("testerlab.locale", "en");
    try {
      await db.open();
      const initialized = await actions.reconcile();
      const at = Date.parse("2026-12-11T13:00:00.000Z");
      const putGuest = () =>
        db.guestLessonProgress.put({
          lessonId: "demo-request-response",
          status: "IN_PROGRESS",
          startedAt: at,
          completedAt: null,
          lastAccessedAt: at,
          extraFixtureField: "not a business field",
          updatedAt: at,
        });
      await putGuest();
      await db.guestOperationReceipts.put({
        operationId: id(252),
        operationType: "OPEN_LESSON",
        payloadHash: "fixture",
        resultReference: null,
        processedAt: at,
      });
      const rejected = await actions.signIn({
        email: "fixture@example.test",
        password: "local-only-fixture",
      });
      const preserved = await db.guestLessonProgress.count();
      const accepted = await actions.register({
        email: "fixture@example.test",
        password: "local-only-fixture",
        displayName: "Fixture",
      });
      const authCleanup = [
        await db.guestLessonProgress.count(),
        await db.guestOperationReceipts.count(),
      ];
      const same = await actions.reconcile();
      await db.pendingOperations.put({
        operationId: id(253),
        userId: identity.id,
        operationType: "OPEN_LESSON",
        payload: { lessonId: "demo-request-response" },
        schemaVersion: 1,
        status: "FAILED",
        retryCount: 3,
        createdAt: at,
        updatedAt: at,
        nextRetryAt: null,
        lastErrorCode: "NETWORK_ERROR",
      });
      const waiting = await actions.signOut();
      const pendingPreserved = await db.pendingOperations.count();
      const loggedOut = await actions.signOut(true);
      const logoutCleanup = await db.pendingOperations.count();

      await putGuest();
      localStorage.setItem(
        "testerlab.guest.v1",
        "legacy-fixture-without-rewriting-preferences",
      );
      signInSucceeds = true;
      const login = await actions.signIn({
        email: "fixture@example.test",
        password: "local-only-fixture",
      });
      const loginCleanup = [
        await db.guestLessonProgress.count(),
        localStorage.getItem("testerlab.guest.v1"),
      ];

      // Reload after signup: provider has Account, persisted local barrier
      // is unfinished, and there is no in-memory registration proof to resume.
      setGuest();
      await actions.reconcile();
      await putGuest();
      await storage.begin(await storage.read(), true);
      setAccount();
      const reload = await actions.reconcile();
      const reloadCleanup = await db.guestLessonProgress.count();
      // An external logout with broken storage stays fenced, not falsely Guest-ready.
      await db.accountCache.put({
        userId: identity.id,
        cacheKey: "bootstrap",
        data: { fixture: true },
        schemaVersion: 1,
        updatedAt: at,
        expiresAt: at + 1000,
      });
      localStorage.setItem("testerlab.guest.v1", "stale-legacy-fixture");
      const clearCache = db.accountCache.clear;
      db.accountCache.clear = () =>
        Promise.reject(new Error("fixture IndexedDB write failed"));
      const broken = createDataTransitionStorage(db);
      setGuest();
      const blockedActions = createAuthDataActions({
        auth: {
          state: () => state,
          signIn: async () => ({ ok: false, reason: "authUnavailable" }),
          register: async () => ({ ok: false, reason: "authUnavailable" }),
          signOut: async () => ({ ok: true, value: null }),
        },
        storage: broken,
        exclusive: (work) =>
          navigator.locks.request("testerlab-data-transition-test", work),
        boundaryChanged: () => {},
        importOnce: async () => ({ status: "UNKNOWN" }),
        flushPending: async () => false,
      });
      const cleanupBlocked = await blockedActions.reconcile();
      const cleanupBlockedOwner = (await broken.read()).activeOwner;
      const preservedCache = await db.accountCache.count();
      db.accountCache.clear = clearCache;
      const recovered = await actions.reconcile();
      const recoveredCache = await db.accountCache.count();

      const preferences = [
        localStorage.getItem("testerlab.theme"),
        localStorage.getItem("testerlab.locale"),
      ];
      flushSucceeds = true;
      return {
        initialized,
        rejected,
        preserved,
        accepted,
        authCleanup,
        same,
        waiting,
        pendingPreserved,
        loggedOut,
        logoutCleanup,
        login,
        loginCleanup,
        reload,
        reloadCleanup,
        cleanupBlocked,
        cleanupBlockedOwner,
        preservedCache,
        recovered,
        recoveredCache,
        preferences,
        called,
        seed,
        fences,
      };
    } finally {
      await db.delete();
    }
  });

  assert.equal(result.initialized.status, "READY");
  assert.deepEqual(result.rejected, {
    status: "REJECTED",
    reason: "authInvalidCredentials",
  });
  assert.equal(result.preserved, 1);
  assert.equal(result.accepted.status, "READY");
  assert.deepEqual(result.accepted.guestImport, { status: "UNKNOWN" });
  assert.deepEqual(result.authCleanup, [0, 0]);
  assert.equal(result.same.owner.generation, result.accepted.owner.generation);
  assert.equal(result.waiting.status, "PENDING_DISCARD_REQUIRED");
  assert.equal(result.pendingPreserved, 1);
  assert.equal(result.loggedOut.status, "READY");
  assert.equal(result.logoutCleanup, 0);
  assert.equal(result.login.status, "READY");
  assert.deepEqual(result.loginCleanup, [
    0,
    "legacy-fixture-without-rewriting-preferences",
  ]);
  assert.equal(result.reload.status, "READY");
  assert.equal(result.reloadCleanup, 0);
  assert.deepEqual(result.cleanupBlocked, {
    status: "BLOCKED",
    reason: "STORAGE_ERROR",
  });
  assert.equal(result.cleanupBlockedOwner, null);
  assert.equal(result.preservedCache, 1);
  assert.equal(result.recovered.status, "READY");
  assert.equal(result.recoveredCache, 0);
  assert.equal(result.called, 1);
  assert.deepEqual(result.seed, {
    keys: [
      "artifacts",
      "bookmarks",
      "dailyActivity",
      "lessonProgress",
      "practiceAttempts",
      "practiceProgress",
      "questionProgress",
      "quizAttempts",
    ],
    size: 1,
    extraExcluded: true,
    pending: true,
    isCurrent: true,
    hashed: true,
  });
  assert.deepEqual(result.preferences, ["dark", "en"]);
  assert.ok(result.fences >= 8);
  console.log(
    "Cross-tab owner invalidation and Dexie Auth transition: one-shot snapshot, timeout cleanup, guest preservation, discard gate, reload and preferences passed.",
  );
}
