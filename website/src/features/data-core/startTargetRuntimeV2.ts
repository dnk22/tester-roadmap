import {
  auth,
  getBrowserRetryAfterTracker,
  getBrowserSupabaseClient,
} from "../auth/authRuntime.ts";
import { currentLocale } from "../../i18n/client.ts";
import { openBrowserTargetRuntime } from "./browserTargetRuntimeV2.ts";
import { contentExpectationSchema } from "./contentExpectationV2.ts";
import { TargetUpgradeBlocked } from "./local/dataDatabaseV2.ts";
import type { BrowserRuntimeCatalog } from "./runtimeCatalogV2.ts";

export const TARGET_OWNER_CHANGED = "testerlab:target-owner";
export const TARGET_CONFIRMED_CHANGED = "testerlab:target-confirmed";
export const TARGET_STORAGE_CHANGED = "testerlab:target-storage";
type TargetStorageIssue = "older-tab" | "incompatible-data" | "unavailable";
let storageIssue: TargetStorageIssue | undefined;
let runtime: ReturnType<typeof start> | undefined;

function setStorageIssue(issue?: TargetStorageIssue) {
  if (issue === storageIssue) return;
  storageIssue = issue;
  window.dispatchEvent(new Event(TARGET_STORAGE_CHANGED));
}

export function getTargetStorageIssue() {
  return storageIssue;
}

async function start() {
  try {
    const shell = document.querySelector<HTMLElement>("[data-runtime-content]");
    if (!shell?.dataset.runtimeContent) return undefined;
    const content: BrowserRuntimeCatalog = JSON.parse(
      shell.dataset.runtimeContent,
    );
    if (!contentExpectationSchema.safeParse(content.expectation).success)
      throw new Error("Invalid target runtime content expectation.");
    const client = (await getBrowserSupabaseClient()) ?? undefined;
    const opened = await openBrowserTargetRuntime({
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
      onStorageBlocked: () => setStorageIssue("older-tab"),
      onOwnerStorageIssue: (failed) =>
        setStorageIssue(failed ? "unavailable" : undefined),
      onChange: () => window.dispatchEvent(new Event(TARGET_OWNER_CHANGED)),
      onAcknowledgement: () =>
        window.dispatchEvent(new Event(TARGET_CONFIRMED_CHANGED)),
    });
    if (storageIssue === "older-tab") setStorageIssue();
    return opened;
  } catch (error) {
    // Never delete data or open a second namespace to recover. The shell
    // reports only the reason category, never storage payloads or row details.
    setStorageIssue(
      error instanceof TargetUpgradeBlocked
        ? "incompatible-data"
        : "unavailable",
    );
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
