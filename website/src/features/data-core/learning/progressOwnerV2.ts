import type { SupabaseClient } from "@supabase/supabase-js";
import type Dexie from "dexie";
import { z } from "astro/zod";
import type { QuizScope } from "../../quiz/core/quizSchemas.ts";
import { createQuestionBankProvider } from "../../quiz/provider/questionBankProvider.ts";
import { readCompleteQuestionBank } from "../../quiz/provider/readCompleteQuestionBank.ts";
import { createContentFreshnessV2 } from "../contentFreshnessV2.ts";
import { createTargetContentStateRpc } from "../contentRegistryStateV2.ts";
import type { JsonObject } from "../dataContracts.ts";
import { guestQuizRowSchema } from "../history/historyV2.ts";
import { ObsoleteDataOwnerError } from "../local/obsoleteDataOwner.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  dailyActivityRowV2Schema,
  lessonRowV2Schema,
  moduleQuizPassRowSchema,
  practiceProgressRowV2Schema,
  questionRowV2Schema,
} from "../local/recordsV2.ts";
import type { BrowserRuntimeCatalog } from "../runtimeCatalogV2.ts";
import {
  ACCOUNT_CACHE_TTL,
  decodeTargetCacheKey,
  shouldInvalidateTargetKey,
  targetCacheEvictions,
  targetCacheKey,
  validTargetCacheRead,
  type TargetCacheRow,
} from "../sync/cacheV2.ts";
import {
  DEFAULT_DATA_REQUEST_TIMEOUT_MS,
  withDataRequestDeadline,
} from "../sync/requestDeadlineV2.ts";
import { targetReadEpoch } from "../sync/readEpochV2.ts";
import { bootstrapSchema, createTargetProgressRpc } from "./progressRpcV2.ts";
import {
  aggregateGuestProgressV2,
  type ProgressSummaryV2,
} from "./progressV2.ts";

export type OwnerProgressView = {
  lessonStatusMap: Readonly<Record<string, "IN_PROGRESS" | "COMPLETED">>;
  lastAccessedLessonId: string | null;
  summary: Omit<ProgressSummaryV2, "quiz"> &
    Partial<Pick<ProgressSummaryV2, "quiz">>;
  cached?: true;
};
const globalScope: QuizScope = { scopeType: "GLOBAL", scopeId: "global" };
const guestTables = [
  "guestLessonProgress",
  "guestQuestionProgress",
  "guestPracticeProgress",
  "guestModuleQuizPasses",
  "guestQuizAttempts",
  "guestActivityDaily",
];

