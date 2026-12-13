import type { SupabaseClient } from "@supabase/supabase-js";
import type { PageInput } from "../dataContracts.ts";
import { mapRemoteError } from "../remoteErrors.ts";
import { operationIdSchema } from "../review/quizContractsV2.ts";
import { targetErrorCode } from "../sync/errorsV2.ts";
import {
  artifactBoundary,
  artifactFilter,
  artifactPage,
} from "./collectionCursor.ts";
import {
  parseArtifact,
  parseArtifactSummary,
  parsePracticeProgress,
} from "./practiceContract.ts";
import { createTargetAccountPracticeHistory } from "./practiceHistoryListV2.ts";
import { createTargetPracticeRpc } from "./practiceRpcV2.ts";

const cancelled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const inconsistent = { ok: false, reason: "INTERNAL_ERROR" } as const;
const missing = { ok: false, reason: "NOT_FOUND" } as const;

export function accountPracticeAccessV2(input: {
  client: Pick<SupabaseClient, "schema">;
  practiceId: string;
  userId: string;
  generation: string;
  isCurrent(): boolean;
}) {
  const { client, practiceId, userId, isCurrent } = input;
  const api = client.schema("api");
  const history = createTargetAccountPracticeHistory(client, input);
  const rpc = createTargetPracticeRpc(client);
  const current = (signal?: AbortSignal) => {
    return isCurrent() && !signal?.aborted;
  };
  return {
    async progress(signal?: AbortSignal) {
      if (!current(signal)) return cancelled;
      const query = api
        .from("practice_progress")
        .select(
          "practice_id,completion_status,latest_assessment_result,attempt_count,passed_count,failed_count,started_at,completed_at,last_attempted_at,updated_at",
        )
        .eq("user_id", userId)
        .eq("practice_id", practiceId)
        .setHeader("Prefer", "timezone=UTC")
        .limit(2);
      if (signal) query.abortSignal(signal);
      const reply = await query;
      if (!current(signal)) return cancelled;
      if (reply.error)
        return {
          ok: false,
          reason: mapRemoteError(reply.error, reply.status),
        } as const;
      if (!Array.isArray(reply.data) || reply.data.length > 1)
        return inconsistent;
      const row = reply.data.length
        ? parsePracticeProgress(reply.data[0], true)
        : null;
      if (row === undefined || (row && row.practiceId !== practiceId))
        return inconsistent;
      return { ok: true, value: row } as const;
    },
    async bookmark(signal?: AbortSignal) {
      if (!current(signal)) return cancelled;
      const query = api
        .from("bookmarks")
        .select("target_id")
        .eq("user_id", userId)
        .eq("target_type", "PRACTICE")
        .eq("target_id", practiceId)
        .limit(2);
      if (signal) query.abortSignal(signal);
      const reply = await query;
      if (!current(signal)) return cancelled;
      if (reply.error)
        return {
          ok: false,
          reason: mapRemoteError(reply.error, reply.status),
        } as const;
      if (
        !Array.isArray(reply.data) ||
        reply.data.length > 1 ||
        reply.data.some((row) => row.target_id !== practiceId)
      )
        return inconsistent;
      return { ok: true, value: reply.data.length === 1 } as const;
    },
    async artifacts(filter: PageInput = {}, signal?: AbortSignal) {
      if (!current(signal)) return cancelled;
      const boundary = artifactBoundary({ ...filter, practiceId }, [
        "account",
        "v2",
        userId,
        input.generation,
      ]);
      if (!boundary) return invalid;
      const query = api
        .from("practice_artifacts")
        .select(
          "id,practice_id,artifact_type,title,schema_version,created_at,updated_at",
        )
        .eq("user_id", userId)
        .eq("practice_id", practiceId)
        .setHeader("Prefer", "timezone=UTC")
        .order("updated_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(boundary.limit + 1);
      if (boundary.after) query.or(artifactFilter(boundary.after));
      if (signal) query.abortSignal(signal);
      const reply = await query;
      if (!current(signal)) return cancelled;
      if (reply.error)
        return {
          ok: false,
          reason: mapRemoteError(reply.error, reply.status),
        } as const;
      if (!Array.isArray(reply.data) || reply.data.length > boundary.limit + 1)
        return inconsistent;
      const rows = [];
      const seen = new Set<string>();
      for (const item of reply.data) {
        const row = parseArtifactSummary(item, true);
        if (!row || row.practiceId !== practiceId || seen.has(row.id))
          return inconsistent;
        rows.push(row);
        seen.add(row.id);
      }
      return { ok: true, value: artifactPage(boundary, rows) } as const;
    },
    async artifact(id: string, signal?: AbortSignal) {
      if (!current(signal)) return cancelled;
      if (!operationIdSchema.safeParse(id).success) return invalid;
      const query = api.rpc("get_artifact_detail", { p_artifact_id: id });
      if (signal) query.abortSignal(signal);
      const reply = await query;
      if (!current(signal)) return cancelled;
      if (reply.error)
        return {
          ok: false,
          reason:
            reply.error.code === "P0001"
              ? targetErrorCode(reply.error.message)
              : mapRemoteError(reply.error, reply.status),
        } as const;
      const value = parseArtifact(reply.data);
      return value?.id === id && value.practiceId === practiceId
        ? ({ ok: true, value } as const)
        : missing;
    },
    attempts: (filter: PageInput = {}, signal?: AbortSignal) =>
      history({ ...filter, practiceId }, signal),
    async attempt(id: string, signal?: AbortSignal) {
      if (!current(signal)) return cancelled;
      const reply = await rpc.detail(id, signal);
      if (!current(signal)) return cancelled;
      return reply.ok && reply.value.practiceId !== practiceId
        ? missing
        : reply;
    },
  };
}
