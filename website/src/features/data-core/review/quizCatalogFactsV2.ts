import type { SupabaseClient } from "@supabase/supabase-js";
import type { Dexie } from "dexie";
import { z } from "astro/zod";
import type { ReadQuizFacts } from "../../quiz/catalog/catalogReader.ts";
import type { QuestionFacts } from "../../quiz/core/quizContracts.ts";
import { quizContentIdSchema } from "../../quiz/core/quizSchemas.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  isTargetOwnerKey,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  bookmarkRowV2Schema,
  questionRowV2Schema,
} from "../local/recordsV2.ts";
import { mapRemoteError } from "../remoteErrors.ts";

const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const canceled = { ok: false, reason: "CANCELLED" } as const;
const malformed = { ok: false, reason: "INTERNAL_ERROR" } as const;
const progressSchema = z.array(
  z.strictObject({
    question_id: quizContentIdSchema,
    last_result: z.enum(["CORRECT", "INCORRECT"]),
  }),
);
const bookmarksSchema = z.array(
  z.strictObject({ target_id: quizContentIdSchema }),
);
const idsValid = (ids: readonly string[]) =>
  new Set(ids).size === ids.length &&
  ids.every((id) => quizContentIdSchema.safeParse(id).success);
const exactSubset = (ids: readonly string[], batch: readonly string[]) =>
  new Set(ids).size === ids.length && ids.every((id) => batch.includes(id));

export function readGuestQuizCatalogFacts(
  db: Dexie,
  fence: TargetOwnerFence,
): ReadQuizFacts {
  return async (ids, signal) => {
    const current = () => !signal?.aborted && fence.isCurrent();
    if (!current()) return canceled;
    if (
      !isTargetOwnerKey(fence.ownerKey) ||
      !fence.ownerKey.startsWith("guest:") ||
      !idsValid(ids)
    )
      return invalid;
    try {
      const facts = await db.transaction(
        "r",
        ["metadata", "guestQuestionProgress", "guestBookmarks"],
        async (tx) => {
          await assertTargetOwner(tx, fence);
          const [progress, bookmarks] = await Promise.all([
            tx.table("guestQuestionProgress").bulkGet([...ids]),
            tx
              .table("guestBookmarks")
              .bulkGet(ids.map((id) => ["QUESTION", id])),
          ]);
          await assertTargetOwner(tx, fence);
          const result = new Map<string, QuestionFacts>();
          for (const [i, id] of ids.entries()) {
            const rawProgress = progress[i],
              rawBookmark = bookmarks[i];
            const row =
              rawProgress === undefined
                ? undefined
                : questionRowV2Schema.parse(rawProgress);
            const bookmark =
              rawBookmark === undefined
                ? undefined
                : bookmarkRowV2Schema.parse(rawBookmark);
            if (
              (row && row.questionId !== id) ||
              (bookmark &&
                (bookmark.targetType !== "QUESTION" ||
                  bookmark.targetId !== id))
            )
              return undefined;
            if (row || bookmark)
              result.set(id, {
                lastResult: row?.lastResult,
                bookmarked: Boolean(bookmark),
              });
          }
          return result;
        },
      );
      return !current()
        ? canceled
        : facts
          ? { ok: true, value: facts }
          : malformed;
    } catch (error) {
      return current()
        ? { ok: false, reason: learningStorageError(error) }
        : canceled;
    }
  };
}

export function readAccountQuizCatalogFacts(
  client: Pick<SupabaseClient, "schema">,
  fence: TargetOwnerFence,
  sessionOwner: () => string | null,
): ReadQuizFacts {
  const api = client.schema("api");
  const uid = fence.ownerKey.slice("account:".length);
  const batchSize = 32; // Limits URL length even at the maximum stable question ID length.
  return async (ids, signal) => {
    // Empty RLS results from a different JWT are not the current actor's
    // unanswered questions. Bind the caller's authoritative Auth snapshot.
    const current = () =>
      !signal?.aborted && fence.isCurrent() && sessionOwner() === uid;
    if (!current()) return canceled;
    if (
      !isTargetOwnerKey(fence.ownerKey) ||
      !fence.ownerKey.startsWith("account:") ||
      !idsValid(ids)
    )
      return invalid;
    const facts = new Map<string, QuestionFacts>();
    for (let offset = 0; offset < ids.length; offset += batchSize) {
      if (!current()) return canceled;
      const batch = ids.slice(offset, offset + batchSize);
      const progress = api
        .from("question_progress")
        .select("question_id,last_result")
        .eq("user_id", uid)
        .in("question_id", batch)
        .limit(batch.length);
      const bookmarks = api
        .from("bookmarks")
        .select("target_id")
        .eq("user_id", uid)
        .eq("target_type", "QUESTION")
        .in("target_id", batch)
        .limit(batch.length);
      if (signal) {
        progress.abortSignal(signal);
        bookmarks.abortSignal(signal);
      }
      const [a, b] = await Promise.all([progress, bookmarks]);
      if (!current()) return canceled;
      if (a.error)
        return { ok: false, reason: mapRemoteError(a.error, a.status) };
      if (b.error)
        return { ok: false, reason: mapRemoteError(b.error, b.status) };
      const rows = progressSchema.safeParse(a.data),
        saved = bookmarksSchema.safeParse(b.data);
      if (
        !rows.success ||
        !saved.success ||
        !exactSubset(
          rows.data.map(({ question_id }) => question_id),
          batch,
        ) ||
        !exactSubset(
          saved.data.map(({ target_id }) => target_id),
          batch,
        )
      )
        return malformed;
      for (const { question_id, last_result } of rows.data)
        facts.set(question_id, { lastResult: last_result });
      for (const { target_id } of saved.data)
        facts.set(target_id, { ...facts.get(target_id), bookmarked: true });
    }
    return current() ? { ok: true, value: facts } : canceled;
  };
}
