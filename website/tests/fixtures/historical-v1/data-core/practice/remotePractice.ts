import type { SupabaseClient } from "@supabase/supabase-js";
import type { PracticeProgress } from "../../../../../src/features/data-core/dataContracts.ts";
import {
  isContentId,
  isOperationId,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import { mapRemoteError } from "../../../../../src/features/data-core/remoteErrors.ts";
import type { PracticeRepository } from "../repositories.ts";
import {
  normalizePracticeSubmit,
  parsePracticeAttempt,
  parsePracticeProgress,
  parsePracticeSubmission,
  validOpenPractice,
} from "./demoPracticeContract.ts";
import { remotePracticeAccess } from "./remoteAccess.ts";

const BATCH_SIZE = 100;

export function createRemotePracticeRepository(
  client: SupabaseClient,
  isCurrent: () => boolean,
): PracticeRepository {
  const access = remotePracticeAccess(client, isCurrent);
  return {
    async getPracticeProgress(practiceIds, options) {
      const current = () => isCurrent() && !options?.signal?.aborted;
      if (!current()) return { ok: false, reason: "CANCELLED" };
      if (!practiceIds.every(isContentId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      const ids = [...new Set(practiceIds)];
      const items: PracticeProgress[] = [];
      for (let i = 0; i < ids.length; i += BATCH_SIZE) {
        if (!current()) return { ok: false, reason: "CANCELLED" };
        const batch = ids.slice(i, i + BATCH_SIZE);
        const query = access.api
          .from("practice_progress")
          .select(
            "practice_id,completion_status,latest_assessment_result,attempt_count,passed_count,failed_count,started_at,completed_at,last_attempted_at,updated_at",
          )
          .in("practice_id", batch)
          .limit(batch.length);
        if (options?.signal) query.abortSignal(options.signal);
        const response = await query;
        if (!current()) return { ok: false, reason: "CANCELLED" };
        if (response.error)
          return {
            ok: false,
            reason: mapRemoteError(response.error, response.status),
          };
        const rows: unknown = response.data;
        if (!Array.isArray(rows) || rows.length > batch.length)
          return { ok: false, reason: "INTERNAL_ERROR" };
        const expected = new Set(batch);
        for (const row of rows) {
          const record = parsePracticeProgress(row, true);
          if (!record || !expected.delete(record.practiceId))
            return { ok: false, reason: "INTERNAL_ERROR" };
          items.push(record);
        }
      }
      return { ok: true, value: items };
    },

    async openPractice(input, options) {
      if (!validOpenPractice(input))
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.mutation(
        "open_practice",
        input.operationId,
        {
          p_practice_id: input.practiceId,
          p_operation_id: input.operationId,
        },
        (value) => {
          const progress = parsePracticeProgress(value);
          return progress?.practiceId === input.practiceId
            ? progress
            : undefined;
        },
        options?.signal,
      );
    },

    async submitPractice(input, options) {
      const parsed = normalizePracticeSubmit(input);
      if (!parsed) return { ok: false, reason: "VALIDATION_ERROR" };
      return access.mutation(
        "submit_practice",
        parsed.attemptId,
        {
          p_attempt_id: parsed.attemptId,
          p_practice_id: parsed.practiceId,
          p_practice_version: parsed.practiceVersion,
          p_started_at: parsed.startedAt,
          p_submission: parsed.submission,
        },
        (value) => {
          const out = parsePracticeSubmission(value);
          return out?.attemptId === parsed.attemptId &&
            out.practiceId === parsed.practiceId
            ? out
            : undefined;
        },
        options?.signal,
      );
    },

    async getPracticeAttemptDetail(attemptId) {
      if (!isOperationId(attemptId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.read(
        "get_practice_attempt_detail",
        { p_attempt_id: attemptId },
        (value) => {
          const out = parsePracticeAttempt(value);
          return out?.id === attemptId ? out : undefined;
        },
      );
    },
  };
}
