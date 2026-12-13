import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  LessonProgress,
  MutationResult,
  QuestionProgress,
  QuizSubmissionResult,
} from "../../../../../src/features/data-core/dataContracts.ts";
import { mapRemoteError } from "../../../../../src/features/data-core/remoteErrors.ts";
import type { ReviewRepository } from "../repositories.ts";
import {
  isContentId,
  isJsonRecord,
  isOperationId,
  isUtcTimestamp,
  parseLessonMutation,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import { normalizeQuiz, type NormalizedQuiz } from "./quizContract.ts";

const QUESTION_BATCH_SIZE = 100;

function isCount(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= 2_147_483_647
  );
}

function questionRow(value: unknown): QuestionProgress | undefined {
  if (!isJsonRecord(value)) return undefined;
  const {
    question_id,
    last_question_version,
    last_result,
    attempt_count,
    correct_count,
    incorrect_count,
    first_answered_at,
    last_answered_at,
    updated_at,
  } = value;
  if (
    !isContentId(question_id) ||
    !isContentId(last_question_version) ||
    (last_result !== "CORRECT" && last_result !== "INCORRECT") ||
    !isCount(attempt_count) ||
    !isCount(correct_count) ||
    !isCount(incorrect_count) ||
    attempt_count === 0 ||
    attempt_count !== correct_count + incorrect_count ||
    (last_result === "CORRECT" ? correct_count === 0 : incorrect_count === 0) ||
    !isUtcTimestamp(first_answered_at) ||
    !isUtcTimestamp(last_answered_at) ||
    !isUtcTimestamp(updated_at)
  )
    return undefined;
  return {
    questionId: question_id,
    lastQuestionVersion: last_question_version,
    lastResult: last_result,
    attemptCount: attempt_count,
    correctCount: correct_count,
    incorrectCount: incorrect_count,
    firstAnsweredAt: first_answered_at,
    lastAnsweredAt: last_answered_at,
    updatedAt: updated_at,
  };
}

function quizResult(
  value: unknown,
  expected: NormalizedQuiz,
): MutationResult<QuizSubmissionResult> | undefined {
  if (!isJsonRecord(value)) return undefined;
  if (value.status === "ALREADY_PROCESSED") {
    const replay = parseLessonMutation(value);
    return replay?.status === "ALREADY_PROCESSED" &&
      replay.operationId === expected.attemptId
      ? replay
      : undefined;
  }
  const {
    attemptId,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    score,
    passed,
    submittedAt,
    questionResults,
    lessonProgress,
  } = value;
  if (
    !isOperationId(attemptId) ||
    attemptId !== expected.attemptId ||
    !isCount(totalQuestions) ||
    !isCount(correctAnswers) ||
    !isCount(incorrectAnswers) ||
    totalQuestions !== expected.answers.length ||
    correctAnswers + incorrectAnswers !== totalQuestions ||
    !isUtcTimestamp(submittedAt) ||
    typeof score !== "number" ||
    !Number.isFinite(score) ||
    score < 0 ||
    score > 100 ||
    Math.abs(score - (100 * correctAnswers) / totalQuestions) > 1e-9 ||
    (passed !== null && typeof passed !== "boolean") ||
    passed !==
      (expected.scopeType === "LESSON"
        ? 2 * correctAnswers >= totalQuestions
        : null) ||
    !Array.isArray(questionResults) ||
    questionResults.length !== totalQuestions
  )
    return undefined;
  const seen = new Set(expected.answers.map((answer) => answer.questionId));
  const questions: QuizSubmissionResult["questionResults"] = [];
  for (const result of questionResults) {
    if (
      !isJsonRecord(result) ||
      !isContentId(result.questionId) ||
      typeof result.isCorrect !== "boolean" ||
      !seen.delete(result.questionId)
    )
      return undefined;
    questions.push({
      questionId: result.questionId,
      isCorrect: result.isCorrect,
    });
  }
  if (questions.filter((item) => item.isCorrect).length !== correctAnswers)
    return undefined;
  let progress: LessonProgress | null = null;
  if (lessonProgress !== null) {
    const parsed = parseLessonMutation(lessonProgress);
    if (
      !parsed ||
      parsed.status === "ALREADY_PROCESSED" ||
      expected.scopeType !== "LESSON" ||
      parsed.lessonId !== expected.scopeId
    )
      return undefined;
    progress = parsed;
  }
  if (passed === true && progress?.status !== "COMPLETED") return undefined;
  return {
    attemptId,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    score,
    passed,
    submittedAt,
    questionResults: questions,
    lessonProgress: progress,
  };
}

export function createRemoteReviewRepository(
  client: SupabaseClient,
  isCurrent: () => boolean,
): ReviewRepository {
  const api = client.schema("api");
  return {
    async getQuestionProgress(questionIds, options) {
      const current = () => isCurrent() && !options?.signal?.aborted;
      if (!current()) return { ok: false, reason: "CANCELLED" };
      if (!questionIds.every(isContentId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      const ids = [...new Set(questionIds)];
      const values: QuestionProgress[] = [];
      for (let i = 0; i < ids.length; i += QUESTION_BATCH_SIZE) {
        if (!current()) return { ok: false, reason: "CANCELLED" };
        const batch = ids.slice(i, i + QUESTION_BATCH_SIZE);
        const query = api
          .from("question_progress")
          .select(
            "question_id,last_question_version,last_result,attempt_count,correct_count,incorrect_count,first_answered_at,last_answered_at,updated_at",
          )
          .in("question_id", batch)
          .limit(batch.length);
        if (options?.signal) query.abortSignal(options.signal);
        const response = await query;
        if (!current()) return { ok: false, reason: "CANCELLED" };
        if (response.error)
          return {
            ok: false,
            reason: mapRemoteError(response.error, response.status),
          };
        const rows: unknown = response.data;
        if (!Array.isArray(rows) || rows.length > batch.length)
          return { ok: false, reason: "INTERNAL_ERROR" };
        const expected = new Set(batch);
        for (const row of rows) {
          const value = questionRow(row);
          if (!value || !expected.delete(value.questionId))
            return { ok: false, reason: "INTERNAL_ERROR" };
          values.push(value);
        }
      }
      return { ok: true, value: values };
    },

    async submitQuiz(input, options) {
      if (!isCurrent() || options?.signal?.aborted)
        return { ok: false, reason: "CANCELLED" };
      const quiz = normalizeQuiz(input);
      if (!quiz) return { ok: false, reason: "VALIDATION_ERROR" };
      const query = api.rpc("submit_quiz", {
        p_attempt_id: quiz.attemptId,
        p_scope_type: quiz.scopeType,
        p_scope_id: quiz.scopeId,
        p_quiz_mode: quiz.quizMode,
        p_assessment_version: quiz.assessmentVersion,
        p_started_at: quiz.startedAt,
        p_answers: quiz.answers,
      });
      if (options?.signal) query.abortSignal(options.signal);
      const response = await query;
      if (!isCurrent() || options?.signal?.aborted)
        return { ok: false, reason: "CANCELLED" };
      if (response.error)
        return {
          ok: false,
          reason: mapRemoteError(response.error, response.status),
        };
      const result = quizResult(response.data, quiz);
      return result
        ? { ok: true, value: result }
        : { ok: false, reason: "INTERNAL_ERROR" };
    },
  };
}
