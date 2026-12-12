import { auth } from "../auth/authRuntime.ts";
import { createDataContext } from "./dataContext.ts";
import { getBrowserQueryClient } from "./dataQueryClient.ts";

function createBrowserDataRuntime() {
  const queryClient = getBrowserQueryClient();
  if (!queryClient) return undefined;
  const context = createDataContext(
    auth.store,
    () => window.crypto.randomUUID(),
    () => queryClient.clear(),
  );
  void auth.initialize();
  return { context, queryClient };
}

let runtime: ReturnType<typeof createBrowserDataRuntime>;

export function getBrowserDataRuntime() {
  // Existing features still use BE-01. Only future data consumers initialize this.
  return (runtime ??= createBrowserDataRuntime());
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => runtime?.context.dispose());
}
