import Dexie from "dexie";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "astro/zod";
import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import {
  MAX_QUIZ_QUESTIONS,
  quizModeSchema,
  quizScopeSchema,
  type QuizScope,
} from "../../quiz/core/quizSchemas.ts";
import type { PageInput } from "../dataContracts.ts";
import {
  attemptBoundary,
  attemptFilter,
  attemptPage,
} from "../history/attemptCursor.ts";
import { guestQuizRowSchema } from "../history/historyV2.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import type { TargetDataResult } from "../sync/errorsV2.ts";
import { mapRemoteError } from "../remoteErrors.ts";
import {
  nonnegativeCount,
  operationIdSchema,
  quizPurposeSchema,
  targetContentId,
  utcTimestampSchema,
  validQuizIdentity,
} from "./quizContractsV2.ts";

const summaryRow = z.strictObject({
  id: operationIdSchema,
  purpose: quizPurposeSchema,
  scope_type: z.enum(["GLOBAL", "DOMAIN", "MODULE", "LESSON"]),
  scope_id: targetContentId,
  quiz_mode: quizModeSchema,
  assessment_version: semanticVersionSchema.nullable(),
  total_questions: z.number().int().min(1).max(MAX_QUIZ_QUESTIONS),
  correct_answers: nonnegativeCount,
  incorrect_answers: nonnegativeCount,
  started_at: utcTimestampSchema,
  submitted_at: utcTimestampSchema,
});

function targetSummary(input: unknown) {
  const parsed = summaryRow.safeParse(input);
  if (!parsed.success) return undefined;
  const row = parsed.data;
  const scope = quizScopeSchema.safeParse({
    scopeType: row.scope_type,
    scopeId: row.scope_id,
  });
  if (
    !scope.success ||
    !validQuizIdentity({
      scope: scope.data,
      purpose: row.purpose,
      mode: row.quiz_mode,
      assessmentVersion: row.assessment_version,
    }) ||
    row.correct_answers + row.incorrect_answers !== row.total_questions ||
    Date.parse(row.started_at) > Date.parse(row.submitted_at)
  )
    return undefined;
  return {
    id: row.id,
    purpose: row.purpose,
    scope: scope.data,
    mode: row.quiz_mode,
    assessmentVersion: row.assessment_version,
    totalQuestions: row.total_questions,
    correctAnswers: row.correct_answers,
    incorrectAnswers: row.incorrect_answers,
    startedAt: row.started_at,
    submittedAt: row.submitted_at,
  };
}

