import type { SupabaseClient } from "@supabase/supabase-js";
import {
  isJsonRecord,
  isOperationId,
  isUtcTimestamp,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import type { GuestSnapshot } from "./dataTransitionStorage.ts";

export const IMPORT_REQUEST_LIMIT = 4 * 1024 * 1024;
export type GuestImportRequest = {
  importId: string;
  registrationProof: string;
  data: GuestSnapshot;
};
export type GuestImportOutcome =
  | { status: "IMPORTED"; importedAt: string }
  | { status: "FAILED" }
  | { status: "UNKNOWN" };

function args(input: GuestImportRequest) {
  return {
    p_import_id: input.importId,
    p_registration_proof: input.registrationProof,
    p_schema_version: 1,
    p_data: input.data,
  };
}

export function exceedsImportLimit(snapshot: GuestSnapshot) {
  // Reserve the exact fixed overhead of its UUID and canonical 43-char proof.
  const payload = {
    importId: "0".repeat(36),
    registrationProof: "0".repeat(43),
    data: snapshot,
  };
  const value = JSON.stringify(args(payload));
  let separators = 0;
  let quoted = false;
  let escaped = false;
  for (const char of value) {
    if (escaped) {
      escaped = false;
    } else if (quoted && char === "\\") {
      escaped = true;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (!quoted && (char === "," || char === ":")) {
      // PostgreSQL's JSONB serialization includes these separators.
      separators++;
    }
  }
  return (
    new TextEncoder().encode(value).byteLength + separators >
    IMPORT_REQUEST_LIMIT
  );
}

export function createOneShotGuestImport(
  client: SupabaseClient,
  timeoutMs = 8_000,
) {
  const api = client.schema("api");
  return async (
    input: GuestImportRequest,
    isCurrent: () => boolean,
  ): Promise<GuestImportOutcome> => {
    if (
      !isCurrent() ||
      !isOperationId(input.importId) ||
      !/^[A-Za-z0-9_-]{43}$/.test(input.registrationProof) ||
      exceedsImportLimit(input.data)
    )
      return { status: "UNKNOWN" };
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const request = api
        .rpc("import_guest_data", args(input))
        .abortSignal(controller.signal);
      const timeout = new Promise<null>((resolve) => {
        timer = setTimeout(() => {
          controller.abort();
          resolve(null);
        }, timeoutMs);
      });
      const response = await Promise.race([request, timeout]);
      if (
        !isCurrent() ||
        !response ||
        response.error ||
        !isJsonRecord(response.data) ||
        response.data.importId !== input.importId
      )
        return { status: "UNKNOWN" };
      const { status, importedAt } = response.data;
      if (status === "IMPORTED" && isUtcTimestamp(importedAt))
        return { status, importedAt };
      if (status === "FAILED") return { status };
      return { status: "UNKNOWN" };
    } catch {
      return { status: "UNKNOWN" };
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  };
}
