import type { SupabaseClient } from "@supabase/supabase-js";
import Dexie from "dexie";
import type { Locale } from "../../i18n/locales.ts";
import type { AuthState } from "../auth/authTypes.ts";
import { publishTargetPracticeHost } from "../practice/integration/practiceHost.ts";
import { publishTargetQuizHost } from "../quiz/integration/quizHost.ts";
import { createTargetQuizSession } from "../quiz/integration/quizSession.ts";
import { createBrowserTransitionHost } from "./identity/browserTransitionHost.ts";
import {
  createTargetOwnerStorage,
  type TargetOwnerState,
} from "./identity/ownerStorageV2.ts";
import { createOneShotGuestImportV2 } from "./identity/remoteGuestImportV2.ts";
import {
  createTargetAuthActions,
  type GuestRegistrationConsent,
} from "./identity/targetAuthActions.ts";
import type { AuthBoundary } from "./identity/authBoundary.ts";
import { isOperationId } from "./learning/lessonContract.ts";
import { DATA_DATABASE_NAME } from "./local/dataDatabaseSchema.ts";
import {
  registerTargetDataSchema,
  type TargetOwnerFence,
} from "./local/dataDatabaseV2.ts";
import {
  createRuntimeCatalogIndex,
  type BrowserRuntimeCatalog,
} from "./runtimeCatalogV2.ts";
import { createBrowserTargetQueue } from "./sync/browserTargetQueue.ts";
import type { RegistryDisposition } from "./sync/registryQueueV2.ts";

type ActiveOwner = {
  fence: TargetOwnerFence;
  queue?: ReturnType<typeof createBrowserTargetQueue>;
};
type Options = {
  content: BrowserRuntimeCatalog;
  locale: Locale;
  client?: SupabaseClient;
  auth: AuthBoundary;
  refreshIdentity(): Promise<void>;
  subscribeIdentity(listener: (state: AuthState) => void): () => void;
  retryAfter(operationId: string): number | undefined;
  onStorageBlocked?(): void;
  onOwnerStorageIssue?(failed: boolean): void;
  onChange?(owner: ActiveOwner | undefined): void;
  onAcknowledgement?(cacheKeys: readonly string[]): void;
};
const unavailable = { status: "REJECTED", reason: "authUnavailable" } as const;

function knownOwner(state: AuthState) {
  if (state.status === "guest") return "guest";
  if (state.status === "authenticated") return `account:${state.user.id}`;
  return undefined;
}