export function createTargetAccountQuizHistory(
  client: Pick<SupabaseClient, "schema">,
  session: { userId: string; generation: string; isCurrent: () => boolean },
) {
  const api = client.schema("api");
  const cancelled = { ok: false, reason: "CANCELLED" } as const;
  const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
  const unexpected = { ok: false, reason: "INTERNAL_ERROR" } as const;
  return async (
    input: PageInput & { scope?: QuizScope } = {},
    signal?: AbortSignal,
  ) => {
    if (!session.isCurrent() || signal?.aborted) return cancelled;
    if (
      !operationIdSchema.safeParse(session.userId).success ||
      !operationIdSchema.safeParse(session.generation).success
    )
      return invalid;
    const parsed = quizScopeSchema.optional().safeParse(input.scope);
    if (!parsed.success) return invalid;
    const scope = parsed.data;
    const boundary = attemptBoundary(
      "account",
      "quiz",
      [
        "v2",
        session.userId,
        session.generation,
        scope?.scopeType ?? null,
        scope?.scopeId ?? null,
      ],
      input,
    );
    if (!boundary) return invalid;
    const query = api
      .from("quiz_history")
      .select(
        "id,purpose,scope_type,scope_id,quiz_mode,assessment_version,total_questions,correct_answers,incorrect_answers,started_at,submitted_at",
      )
      // Keep server precision while making UTC explicit even on a localized Postgres session.
      .setHeader("Prefer", "timezone=UTC")
      .eq("user_id", session.userId)
      .order("submitted_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(boundary.limit + 1);
    if (scope)
      query.eq("scope_type", scope.scopeType).eq("scope_id", scope.scopeId);
    if (boundary.after) query.or(attemptFilter(boundary.after));
    if (signal) query.abortSignal(signal);
    const response = await query;
    if (!session.isCurrent() || signal?.aborted) return cancelled;
    if (response.error)
      return {
        ok: false,
        reason: mapRemoteError(response.error, response.status),
      } as const;
    if (
      !Array.isArray(response.data) ||
      response.data.length > boundary.limit + 1
    )
      return unexpected;
    const rows = [];
    const seen = new Set<string>();
    for (const raw of response.data) {
      const row = targetSummary(raw);
      if (
        !row ||
        seen.has(row.id) ||
        (scope &&
          (scope.scopeType !== row.scope.scopeType ||
            scope.scopeId !== row.scope.scopeId))
      )
        return unexpected;
      seen.add(row.id);
      rows.push(row);
    }
    return { ok: true, value: attemptPage(boundary, rows) } as const;
  };
}

const cancelledGuest = { ok: false, reason: "CANCELLED" } as const;
const invalidGuest = { ok: false, reason: "VALIDATION_ERROR" } as const;

export function createTargetGuestQuizHistory(
  db: Dexie,
  fence: TargetOwnerFence,
) {
  async function read<T>(
    signal: AbortSignal | undefined,
    call: (tx: import("dexie").Transaction) => Promise<TargetDataResult<T>>,
  ): Promise<TargetDataResult<T>> {
    const active = {
      ...fence,
      isCurrent: () => fence.isCurrent() && !signal?.aborted,
    };
    if (!active.isCurrent()) return cancelledGuest;
    if (!fence.ownerKey.startsWith("guest:")) return invalidGuest;
    try {
      const result = await db.transaction(
        "r",
        ["metadata", "guestQuizAttempts"],
        async (tx) => {
          await assertTargetOwner(tx, active);
          const data = await call(tx);
          await assertTargetOwner(tx, active);
          return data;
        },
      );
      return active.isCurrent() ? result : cancelledGuest;
    } catch (error) {
      return active.isCurrent()
        ? { ok: false, reason: learningStorageError(error) }
        : cancelledGuest;
    }
  }

  return {
    list(input: PageInput & { scope?: QuizScope } = {}, signal?: AbortSignal) {
      const parsed = quizScopeSchema.optional().safeParse(input.scope);
      if (!parsed.success) return Promise.resolve(invalidGuest);
      const scope = parsed.data;
      const boundary = attemptBoundary(
        "guest",
        "quiz",
        [
          "v2",
          fence.ownerKey,
          fence.generation,
          scope?.scopeType ?? null,
          scope?.scopeId ?? null,
        ],
        input,
      );
      if (!boundary) return Promise.resolve(invalidGuest);

      return read(signal, async (tx) => {
        const table = tx.table("guestQuizAttempts");
        const after = boundary.after && [
          Date.parse(boundary.after[0]),
          boundary.after[1],
        ];
        const ordered = scope
          ? table
              .where("[scopeType+scopeId+submittedAt+id]")
              .between(
                [scope.scopeType, scope.scopeId, Dexie.minKey, Dexie.minKey],
                [
                  scope.scopeType,
                  scope.scopeId,
                  ...(after ?? [Dexie.maxKey, Dexie.maxKey]),
                ],
                true,
                false,
              )
              .reverse()
          : after
            ? table.where("[submittedAt+id]").below(after).reverse()
            : table.orderBy("[submittedAt+id]").reverse();
        const data = (await ordered.limit(boundary.limit + 1).toArray()).map(
          (raw) => {
            const row = guestQuizRowSchema.parse(raw);
            return {
              id: row.id,
              purpose: row.purpose,
              scope: quizScopeSchema.parse({
                scopeType: row.scopeType,
                scopeId: row.scopeId,
              }),
              mode: row.quizMode,
              assessmentVersion: row.assessmentVersion,
              totalQuestions: row.totalQuestions,
              correctAnswers: row.correctAnswers,
              incorrectAnswers: row.incorrectAnswers,
              startedAt: new Date(row.startedAt).toISOString(),
              submittedAt: new Date(row.submittedAt).toISOString(),
            };
          },
        );
        return { ok: true, value: attemptPage(boundary, data) };
      });
    },
    detail(id: string, signal?: AbortSignal) {
      if (!operationIdSchema.safeParse(id).success)
        return Promise.resolve(invalidGuest);
      return read(signal, async (tx) => {
        const raw: unknown = await tx.table("guestQuizAttempts").get(id);
        if (raw === undefined) return { ok: false, reason: "NOT_FOUND" };
        const decoded = guestQuizRowSchema.safeParse(raw);
        return decoded.success && decoded.data.id === id
          ? { ok: true, value: decoded.data }
          : { ok: false, reason: "INTERNAL_ERROR" };
      });
    },
  };
}
