import type {
  AuthError,
  AuthResult,
  AuthState,
  AuthUser,
  LoginCredentials,
  Registration,
} from "../../auth/authTypes.ts";
import type {
  DataTransitionStorage,
  GuestSnapshot,
  OwnerState,
  ResolvedOwner,
  TransitionFence,
} from "./dataTransitionStorage.ts";
import { TransitionStorageError } from "./dataTransitionStorage.ts";
import { createRegistrationProof } from "./registrationProof.ts";
import {
  exceedsImportLimit,
  type GuestImportOutcome,
  type GuestImportRequest,
} from "./remoteGuestImport.ts";

export type AuthBoundary = {
  state(): AuthState;
  signIn(fields: LoginCredentials): Promise<AuthResult<AuthUser>>;
  register(
    fields: Registration,
    proofHash?: string,
  ): Promise<AuthResult<AuthUser>>;
  signOut(): Promise<AuthResult<null>>;
};

type Result =
  | {
      status: "READY";
      owner: OwnerState;
      guestImport?: GuestImportOutcome;
      oversizedGuestDiscarded?: true;
    }
  | { status: "REJECTED"; reason: AuthError }
  | {
      status: "BLOCKED";
      reason:
        "AUTH_UNRESOLVED" | "STORAGE_ERROR" | "STALE_OWNER" | "LEGACY_PENDING";
    }
  | { status: "SNAPSHOT_TOO_LARGE" }
  | { status: "PENDING_DISCARD_REQUIRED" };

type Dependencies = {
  auth: AuthBoundary;
  storage: DataTransitionStorage;
  // The integration supplies an origin-wide lock and pauses old writers
  // before using these actions. Retaining an unverified legacy source blocks
  // a registration snapshot rather than silently importing incomplete data.
  exclusive<T>(work: () => Promise<T>): Promise<T>;
  boundaryChanged(): void;
  importOnce(
    input: GuestImportRequest,
    isCurrent: () => boolean,
  ): Promise<GuestImportOutcome>;
  flushPending(userId: string): Promise<boolean>;
  newId?: () => string;
};

function resolved(state: AuthState): ResolvedOwner | undefined {
  return state.status === "guest"
    ? { mode: "guest" }
    : state.status === "authenticated"
      ? { mode: "account", userId: state.user.id }
      : undefined;
}

function matches(current: ResolvedOwner | undefined, expected: ResolvedOwner) {
  return expected.mode === "guest"
    ? current?.mode === "guest"
    : current?.mode === "account" && current.userId === expected.userId;
}

export function createAuthDataActions(deps: Dependencies) {
  const { auth, storage } = deps;
  const current = () => resolved(auth.state());
  const uuid = deps.newId ?? (() => crypto.randomUUID());

  const unavailable = (): Result => ({
    status: "BLOCKED",
    reason: "AUTH_UNRESOLVED",
  });

  async function underLock(work: () => Promise<Result>): Promise<Result> {
    try {
      return await deps.exclusive(work);
    } catch (error) {
      return {
        status: "BLOCKED",
        reason:
          error instanceof TransitionStorageError
            ? error.reason
            : "STORAGE_ERROR",
      };
    }
  }

  async function classify<T>(
    token: TransitionFence,
    before: ResolvedOwner,
    authResult: AuthResult<T>,
    guestImport?: GuestImportOutcome,
    oversizedGuestDiscarded = false,
  ): Promise<Result> {
    const target = current();
    if (!target) return unavailable();
    if (!authResult.ok && matches(target, before)) {
      await storage.restore(token);
      deps.boundaryChanged();
      return { status: "REJECTED", reason: authResult.reason };
    }
    const owner = await storage.clear(token, target);
    deps.boundaryChanged();
    if (!matches(current(), target)) return unavailable();
    return {
      status: "READY",
      owner,
      ...(guestImport === undefined ? {} : { guestImport }),
      ...(oversizedGuestDiscarded ? { oversizedGuestDiscarded: true } : {}),
    };
  }

  return {
    reconcile: (): Promise<Result> =>
      underLock(async () => {
        const target = current();
        if (!target) return unavailable();
        const old = await storage.read();
        const owner = await storage.reconcile(target);
        if (owner.generation !== old.generation) deps.boundaryChanged();
        return matches(current(), target)
          ? { status: "READY", owner }
          : unavailable();
      }),

    signIn: (fields: LoginCredentials): Promise<Result> =>
      underLock(async () => {
        const before = current();
        if (!before || before.mode !== "guest") return unavailable();
        const owner = await storage.reconcile(before);
        const token = await storage.begin(owner);
        deps.boundaryChanged();
        const result = await auth.signIn(fields);
        return classify(token, before, result);
      }),

    register: (
      fields: Registration,
      confirmDiscardOversizedGuest = false,
    ): Promise<Result> =>
      underLock(async () => {
        const before = current();
        if (!before || before.mode !== "guest") return unavailable();
        const owner = await storage.reconcile(before);
        const token = await storage.begin(owner, true);
        deps.boundaryChanged();
        const snapshot = token.snapshot;
        if (!snapshot) throw new TransitionStorageError("STORAGE_ERROR");
        const oversized = exceedsImportLimit(snapshot);
        if (oversized && !confirmDiscardOversizedGuest) {
          await storage.restore(token);
          deps.boundaryChanged();
          return { status: "SNAPSHOT_TOO_LARGE" };
        }
        const data: GuestSnapshot = oversized
          ? {
              lessonProgress: [],
              questionProgress: [],
              quizAttempts: [],
              practiceProgress: [],
              practiceAttempts: [],
              bookmarks: [],
              artifacts: [],
              dailyActivity: [],
            }
          : snapshot;
        const proof = await createRegistrationProof();
        const result = await auth.register(fields, proof.hash);
        let outcome: GuestImportOutcome | undefined;
        if (result.ok) {
          const expected: ResolvedOwner = {
            mode: "account",
            userId: result.value.id,
          };
          const stillOwner = () => matches(current(), expected);
          if (stillOwner()) {
            try {
              outcome = await deps.importOnce(
                {
                  importId: uuid(),
                  registrationProof: proof.proof,
                  data,
                },
                stillOwner,
              );
            } catch {
              // Auth is already successful. Never retry or attempt rollback
              // of registration just because confirmation of the import was lost.
              outcome = { status: "UNKNOWN" };
            }
          } else {
            outcome = { status: "UNKNOWN" };
          }
        }
        return classify(token, before, result, outcome, oversized && result.ok);
      }),

    signOut: (discardPending = false): Promise<Result> =>
      underLock(async () => {
        const before = current();
        if (!before || before.mode !== "account") return unavailable();
        const owner = await storage.reconcile(before);
        let flushed = false;
        try {
          flushed = await deps.flushPending(before.userId);
        } catch {
          // The affirmative discard choice is required even when flush throws.
        }
        if (!matches(current(), before)) return unavailable();
        if (!flushed && !discardPending)
          return { status: "PENDING_DISCARD_REQUIRED" };
        const token = await storage.begin(owner);
        deps.boundaryChanged();
        const result = await auth.signOut();
        return classify(token, before, result);
      }),
  };
}
