import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "astro/zod";
import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import type { PageInput } from "../dataContracts.ts";
import {
  attemptBoundary,
  attemptFilter,
  attemptPage,
} from "../history/attemptCursor.ts";
import { assessmentResultSchema } from "../local/recordsV2.ts";
import { mapRemoteError } from "../remoteErrors.ts";
import {
  operationIdSchema,
  targetContentId,
  utcTimestampSchema,
} from "../review/quizContractsV2.ts";
import { canonicalPracticeUtc } from "./practiceRpcContractsV2.ts";

const historyRow = z.strictObject({
  id: operationIdSchema,
  practice_id: targetContentId,
  practice_version: semanticVersionSchema,
  engine_version: semanticVersionSchema,
  completion_status: z.literal("COMPLETED"),
  assessment_result: assessmentResultSchema,
  score: z.null(),
  started_at: utcTimestampSchema,
  submitted_at: utcTimestampSchema,
});

export function createTargetAccountPracticeHistory(
  client: Pick<SupabaseClient, "schema">,
  session: { userId: string; generation: string; isCurrent: () => boolean },
) {
  const api = client.schema("api");
  const cancelled = { ok: false, reason: "CANCELLED" } as const;
  const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
  const unexpected = { ok: false, reason: "INTERNAL_ERROR" } as const;
  return async (
    input: PageInput & { practiceId?: string } = {},
    signal?: AbortSignal,
  ) => {
    if (!session.isCurrent() || signal?.aborted) return cancelled;
    const filter = targetContentId.optional().safeParse(input.practiceId);
    if (
      !filter.success ||
      !operationIdSchema.safeParse(session.userId).success ||
      !operationIdSchema.safeParse(session.generation).success
    )
      return invalid;
    const boundary = attemptBoundary(
      "account",
      "practice",
      ["v2", session.userId, session.generation, filter.data ?? null],
      input,
    );
    if (!boundary) return invalid;
    const query = api
      .from("practice_history")
      .select(
        "id,practice_id,practice_version,engine_version,completion_status,assessment_result,score,started_at,submitted_at",
      )
      .setHeader("Prefer", "timezone=UTC")
      .eq("user_id", session.userId)
      .order("submitted_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(boundary.limit + 1);
    if (filter.data) query.eq("practice_id", filter.data);
    if (boundary.after) query.or(attemptFilter(boundary.after));
    if (signal) query.abortSignal(signal);
    const response = await query;
    if (!session.isCurrent() || signal?.aborted) return cancelled;
    if (response.error)
      return {
        ok: false,
        reason: mapRemoteError(response.error, response.status),
      } as const;
    if (
      !Array.isArray(response.data) ||
      response.data.length > boundary.limit + 1
    )
      return unexpected;
    const items = [];
    const seen = new Set<string>();
    for (const raw of response.data) {
      const parsed = historyRow.safeParse(raw);
      if (!parsed.success) return unexpected;
      const row = parsed.data;
      if (
        seen.has(row.id) ||
        (filter.data && row.practice_id !== filter.data) ||
        canonicalPracticeUtc(row.submitted_at) <
          canonicalPracticeUtc(row.started_at)
      )
        return unexpected;
      seen.add(row.id);
      items.push({
        id: row.id,
        practiceId: row.practice_id,
        practiceVersion: row.practice_version,
        engineVersion: row.engine_version,
        completionStatus: row.completion_status,
        assessmentResult: row.assessment_result,
        score: row.score,
        startedAt: row.started_at,
        submittedAt: row.submitted_at,
      });
    }
    return { ok: true, value: attemptPage(boundary, items) } as const;
  };
}
