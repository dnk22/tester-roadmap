import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "astro/zod";
import {
  bankRevisionSchema,
  contentExpectationSchema,
  type ContentExpectation,
} from "./contentExpectationV2.ts";
import { mapRemoteError } from "./remoteErrors.ts";
import { targetErrorCode, type TargetDataResult } from "./sync/errorsV2.ts";

export const contentRegistryStateSchema = contentExpectationSchema.extend({
  questionBankRevision: bankRevisionSchema,
});
export type ContentRegistryState = z.infer<typeof contentRegistryStateSchema>;

/** The first read does not need an expectation. Runtime/data owners choose when to refresh. */
export function createTargetContentStateRpc(
  client: Pick<SupabaseClient, "schema">,
) {
  const api = client.schema("api");
  return async (
    signal?: AbortSignal,
  ): Promise<TargetDataResult<ContentRegistryState>> => {
    if (signal?.aborted) return { ok: false, reason: "CANCELLED" };
    const request = api.rpc("get_content_registry_state", {});
    if (signal) request.abortSignal(signal);
    const { data, error, status } = await request;
    if (signal?.aborted) return { ok: false, reason: "CANCELLED" };
    if (error)
      return {
        ok: false,
        reason:
          error.code === "P0001"
            ? targetErrorCode(error.message)
            : mapRemoteError(error, status),
      };
    const parsed = contentRegistryStateSchema.safeParse(data);
    return parsed.success
      ? { ok: true, value: parsed.data }
      : { ok: false, reason: "INTERNAL_ERROR" };
  };
}

export function contentStateCompatibility(
  expected: ContentExpectation,
  state: ContentRegistryState,
) {
  return (
    expected.schemaVersion === state.schemaVersion &&
    expected.contentDigest === state.contentDigest
  );
}
