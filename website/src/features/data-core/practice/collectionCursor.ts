import type {
  ArtifactSummary,
  ArtifactType,
  Bookmark,
  Page,
  PageInput,
  TargetType,
} from "../dataContracts.ts";
import {
  isContentId,
  isOperationId,
  isUtcTimestamp,
} from "../learning/lessonContract.ts";
import { isArtifactType, isTargetType } from "./practiceContract.ts";

export type BookmarkList = PageInput & { targetType?: TargetType };
export type ArtifactList = PageInput & {
  practiceId?: string;
  artifactType?: ArtifactType;
};
type BookmarkKey = [string, TargetType, string];
type ArtifactKey = [string, string];
type Boundary<K> = { limit: number; after: K | null; scope: string };

function encode(scope: string, keys: string[]) {
  const bytes = new TextEncoder().encode(JSON.stringify([1, scope, ...keys]));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

function decode(cursor: string, scope: string): unknown[] | undefined {
  if (cursor.length > 2048 || !/^[a-zA-Z0-9_-]+$/.test(cursor))
    return undefined;
  try {
    const bytes = Uint8Array.from(
      atob(cursor.replaceAll("-", "+").replaceAll("_", "/")),
      (c) => c.charCodeAt(0),
    );
    const data: unknown = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
    if (!Array.isArray(data) || data[0] !== 1 || data[1] !== scope)
      return undefined;
    return data.slice(2);
  } catch {
    return undefined;
  }
}

function limit(input?: number) {
  const n = input ?? 20;
  return Number.isInteger(n) && n >= 1 && n <= 100 ? n : undefined;
}

export function bookmarkBoundary(
  input: BookmarkList = {},
): Boundary<BookmarkKey> | undefined {
  if (input.targetType !== undefined && !isTargetType(input.targetType))
    return undefined;
  const n = limit(input.limit);
  if (n === undefined) return undefined;
  const scope = JSON.stringify(["bookmarks", input.targetType ?? null]);
  if (input.cursor === undefined) return { limit: n, after: null, scope };
  const keys = decode(input.cursor, scope);
  if (
    !keys ||
    keys.length !== 3 ||
    !isUtcTimestamp(keys[0]) ||
    !isTargetType(keys[1]) ||
    !isContentId(keys[2]) ||
    (input.targetType !== undefined && input.targetType !== keys[1])
  )
    return undefined;
  return { limit: n, after: [keys[0], keys[1], keys[2]], scope };
}

export function artifactBoundary(
  input: ArtifactList = {},
  ownerScope: readonly string[] = [],
): Boundary<ArtifactKey> | undefined {
  if (input.artifactType !== undefined && !isArtifactType(input.artifactType))
    return undefined;
  if (input.practiceId !== undefined && !isContentId(input.practiceId))
    return undefined;
  const n = limit(input.limit);
  if (n === undefined) return undefined;
  const scope = JSON.stringify([
    "artifacts",
    ...ownerScope,
    input.practiceId ?? null,
    input.artifactType ?? null,
  ]);
  if (input.cursor === undefined) return { limit: n, after: null, scope };
  const keys = decode(input.cursor, scope);
  if (
    !keys ||
    keys.length !== 2 ||
    !isUtcTimestamp(keys[0]) ||
    !isOperationId(keys[1])
  )
    return undefined;
  return { limit: n, after: [keys[0], keys[1]], scope };
}

function page<T, K extends string[]>(
  boundary: Boundary<K>,
  rows: T[],
  key: (last: T) => K,
): Page<T> {
  const items = rows.slice(0, boundary.limit);
  const last = items.at(-1);
  return {
    items,
    nextCursor:
      rows.length > boundary.limit && last !== undefined
        ? encode(boundary.scope, key(last))
        : null,
  };
}

export function bookmarkPage(
  boundary: Boundary<BookmarkKey>,
  rows: Bookmark[],
) {
  return page(boundary, rows, (last) => [
    last.createdAt,
    last.targetType,
    last.targetId,
  ]);
}

export function artifactPage(
  boundary: Boundary<ArtifactKey>,
  rows: ArtifactSummary[],
) {
  return page(boundary, rows, (last) => [last.updatedAt, last.id]);
}

// Filter expressions use known column names only. Quote every key before the
// SDK encodes the expression as a query parameter.
function quote(value: string) {
  return '"' + value.replaceAll("\\", "\\\\").replaceAll('"', '\\"') + '"';
}

export function bookmarkFilter([time, type, id]: BookmarkKey) {
  const t = quote(time),
    k = quote(type),
    v = quote(id);
  return `created_at.lt.${t},and(created_at.eq.${t},target_type.lt.${k}),and(created_at.eq.${t},target_type.eq.${k},target_id.lt.${v})`;
}

export function artifactFilter([time, id]: ArtifactKey) {
  const t = quote(time),
    v = quote(id);
  return `updated_at.lt.${t},and(updated_at.eq.${t},id.lt.${v})`;
}
