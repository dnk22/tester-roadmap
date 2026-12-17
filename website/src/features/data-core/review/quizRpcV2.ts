import type { SupabaseClient } from "@supabase/supabase-js";
import { isExactSelection } from "../../../utils/exactSelection.ts";
import {
  createQuizRequestSchema,
  MAX_QUIZ_QUESTIONS,
} from "../../quiz/core/quizSchemas.ts";
import {
  accountQuizHistorySchema,
  jsonBytes,
  ASSIGNMENT_BYTES,
} from "../history/historyV2.ts";
import { mapRemoteError } from "../remoteErrors.ts";
import { targetErrorCode, type TargetDataResult } from "../sync/errorsV2.ts";
import {
  accountQuizAssignmentSchema,
  accountQuizSubmitSchema,
  operationIdSchema,
} from "./quizContractsV2.ts";
import {
  accountQuizRpcResultSchema,
  guestGradeRequestSchema,
  guestGradeResultSchema,
  type GuestGradeRequest,
} from "./quizRpcContractsV2.ts";

const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const inconsistent = { ok: false, reason: "INTERNAL_ERROR" } as const;

function sameAnswers(
  answer: { questionId: string; selectedAnswerIds: readonly string[] },
  feedback:
    { questionId: string; selectedAnswerIds: readonly string[] } | undefined,
) {
  return Boolean(
    feedback &&
    feedback.questionId === answer.questionId &&
    isExactSelection(answer.selectedAnswerIds, feedback.selectedAnswerIds),
  );
}

