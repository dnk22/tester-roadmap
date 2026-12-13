import type {
  ArtifactSummary,
  PracticeArtifact,
  SetBookmarkResult,
  TargetType,
} from "../../../../../src/features/data-core/dataContracts.ts";
import {
  isContentId,
  isOperationId,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import type { ArtifactRow, UserDataDatabase } from "../local/dataDatabase.ts";
import type { GuestDataOwner } from "../local/localOwner.ts";
import type {
  ArtifactsRepository,
  BookmarksRepository,
} from "../repositories.ts";
import {
  artifactBoundary,
  artifactPage,
  bookmarkBoundary,
  bookmarkPage,
} from "../../../../../src/features/data-core/practice/collectionCursor.ts";
import {
  iso,
  localPracticeAccess,
  LocalPracticeError,
} from "./localMutation.ts";
import {
  isTargetType,
  normalizeArtifact,
} from "../../../../../src/features/data-core/practice/practiceContract.ts";

function asArtifact(row: ArtifactRow): PracticeArtifact {
  return {
    ...row,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
  };
}

function asSummary({
  content: _content,
  ...row
}: ArtifactRow): ArtifactSummary {
  return {
    ...row,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
  };
}

export function createLocalBookmarksRepository(
  db: UserDataDatabase,
  owner: GuestDataOwner,
  knownTarget: (type: TargetType, id: string) => boolean,
  now = Date.now,
): BookmarksRepository {
  const access = localPracticeAccess(db, owner, now);
  return {
    async setBookmark({ operationId, targetType, targetId, bookmarked }) {
      if (
        !isOperationId(operationId) ||
        !isTargetType(targetType) ||
        !isContentId(targetId) ||
        typeof bookmarked !== "boolean"
      )
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.mutate<SetBookmarkResult>(
        {
          id: operationId,
          kind: "SET_BOOKMARK",
          payload: [targetType, targetId, bookmarked],
          stores: ["guestBookmarks"],
        },
        async (at) => {
          const key: [TargetType, string] = [targetType, targetId];
          if (!bookmarked) {
            await db.guestBookmarks.delete(key);
            return {
              value: { targetType, targetId, bookmarked, createdAt: null },
            };
          }
          const previous = await db.guestBookmarks.get(key);
          if (!previous && !knownTarget(targetType, targetId))
            throw new LocalPracticeError("CONTENT_NOT_FOUND");
          if (!previous)
            await db.guestBookmarks.add({
              targetType,
              targetId,
              createdAt: at,
            });
          return {
            value: {
              targetType,
              targetId,
              bookmarked,
              createdAt: iso(previous?.createdAt ?? at),
            },
          };
        },
      );
    },

    async getBookmarks(input, options) {
      const boundary = bookmarkBoundary(input);
      if (!boundary) return { ok: false, reason: "VALIDATION_ERROR" };
      return access.read("guestBookmarks", options?.signal, async () => {
        const { after } = boundary;
        const index = "[createdAt+targetType+targetId]";
        const items = after
          ? db.guestBookmarks
              .where(index)
              .below([Date.parse(after[0]), after[1], after[2]])
              .reverse()
          : db.guestBookmarks.orderBy(index).reverse();
        if (input?.targetType)
          items.and((row) => row.targetType === input.targetType);
        const rows = await items.limit(boundary.limit + 1).toArray();
        return bookmarkPage(
          boundary,
          rows.map((row) => ({ ...row, createdAt: iso(row.createdAt) })),
        );
      });
    },
  };
}

export function createLocalArtifactsRepository(
  db: UserDataDatabase,
  owner: GuestDataOwner,
  knownPractice: (id: string) => boolean,
  now = Date.now,
): ArtifactsRepository {
  const access = localPracticeAccess(db, owner, now);
  return {
    async getArtifacts(input, options) {
      const boundary = artifactBoundary(input);
      if (!boundary) return { ok: false, reason: "VALIDATION_ERROR" };
      return access.read("guestArtifacts", options?.signal, async () => {
        const { after } = boundary;
        const index = "[updatedAt+id]";
        const items = after
          ? db.guestArtifacts
              .where(index)
              .below([Date.parse(after[0]), after[1]])
              .reverse()
          : db.guestArtifacts.orderBy(index).reverse();
        if (input?.practiceId)
          items.and((row) => row.practiceId === input.practiceId);
        if (input?.artifactType)
          items.and((row) => row.artifactType === input.artifactType);
        return artifactPage(
          boundary,
          (await items.limit(boundary.limit + 1).toArray()).map(asSummary),
        );
      });
    },

    async getArtifactDetail(artifactId) {
      if (!isOperationId(artifactId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.read("guestArtifacts", undefined, async () => {
        const row = await db.guestArtifacts.get(artifactId);
        if (!row) throw new LocalPracticeError("NOT_FOUND");
        return asArtifact(row);
      });
    },

    async saveArtifact(request) {
      const input = normalizeArtifact(request);
      if (!input) return { ok: false, reason: "VALIDATION_ERROR" };
      const {
        operationId,
        artifactId,
        practiceId,
        artifactType,
        title,
        content,
        schemaVersion,
      } = input;
      return access.mutate(
        {
          id: operationId,
          kind: "SAVE_ARTIFACT",
          stores: ["guestArtifacts"],
          payload: [
            artifactId,
            practiceId,
            artifactType,
            title,
            content,
            schemaVersion,
          ],
        },
        async (at) => {
          const old = await db.guestArtifacts.get(artifactId);
          if (
            old &&
            (old.practiceId !== practiceId || old.artifactType !== artifactType)
          )
            throw new LocalPracticeError("VALIDATION_ERROR");
          if (!old && !knownPractice(practiceId))
            throw new LocalPracticeError("CONTENT_NOT_FOUND");
          const row: ArtifactRow = {
            id: artifactId,
            practiceId,
            artifactType,
            title,
            content,
            schemaVersion,
            createdAt: old?.createdAt ?? at,
            updatedAt: Math.max(old?.updatedAt ?? at, at),
          };
          await db.guestArtifacts.put(row);
          return { value: asArtifact(row), reference: artifactId };
        },
      );
    },

    async deleteArtifact({ artifactId, operationId }) {
      if (!isOperationId(artifactId) || !isOperationId(operationId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.mutate(
        {
          id: operationId,
          kind: "DELETE_ARTIFACT",
          stores: ["guestArtifacts"],
          payload: [artifactId],
        },
        async () => {
          const exists = await db.guestArtifacts.get(artifactId);
          if (exists) await db.guestArtifacts.delete(artifactId);
          return {
            value: { artifactId, deleted: exists !== undefined },
            reference: artifactId,
          };
        },
      );
    },
  };
}
