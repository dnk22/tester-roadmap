import { useSyncExternalStore } from "react";
import type { PracticeOwnerSource } from "./practiceSession.ts";

let source: PracticeOwnerSource | undefined;
const observers = new Set<() => void>();
function subscribe(observer: () => void) {
  observers.add(observer);
  return () => {
    observers.delete(observer);
  };
}

/** Bound to the common owner host only at the coordinated cutover. */
export function publishTargetPracticeHost(
  next: PracticeOwnerSource | undefined,
) {
  if (source === next) return;
  source = next;
  for (const observer of observers) observer();
}
export function useTargetPracticeHost() {
  return useSyncExternalStore(
    subscribe,
    () => source,
    () => undefined,
  );
}
