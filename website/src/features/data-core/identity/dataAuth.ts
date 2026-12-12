import { auth } from "../../auth/authRuntime.ts";
import type { LoginCredentials, Registration } from "../../auth/authTypes.ts";
import type { MessageKey } from "../../../i18n/messages.ts";
import type { DataRuntime } from "../dataRuntime.ts";

const lifecycle = () =>
  import("../dataRuntime.ts").then(({ getBrowserDataRuntime }) =>
    getBrowserDataRuntime(),
  );

type Outcome =
  { ok: true; notice?: MessageKey } | { ok: false; reason: MessageKey };

function failure(
  result: Awaited<ReturnType<DataRuntime["host"]["signIn"]>> | undefined,
): Outcome {
  if (result?.status === "REJECTED")
    return { ok: false, reason: result.reason };
  if (result?.status === "READY" && result.authFailure)
    return { ok: false, reason: result.authFailure };
  return { ok: false, reason: "dataBlocked" };
}

export async function signInWithData(
  fields: LoginCredentials,
): Promise<Outcome> {
  const runtime = await lifecycle();
  const result = await runtime?.host.signIn(fields);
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
  approveDiscard: () => boolean,
): Promise<Outcome> {
  const runtime = await lifecycle();
  let result = await runtime?.host.register(fields);
  if (result?.status === "SNAPSHOT_TOO_LARGE") {
    if (!approveDiscard()) return { ok: false, reason: "importLimit" };
    result = await runtime?.host.register(fields, true);
  }
  if (
    result?.status === "READY" &&
    !result.authFailure &&
    auth.store.getState().status === "authenticated"
  ) {
    const status = result.guestImport?.status;
    return {
      ok: true,
      ...(result.oversizedGuestDiscarded || (status && status !== "IMPORTED")
        ? { notice: "importIncomplete" as const }
        : {}),
    };
  }
  return failure(result);
}

export async function signOutWithData(
  approveDiscard: () => boolean,
): Promise<Outcome> {
  const runtime = await lifecycle();
  let result = await runtime?.host.signOut();
  if (result?.status === "PENDING_DISCARD_REQUIRED") {
    if (!approveDiscard()) return { ok: false, reason: "syncPending" };
    result = await runtime?.host.signOut(true);
  }
  if (
    result?.status === "READY" &&
    !result.authFailure &&
    auth.store.getState().status === "guest"
  )
    return { ok: true };
  return failure(result);
}
