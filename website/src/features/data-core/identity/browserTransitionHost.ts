const CHANNEL_NAME = "testerlab:data-owner:v1";
const LOCK_NAME = "testerlab:data-transition:v1";
const CHANGED = "owner-changed";

// Broadcast only invalidation, never an identity, session, payload or proof.
// Shared IndexedDB metadata is the source of truth after a peer signal.
export function createBrowserTransitionHost() {
  const channel =
    typeof window !== "undefined" && typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel(CHANNEL_NAME)
      : undefined;
  return {
    exclusive<T>(work: () => Promise<T>): Promise<T> {
      if (typeof navigator === "undefined" || !navigator.locks)
        return Promise.reject(
          new Error("Data transition requires the origin-wide lock."),
        );
      return navigator.locks.request(LOCK_NAME, { mode: "exclusive" }, work);
    },
    shared<T>(work: () => Promise<T>): Promise<T> {
      if (typeof navigator === "undefined" || !navigator.locks)
        return Promise.reject(
          new Error("Pending admission requires the origin-wide lock."),
        );
      return navigator.locks.request(LOCK_NAME, { mode: "shared" }, work);
    },
    notify() {
      channel?.postMessage(CHANGED);
    },
    subscribe(refresh: () => void) {
      const onMessage = (event: MessageEvent<unknown>) => {
        if (event.data === CHANGED) refresh();
      };
      channel?.addEventListener("message", onMessage);
      return () => channel?.removeEventListener("message", onMessage);
    },
    close() {
      channel?.close();
    },
  };
}
