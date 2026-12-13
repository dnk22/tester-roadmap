import { auth } from "../../auth/authRuntime.ts";
import type { LoginCredentials, Registration } from "../../auth/authTypes.ts";
import type { MessageKey } from "../../../i18n/messages.ts";
import {
  getTargetRuntime,
  getTargetStorageIssue,
} from "../startTargetRuntimeV2.ts";

type Runtime = NonNullable<Awaited<ReturnType<typeof getTargetRuntime>>>;
type Result = Awaited<ReturnType<Runtime["register"]>>;
type Consent = Extract<Result, { status: "REGISTRATION_CONSENT" }>["plan"];
type Outcome =
  { ok: true; notice?: MessageKey } | { ok: false; reason: MessageKey };

function failure(result: Result | undefined): Outcome {
  if (result?.status === "REJECTED")
    return { ok: false, reason: result.reason };
  if (result?.status === "READY" && result.authFailure)
    return { ok: false, reason: result.authFailure };
  if (
    result?.status === "CONSENT_CHANGED" ||
    result?.status === "REGISTRATION_CONSENT"
  )
    return { ok: false, reason: "importConsentChanged" };
  const issue = getTargetStorageIssue();
  return {
    ok: false,
    reason:
      issue === "incompatible-data"
        ? "runtimeStorageIncompatible"
        : issue === "unavailable"
          ? "runtimeStorageUnavailable"
          : "dataBlocked",
  };
}

export async function signInWithData(
  fields: LoginCredentials,
): Promise<Outcome> {
  const runtime = await getTargetRuntime();
  const result = await runtime?.signIn(fields);
  if (
    result?.status === "READY" &&
    !result.authFailure &&
    auth.store.getState().status === "authenticated"
  )
    return { ok: true };
  return failure(result);
}

export async function registerWithData(
  fields: Registration,
  approve: (plan: Consent) => boolean,
): Promise<Outcome> {
  const runtime = await getTargetRuntime();
  let result = await runtime?.register(fields);
  if (result?.status === "REGISTRATION_CONSENT") {
    const { plan } = result;
    if (!approve(plan)) return { ok: false, reason: "importConsentCancelled" };
    result = await runtime?.register(fields, {
      kind: plan.status,
      key: plan.consentKey,
    });
  }
  if (
    result?.status === "READY" &&
    !result.authFailure &&
    auth.store.getState().status === "authenticated"
  ) {
    if (
      result.withoutImport ||
      (result.guestImport && result.guestImport.status !== "IMPORTED")
    )
      return { ok: true, notice: "importIncomplete" };
    return { ok: true };
  }
  return failure(result);
}

export async function signOutWithData(
  approveDiscard: () => boolean,
): Promise<Outcome> {
  const runtime = await getTargetRuntime();
  let result = await runtime?.signOut();
  if (result?.status === "PENDING_DISCARD_REQUIRED") {
    if (!approveDiscard()) return { ok: false, reason: "syncPending" };
    result = await runtime?.signOut(true);
  }
  if (
    result?.status === "READY" &&
    !result.authFailure &&
    auth.store.getState().status === "guest"
  )
    return { ok: true };
  return failure(result);
}
