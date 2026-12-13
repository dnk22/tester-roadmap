import type { AuthState } from "../../../../src/features/auth/authTypes.ts";
import {
  mapAuthDataError,
  type DataError,
} from "../../../../src/features/data-core/dataErrors.ts";

export type ResolvedDataScope =
  | Readonly<{ mode: "guest"; id: string; generation: number }>
  | Readonly<{ mode: "account"; id: string; generation: number }>;

export type DataContext =
  | ResolvedDataScope
  | Readonly<{ mode: "initializing"; generation: number }>
  | Readonly<{ mode: "error"; generation: number; reason: DataError }>;

type AuthSource = {
  getState: () => AuthState;
  subscribe: (listener: (state: AuthState) => void) => () => void;
};

function resolveScope(
  auth: AuthState,
  current: DataContext,
  newGuestId: () => string,
): DataContext {
  const generation = current.generation + 1;
  switch (auth.status) {
    case "initializing":
      return current.mode === "initializing"
        ? current
        : { mode: "initializing", generation };
    case "error": {
      const reason = mapAuthDataError(auth.reason);
      return current.mode === "error" && current.reason === reason
        ? current
        : { mode: "error", generation, reason };
    }
    case "guest":
      return current.mode === "guest"
        ? current
        : { mode: "guest", id: newGuestId(), generation };
    case "authenticated":
      return current.mode === "account" && current.id === auth.user.id
        ? current
        : { mode: "account", id: auth.user.id, generation };
  }
}

export function createDataContext(
  auth: AuthSource,
  newGuestId: () => string,
  onScopeChange: () => void,
) {
  let current: DataContext = resolveScope(
    auth.getState(),
    { mode: "initializing", generation: 0 },
    newGuestId,
  );
  const listeners = new Set<() => void>();
  const unsubscribe = auth.subscribe((state) => {
    const next = resolveScope(state, current, newGuestId);
    if (next === current) return;
    current = next;
    onScopeChange();
    for (const listener of listeners) listener();
  });

  return {
    getSnapshot: () => current,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    isCurrent: (scope: ResolvedDataScope) => scope === current,
    dispose() {
      unsubscribe();
      current = { mode: "initializing", generation: current.generation + 1 };
      onScopeChange();
      listeners.clear();
    },
  };
}
