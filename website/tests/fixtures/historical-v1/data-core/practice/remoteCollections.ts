import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  ArtifactSummary,
  Bookmark,
  SetBookmarkResult,
} from "../../../../../src/features/data-core/dataContracts.ts";
import {
  isContentId,
  isJsonRecord,
  isOperationId,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import { mapRemoteError } from "../../../../../src/features/data-core/remoteErrors.ts";
import type {
  ArtifactsRepository,
  BookmarksRepository,
} from "../repositories.ts";
import {
  artifactBoundary,
  artifactFilter,
  artifactPage,
  bookmarkBoundary,
  bookmarkFilter,
  bookmarkPage,
} from "../../../../../src/features/data-core/practice/collectionCursor.ts";
import {
  isTargetType,
  normalizeArtifact,
  parseArtifact,
  parseArtifactSummary,
  parseBookmark,
} from "../../../../../src/features/data-core/practice/practiceContract.ts";
import { remotePracticeAccess } from "./remoteAccess.ts";

export function createRemoteBookmarksRepository(
  client: SupabaseClient,
  isCurrent: () => boolean,
): BookmarksRepository {
  const access = remotePracticeAccess(client, isCurrent);
  return {
    async setBookmark(input, options) {
      const { operationId, targetType, targetId, bookmarked } = input;
      if (
        !isOperationId(operationId) ||
        !isTargetType(targetType) ||
        !isContentId(targetId) ||
        typeof bookmarked !== "boolean"
      )
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.mutation<SetBookmarkResult>(
        "set_bookmark",
        operationId,
        {
          p_operation_id: operationId,
          p_target_type: targetType,
          p_target_id: targetId,
          p_bookmarked: bookmarked,
        },
        (value) => {
          if (
            !isJsonRecord(value) ||
            value.targetType !== targetType ||
            value.targetId !== targetId ||
            value.bookmarked !== bookmarked
          )
            return undefined;
          if (!bookmarked)
            return value.createdAt === null
              ? { targetType, targetId, bookmarked, createdAt: null }
              : undefined;
          const row = parseBookmark(value);
          return row ? { ...row, bookmarked } : undefined;
        },
        options?.signal,
      );
    },

    async getBookmarks(input, options) {
      const current = () => isCurrent() && !options?.signal?.aborted;
      if (!current()) return { ok: false, reason: "CANCELLED" };
      const boundary = bookmarkBoundary(input);
      if (!boundary) return { ok: false, reason: "VALIDATION_ERROR" };
      const query = access.api
        .from("bookmarks")
        .select("created_at,target_type,target_id")
        .order("created_at", { ascending: false })
        .order("target_type", { ascending: false })
        .order("target_id", { ascending: false })
        .limit(boundary.limit + 1);
      if (input?.targetType) query.eq("target_type", input.targetType);
      if (boundary.after) query.or(bookmarkFilter(boundary.after));
      if (options?.signal) query.abortSignal(options.signal);
      const response = await query;
      if (!current()) return { ok: false, reason: "CANCELLED" };
      if (response.error)
        return {
          ok: false,
          reason: mapRemoteError(response.error, response.status),
        };
      const rows: unknown = response.data;
      if (!Array.isArray(rows) || rows.length > boundary.limit + 1)
        return { ok: false, reason: "INTERNAL_ERROR" };
      const items: Bookmark[] = [];
      for (const row of rows) {
        const record = parseBookmark(row, true);
        if (
          !record ||
          (input?.targetType && record.targetType !== input.targetType)
        )
          return { ok: false, reason: "INTERNAL_ERROR" };
        items.push(record);
      }
      return { ok: true, value: bookmarkPage(boundary, items) };
    },
  };
}

export function createRemoteArtifactsRepository(
  client: SupabaseClient,
  isCurrent: () => boolean,
): ArtifactsRepository {
  const access = remotePracticeAccess(client, isCurrent);
  return {
    async getArtifacts(input, options) {
      const current = () => isCurrent() && !options?.signal?.aborted;
      if (!current()) return { ok: false, reason: "CANCELLED" };
      const boundary = artifactBoundary(input);
      if (!boundary) return { ok: false, reason: "VALIDATION_ERROR" };
      const query = access.api
        .from("practice_artifacts")
        .select(
          "id,practice_id,artifact_type,title,schema_version,created_at,updated_at",
        )
        .order("updated_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(boundary.limit + 1);
      if (input?.practiceId) query.eq("practice_id", input.practiceId);
      if (input?.artifactType) query.eq("artifact_type", input.artifactType);
      if (boundary.after) query.or(artifactFilter(boundary.after));
      if (options?.signal) query.abortSignal(options.signal);
      const response = await query;
      if (!current()) return { ok: false, reason: "CANCELLED" };
      if (response.error)
        return {
          ok: false,
          reason: mapRemoteError(response.error, response.status),
        };
      const rows: unknown = response.data;
      if (!Array.isArray(rows) || rows.length > boundary.limit + 1)
        return { ok: false, reason: "INTERNAL_ERROR" };
      const items: ArtifactSummary[] = [];
      for (const row of rows) {
        const record = parseArtifactSummary(row, true);
        if (
          !record ||
          (input?.practiceId && record.practiceId !== input.practiceId) ||
          (input?.artifactType && record.artifactType !== input.artifactType)
        )
          return { ok: false, reason: "INTERNAL_ERROR" };
        items.push(record);
      }
      return { ok: true, value: artifactPage(boundary, items) };
    },

    async getArtifactDetail(artifactId) {
      if (!isOperationId(artifactId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.read(
        "get_artifact_detail",
        { p_artifact_id: artifactId },
        (value) => {
          const out = parseArtifact(value);
          return out?.id === artifactId ? out : undefined;
        },
      );
    },

    async saveArtifact(request, options) {
      const parsed = normalizeArtifact(request);
      if (!parsed) return { ok: false, reason: "VALIDATION_ERROR" };
      return access.mutation(
        "save_artifact",
        parsed.operationId,
        {
          p_operation_id: parsed.operationId,
          p_artifact_id: parsed.artifactId,
          p_practice_id: parsed.practiceId,
          p_artifact_type: parsed.artifactType,
          p_title: parsed.title,
          p_content: parsed.content,
          p_schema_version: parsed.schemaVersion,
        },
        (value) => {
          const out = parseArtifact(value);
          return out?.id === parsed.artifactId &&
            out.practiceId === parsed.practiceId &&
            out.artifactType === parsed.artifactType
            ? out
            : undefined;
        },
        options?.signal,
      );
    },

    async deleteArtifact({ artifactId, operationId }, options) {
      if (!isOperationId(artifactId) || !isOperationId(operationId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.mutation(
        "delete_artifact",
        operationId,
        {
          p_operation_id: operationId,
          p_artifact_id: artifactId,
        },
        (value) =>
          isJsonRecord(value) &&
          value.artifactId === artifactId &&
          typeof value.deleted === "boolean"
            ? { artifactId, deleted: value.deleted }
            : undefined,
        options?.signal,
      );
    },
  };
}
