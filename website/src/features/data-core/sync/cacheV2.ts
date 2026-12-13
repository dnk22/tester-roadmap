import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import {
  quizScopeSchema,
  type QuizScope,
} from "../../quiz/core/quizSchemas.ts";
import type { JsonObject } from "../dataContracts.ts";
import { jsonBytes } from "../history/historyV2.ts";
import { isOperationId } from "../learning/lessonContract.ts";

const accountCacheFamilies = [
  "bootstrap",
  "lesson-status-map",
  "progress-summary",
  "domain-progress",
  "module-progress",
  "module-quiz-pass",
  "question-progress",
  "practice-progress",
] as const;
export type TargetCacheFamily = (typeof accountCacheFamilies)[number];
export const ACCOUNT_CACHE_TTL = 24 * 60 * 60 * 1000;
export const ACCOUNT_CACHE_BYTES = 4 * 1024 * 1024;
const bankDependent = new Set<TargetCacheFamily>([
  "bootstrap",
  "progress-summary",
  "domain-progress",
  "module-progress",
  "question-progress",
]);

export function targetCacheKey(input: {
  userId: string;
  generation: string;
  family: TargetCacheFamily;
  scope: QuizScope;
  contentDigest: string;
  bankRevision: string;
  assessmentVersion?: number;
}) {
  const {
    userId,
    generation,
    family,
    contentDigest,
    bankRevision,
    assessmentVersion,
  } = input;
  const scope = quizScopeSchema.safeParse(input.scope);
  if (
    !isOperationId(userId) ||
    !isOperationId(generation) ||
    !scope.success ||
    !accountCacheFamilies.includes(family) ||
    !/^[a-f0-9]{64}$/u.test(contentDigest) ||
    !/^(0|[1-9]\d*)$/u.test(bankRevision) ||
    (family === "module-quiz-pass" &&
      (scope.data.scopeType !== "MODULE" ||
        !semanticVersionSchema.safeParse(assessmentVersion).success)) ||
    (family !== "module-quiz-pass" && assessmentVersion !== undefined)
  )
    return undefined;
  const queryKey = [
    "account",
    userId,
    generation,
    2,
    family,
    scope.data.scopeType,
    scope.data.scopeId,
    contentDigest,
    bankDependent.has(family) ? bankRevision : null,
    assessmentVersion ?? null,
  ] as const;
  return { queryKey, cacheKey: JSON.stringify(queryKey) };
}

export function decodeTargetCacheKey(cacheKey: string) {
  try {
    const value: unknown = JSON.parse(cacheKey);
    if (
      !Array.isArray(value) ||
      value.length !== 10 ||
      value[0] !== "account" ||
      value[3] !== 2 ||
      typeof value[1] !== "string" ||
      typeof value[2] !== "string" ||
      typeof value[7] !== "string" ||
      (value[8] !== null && typeof value[8] !== "string") ||
      (value[9] !== null && typeof value[9] !== "number")
    )
      return undefined;
    const family = accountCacheFamilies.find((item) => item === value[4]);
    const scope = quizScopeSchema.safeParse({
      scopeType: value[5],
      scopeId: value[6],
    });
    if (!family || !scope.success) return undefined;
    const key = targetCacheKey({
      userId: value[1],
      generation: value[2],
      family,
      scope: scope.data,
      contentDigest: value[7],
      bankRevision: value[8] ?? "0",
      assessmentVersion: value[9] ?? undefined,
    });
    return key?.cacheKey === cacheKey ? key : undefined;
  } catch {
    return undefined;
  }
}

export type TargetCacheRow = {
  userId: string;
  cacheKey: string;
  data: JsonObject;
  schemaVersion: 2;
  updatedAt: number;
  expiresAt: number;
};

export function validTargetCacheRead(
  row: TargetCacheRow,
  key: NonNullable<ReturnType<typeof targetCacheKey>>,
  now: number,
) {
  return (
    row.userId === key.queryKey[1] &&
    row.cacheKey === key.cacheKey &&
    row.schemaVersion === 2 &&
    row.updatedAt <= now &&
    now < row.expiresAt &&
    row.expiresAt === row.updatedAt + ACCOUNT_CACHE_TTL
  );
}

export function targetCacheEvictions(
  rows: readonly TargetCacheRow[],
  userId: string,
  now: number,
) {
  const owned = rows.filter((row) => row.userId === userId);
  const evict = owned
    .filter((row) => row.expiresAt <= now)
    .map((row) => row.cacheKey);
  const retained = owned
    .filter((row) => row.expiresAt > now)
    .toSorted(
      (a, b) =>
        a.updatedAt - b.updatedAt ||
        (a.cacheKey < b.cacheKey ? -1 : a.cacheKey > b.cacheKey ? 1 : 0),
    );
  const sizes = retained.map(jsonBytes);
  let bytes = sizes.reduce((a, b) => a + b, 0);
  for (const [index, row] of retained.entries()) {
    if (bytes <= ACCOUNT_CACHE_BYTES) break;
    bytes -= sizes[index]!;
    evict.push(row.cacheKey);
  }
  return evict;
}

export function cacheRevisionCurrent(
  issued: { cacheKey: string; readRevision: number },
  current: typeof issued,
) {
  return (
    issued.cacheKey === current.cacheKey &&
    issued.readRevision === current.readRevision
  );
}

export const targetInvalidation = {
  lesson: [
    "bootstrap",
    "lesson-status-map",
    "progress-summary",
    "domain-progress",
    "module-progress",
  ],
  quiz: [
    "bootstrap",
    "lesson-status-map",
    "progress-summary",
    "domain-progress",
    "module-progress",
    "module-quiz-pass",
    "question-progress",
  ],
  practice: [
    "bootstrap",
    "progress-summary",
    "domain-progress",
    "module-progress",
    "practice-progress",
  ],
  bank: [...bankDependent],
} satisfies Record<string, readonly TargetCacheFamily[]>;

export function shouldInvalidateTargetKey(
  key: NonNullable<ReturnType<typeof targetCacheKey>>,
  event: keyof typeof targetInvalidation,
  affectedScopes: readonly QuizScope[],
) {
  const [, , , , family, scopeType, scopeId] = key.queryKey;
  const families: readonly TargetCacheFamily[] = targetInvalidation[event];
  return (
    families.includes(family) &&
    (event === "bank" ||
      scopeType === "GLOBAL" ||
      affectedScopes.some(
        (scope) => scope.scopeType === scopeType && scope.scopeId === scopeId,
      ))
  );
}
