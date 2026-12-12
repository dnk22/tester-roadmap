import { useStore } from "zustand";
import { recordGuest } from "../../utils/guestProgress.ts";
import { isIsolatedLearningOrigin } from "../demo-data/originGate.ts";
import { auth } from "./authRuntime.ts";
import type { AuthState } from "./authTypes.ts";

export function progressMode(state: AuthState) {
  if (isIsolatedLearningOrigin()) return "pending";
  if (state.status === "guest") return "guest";
  if (state.user) return "account";
  return "pending";
}

export function useProgressMode() {
  return useStore(auth.store, progressMode);
}

export function recordLearningActivity(
  activity: Parameters<typeof recordGuest>[0],
) {
  // Never read or write the guest namespace while a session exists or is unresolved.
  const mode = progressMode(auth.store.getState());
  if (mode !== "guest") return mode;
  return recordGuest(activity) ? "saved" : "storage-error";
}
