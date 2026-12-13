import {
  auth,
  getBrowserRetryAfterTracker,
  getBrowserSupabaseClient,
} from "../auth/authRuntime.ts";
import { currentLocale } from "../../i18n/client.ts";
import { openBrowserTargetRuntime } from "./browserTargetRuntimeV2.ts";
import { contentExpectationSchema } from "./contentExpectationV2.ts";
import type { BrowserRuntimeCatalog } from "./runtimeCatalogV2.ts";

export const TARGET_OWNER_CHANGED = "testerlab:target-owner";
export const TARGET_CONFIRMED_CHANGED = "testerlab:target-confirmed";
let runtime: ReturnType<typeof start> | undefined;

async function start() {
  try {
    const shell = document.querySelector<HTMLElement>("[data-runtime-content]");
    if (!shell?.dataset.runtimeContent) return undefined;
    const content: BrowserRuntimeCatalog = JSON.parse(
      shell.dataset.runtimeContent,
    );
    if (!contentExpectationSchema.safeParse(content.expectation).success)
      return undefined;
    const client = (await getBrowserSupabaseClient()) ?? undefined;
    return await openBrowserTargetRuntime({
      content,
      locale: currentLocale(),
      client,
      auth: {
        state: auth.store.getState,
        signIn: auth.signIn,
        register: auth.register,
        signOut: auth.signOut,
      },
      refreshIdentity: () => auth.initialize(true),
      subscribeIdentity: (listener) => auth.store.subscribe(listener),
      retryAfter: (id) => getBrowserRetryAfterTracker()?.take(id),
      onChange: () => window.dispatchEvent(new Event(TARGET_OWNER_CHANGED)),
      onAcknowledgement: () =>
        window.dispatchEvent(new Event(TARGET_CONFIRMED_CHANGED)),
    });
  } catch {
    // Opening incompatible legacy data must never delete that data or
    // create a second namespace. Static content remains readable.
    return undefined;
  }
}

export function getTargetRuntime() {
  return typeof document === "undefined"
    ? Promise.resolve(undefined)
    : (runtime ??= start());
}

if (import.meta.hot) {
  import.meta.hot.dispose(
    () => void runtime?.then((active) => active?.dispose()),
  );
}
