import { toast } from "sonner";

// Sonner replays active items to a late-hydrating host. Keep only a bounded
// index of logical operations, never a second queue. Each new failure needs a
// fresh physical ID because a previous card can still be animating out.
const operations = new Map<string, string | number>();
let mounting: Promise<void> | undefined;
let listening = false;

// Only an actual publication loads the renderer. Sonner retains active
// notifications while this single shell root is being mounted.
function ensureHost() {
  if (!listening) {
    listening = true;
    window.addEventListener("pagehide", () => notify.dismiss());
  }
  mounting ??= import("./mountToastHost.tsx")
    .then(({ mountToastHost }) => mountToastHost())
    .catch(() => {
      // A failed chunk load must not reject a business action. Retry on the
      // next publication, including a duplicate of an active notification.
      mounting = undefined;
    });
}

function publish(kind: "success" | "error" | "warning" | "info") {
  return (message: string, key?: string) => {
    if (typeof document === "undefined") return;
    ensureHost();
    const active = toast.getToasts();
    const previous = key === undefined ? undefined : operations.get(key);
    const duplicate = active.find((item) => item.id === previous);
    if (
      duplicate &&
      "title" in duplicate &&
      duplicate.title === message &&
      duplicate.type === kind
    )
      return;
    if (duplicate) toast.dismiss(duplicate.id);
    else if (active.length >= 3) toast.dismiss(active[0].id);
    const release = () => {
      if (key !== undefined && operations.get(key) === id)
        operations.delete(key);
    };
    const id = toast[kind](message, {
      // A keyboard user may be reading the error or its close button.
      duration: kind === "error" ? Infinity : kind === "warning" ? 10000 : 5000,
      onDismiss: release,
      onAutoClose: release,
    });
    if (key !== undefined) {
      const live = toast.getToasts();
      for (const [name, handle] of operations)
        if (!live.some((item) => item.id === handle)) operations.delete(name);
      operations.set(key, id);
    }
  };
}

export const notify = {
  success: publish("success"),
  error: publish("error"),
  warning: publish("warning"),
  info: publish("info"),
  dismiss(key?: string) {
    if (typeof document === "undefined") return;
    if (key === undefined) {
      operations.clear();
      toast.dismiss();
      return;
    }
    const handle = operations.get(key);
    if (handle === undefined) return;
    operations.delete(key);
    toast.dismiss(handle);
  },
};
