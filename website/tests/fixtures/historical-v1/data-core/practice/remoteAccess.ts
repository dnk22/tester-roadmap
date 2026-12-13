import type { SupabaseClient } from "@supabase/supabase-js";
import type { MutationResult } from "../../../../../src/features/data-core/dataContracts.ts";
import type { DataResult } from "../../../../../src/features/data-core/dataErrors.ts";
import {
  isJsonRecord,
  parseLessonMutation,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import { mapRemoteError } from "../../../../../src/features/data-core/remoteErrors.ts";

type ReadRpc = "get_artifact_detail" | "get_practice_attempt_detail";
type WriteRpc =
  | "open_practice"
  | "submit_practice"
  | "set_bookmark"
  | "save_artifact"
  | "delete_artifact";
type Parser<T> = (value: unknown) => T | undefined;

export function remotePracticeAccess(
  client: SupabaseClient,
  isCurrent: () => boolean,
) {
  const api = client.schema("api");

  async function rpc<T>(
    name: ReadRpc | WriteRpc,
    args: Record<string, unknown>,
    parse: Parser<T>,
    signal?: AbortSignal,
  ): Promise<DataResult<T>> {
    if (!isCurrent() || signal?.aborted)
      return { ok: false, reason: "CANCELLED" };
    const query = api.rpc(name, args);
    if (signal) query.abortSignal(signal);
    const response = await query;
    if (!isCurrent() || signal?.aborted)
      return { ok: false, reason: "CANCELLED" };
    if (response.error)
      return {
        ok: false,
        reason: mapRemoteError(response.error, response.status),
      };
    const parsed = parse(response.data);
    return parsed === undefined
      ? { ok: false, reason: "INTERNAL_ERROR" }
      : { ok: true, value: parsed };
  }

  return {
    api,
    read<T>(name: ReadRpc, args: Record<string, unknown>, parse: Parser<T>) {
      return rpc(name, args, parse);
    },
    mutation<T>(
      name: WriteRpc,
      operationId: string,
      args: Record<string, unknown>,
      parse: Parser<T>,
      signal?: AbortSignal,
    ): Promise<DataResult<MutationResult<T>>> {
      return rpc(
        name,
        args,
        (value): MutationResult<T> | undefined => {
          if (isJsonRecord(value) && value.status === "ALREADY_PROCESSED") {
            const receipt = parseLessonMutation(value);
            return receipt?.status === "ALREADY_PROCESSED" &&
              receipt.operationId === operationId
              ? receipt
              : undefined;
          }
          return parse(value);
        },
        signal,
      );
    },
  };
}
