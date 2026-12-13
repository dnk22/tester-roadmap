import type {
  AuthError,
  AuthResult,
  AuthUser,
  LoginCredentials,
  Registration,
} from "../../auth/authTypes.ts";
import type { ContentExpectation } from "../contentExpectationV2.ts";
import { isOperationId } from "../learning/lessonContract.ts";
import type { TargetOwnerFence } from "../local/dataDatabaseV2.ts";
import {
  planGuestImportV2,
  prepareGuestImportArgsV2,
  type GuestImportFence,
} from "./guestImportV2.ts";
import {
  TargetOwnerStorageError,
  TargetPendingWorkRemains,
  type ResolvedTargetIdentity,
  type TargetOwnerState,
  type createTargetOwnerStorage,
} from "./ownerStorageV2.ts";
import { createRegistrationProof } from "./registrationProof.ts";
import {
  captureGuestBusinessDataV2,
  readTargetGuestBusinessDataV2,
  type createOneShotGuestImportV2,
} from "./remoteGuestImportV2.ts";
import type { AuthBoundary } from "./transitionActions.ts";
import type { Dexie } from "dexie";

type Storage = ReturnType<typeof createTargetOwnerStorage>;
type Token = Awaited<ReturnType<Storage["begin"]>>;
type Import = ReturnType<typeof createOneShotGuestImportV2>;
type ImportResult = Awaited<ReturnType<Import>>;
type Plan = Awaited<ReturnType<typeof planGuestImportV2>>;
type ConsentPlan = Extract<Plan, { status: "compact" | "too-large" }>;
export type GuestRegistrationConsent = {
  kind: ConsentPlan["status"];
  key: string;
};

type Result =
  | {
      status: "READY";
      owner: TargetOwnerState;
      authFailure?: AuthError;
      guestImport?: ImportResult;
      withoutImport?: true;
    }
  | { status: "REJECTED"; reason: AuthError }
  | {
      status: "BLOCKED";
      reason: "AUTH_UNRESOLVED" | "STALE_OWNER" | "STORAGE_ERROR";
    }
  | { status: "REGISTRATION_CONSENT"; plan: ConsentPlan }
  | { status: "CONSENT_CHANGED" }
  | { status: "PENDING_DISCARD_REQUIRED" };

function matches(
  current: ResolvedTargetIdentity | undefined,
  expected: ResolvedTargetIdentity,
) {
  return expected.mode === "guest"
    ? current?.mode === "guest"
    : current?.mode === "account" && current.userId === expected.userId;
}

function accepts(plan: Plan, consent?: GuestRegistrationConsent) {
  if (plan.status === "invalid") return false;
  if (plan.status === "full") return consent === undefined;
  return consent?.kind === plan.status && consent.key === plan.consentKey;
}

const unavailable = {
  status: "BLOCKED",
  reason: "AUTH_UNRESOLVED",
} as const;

