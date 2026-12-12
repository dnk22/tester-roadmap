import type { Page, PageInput } from "../dataContracts.ts";
import { isOperationId, isUtcTimestamp } from "../learning/lessonContract.ts";

export type AttemptKey = [submittedAt: string, id: string];
export type AttemptBoundary = {
  fingerprint: string;
  limit: number;
  after: AttemptKey | null;
};
const MAX_PAGE = 100;
const DEFAULT_PAGE = 20;

export function attemptBoundary(
  mode: "account" | "guest",
  kind: "quiz" | "practice",
  filters: readonly (string | null)[],
  input: PageInput,
): AttemptBoundary | undefined {
  const limit = input.limit ?? DEFAULT_PAGE;
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE)
    return undefined;
  const fingerprint = JSON.stringify([mode, kind, ...filters]);
  if (input.cursor === undefined) return { fingerprint, limit, after: null };
  if (input.cursor.length > 2048 || !/^[A-Za-z0-9_-]+$/.test(input.cursor))
    return undefined;
  try {
    const bytes = Uint8Array.from(
      atob(input.cursor.replaceAll("-", "+").replaceAll("_", "/")),
      (c) => c.charCodeAt(0),
    );
    const tuple: unknown = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
    if (
      !Array.isArray(tuple) ||
      tuple.length !== 4 ||
      tuple[0] !== 1 ||
      tuple[1] !== fingerprint ||
      !isUtcTimestamp(tuple[2]) ||
      !isOperationId(tuple[3])
    )
      return undefined;
    return { fingerprint, limit, after: [tuple[2], tuple[3]] };
  } catch {
    return undefined;
  }
}

export function attemptPage<T extends { submittedAt: string; id: string }>(
  boundary: AttemptBoundary,
  rows: T[],
): Page<T> {
  const items = rows.slice(0, boundary.limit);
  const last = items.at(-1);
  if (!last || rows.length <= boundary.limit)
    return { items, nextCursor: null };
  const bytes = new TextEncoder().encode(
    JSON.stringify([1, boundary.fingerprint, last.submittedAt, last.id]),
  );
  const nextCursor = btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  return { items, nextCursor };
}

export function attemptFilter([time, id]: AttemptKey) {
  // The cursor parser guarantees canonical timestamp and UUID grammar.
  // Quoted timestamp retains the provider's precision (including micros).
  return `submitted_at.lt."${time}",and(submitted_at.eq."${time}",id.lt."${id}")`;
}
