import type { JsonObject } from "../../../../../src/features/data-core/dataContracts.ts";
import type { DataResult } from "../../../../../src/features/data-core/dataErrors.ts";
import { mapStorageError } from "../../../../../src/features/data-core/dataErrors.ts";
import {
  isContentId,
  isJsonRecord,
  isLessonStatus,
  isUtcTimestamp,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import { parsePracticeProgress } from "../../../../../src/features/data-core/practice/practiceContract.ts";
import {
  assertAccountFence,
  StaleAccountDataError,
  type AccountDataFence,
} from "./pendingStore.ts";
import type { CacheFamily } from "./syncInvalidation.ts";

export type CacheResource =
  | { family: "bootstrap" | "lesson-status-map" | "progress-summary" }
  | { family: "phase-progress"; phaseId: string }
  | { family: "question-progress"; questionIds: readonly string[] }
  | { family: "practice-progress"; practiceIds: readonly string[] };

export const ACCOUNT_CACHE_BYTES = 4 * 1024 * 1024;
const CACHE_MAX_AGE = 24 * 60 * 60_000;
const CACHE_VERSION = 1;
const FRESH_FOR: Record<CacheFamily, number> = {
  bootstrap: 120_000,
  "lesson-status-map": 300_000,
  "progress-summary": 300_000,
  "phase-progress": 120_000,
  "question-progress": 60_000,
  "practice-progress": 120_000,
};

export function cachePolicy(resource: CacheResource) {
  let key = resource.family + ":v" + CACHE_VERSION;
  if (resource.family === "phase-progress") {
    if (!isContentId(resource.phaseId)) return undefined;
    key += ":" + JSON.stringify(resource.phaseId);
  } else if (
    resource.family === "question-progress" ||
    resource.family === "practice-progress"
  ) {
    const ids =
      resource.family === "question-progress"
        ? resource.questionIds
        : resource.practiceIds;
    if (ids.length > 200 || !ids.every(isContentId)) return undefined;
    key += ":" + JSON.stringify([...new Set(ids)].sort());
  }
  return { cacheKey: key, staleAfterMs: FRESH_FOR[resource.family] };
}

function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function percentage(value: unknown): value is number | null {
  return (
    value === null ||
    (typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 100)
  );
}

function lessonMap(value: unknown): JsonObject | undefined {
  if (!isJsonRecord(value)) return undefined;
  const valid: [string, string][] = [];
  for (const [id, status] of Object.entries(value)) {
    if (!isContentId(id) || !isLessonStatus(status)) return undefined;
    valid.push([id, status]);
  }
  return Object.fromEntries(valid);
}

function summary(value: unknown) {
  if (!isJsonRecord(value)) return undefined;
  const {
    completedLessons,
    answeredQuestions,
    completedPractices,
    correctAnswers,
    totalAnswers,
  } = value;
  if (
    !count(completedLessons) ||
    !count(answeredQuestions) ||
    !count(completedPractices) ||
    !count(correctAnswers) ||
    !count(totalAnswers) ||
    correctAnswers > totalAnswers
  )
    return undefined;
  return {
    completedLessons,
    answeredQuestions,
    completedPractices,
    correctAnswers,
    totalAnswers,
  };
}

function progressSummary(value: unknown): JsonObject | undefined {
  const base = summary(value);
  if (!base || !isJsonRecord(value)) return undefined;
  const {
    publishedLessons,
    publishedQuestions,
    publishedPractices,
    latestCorrectQuestions,
    quizSubmissions,
    practiceSubmissions,
    learnPercentage,
    reviewCoveragePercentage,
    practicePercentage,
    currentAccuracyPercentage,
    attemptAccuracyPercentage,
  } = value;
  if (
    !count(publishedLessons) ||
    !count(publishedQuestions) ||
    !count(publishedPractices) ||
    !count(latestCorrectQuestions) ||
    latestCorrectQuestions > base.answeredQuestions ||
    !(quizSubmissions === null || count(quizSubmissions)) ||
    !(practiceSubmissions === null || count(practiceSubmissions)) ||
    !percentage(learnPercentage) ||
    !percentage(reviewCoveragePercentage) ||
    !percentage(practicePercentage) ||
    !percentage(currentAccuracyPercentage) ||
    !percentage(attemptAccuracyPercentage)
  )
    return undefined;
  return {
    ...base,
    publishedLessons,
    publishedQuestions,
    publishedPractices,
    latestCorrectQuestions,
    quizSubmissions,
    practiceSubmissions,
    learnPercentage,
    reviewCoveragePercentage,
    practicePercentage,
    currentAccuracyPercentage,
    attemptAccuracyPercentage,
  };
}

function questionProgress(value: unknown) {
  if (!isJsonRecord(value)) return undefined;
  const {
    questionId,
    lastQuestionVersion,
    lastResult,
    attemptCount,
    correctCount,
    incorrectCount,
    firstAnsweredAt,
    lastAnsweredAt,
    updatedAt,
  } = value;
  if (
    !isContentId(questionId) ||
    !isContentId(lastQuestionVersion) ||
    (lastResult !== "CORRECT" && lastResult !== "INCORRECT") ||
    !count(attemptCount) ||
    !count(correctCount) ||
    !count(incorrectCount) ||
    attemptCount === 0 ||
    attemptCount !== correctCount + incorrectCount ||
    (lastResult === "CORRECT" ? correctCount === 0 : incorrectCount === 0) ||
    !isUtcTimestamp(firstAnsweredAt) ||
    !isUtcTimestamp(lastAnsweredAt) ||
    !isUtcTimestamp(updatedAt) ||
    Date.parse(firstAnsweredAt) > Date.parse(lastAnsweredAt) ||
    Date.parse(lastAnsweredAt) > Date.parse(updatedAt)
  )
    return undefined;
  return {
    questionId,
    lastQuestionVersion,
    lastResult,
    attemptCount,
    correctCount,
    incorrectCount,
    firstAnsweredAt,
    lastAnsweredAt,
    updatedAt,
  };
}

function scopedItems(
  value: unknown,
  resource: Extract<
    CacheResource,
    { questionIds: unknown } | { practiceIds: unknown }
  >,
): JsonObject | undefined {
  if (!isJsonRecord(value) || !Array.isArray(value.items)) return undefined;
  const allowed = new Set(
    resource.family === "question-progress"
      ? resource.questionIds
      : resource.practiceIds,
  );
  if (value.items.length > allowed.size) return undefined;
  const items: JsonObject[] = [];
  for (const item of value.items) {
    if (resource.family === "question-progress") {
      const record = questionProgress(item);
      if (!record || !allowed.delete(record.questionId)) return undefined;
      items.push(record);
    } else {
      const record = parsePracticeProgress(item);
      if (!record || !allowed.delete(record.practiceId)) return undefined;
      // Copy the DTO, not the SDK row (which may carry other fields).
      items.push({ ...record });
    }
  }
  return { items };
}

export function projectAccountCache(
  resource: CacheResource,
  value: unknown,
): JsonObject | undefined {
  switch (resource.family) {
    case "lesson-status-map":
      return lessonMap(value);
    case "progress-summary":
    case "phase-progress":
      return progressSummary(value);
    case "question-progress":
    case "practice-progress":
      return scopedItems(value, resource);
    case "bootstrap": {
      if (!isJsonRecord(value)) return undefined;
      const map = lessonMap(value.lessonStatusMap);
      const totals = summary(value.summary);
      const { lastAccessedLessonId, updatedAt } = value;
      if (
        !map ||
        !totals ||
        !(lastAccessedLessonId === null || isContentId(lastAccessedLessonId)) ||
        !isUtcTimestamp(updatedAt)
      )
        return undefined;
      return {
        lessonStatusMap: map,
        summary: totals,
        lastAccessedLessonId,
        updatedAt,
      };
    }
  }
}

export type CachedData = {
  value: JsonObject;
  updatedAt: number;
  stale: boolean;
};

function bytes(row: unknown) {
  return new TextEncoder().encode(JSON.stringify(row)).byteLength;
}

function safeCacheReason(error: unknown) {
  return error instanceof StaleAccountDataError
    ? "CANCELLED"
    : mapStorageError(error);
}

export function createAccountCache(
  db: UserDataDatabase,
  owner: AccountDataFence,
  clock = Date.now,
) {
  return {
    async invalidate(
      families: readonly CacheFamily[],
    ): Promise<DataResult<number>> {
      if (!owner.isCurrent()) return { ok: false, reason: "CANCELLED" };
      try {
        const count = await db.transaction(
          "rw",
          [db.metadata, db.accountCache],
          async () => {
            await assertAccountFence(db, owner);
            const rows = await db.accountCache
              .where("userId")
              .equals(owner.userId)
              .and((row) =>
                families.some(
                  (family) =>
                    row.cacheKey === family ||
                    row.cacheKey.startsWith(family + ":"),
                ),
              )
              .toArray();
            if (rows.length)
              await db.accountCache.bulkDelete(
                rows.map((row): [string, string] => [row.userId, row.cacheKey]),
              );
            return rows.length;
          },
        );
        return owner.isCurrent()
          ? { ok: true, value: count }
          : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return { ok: false, reason: safeCacheReason(error) };
      }
    },

    async read(
      resource: CacheResource,
    ): Promise<DataResult<CachedData | null>> {
      if (!owner.isCurrent()) return { ok: false, reason: "CANCELLED" };
      const policy = cachePolicy(resource);
      if (!policy) return { ok: false, reason: "VALIDATION_ERROR" };
      try {
        const outcome = await db.transaction(
          "r",
          [db.metadata, db.accountCache],
          async () => {
            await assertAccountFence(db, owner);
            const row = await db.accountCache.get([
              owner.userId,
              policy.cacheKey,
            ]);
            const now = clock();
            if (
              !row ||
              row.schemaVersion !== CACHE_VERSION ||
              !Number.isSafeInteger(row.updatedAt) ||
              row.updatedAt > now ||
              row.expiresAt !== row.updatedAt + CACHE_MAX_AGE ||
              row.expiresAt <= now
            )
              return null;
            const value = projectAccountCache(resource, row.data);
            return value
              ? {
                  value,
                  updatedAt: row.updatedAt,
                  stale: now - row.updatedAt >= policy.staleAfterMs,
                }
              : null;
          },
        );
        return owner.isCurrent()
          ? { ok: true, value: outcome }
          : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return { ok: false, reason: safeCacheReason(error) };
      }
    },

    async save(
      resource: CacheResource,
      value: unknown,
      fetchedAt: number,
      stillValid: () => boolean,
    ): Promise<DataResult<boolean>> {
      if (!owner.isCurrent() || !stillValid())
        return { ok: false, reason: "CANCELLED" };
      const policy = cachePolicy(resource);
      const data = policy && projectAccountCache(resource, value);
      const now = clock();
      if (
        !policy ||
        !data ||
        !Number.isSafeInteger(fetchedAt) ||
        fetchedAt > now ||
        fetchedAt + CACHE_MAX_AGE <= now
      )
        return { ok: false, reason: "VALIDATION_ERROR" };

      const row = {
        userId: owner.userId,
        cacheKey: policy.cacheKey,
        data,
        schemaVersion: CACHE_VERSION,
        updatedAt: fetchedAt,
        expiresAt: fetchedAt + CACHE_MAX_AGE,
      };
      if (bytes(row) > ACCOUNT_CACHE_BYTES) return { ok: true, value: false };
      try {
        const saved = await db.transaction(
          "rw",
          [db.metadata, db.accountCache],
          async () => {
            await assertAccountFence(db, owner);
            if (!stillValid()) throw new StaleAccountDataError();
            const rows = await db.accountCache
              .where("userId")
              .equals(owner.userId)
              .toArray();
            const old = rows.find((item) => item.cacheKey === row.cacheKey);
            if (old && old.updatedAt > fetchedAt) return false;

            const expired = rows.filter(
              (item) =>
                item.expiresAt <= now || item.schemaVersion !== CACHE_VERSION,
            );
            const keep = rows
              .filter(
                (item) =>
                  item.cacheKey !== row.cacheKey &&
                  item.expiresAt > now &&
                  item.schemaVersion === CACHE_VERSION,
              )
              .sort((a, b) => a.updatedAt - b.updatedAt);
            let weight = keep.reduce(
              (sum, item) => sum + bytes(item),
              bytes(row),
            );
            const remove = expired.map((item): [string, string] => [
              item.userId,
              item.cacheKey,
            ]);
            for (const item of keep) {
              if (weight <= ACCOUNT_CACHE_BYTES) break;
              weight -= bytes(item);
              remove.push([item.userId, item.cacheKey]);
            }
            if (!stillValid()) throw new StaleAccountDataError();
            if (remove.length) await db.accountCache.bulkDelete(remove);
            await db.accountCache.put(row);
            return true;
          },
        );
        return owner.isCurrent() && stillValid()
          ? { ok: true, value: saved }
          : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return { ok: false, reason: safeCacheReason(error) };
      }
    },
  };
}
