import type { ContentExpectation } from "./contentExpectationV2.ts";
import {
  contentStateCompatibility,
  type ContentRegistryState,
} from "./contentRegistryStateV2.ts";
import { targetInvalidation } from "./sync/cacheV2.ts";
import type { TargetDataResult } from "./sync/errorsV2.ts";

type RefreshTrigger = "bootstrap" | "focus" | "reconnect" | "create";
type RevisionChange = {
  previous: string;
  current: string;
  clearQuestionBankPagesAndCounts: true;
  accountFamilies: typeof targetInvalidation.bank;
};
type Availability = {
  state: ContentRegistryState;
  invalidate?: RevisionChange;
};
type Result = TargetDataResult<Availability>;

const cancelled: Result = { ok: false, reason: "CANCELLED" };

/** Inactive until the target runtime supplies its read and event lifecycle.
 * Never consume this check as write authorization or gate static reading,
 * historical detail, confirmed replay, or fixed-assignment restore/submit.
 */
export function createContentFreshnessV2(
  expectation: ContentExpectation,
  read: (
    signal: AbortSignal,
  ) => Promise<TargetDataResult<ContentRegistryState>>,
) {
  const expected = { ...expectation };
  let state: Result = { ok: false, reason: "CONTENT_NOT_READY" };
  let observedRevision: string | undefined;
  let inflight:
    { controller: AbortController; response: Promise<Result> } | undefined;

  function reset() {
    inflight?.controller.abort();
    inflight = undefined;
    observedRevision = undefined;
    state = { ok: false, reason: "CONTENT_NOT_READY" };
  }

  function refresh(_trigger: RefreshTrigger): Promise<Result> {
    if (inflight) return inflight.response;
    const controller = new AbortController();
    // Await a microtask before entering the caller's transport; a synchronous
    // throw or reset can never overtake installation of the request fence.
    const response = Promise.resolve().then(async (): Promise<Result> => {
      if (controller.signal.aborted) return cancelled;
      let result: TargetDataResult<ContentRegistryState>;
      try {
        result = await read(controller.signal);
      } catch {
        result = { ok: false, reason: "NETWORK_ERROR" };
      }
      if (controller.signal.aborted) return cancelled;
      inflight = undefined;
      if (!result.ok) return (state = result);
      if (!contentStateCompatibility(expected, result.value))
        return (state = { ok: false, reason: "CONTENT_NOT_READY" });
      const current = result.value.questionBankRevision;
      const previous = observedRevision;
      if (previous !== undefined && BigInt(current) < BigInt(previous))
        return (state = { ok: false, reason: "CONTENT_NOT_READY" });
      observedRevision = current;
      const value = { state: { ...result.value } };
      state = { ok: true, value };
      // The host consumes this event at its own owner/generation fence. Bank
      // derived query keys use the exact revision, not an imprecise JS number.
      return previous !== undefined && previous !== current
        ? {
            ok: true,
            value: {
              ...value,
              invalidate: {
                previous,
                current,
                clearQuestionBankPagesAndCounts: true,
                accountFamilies: targetInvalidation.bank,
              },
            },
          }
        : state;
    });
    inflight = { controller, response };
    return response;
  }

  return {
    refresh,
    reset,
    current: (): Result =>
      inflight ? { ok: false, reason: "CONTENT_NOT_READY" } : state,
  };
}