export function createTargetAuthActions(input: {
  db: Dexie;
  storage: Storage;
  auth: AuthBoundary;
  expectation: ContentExpectation;
  exclusive<T>(work: () => Promise<T>): Promise<T>;
  canAdopt(target: ResolvedTargetIdentity, before: TargetOwnerState): boolean;
  boundaryChanged(): void;
  flushPending(owner: TargetOwnerState): Promise<boolean>;
  newImport(): Import;
  newId?: () => string;
}) {
  const { auth, storage, db, expectation } = input;
  const uuid = input.newId ?? (() => crypto.randomUUID());
  function identity(): ResolvedTargetIdentity | undefined {
    const state = auth.state();
    if (state.status === "guest") return { mode: "guest" };
    if (state.status === "authenticated")
      return { mode: "account", userId: state.user.id };
    return undefined;
  }

  async function locked(work: () => Promise<Result>): Promise<Result> {
    try {
      return await input.exclusive(work);
    } catch (e) {
      return {
        status: "BLOCKED",
        reason:
          e instanceof TargetOwnerStorageError ? e.reason : "STORAGE_ERROR",
      };
    }
  }

  async function ready(expected: ResolvedTargetIdentity) {
    const before = await storage.read();
    if (!input.canAdopt(expected, before)) return undefined;
    const owner = await storage.reconcile(expected);
    if (owner.generation !== before.generation) input.boundaryChanged();
    return matches(identity(), expected) ? owner : undefined;
  }

  async function complete(
    token: Token,
    before: ResolvedTargetIdentity,
    expected: ResolvedTargetIdentity | undefined,
    outcome: AuthResult<AuthUser | null>,
    importResult?: ImportResult,
    withoutImport = false,
  ): Promise<Result> {
    const current = identity();
    if (!current) return unavailable;
    if (matches(current, before)) {
      await storage.restore(token);
      input.boundaryChanged();
      return !outcome.ok
        ? { status: "REJECTED", reason: outcome.reason }
        : unavailable;
    }
    // An unexpected provider UID must not inherit the prior owner's state,
    // and no import is sent unless Auth resolved to the verified signup UID.
    const owner = await storage.finish(token, current);
    input.boundaryChanged();
    if (
      !matches(identity(), current) ||
      (expected && !matches(current, expected))
    )
      return unavailable;
    return {
      status: "READY",
      owner,
      ...(outcome.ok ? {} : { authFailure: outcome.reason }),
      ...(importResult ? { guestImport: importResult } : {}),
      ...(withoutImport ? { withoutImport: true } : {}),
    };
  }

  async function register(
    fields: Registration,
    consent?: GuestRegistrationConsent,
  ): Promise<Result> {
    const before = identity();
    if (before?.mode !== "guest") return unavailable;
    const owner = await ready(before);
    if (
      !owner?.activeOwner?.startsWith("guest:") ||
      !isOperationId(owner.generation) ||
      !owner.guestId
    )
      return unavailable;
    const importFence: GuestImportFence = {
      ownerKey: `guest:${owner.guestId}`,
      generation: owner.generation,
    };
    const fence: TargetOwnerFence = {
      ...importFence,
      isCurrent: () => matches(identity(), before),
    };
    const preview = await captureGuestBusinessDataV2(db, fence);
    if (!preview.ok) return unavailable;
    const plan = await planGuestImportV2(
      preview.value,
      importFence,
      expectation,
    );
    if (!accepts(plan, consent)) {
      if (plan.status === "compact" || plan.status === "too-large")
        return { status: "REGISTRATION_CONSENT", plan };
      return plan.status === "full"
        ? { status: "CONSENT_CHANGED" }
        : unavailable;
    }

    // Capture exactly the committed rows while atomically installing the
    // barrier: a late edit can neither be lost nor use an earlier consent.
    const token = await storage.begin(owner, async (tx) => {
      const captured = await readTargetGuestBusinessDataV2(tx, fence);
      if (!captured.ok) throw new TargetOwnerStorageError("STALE_OWNER");
      return captured.value;
    });
    input.boundaryChanged();
    const selected = token.snapshot;
    if (!selected) throw new TargetOwnerStorageError("STALE_OWNER");
    const finalPlan = await planGuestImportV2(
      selected,
      importFence,
      expectation,
    );
    if (!accepts(finalPlan, consent) || !matches(identity(), before)) {
      if (matches(identity(), before)) {
        await storage.restore(token);
        input.boundaryChanged();
        return { status: "CONSENT_CHANGED" };
      }
      return unavailable;
    }

    const discard = finalPlan.status === "too-large";
    const proof = discard ? undefined : await createRegistrationProof();
    const prepared =
      proof &&
      (await prepareGuestImportArgsV2(selected, importFence, {
        importId: uuid(),
        registrationProof: proof.proof,
        expectation,
        ...(consent?.kind === "compact"
          ? { compactConsentKey: consent.key }
          : {}),
      }));
    if ((!discard && !prepared) || !matches(identity(), before)) {
      if (matches(identity(), before)) {
        await storage.restore(token);
        input.boundaryChanged();
      }
      return unavailable;
    }
    const outcome = await auth.register(fields, proof?.hash);
    const expected = outcome.ok
      ? { mode: "account" as const, userId: outcome.value.id }
      : undefined;
    let imported: ImportResult | undefined;
    if (expected && prepared && matches(identity(), expected)) {
      try {
        imported = await input.newImport()(prepared, () =>
          matches(identity(), expected),
        );
      } catch {
        imported = { status: "UNKNOWN" };
      }
    }
    return complete(
      token,
      before,
      expected,
      outcome,
      imported,
      discard && outcome.ok,
    );
  }

  return {
    reconcile: () =>
      locked(async () => {
        const target = identity();
        const owner = target && (await ready(target));
        return owner ? { status: "READY", owner } : unavailable;
      }),
    register: (fields: Registration, consent?: GuestRegistrationConsent) =>
      locked(() => register(fields, consent)),
    signIn: (fields: LoginCredentials) =>
      locked(async () => {
        const before = identity();
        if (before?.mode !== "guest") return unavailable;
        const owner = await ready(before);
        if (!owner) return unavailable;
        const token = await storage.begin(owner);
        input.boundaryChanged();
        const result = await auth.signIn(fields);
        const expected = result.ok
          ? { mode: "account" as const, userId: result.value.id }
          : undefined;
        return complete(token, before, expected, result);
      }),
    signOut: (discardPending = false) =>
      locked(async () => {
        const before = identity();
        if (before?.mode !== "account") return unavailable;
        const owner = await ready(before);
        if (!owner) return unavailable;
        const flushed = await input.flushPending(owner).catch(() => false);
        if (!matches(identity(), before)) return unavailable;
        if (!flushed && !discardPending)
          return { status: "PENDING_DISCARD_REQUIRED" };
        let token: Token;
        try {
          token = await storage.begin(owner, undefined, !discardPending);
        } catch (error) {
          if (error instanceof TargetPendingWorkRemains)
            return { status: "PENDING_DISCARD_REQUIRED" };
          throw error;
        }
        input.boundaryChanged();
        const result = await auth.signOut();
        return complete(token, before, { mode: "guest" }, result);
      }),
  };
}