export function createOwnerProgress(input: {
  db: Dexie;
  client?: SupabaseClient;
  fence: TargetOwnerFence;
  content: BrowserRuntimeCatalog;
}) {
  const { db, client, fence, content } = input;
  const expectation = content.expectation;
  const callState = client && createTargetContentStateRpc(client);
  const freshness =
    callState &&
    createContentFreshnessV2(expectation, (signal) =>
      withDataRequestDeadline(
        callState,
        DEFAULT_DATA_REQUEST_TIMEOUT_MS,
        signal,
      ),
    );
  const bank = client && createQuestionBankProvider(client, expectation);
  const rpc =
    client && createTargetProgressRpc(client, expectation, fence.isCurrent);
  const uid = fence.ownerKey.startsWith("account:")
    ? fence.ownerKey.slice(8)
    : null;
  let revision = 0;
  let lastBank: string | undefined;
  let guestFacts:
    { revision: string; versions: Map<string, number> } | undefined;
  let active = true;
  const current = (issued: number) =>
    active && issued === revision && fence.isCurrent();

  const publishedLessonIds = new Set(content.lessons.map(({ id }) => id));
  const publishedPracticeIds = content.practices.map(({ id }) => id);
  const modules = content.taxonomy.modules.map(({ id }) => ({
    moduleId: id,
    lessonIds: content.lessons
      .filter(({ moduleId }) => moduleId === id)
      .map(({ id }) => id),
    assessmentVersion:
      content.assessments.find(
        (a) => a.purpose === "MODULE_QUIZ" && a.moduleId === id,
      )?.version ?? null,
  }));
  async function questionVersions(
    issued: number,
    refresh: "bootstrap" | "focus" | "reconnect",
  ) {
    if (!bank || !freshness || !navigator.onLine) return undefined;
    const state = await freshness.refresh(refresh);
    if (!state.ok || !current(issued)) return undefined;
    const expected = state.value.state.questionBankRevision;
    if (guestFacts?.revision === expected) return guestFacts.versions;
    const results = await withDataRequestDeadline(
      (signal) =>
        readCompleteQuestionBank(
          globalScope,
          async (scope, cursor, abort) => {
            const page = await bank.getPage(scope, cursor, 100, abort);
            return page.ok && page.value.questionBankRevision !== expected
              ? { ok: false, reason: "CONTENT_VERSION_MISMATCH" }
              : page;
          },
          (question) => [question.id, question.version] as const,
          signal,
        ),
      DEFAULT_DATA_REQUEST_TIMEOUT_MS,
    );
    if (!results.ok || !current(issued)) return undefined;
    const versions = new Map(results.value);
    guestFacts = { revision: expected, versions };
    return versions;
  }

  async function guest(
    issued: number,
    trigger: "bootstrap" | "focus" | "reconnect",
  ) {
    const versions = await questionVersions(issued, trigger);
    if (!current(issued)) return undefined;
    return db.transaction("r", ["metadata", ...guestTables], async (tx) => {
      await assertTargetOwner(tx, fence);
      const raw = await Promise.all(
        guestTables.map((name) => tx.table(name).toArray()),
      );
      const lessons = z
        .array(lessonRowV2Schema)
        .parse(raw[0])
        .filter(({ lessonId }) => publishedLessonIds.has(lessonId));
      const questions = z.array(questionRowV2Schema).parse(raw[1]);
      const practices = z.array(practiceProgressRowV2Schema).parse(raw[2]);
      const passes = new Map<string, number[]>();
      for (const row of z.array(moduleQuizPassRowSchema).parse(raw[3])) {
        const bucket = passes.get(row.moduleId) ?? [];
        if (!passes.has(row.moduleId)) passes.set(row.moduleId, bucket);
        bucket.push(row.assessmentVersion);
      }
      const began = new Set(
        z
          .array(guestQuizRowSchema)
          .parse(raw[4])
          .filter(({ purpose }) => purpose === "MODULE_QUIZ")
          .map(({ scopeId }) => scopeId),
      );
      const total = z
        .array(dailyActivityRowV2Schema)
        .parse(raw[5])
        .reduce(
          (a, row) => ({
            quizSubmissions: a.quizSubmissions + row.quizSubmissions,
            practiceSubmissions:
              a.practiceSubmissions + row.practiceSubmissions,
          }),
          { quizSubmissions: 0, practiceSubmissions: 0 },
        );
      const lessonStatusMap = Object.fromEntries(
        lessons.map(({ lessonId, status }) => [lessonId, status]),
      );
      const aggregate = aggregateGuestProgressV2(
        {
          scope: globalScope,
          lessonIds: [...publishedLessonIds],
          modules,
          practiceIds: publishedPracticeIds,
          questionVersions: versions,
        },
        {
          lessons: new Map(Object.entries(lessonStatusMap)),
          questions: new Map(questions.map((row) => [row.questionId, row])),
          practices: new Map(
            practices.map(({ practiceId, completionStatus }) => [
              practiceId,
              completionStatus,
            ]),
          ),
          passes,
          retainedDesignatedModules: began,
          totalActivity: total,
        },
      );
      await assertTargetOwner(tx, fence);
      if (!aggregate || !current(issued)) return undefined;
      const latest = lessons.toSorted(
        (a, b) =>
          b.lastAccessedAt - a.lastAccessedAt ||
          (a.lessonId < b.lessonId ? -1 : a.lessonId > b.lessonId ? 1 : 0),
      )[0];
      return {
        lessonStatusMap,
        lastAccessedLessonId: latest?.lessonId ?? null,
        summary:
          aggregate.kind === "COMPLETE" ? aggregate.summary : aggregate.partial,
      } satisfies OwnerProgressView;
    });
  }

  const cacheStores = ["metadata", "accountCache"];
  function cacheKey(bankRevision: string) {
    return (
      uid &&
      targetCacheKey({
        userId: uid,
        generation: fence.generation,
        family: "bootstrap",
        scope: globalScope,
        contentDigest: expectation.contentDigest,
        bankRevision,
      })
    );
  }
  async function cached(bankRevision: string | undefined, issued: number) {
    if (!uid || !current(issued)) return undefined;
    return db.transaction("r", cacheStores, async (tx) => {
      await assertTargetOwner(tx, fence);
      const table = tx.table<TargetCacheRow, [string, string]>("accountCache");
      const exact = bankRevision && cacheKey(bankRevision);
      const rows = exact
        ? [await table.get([uid, exact.cacheKey])]
        : (await table.where("userId").equals(uid).toArray()).toSorted(
            (a, b) => b.updatedAt - a.updatedAt,
          );
      for (const row of rows) {
        const key = row && decodeTargetCacheKey(row.cacheKey);
        if (
          !row ||
          !key ||
          key.queryKey[2] !== fence.generation ||
          key.queryKey[4] !== "bootstrap" ||
          key.queryKey[5] !== "GLOBAL" ||
          key.queryKey[7] !== expectation.contentDigest ||
          !validTargetCacheRead(row, key, Date.now())
        )
          continue;
        const parsed = bootstrapSchema.safeParse(row.data);
        if (parsed.success && current(issued))
          return { ...parsed.data, cached: true as const };
      }
      return undefined;
    });
  }
  async function account(
    issued: number,
    trigger: "bootstrap" | "focus" | "reconnect",
  ) {
    if (!uid || !freshness || !rpc) return undefined;
    if (!navigator.onLine) return cached(lastBank, issued);
    const state = await freshness.refresh(trigger);
    if (!state.ok) {
      if (
        state.reason === "CONTENT_NOT_READY" ||
        state.reason === "CONTENT_VERSION_MISMATCH"
      )
        lastBank = undefined;
      return lastBank && state.reason === "NETWORK_ERROR"
        ? cached(lastBank, issued)
        : undefined;
    }
    const bankRevision = state.value.state.questionBankRevision;
    if (!current(issued)) return undefined;
    const changed = lastBank !== undefined && lastBank !== bankRevision;
    lastBank = bankRevision;
    if (changed || state.value.invalidate) {
      await db.transaction("rw", cacheStores, async (tx) => {
        await assertTargetOwner(tx, fence);
        const table = tx.table<TargetCacheRow, [string, string]>(
          "accountCache",
        );
        const owned = await table.where("userId").equals(uid).toArray();
        const remove = owned.filter(({ cacheKey }) => {
          const key = decodeTargetCacheKey(cacheKey);
          return (
            key &&
            key.queryKey[2] === fence.generation &&
            key.queryKey[8] !== bankRevision &&
            shouldInvalidateTargetKey(key, "bank", [])
          );
        });
        if (remove.length)
          await table.bulkDelete(remove.map(({ cacheKey }) => [uid, cacheKey]));
      });
    }
    const epoch = await db.transaction("r", "metadata", async (tx) => {
      await assertTargetOwner(tx, fence);
      return targetReadEpoch(tx);
    });
    const result = await withDataRequestDeadline(
      rpc.bootstrap,
      DEFAULT_DATA_REQUEST_TIMEOUT_MS,
    );
    if (!current(issued)) return undefined;
    if (!result.ok)
      return result.reason === "NETWORK_ERROR"
        ? cached(bankRevision, issued)
        : undefined;
    // The bootstrap shape is unchanged by bank-only publications; bracket
    // with the two real state reads before assigning the result a cache key.
    const after = await freshness.refresh(trigger);
    if (
      !after.ok ||
      after.value.state.questionBankRevision !== bankRevision ||
      !current(issued)
    )
      return undefined;
    const key = cacheKey(bankRevision);
    if (key)
      await db.transaction("rw", cacheStores, async (tx) => {
        await assertTargetOwner(tx, fence);
        if (!current(issued) || (await targetReadEpoch(tx)) !== epoch)
          throw new ObsoleteDataOwnerError();
        const table = tx.table<TargetCacheRow, [string, string]>(
          "accountCache",
        );
        const now = Date.now();
        await table.put({
          userId: uid,
          cacheKey: key.cacheKey,
          schemaVersion: 2,
          data: result.value as unknown as JsonObject,
          updatedAt: now,
          expiresAt: now + ACCOUNT_CACHE_TTL,
        });
        const evict = targetCacheEvictions(
          await table.where("userId").equals(uid).toArray(),
          uid,
          now,
        );
        if (evict.length)
          await table.bulkDelete(evict.map((cacheKey) => [uid, cacheKey]));
        if (!current(issued)) throw new ObsoleteDataOwnerError();
      });
    return current(issued) ? result.value : undefined;
  }

  return {
    async load(
      trigger: "bootstrap" | "focus" | "reconnect" = "bootstrap",
    ): Promise<OwnerProgressView | undefined> {
      const issued = ++revision;
      try {
        const view = uid
          ? await account(issued, trigger)
          : await guest(issued, trigger);
        if (!view || !current(issued)) return undefined;
        return {
          ...view,
          lastAccessedLessonId:
            view.lastAccessedLessonId &&
            publishedLessonIds.has(view.lastAccessedLessonId)
              ? view.lastAccessedLessonId
              : null,
          lessonStatusMap: Object.fromEntries(
            Object.entries(view.lessonStatusMap).filter(([id]) =>
              publishedLessonIds.has(id),
            ),
          ),
        };
      } catch {
        return undefined;
      }
    },
    cancelReads() {
      revision++;
    },
    dispose() {
      active = false;
      revision++;
      freshness?.reset();
    },
  };
}
