import { isExactSelection } from "../../../utils/exactSelection.ts";
import { guestQuizRowSchema } from "../history/historyV2.ts";
import type { TargetQuizDraft } from "../local/draftsV2.ts";
import { matchesAssignmentAnswers } from "./quizContractsV2.ts";
import {
  guestGradeRequestSchema,
  guestGradeResultSchema,
} from "./quizRpcContractsV2.ts";

export function guestGradeQuestions(draft: TargetQuizDraft) {
  const answers = draft.questions.map((question) => ({
    questionId: question.questionId,
    questionVersion: question.questionVersion,
    selectedAnswerIds: question.options
      .filter(({ id }) => draft.answers[question.questionId]?.includes(id))
      .map(({ id }) => id),
  }));
  if (
    !draft.ownerKey.startsWith("guest:") ||
    !matchesAssignmentAnswers(draft.questions, answers)
  )
    return undefined;
  const parsed = guestGradeRequestSchema.safeParse(answers);
  return parsed.success ? parsed.data : undefined;
}

/** Store the frozen presentation, plus feedback from the same language and version. */
export function bindGuestQuizResult(
  draft: TargetQuizDraft,
  reply: unknown,
  submittedAt: number,
) {
  const validated = guestGradeResultSchema.safeParse(reply);
  const requested = guestGradeQuestions(draft);
  if (
    !validated.success ||
    !requested ||
    !draft.submissionLocale ||
    draft.submissionState !== "SUBMIT_PENDING" ||
    draft.createdAt > submittedAt ||
    submittedAt >= draft.expiresAt ||
    validated.data.totalQuestions !== draft.questions.length
  )
    return undefined;

  const { questionResults, correctAnswers, incorrectAnswers, totalQuestions } =
    validated.data;
  const answers = [];
  const fallbackQuestionIds = [];
  for (const [index, question] of draft.questions.entries()) {
    const feedback = questionResults[index];
    const expected = requested[index];
    if (
      !feedback ||
      !expected ||
      feedback.questionId !== question.questionId ||
      feedback.questionVersion !== question.questionVersion ||
      feedback.lessonId !== question.lessonId ||
      !isExactSelection(
        expected.selectedAnswerIds,
        feedback.selectedAnswerIds,
      ) ||
      (question.type === "SINGLE_CHOICE" &&
        feedback.correctAnswerIds.length !== 1) ||
      feedback.options.length !== question.options.length ||
      !question.options.every(
        ({ id }, position) => id === feedback.options[position]?.id,
      )
    )
      return undefined;

    const originalEn =
      draft.submissionLocale === "en" ? question.translations?.en : undefined;
    const feedbackEn = originalEn ? feedback.translations?.en : undefined;
    const selected =
      originalEn && feedbackEn
        ? {
            locale: "en" as const,
            content: originalEn.content,
            options: originalEn.options,
            explanation: feedbackEn.explanation,
            references: feedbackEn.references,
          }
        : {
            locale: "vi" as const,
            content: question.content,
            options: question.options,
            explanation: feedback.explanation,
            references: feedback.references,
          };
    if (draft.submissionLocale === "en" && selected.locale === "vi")
      fallbackQuestionIds.push(question.questionId);
    answers.push({
      questionId: question.questionId,
      questionVersion: question.questionVersion,
      position: index + 1,
      selectedAnswerIds: expected.selectedAnswerIds,
      isCorrect: feedback.isCorrect,
      questionSnapshot: {
        lessonId: question.lessonId,
        type: question.type,
        correctAnswerIds: feedback.correctAnswerIds,
        ...selected,
      },
    });
  }
  const history = guestQuizRowSchema.safeParse({
    id: draft.attemptId,
    purpose: draft.purpose,
    scopeType: draft.scope.scopeType,
    scopeId: draft.scope.scopeId,
    quizMode: draft.mode,
    assessmentVersion: draft.assessmentVersion,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    startedAt: draft.createdAt,
    submittedAt,
    answers,
  });
  return history.success
    ? { history: history.data, fallbackQuestionIds }
    : undefined;
}
