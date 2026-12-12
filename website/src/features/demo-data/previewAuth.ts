import { auth } from "../auth/authRuntime.ts";
import type { LoginCredentials, Registration } from "../auth/authTypes.ts";
import type { MessageKey } from "../../i18n/messages.ts";
import { isIsolatedLearningOrigin } from "./originGate.ts";

const lifecycle = () =>
  import("./previewRuntime.ts").then((module) =>
    module.getIsolatedDemoRuntime(),
  );

type Outcome =
  { ok: true; notice?: MessageKey } | { ok: false; reason: MessageKey };

export async function signInWithPreviewData(
  fields: LoginCredentials,
): Promise<Outcome> {
  if (!isIsolatedLearningOrigin()) return auth.signIn(fields);
  const runtime = await lifecycle();
  const result = await runtime?.host.signIn(fields);
  if (
    result?.status === "READY" &&
    auth.store.getState().status === "authenticated"
  )
    return { ok: true };
  return {
    ok: false,
    reason:
      result?.status === "REJECTED" ? result.reason : "previewDataBlocked",
  };
}

export async function registerWithPreviewData(
  fields: Registration,
  approveDiscard: () => boolean,
): Promise<Outcome> {
  if (!isIsolatedLearningOrigin()) return auth.register(fields);
  const runtime = await lifecycle();
  let result = await runtime?.host.register(fields);
  if (result?.status === "SNAPSHOT_TOO_LARGE") {
    if (!approveDiscard()) return { ok: false, reason: "previewImportLimit" };
    result = await runtime?.host.register(fields, true);
  }
  if (
    result?.status === "READY" &&
    auth.store.getState().status === "authenticated"
  ) {
    const status = result.guestImport?.status;
    return {
      ok: true,
      ...(result.oversizedGuestDiscarded || (status && status !== "IMPORTED")
        ? { notice: "previewImportIncomplete" as const }
        : {}),
    };
  }
  return {
    ok: false,
    reason:
      result?.status === "REJECTED" ? result.reason : "previewDataBlocked",
  };
}

export async function signOutWithPreviewData(
  approveDiscard: () => boolean,
): Promise<Outcome> {
  if (!isIsolatedLearningOrigin()) return auth.signOut();
  const runtime = await lifecycle();
  let result = await runtime?.host.signOut();
  if (result?.status === "PENDING_DISCARD_REQUIRED") {
    if (!approveDiscard()) return { ok: false, reason: "previewSyncPending" };
    result = await runtime?.host.signOut(true);
  }
  if (result?.status === "READY" && auth.store.getState().status === "guest")
    return { ok: true };
  return {
    ok: false,
    reason:
      result?.status === "REJECTED" ? result.reason : "previewDataBlocked",
  };
}
