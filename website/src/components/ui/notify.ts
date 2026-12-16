type ToastRuntime = typeof import("./toastRuntime.ts").toastRuntime;
type Kind = "success" | "error" | "warning" | "info";

let loading: Promise<ToastRuntime> | undefined;
let listening = false;

// Astro scripts and React islands use this lightweight facade. The first
// notification loads Sonner and the shell root together. Promise continuations
// preserve publication/dismissal order during loading; Sonner owns the queue.
function loadRuntime() {
  loading ??= import("./toastRuntime.ts")
    .then(({ toastRuntime }) => toastRuntime)
    .catch((error: unknown) => {
      loading = undefined;
      throw error;
    });
  return loading;
}

function publish(kind: Kind) {
  return (message: string, key?: string) => {
    if (typeof document === "undefined") return;
    if (!listening) {
      listening = true;
      window.addEventListener("pagehide", () => notify.dismiss());
    }
    void loadRuntime()
      .then((runtime) => runtime[kind](message, key))
      .catch(() => {
        // A chunk failure must not reject the caller's business operation.
        // A later publication can retry the import.
      });
  };
}

export const notify = {
  success: publish("success"),
  error: publish("error"),
  warning: publish("warning"),
  info: publish("info"),
  dismiss(key?: string) {
    if (typeof document === "undefined" || !loading) return;
    void loading
      .then((runtime) => runtime.dismiss(key))
      .catch(() => {});
  },
};
