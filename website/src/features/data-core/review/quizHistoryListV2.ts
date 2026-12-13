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
