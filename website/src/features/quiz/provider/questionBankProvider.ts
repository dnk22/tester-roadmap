import type { SupabaseClient } from "@supabase/supabase-js";
import {
  contentExpectationArgs,
  type ContentExpectation,
} from "../../data-core/contentExpectationV2.ts";
import type { DataError } from "../../data-core/dataErrors.ts";
import { mapRemoteError } from "../../data-core/remoteErrors.ts";
import { quizScopeSchema, type QuizScope } from "../core/quizSchemas.ts";
import {
  QUESTION_BANK_DEFAULT_PAGE_SIZE,
  QUESTION_BANK_MAX_PAGE_SIZE,
  questionBankCursorSchema,
  questionBankPageSchema,
  questionBankSummarySchema,
  type QuestionBankCursor,
  type QuestionBankPage,
  type QuestionBankSummary,
} from "./questionBankContract.ts";

type BankError = DataError | "CONTENT_NOT_READY";
type BankResult<T> = { ok: true; value: T } | { ok: false; reason: BankError };

function bankError(
  error: { code: string; message: string },
  status: number,
): BankError {
  if (error.code === "P0001" && error.message === "CONTENT_NOT_READY")
    return "CONTENT_NOT_READY";
  if (error.code === "22023") return "VALIDATION_ERROR";
  return mapRemoteError(error, status);
}

function sameScope(a: QuizScope, b: QuizScope) {
  return a.scopeType === b.scopeType && a.scopeId === b.scopeId;
}

function isOrdered(ids: readonly string[], first = "") {
  let after = first;
  for (const id of ids) {
    if (id <= after) return false;
    after = id;
  }
  return true;
}

export function createQuestionBankProvider(
  client: Pick<SupabaseClient, "schema">,
  content: ContentExpectation,
) {
  const api = client.schema("api");
  const expected = contentExpectationArgs(content);
  return {
    async getSummary(
      scope: QuizScope,
      signal?: AbortSignal,
    ): Promise<BankResult<QuestionBankSummary>> {
      if (signal?.aborted) return { ok: false, reason: "CANCELLED" };
      const parsedScope = quizScopeSchema.safeParse(scope);
      if (!expected || !parsedScope.success)
        return { ok: false, reason: "VALIDATION_ERROR" };
      const request = api.rpc("get_question_bank_summary", {
        p_scope: parsedScope.data,
        ...expected,
      });
      if (signal) request.abortSignal(signal);
      const { data, error, status } = await request;
      if (signal?.aborted) return { ok: false, reason: "CANCELLED" };
      if (error) return { ok: false, reason: bankError(error, status) };
      const parsed = questionBankSummarySchema.safeParse(data);
      if (!parsed.success) return { ok: false, reason: "INTERNAL_ERROR" };

      const { groups, total } = parsed.data;
      const valid =
        scope.scopeType === "LESSON"
          ? groups.length === 0
          : isOrdered(groups.map(({ scopeId }) => scopeId)) &&
            groups.reduce((sum, group) => sum + group.count, 0) === total;
      return valid
        ? { ok: true, value: parsed.data }
        : { ok: false, reason: "INTERNAL_ERROR" };
    },

    async getPage(
      scope: QuizScope,
      cursor: QuestionBankCursor | null = null,
      limit = QUESTION_BANK_DEFAULT_PAGE_SIZE,
      signal?: AbortSignal,
    ): Promise<BankResult<QuestionBankPage>> {
      if (signal?.aborted) return { ok: false, reason: "CANCELLED" };
      const parsedScope = quizScopeSchema.safeParse(scope);
      const parsedCursor = questionBankCursorSchema
        .nullable()
        .safeParse(cursor);
      if (
        !expected ||
        !parsedScope.success ||
        !parsedCursor.success ||
        (parsedCursor.data !== null &&
          !sameScope(parsedScope.data, parsedCursor.data.scope)) ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > QUESTION_BANK_MAX_PAGE_SIZE
      )
        return { ok: false, reason: "VALIDATION_ERROR" };

      const request = api.rpc("get_published_questions", {
        p_scope: parsedScope.data,
        ...expected,
        p_cursor: parsedCursor.data,
        p_limit: limit,
      });
      if (signal) request.abortSignal(signal);
      const { data, error, status } = await request;
      if (signal?.aborted) return { ok: false, reason: "CANCELLED" };
      if (error) return { ok: false, reason: bankError(error, status) };
      const parsed = questionBankPageSchema.safeParse(data);
      if (!parsed.success) return { ok: false, reason: "INTERNAL_ERROR" };

      const page = parsed.data;
      if (
        parsedCursor.data &&
        page.questionBankRevision !== parsedCursor.data.questionBankRevision
      )
        return { ok: false, reason: "CONTENT_VERSION_MISMATCH" };

      const ids = page.questions.map(({ id }) => id);
      if (
        ids.length > limit ||
        !isOrdered(ids, parsedCursor.data?.afterId) ||
        (parsedScope.data.scopeType === "LESSON" &&
          page.questions.some(
            ({ lessonId }) => lessonId !== parsedScope.data.scopeId,
          )) ||
        (page.nextCursor &&
          (ids.length !== limit ||
            page.nextCursor.afterId !== ids.at(-1) ||
            !sameScope(page.nextCursor.scope, parsedScope.data) ||
            page.nextCursor.questionBankRevision !== page.questionBankRevision))
      )
        return { ok: false, reason: "INTERNAL_ERROR" };
      return { ok: true, value: page };
    },
  };
}
