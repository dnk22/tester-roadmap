import type { SupabaseClient } from "@supabase/supabase-js";
import type { LessonStatusMap } from "../dataContracts.ts";
import type { DataError } from "../dataErrors.ts";
import type { LearningRepository } from "../repositories.ts";
import {
  LESSON_BATCH_SIZE,
  isContentId,
  isJsonRecord,
  isLessonStatus,
  isOperationId,
  parseLessonMutation,
} from "./lessonContract.ts";

function mapRemoteError(
  error: { code: string; message: string },
  status: number,
): DataError {
  if (status === 0) return "NETWORK_ERROR";
  if (status === 401) return "UNAUTHENTICATED";
  if (status === 403 || error.code === "42501") return "FORBIDDEN";
  if (status === 429) return "RATE_LIMITED";
  if (error.code === "22P02") return "VALIDATION_ERROR";
  if (error.code === "P0001") {
    switch (error.message) {
      case "UNAUTHENTICATED":
      case "VALIDATION_ERROR":
      case "CONTENT_NOT_FOUND":
      case "OPERATION_CONFLICT":
        return error.message;
    }
  }
  return "INTERNAL_ERROR";
}

export function createRemoteLearningRepository(
  client: SupabaseClient,
  isCurrent: () => boolean,
): LearningRepository {
  const api = client.schema("api");

  return {
    async getLessonStatusMap(lessonIds, options) {
      const valid = () => isCurrent() && !options?.signal?.aborted;
      if (!valid()) return { ok: false, reason: "CANCELLED" };
      if (lessonIds?.some((id) => !isContentId(id)))
        return { ok: false, reason: "VALIDATION_ERROR" };
      const ids = lessonIds && [...new Set(lessonIds)];
      const result = new Map<string, LessonStatusMap[string]>();
      let after: string | undefined;
      for (
        let start = 0;
        !ids || start < ids.length;
        start += LESSON_BATCH_SIZE
      ) {
        if (!valid()) return { ok: false, reason: "CANCELLED" };
        let query = api
          .from("lesson_progress")
          .select("lesson_id,status")
          .order("lesson_id")
          .limit(LESSON_BATCH_SIZE);
        if (ids)
          query = query.in(
            "lesson_id",
            ids.slice(start, start + LESSON_BATCH_SIZE),
          );
        else if (after !== undefined) query = query.gt("lesson_id", after);
        if (options?.signal) query.abortSignal(options.signal);

        const response = await query;
        if (!valid()) return { ok: false, reason: "CANCELLED" };
        if (response.error)
          return {
            ok: false,
            reason: mapRemoteError(response.error, response.status),
          };
        const rows: unknown = response.data;
        if (!Array.isArray(rows) || rows.length > LESSON_BATCH_SIZE)
          return { ok: false, reason: "INTERNAL_ERROR" };
        for (const row of rows) {
          if (
            !isJsonRecord(row) ||
            !isContentId(row.lesson_id) ||
            !isLessonStatus(row.status) ||
            result.has(row.lesson_id)
          )
            return { ok: false, reason: "INTERNAL_ERROR" };
          result.set(row.lesson_id, row.status);
          after = row.lesson_id;
        }
        if (!ids && rows.length < LESSON_BATCH_SIZE) break;
      }
      return { ok: true, value: Object.fromEntries(result) };
    },

    async openLesson({ lessonId, operationId }) {
      if (!isCurrent()) return { ok: false, reason: "CANCELLED" };
      if (!isContentId(lessonId) || !isOperationId(operationId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      const response = await api.rpc("open_lesson", {
        p_lesson_id: lessonId,
        p_operation_id: operationId,
      });
      if (!isCurrent()) return { ok: false, reason: "CANCELLED" };
      if (response.error)
        return {
          ok: false,
          reason: mapRemoteError(response.error, response.status),
        };
      const parsed = parseLessonMutation(response.data);
      if (
        !parsed ||
        (parsed.status === "ALREADY_PROCESSED"
          ? parsed.operationId !== operationId
          : parsed.lessonId !== lessonId)
      )
        return { ok: false, reason: "INTERNAL_ERROR" };
      return { ok: true, value: parsed };
    },
  };
}
