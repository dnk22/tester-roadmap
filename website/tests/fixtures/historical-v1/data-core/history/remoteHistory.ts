import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  ActivityItem,
  DailyActivity,
  PracticeAttemptSummary,
  QuizAttemptSummary,
} from "../../../../../src/features/data-core/dataContracts.ts";
import type { DataResult } from "../../../../../src/features/data-core/dataErrors.ts";
import {
  isContentId,
  isOperationId,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import { mapRemoteError } from "../../../../../src/features/data-core/remoteErrors.ts";
import {
  attemptBoundary,
  attemptFilter,
  attemptPage,
} from "../../../../../src/features/data-core/history/attemptCursor.ts";
import {
  parseActivity,
  parseDailyRow,
  parsePracticeHistoryRow,
  parseProgress,
  parseQuizAttemptDetail,
  parseQuizHistoryRow,
  validActivityWindow,
  validHistoryScope,
  validRecentLimit,
} from "./historyContract.ts";
import type { HistoryRepository } from "./historyRepository.ts";

const GLOBAL = { scopeType: "GLOBAL", scopeId: "global" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const unexpected = { ok: false, reason: "INTERNAL_ERROR" } as const;

type ReadRpc =
  "get_progress_summary" | "get_quiz_attempt_detail" | "get_recent_activity";
type Parser<T> = (data: unknown) => T | undefined;

export function createRemoteHistoryRepository(
  client: SupabaseClient,
  isCurrent: () => boolean,
): HistoryRepository {
  const api = client.schema("api");
  const canRead = (signal?: AbortSignal) => isCurrent() && !signal?.aborted;
  async function call<T>(
    rpc: ReadRpc,
    args: Record<string, unknown>,
    parse: Parser<T>,
    signal?: AbortSignal,
  ): Promise<DataResult<T>> {
    if (!canRead(signal)) return cancelled;
    const query = api.rpc(rpc, args);
    if (signal) query.abortSignal(signal);
    const response = await query;
    if (!canRead(signal)) return cancelled;
    if (response.error)
      return {
        ok: false,
        reason: mapRemoteError(response.error, response.status),
      };
    const value = parse(response.data);
    return value === undefined ? unexpected : { ok: true, value };
  }

  return {
    async getQuizHistory(input = {}, options) {
      const signal = options?.signal;
      if (!canRead(signal)) return cancelled;
      const scope = input.scope;
      if (scope !== undefined && !validHistoryScope(scope)) return invalid;
      const boundary = attemptBoundary(
        "account",
        "quiz",
        [scope?.scopeType ?? null, scope?.scopeId ?? null],
        input,
      );
      if (!boundary) return invalid;
      const query = api
        .from("quiz_history")
        .select(
          "id,scope_type,scope_id,quiz_mode,assessment_version,total_questions,correct_answers,incorrect_answers,started_at,submitted_at",
        )
        .order("submitted_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(boundary.limit + 1);
      if (scope)
        query.eq("scope_type", scope.scopeType).eq("scope_id", scope.scopeId);
      if (boundary.after) query.or(attemptFilter(boundary.after));
      if (signal) query.abortSignal(signal);
      const response = await query;
      if (!canRead(signal)) return cancelled;
      if (response.error)
        return {
          ok: false,
          reason: mapRemoteError(response.error, response.status),
        };
      const data: unknown = response.data;
      if (!Array.isArray(data) || data.length > boundary.limit + 1)
        return unexpected;
      const rows: QuizAttemptSummary[] = [];
      for (const raw of data) {
        const row = parseQuizHistoryRow(raw, true);
        if (
          !row ||
          (scope &&
            (row.scopeId !== scope.scopeId ||
              row.scopeType !== scope.scopeType))
        )
          return unexpected;
        rows.push(row);
      }
      return { ok: true, value: attemptPage(boundary, rows) };
    },
    async getQuizAttemptDetail(id, options) {
      if (!isOperationId(id)) return invalid;
      return call(
        "get_quiz_attempt_detail",
        { p_attempt_id: id },
        (value) => {
          const parsed = parseQuizAttemptDetail(value);
          return parsed?.id === id ? parsed : undefined;
        },
        options?.signal,
      );
    },
    async getPracticeHistory(input = {}, options) {
      const signal = options?.signal;
      if (!canRead(signal)) return cancelled;
      const practice = input.practiceId;
      if (practice !== undefined && !isContentId(practice)) return invalid;
      const boundary = attemptBoundary(
        "account",
        "practice",
        [practice ?? null],
        input,
      );
      if (!boundary) return invalid;
      const query = api
        .from("practice_history")
        .select(
          "id,practice_id,practice_version,completion_status,assessment_result,score,started_at,submitted_at",
        )
        .order("submitted_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(boundary.limit + 1);
      if (practice !== undefined) query.eq("practice_id", practice);
      if (boundary.after) query.or(attemptFilter(boundary.after));
      if (signal) query.abortSignal(signal);
      const response = await query;
      if (!canRead(signal)) return cancelled;
      if (response.error)
        return {
          ok: false,
          reason: mapRemoteError(response.error, response.status),
        };
      const data: unknown = response.data;
      if (!Array.isArray(data) || data.length > boundary.limit + 1)
        return unexpected;
      const rows: PracticeAttemptSummary[] = [];
      for (const raw of data) {
        const row = parsePracticeHistoryRow(raw);
        if (!row || (practice !== undefined && row.practiceId !== practice))
          return unexpected;
        rows.push(row);
      }
      return { ok: true, value: attemptPage(boundary, rows) };
    },
    async getProgressSummary(scope = GLOBAL, options) {
      if (!validHistoryScope(scope)) return invalid;
      return call(
        "get_progress_summary",
        { p_scope_type: scope.scopeType, p_scope_id: scope.scopeId },
        (data) => parseProgress(data, scope.scopeType === "GLOBAL"),
        options?.signal,
      );
    },
    async getDailyActivity(from, to, options) {
      const signal = options?.signal;
      if (!canRead(signal)) return cancelled;
      if (!validActivityWindow(from, to)) return invalid;
      const query = api
        .from("daily_activity")
        .select(
          "activity_date,lessons_completed,quiz_submissions,questions_answered,practice_submissions",
        )
        .gte("activity_date", from)
        .lte("activity_date", to)
        .order("activity_date", { ascending: true })
        .limit(366);
      if (signal) query.abortSignal(signal);
      const response = await query;
      if (!canRead(signal)) return cancelled;
      if (response.error)
        return {
          ok: false,
          reason: mapRemoteError(response.error, response.status),
        };
      const data: unknown = response.data;
      if (!Array.isArray(data) || data.length > 366) return unexpected;
      const rows: DailyActivity[] = [];
      for (const raw of data) {
        const row = parseDailyRow(raw);
        if (!row || row.activityDate < from || row.activityDate > to)
          return unexpected;
        rows.push(row);
      }
      return { ok: true, value: rows };
    },
    async getRecentActivity(limit = 100, options) {
      if (!validRecentLimit(limit)) return invalid;
      return call(
        "get_recent_activity",
        { p_limit: limit },
        (data) => {
          if (!Array.isArray(data) || data.length > limit) return undefined;
          const rows: ActivityItem[] = [];
          for (const raw of data) {
            const row = parseActivity(raw);
            if (!row) return undefined;
            rows.push(row);
          }
          return rows;
        },
        options?.signal,
      );
    },
  };
}
