import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "astro/zod";
import {
  quizScopeSchema,
  type QuizScope,
} from "../../quiz/core/quizSchemas.ts";
import {
  contentExpectationArgs,
  type ContentExpectation,
} from "../contentExpectationV2.ts";
import { mapRemoteError } from "../remoteErrors.ts";
import {
  targetContentId,
  utcTimestampSchema,
} from "../review/quizContractsV2.ts";
import { targetErrorCode, type TargetDataResult } from "../sync/errorsV2.ts";
import { ratio } from "./progressV2.ts";

const count = z.number().int().nonnegative();
const percent = z.number().min(0).max(100).nullable();
const status = z.enum(["COMPLETED", "IN_PROGRESS"]);
const statusMap = z.record(targetContentId, status);

function compatibleRatio(
  rate: number | null,
  numerator: number,
  denominator: number,
) {
  const actual = ratio(numerator, denominator);
  if (actual === null || rate === null) return actual === rate;
  return Math.abs(actual - rate) < 1e-8;
}

export const progressSummaryV2Schema = z
  .strictObject({
    scope: quizScopeSchema,
    learning: z.strictObject({
      publishedLessons: count,
      completedLessons: count,
      inProgressLessons: count,
      publishedModules: count.nullable(),
      completedModules: count.nullable(),
      passedModuleQuizzes: count.nullable(),
      lessonCompletionPercentage: percent,
      moduleCompletionPercentage: percent,
    }),
    quiz: z.strictObject({
      publishedQuestions: count,
      answeredQuestions: count,
      unansweredQuestions: count,
      currentVersionAnsweredQuestions: count,
      currentCorrectQuestions: count,
      currentIncorrectQuestions: count,
      needsReviewQuestions: count,
      totalAnswers: count,
      correctAnswers: count,
      incorrectAnswers: count,
      coveragePercentage: percent,
      currentAccuracyPercentage: percent,
      attemptAccuracyPercentage: percent,
    }),
    practice: z.strictObject({
      publishedPractices: count,
      completedPractices: count,
      inProgressPractices: count,
      completionPercentage: percent,
    }),
    activity: z.strictObject({
      quizSubmissions: count.nullable(),
      practiceSubmissions: count.nullable(),
    }),
  })
  .refine(({ scope, learning: l, quiz: q, practice: p, activity: a }) => {
    const {
      publishedModules,
      completedModules,
      passedModuleQuizzes,
      moduleCompletionPercentage,
    } = l;
    const correctScope =
      scope.scopeType === "LESSON"
        ? publishedModules === null &&
          completedModules === null &&
          passedModuleQuizzes === null &&
          moduleCompletionPercentage === null
        : publishedModules !== null &&
          completedModules !== null &&
          passedModuleQuizzes !== null &&
          completedModules <= passedModuleQuizzes &&
          passedModuleQuizzes <= publishedModules &&
          compatibleRatio(
            moduleCompletionPercentage,
            completedModules,
            publishedModules,
          );
    return (
      correctScope &&
      l.completedLessons + l.inProgressLessons <= l.publishedLessons &&
      compatibleRatio(
        l.lessonCompletionPercentage,
        l.completedLessons,
        l.publishedLessons,
      ) &&
      q.answeredQuestions + q.unansweredQuestions === q.publishedQuestions &&
      q.currentCorrectQuestions + q.currentIncorrectQuestions ===
        q.currentVersionAnsweredQuestions &&
      q.currentVersionAnsweredQuestions + q.needsReviewQuestions ===
        q.answeredQuestions &&
      q.correctAnswers + q.incorrectAnswers === q.totalAnswers &&
      q.totalAnswers >= q.answeredQuestions &&
      compatibleRatio(
        q.coveragePercentage,
        q.answeredQuestions,
        q.publishedQuestions,
      ) &&
      compatibleRatio(
        q.currentAccuracyPercentage,
        q.currentCorrectQuestions,
        q.currentVersionAnsweredQuestions,
      ) &&
      compatibleRatio(
        q.attemptAccuracyPercentage,
        q.correctAnswers,
        q.totalAnswers,
      ) &&
      p.completedPractices + p.inProgressPractices <= p.publishedPractices &&
      compatibleRatio(
        p.completionPercentage,
        p.completedPractices,
        p.publishedPractices,
      ) &&
      (scope.scopeType === "GLOBAL"
        ? a.quizSubmissions !== null && a.practiceSubmissions !== null
        : a.quizSubmissions === null && a.practiceSubmissions === null)
    );
  });

export const bootstrapSchema = z
  .strictObject({
    lessonStatusMap: statusMap,
    summary: progressSummaryV2Schema,
    lastAccessedLessonId: targetContentId.nullable(),
    updatedAt: utcTimestampSchema,
  })
  .refine(
    (row) =>
      row.summary.scope.scopeType === "GLOBAL" &&
      (row.lastAccessedLessonId === null ||
        Object.hasOwn(row.lessonStatusMap, row.lastAccessedLessonId)),
  );

const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const inconsistent = { ok: false, reason: "INTERNAL_ERROR" } as const;

/** Inactive. The later runtime binds this client to the exact authenticated owner generation. */
export function createTargetProgressRpc(
  client: Pick<SupabaseClient, "schema">,
  expectation: ContentExpectation,
  isCurrent: () => boolean,
) {
  const api = client.schema("api");
  const expected = contentExpectationArgs(expectation);
  async function invoke(
    name: string,
    args: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<TargetDataResult<unknown>> {
    if (!isCurrent() || signal?.aborted) return cancelled;
    if (!expected) return invalid;
    const call = api.rpc(name, { ...args, ...expected });
    if (signal) call.abortSignal(signal);
    const response = await call;
    if (!isCurrent() || signal?.aborted) return cancelled;
    if (response.error)
      return {
        ok: false,
        reason:
          response.error.code === "P0001"
            ? targetErrorCode(response.error.message)
            : response.error.code === "22023"
              ? "VALIDATION_ERROR"
              : mapRemoteError(response.error, response.status),
      };
    return { ok: true, value: response.data };
  }
  return {
    async bootstrap(signal?: AbortSignal) {
      const result = await invoke("get_bootstrap", {}, signal);
      if (!result.ok) return result;
      const data = bootstrapSchema.safeParse(result.value);
      return data.success
        ? ({ ok: true, value: data.data } as const)
        : inconsistent;
    },
    async lessonStatus(ids: readonly string[], signal?: AbortSignal) {
      if (
        ids.length > 200 ||
        new Set(ids).size !== ids.length ||
        ids.some((id) => !targetContentId.safeParse(id).success)
      )
        return invalid;
      const result = await invoke(
        "get_lesson_status_map",
        { p_lesson_ids: [...ids] },
        signal,
      );
      if (!result.ok) return result;
      const data = statusMap.safeParse(result.value);
      return data.success &&
        Object.keys(data.data).every((id) => ids.includes(id))
        ? ({ ok: true, value: data.data } as const)
        : inconsistent;
    },
    async summary(scope: QuizScope, signal?: AbortSignal) {
      if (!quizScopeSchema.safeParse(scope).success) return invalid;
      const result = await invoke(
        "get_progress_summary",
        { p_scope_type: scope.scopeType, p_scope_id: scope.scopeId },
        signal,
      );
      if (!result.ok) return result;
      const data = progressSummaryV2Schema.safeParse(result.value);
      return data.success &&
        data.data.scope.scopeId === scope.scopeId &&
        data.data.scope.scopeType === scope.scopeType
        ? ({ ok: true, value: data.data } as const)
        : inconsistent;
    },
  };
}