export async function openBrowserTargetRuntime(options: Options) {
  const { auth, content, client } = options;
  const index = createRuntimeCatalogIndex(content, options.locale);
  const db = new Dexie(DATA_DATABASE_NAME);
  registerTargetDataSchema(db, { catalog: index.upgradeCatalog });
  const onBlocked = () => options.onStorageBlocked?.();
  db.on("blocked", onBlocked);
  try {
    await db.open();
  } catch (error) {
    db.close();
    throw error;
  } finally {
    db.on.blocked.unsubscribe(onBlocked);
  }

  const gate = createBrowserTransitionHost();
  const notices =
    typeof BroadcastChannel === "undefined"
      ? undefined
      : new BroadcastChannel("testerlab:target-confirmed:v2");
  notices?.addEventListener("message", (event) => {
    if (event.data === "confirmed") {
      options.onAcknowledgement?.([]);
      return;
    }
    const data: unknown = event.data;
    const owner = live;
    if (
      owner?.fence.isCurrent() &&
      data !== null &&
      typeof data === "object" &&
      "generation" in data &&
      data.generation === owner.fence.generation &&
      "operationId" in data &&
      typeof data.operationId === "string" &&
      isOperationId(data.operationId) &&
      "kind" in data &&
      (data.kind === "confirmed" || data.kind === "discarded")
    )
      owner.queue?.receiveRegistryDisposition({
        kind: data.kind,
        operationId: data.operationId,
      });
  });
  function broadcastRegistryDisposition(
    fence: TargetOwnerFence,
    event: RegistryDisposition,
  ) {
    if (fence.isCurrent())
      notices?.postMessage({ ...event, generation: fence.generation });
  }
  function acknowledged(cacheKeys: readonly string[] = []) {
    options.onAcknowledgement?.(cacheKeys);
    notices?.postMessage("confirmed");
  }
  const storage = createTargetOwnerStorage(db);
  let live: ActiveOwner | undefined;
  let closed = false;
  let lastIdentity = knownOwner(auth.state());

  function dropOwner() {
    if (!live) return;
    const previous = live;
    live = undefined;
    previous.queue?.dispose();
    publishTargetQuizHost(undefined);
    publishTargetPracticeHost(undefined);
    options.onChange?.(undefined);
  }

  const actions = createTargetAuthActions({
    db,
    storage,
    auth,
    expectation: content.expectation,
    exclusive: (work) =>
      gate.exclusive(async () => {
        if (closed) throw new Error("Owner session closed.");
        await options.refreshIdentity();
        if (closed) throw new Error("Owner session closed.");
        return work();
      }),
    canAdopt(target, before) {
      if (client) return true;
      // Without provider verification, an Account or its interrupted
      // transition must remain fenced; do not clear it to make Guest work.
      return (
        target.mode === "guest" &&
        !before.activeOwner?.startsWith("account:") &&
        !(
          before.activeOwner === null &&
          before.guestId === null &&
          before.generation !== null
        )
      );
    },
    boundaryChanged() {
      dropOwner();
      gate.notify();
    },
    flushPending(owner) {
      const active = adopt(owner);
      return active?.queue?.flushUnderExclusive() ?? Promise.resolve(false);
    },
    newImport() {
      if (!client) throw new Error("No Auth provider for this import.");
      return createOneShotGuestImportV2(client);
    },
  });

  function adopt(owner: TargetOwnerState) {
    const { activeOwner, generation } = owner;
    if (!activeOwner || !isOperationId(generation) || closed) return undefined;
    const userId = activeOwner.startsWith("account:")
      ? activeOwner.slice(8)
      : null;
    const required = userId ? activeOwner : "guest";
    if (knownOwner(auth.state()) !== required || (userId && !client)) {
      dropOwner();
      return undefined;
    }
    if (
      live?.fence.ownerKey === activeOwner &&
      live.fence.generation === generation
    )
      return live;

    dropOwner();
    const fence: TargetOwnerFence = {
      ownerKey: activeOwner,
      generation,
      isCurrent: () =>
        !closed &&
        live?.fence === fence &&
        knownOwner(auth.state()) === required,
    };
    live = { fence };
    const queue =
      client && userId
        ? createBrowserTargetQueue({
            db,
            client,
            fence,
            expectation: content.expectation,
            shared: gate.shared,
            lessonScopes: index.resolveLessonScopes,
            practiceScopes: index.resolvePracticeScopes,
            retryAfter: options.retryAfter,
            onAcknowledgement: acknowledged,
            onRegistryDisposition: (event) =>
              broadcastRegistryDisposition(fence, event),
          })
        : undefined;
    live.queue = queue;
    const sessionOwner = () => {
      const state = auth.state();
      return state.status === "authenticated" ? state.user.id : null;
    };
    if (client) {
      const session = createTargetQuizSession({
        db,
        client,
        fence,
        sessionOwner,
        taxonomy: content.taxonomy,
        registry: index.curriculum,
        expectation: content.expectation,
        online: () => navigator.onLine,
        accountQueued: queue?.kick,
        shareAuth: gate.shared,
        commitAccountBookmark: queue
          ? (request, signal, mode) =>
              queue.commit(
                { kind: "SET_BOOKMARK", input: request },
                signal,
                mode,
              )
          : undefined,
        subscribeConfirmedAccount: queue?.subscribeQuiz,
        confirmed: () => acknowledged(),
      });
      publishTargetQuizHost({
        session,
        resolveInternalHref: index.resolveInternalHref,
        resolveLessonHref: (id) => index.lessons.get(id)?.href,
        resolveLessonTitle: (id) => index.lessons.get(id)?.title,
      });
    } else publishTargetQuizHost(null);
    publishTargetPracticeHost({
      db,
      client,
      fence,
      sessionOwner,
      contentCompatible: index.compatiblePractice,
      accountQueued: queue?.kick,
      commitRegistry: queue?.commit,
      subscribeAccount: queue?.subscribePractice,
      refreshConfirmed: () => acknowledged(),
    });
    options.onChange?.(live);
    void queue?.kick();
    return live;
  }

  type ActionResult = Awaited<ReturnType<typeof actions.reconcile>>;
  function react(result: ActionResult) {
    if (result.status === "READY") {
      options.onOwnerStorageIssue?.(false);
      adopt(result.owner);
    } else if (result.status === "BLOCKED") {
      if (result.reason === "STORAGE_ERROR")
        options.onOwnerStorageIssue?.(true);
      dropOwner();
      if (!closed && auth.state().status !== "initializing")
        publishTargetQuizHost(null);
    }
    return result;
  }
  let reconcileInFlight: Promise<ActionResult> | undefined;
  function reconcile() {
    if (!live && !closed) publishTargetQuizHost(undefined);
    return (reconcileInFlight ??= actions
      .reconcile()
      .then(react)
      .finally(() => {
        reconcileInFlight = undefined;
      }));
  }
  const unsubscribeGate = gate.subscribe(() => {
    dropOwner();
    void reconcile();
  });
  const unsubscribeAuth = options.subscribeIdentity((state) => {
    const next = knownOwner(state);
    if (next === lastIdentity) return;
    lastIdentity = next;
    if (
      !next ||
      (live &&
        next !==
          (live.fence.ownerKey.startsWith("account:")
            ? live.fence.ownerKey
            : "guest"))
    )
      dropOwner();
    if (!closed) void reconcile();
  });
  db.on("versionchange", () => {
    closed = true;
    dropOwner();
    publishTargetQuizHost(null);
    unsubscribeAuth();
    unsubscribeGate();
    gate.close();
    notices?.close();
    db.close();
  });
  async function explicit(run: () => Promise<ActionResult>) {
    if (!client) return unavailable;
    const result = await run();
    if (result.status === "REJECTED" || result.status === "CONSENT_CHANGED")
      await reconcile();
    return react(result);
  }
  void reconcile();
  return {
    db,
    client,
    content,
    index,
    owner: () => (live?.fence.isCurrent() ? live : undefined),
    share: gate.shared,
    signIn: (fields: Parameters<typeof actions.signIn>[0]) =>
      explicit(() => actions.signIn(fields)),
    register: (
      fields: Parameters<typeof actions.register>[0],
      consent?: GuestRegistrationConsent,
    ) => explicit(() => actions.register(fields, consent)),
    signOut: (discard = false) => explicit(() => actions.signOut(discard)),
    dispose() {
      if (closed) return;
      closed = true;
      dropOwner();
      unsubscribeAuth();
      unsubscribeGate();
      gate.close();
      notices?.close();
      db.close();
    },
  };
}