/** Inactive target RPC adapter; no client grading, cached answer keys or account writes for Guest. */
export function createTargetQuizRpc(client: Pick<SupabaseClient, "schema">) {
  const api = client.schema("api");
  async function request(
    name: string,
    args: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<TargetDataResult<unknown>> {
    if (signal?.aborted) return { ok: false, reason: "CANCELLED" };
    const call = api.rpc(name, args);
    if (signal) call.abortSignal(signal);
    const { data, error, status } = await call;
    if (signal?.aborted) return { ok: false, reason: "CANCELLED" };
    if (error)
      return {
        ok: false,
        reason:
          error.code === "22023"
            ? "VALIDATION_ERROR"
            : error.code === "P0001"
              ? targetErrorCode(error.message)
              : mapRemoteError(error, status),
      };
    return { ok: true, value: data };
  }

  return {
    async gradeGuest(
      items: GuestGradeRequest,
      assessment: {
        purpose: "LESSON_QUIZ" | "MODULE_QUIZ";
        scopeId: string;
        version: number;
      } | null,
      signal?: AbortSignal,
    ) {
      const parsed = guestGradeRequestSchema.safeParse(items);
      if (!parsed.success || jsonBytes(parsed.data) > ASSIGNMENT_BYTES)
        return invalid;
      const response = await request(
        "grade_quiz",
        { p_questions: parsed.data, p_assessment: assessment },
        signal,
      );
      if (!response.ok) return response;
      const grade = guestGradeResultSchema.safeParse(response.value);
      if (
        !grade.success ||
        grade.data.totalQuestions !== parsed.data.length ||
        jsonBytes(grade.data) > ASSIGNMENT_BYTES ||
        !parsed.data.every((item, index) => {
          const feedback = grade.data.questionResults[index];
          return (
            feedback?.questionVersion === item.questionVersion &&
            sameAnswers(item, feedback)
          );
        })
      )
        return inconsistent;
      return { ok: true, value: grade.data } as const;
    },

    async createAccount(
      input: unknown,
      assessmentVersion: number | null,
      signal?: AbortSignal,
    ) {
      const parsed = createQuizRequestSchema.safeParse(input);
      if (!parsed.success) return invalid;
      const { attemptId, ...body } = parsed.data;
      if (
        body.purpose !== "CUSTOM_QUIZ" &&
        (assessmentVersion === null ||
          !Number.isInteger(assessmentVersion) ||
          assessmentVersion < 1 ||
          assessmentVersion > 2_147_483_647)
      )
        return invalid;
      const response = await request(
        "create_quiz_assignment",
        {
          p_attempt_id: attemptId,
          p_request:
            body.purpose === "CUSTOM_QUIZ" || assessmentVersion === null
              ? body
              : { ...body, assessmentVersion },
        },
        signal,
      );
      if (!response.ok) return response;
      const assignment = accountQuizAssignmentSchema.safeParse(response.value);
      if (
        !assignment.success ||
        assignment.data.attemptId !== attemptId ||
        assignment.data.purpose !== body.purpose ||
        assignment.data.assessmentVersion !==
          (body.purpose === "CUSTOM_QUIZ" ? null : assessmentVersion) ||
        jsonBytes(assignment.data) > ASSIGNMENT_BYTES
      )
        return inconsistent;
      const scope = assignment.data.scope;
      if (
        (body.purpose === "LESSON_QUIZ" &&
          (scope.scopeType !== "LESSON" || scope.scopeId !== body.lessonId)) ||
        (body.purpose === "MODULE_QUIZ" &&
          (scope.scopeType !== "MODULE" || scope.scopeId !== body.moduleId)) ||
        (body.purpose === "CUSTOM_QUIZ" &&
          (scope.scopeType !== body.scope.scopeType ||
            scope.scopeId !== body.scope.scopeId ||
            assignment.data.mode !== body.mode ||
            (body.count !== "ALL" &&
              assignment.data.questions.length !== body.count)))
      )
        return inconsistent;
      return { ok: true, value: assignment.data } as const;
    },

    async restoreAccount(attemptId: string, signal?: AbortSignal) {
      if (!operationIdSchema.safeParse(attemptId).success) return invalid;
      const response = await request(
        "get_quiz_assignment",
        { p_attempt_id: attemptId },
        signal,
      );
      if (!response.ok) return response;
      const assignment = accountQuizAssignmentSchema.safeParse(response.value);
      return assignment.success &&
        assignment.data.attemptId === attemptId &&
        jsonBytes(assignment.data) <= ASSIGNMENT_BYTES
        ? ({ ok: true, value: assignment.data } as const)
        : inconsistent;
    },

    async submitAccount(input: unknown, signal?: AbortSignal) {
      const parsed = accountQuizSubmitSchema.safeParse(input);
      if (
        !parsed.success ||
        parsed.data.answers.length > MAX_QUIZ_QUESTIONS ||
        jsonBytes(parsed.data) > ASSIGNMENT_BYTES
      )
        return invalid;
      const { attemptId, answers } = parsed.data;
      const response = await request(
        "submit_quiz",
        { p_attempt_id: attemptId, p_answers: answers },
        signal,
      );
      if (!response.ok) return response;
      const result = accountQuizRpcResultSchema.safeParse(response.value);
      if (!result.success || jsonBytes(result.data) > ASSIGNMENT_BYTES)
        return inconsistent;
      if ("status" in result.data)
        return result.data.operationId === attemptId &&
          result.data.resultReference === attemptId
          ? ({ ok: true, value: result.data } as const)
          : inconsistent;
      const feedback = new Map(
        result.data.questionResults.map((item) => [item.questionId, item]),
      );
      return result.data.attemptId === attemptId &&
        result.data.totalQuestions === answers.length &&
        answers.every((answer) =>
          sameAnswers(answer, feedback.get(answer.questionId)),
        )
        ? ({ ok: true, value: result.data } as const)
        : inconsistent;
    },

    async getAccountDetail(attemptId: string, signal?: AbortSignal) {
      if (!operationIdSchema.safeParse(attemptId).success) return invalid;
      const response = await request(
        "get_quiz_attempt_detail",
        { p_attempt_id: attemptId },
        signal,
      );
      if (!response.ok) return response;
      const detail = accountQuizHistorySchema.safeParse(response.value);
      return detail.success &&
        detail.data.id === attemptId &&
        jsonBytes(detail.data) <= ASSIGNMENT_BYTES
        ? ({ ok: true, value: detail.data } as const)
        : inconsistent;
    },
  };
}
