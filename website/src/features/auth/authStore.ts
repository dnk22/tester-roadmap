import { createStore } from "zustand/vanilla";
import type { AuthService } from "./authService.ts";
import type {
  AuthResult,
  AuthState,
  AuthUser,
  LoginCredentials,
  Registration,
} from "./authTypes.ts";

export function createAuthController(
  loadService: () => Promise<AuthService | null>,
) {
  const store = createStore<AuthState>(() => ({
    status: "initializing",
    user: null,
  }));
  let service: AuthService | null = null;
  let initialization: Promise<void> | undefined;
  let unsubscribe: (() => void) | undefined;
  let eventRevision = 0;
  let generation = 0;
  let pending = false;

  function setUser(user: AuthUser | null) {
    store.setState(
      user
        ? { status: "authenticated", user }
        : { status: "guest", user: null },
      true,
    );
  }

  function initialize(retry = false): Promise<void> {
    if (initialization) return initialization;
    if (!retry && store.getState().status !== "initializing")
      return Promise.resolve();
    const current = generation;
    initialization = (async () => {
      try {
        const loaded = await (service ?? loadService());
        if (current !== generation) return;
        service = loaded;
        if (!service) {
          setUser(null);
          return;
        }
        const revision = eventRevision;
        unsubscribe ??= service.subscribe((user) => {
          if (current !== generation) return;
          eventRevision++;
          setUser(user);
        });
        const result = await service.getCurrentUser();
        if (current !== generation || revision !== eventRevision) return;
        if (result.ok) setUser(result.value);
        else
          store.setState(
            {
              status: "error",
              user: store.getState().user,
              reason: result.reason,
            },
            true,
          );
      } catch {
        if (current === generation)
          store.setState(
            {
              status: "error",
              user: store.getState().user,
              reason: "authFailed",
            },
            true,
          );
      } finally {
        if (current === generation) initialization = undefined;
      }
    })();
    return initialization;
  }

  async function act<T extends AuthUser | null>(
    action: (service: AuthService) => Promise<AuthResult<T>>,
  ): Promise<AuthResult<T>> {
    if (pending) return { ok: false, reason: "authPending" };
    pending = true;
    const current = generation;
    try {
      await initialize();
      if (current !== generation || !service)
        return { ok: false, reason: "authUnavailable" };
      const revision = eventRevision;
      const result = await action(service);
      if (result.ok && current === generation && revision === eventRevision)
        setUser(result.value);
      return result;
    } finally {
      if (current === generation) pending = false;
    }
  }

  return {
    store,
    initialize,
    register: (fields: Registration, registrationProofHash?: string) =>
      act((service) => service.register(fields, registrationProofHash)),
    signIn: (fields: LoginCredentials) =>
      act((service) => service.signIn(fields)),
    signOut: () => act((service) => service.signOut()),
    dispose() {
      generation++;
      unsubscribe?.();
      unsubscribe = undefined;
      initialization = undefined;
      pending = false;
      store.setState({ status: "initializing", user: null }, true);
    },
  };
}
