import { isExactSelection } from "../../../utils/exactSelection.ts";
import { quizTimestamp } from "./quizTime.ts";
import type { QuizResult, QuizSnapshot } from "./quizContracts.ts";
import { QuizCoreError } from "./quizErrors.ts";
import {
  MAX_QUIZ_QUESTIONS,
  QUIZ_VALIDITY_MS,
  submitQuizRequestSchema,
} from "./quizSchemas.ts";

export function gradeQuiz(
  snapshot: QuizSnapshot,
  submission: unknown,
  now: number,
): QuizResult {
  const parsed = submitQuizRequestSchema.safeParse(submission);
  if (!parsed.success)
    throw new QuizCoreError(
      "INVALID_ANSWERS",
      "The quiz submission is invalid.",
      { cause: parsed.error },
    );

  const { assignment, grading } = snapshot;
  const totalQuestions = assignment.questions.length;
  const createdAt = Date.parse(assignment.createdAt);
  const expiresAt = Date.parse(assignment.expiresAt);
  if (
    totalQuestions === 0 ||
    totalQuestions > MAX_QUIZ_QUESTIONS ||
    totalQuestions !== grading.length ||
    new Set(assignment.questions.map(({ questionId }) => questionId)).size !==
      totalQuestions ||
    expiresAt - createdAt !== QUIZ_VALIDITY_MS
  ) {
    throw new QuizCoreError(
      "INVALID_SNAPSHOT",
      "The fixed quiz snapshot is invalid.",
    );
  }

  const submittedAt = quizTimestamp(now);
  if (now < createdAt)
    throw new QuizCoreError(
      "INVALID_TIME",
      "The submission precedes the assignment.",
    );
  if (now >= expiresAt)
    throw new QuizCoreError(
      "ASSIGNMENT_EXPIRED",
      "The assigned quiz has expired; start a new assignment.",
    );

  const { attemptId, answers } = parsed.data;
  if (attemptId !== assignment.attemptId || answers.length !== totalQuestions) {
    throw new QuizCoreError(
      "INVALID_ANSWERS",
      "The submission must answer the complete assigned question set.",
    );
  }
  const byQuestion = new Map(
    answers.map(({ questionId, selectedAnswerIds }) => [
      questionId,
      selectedAnswerIds,
    ]),
  );
  const questionResults = assignment.questions.map(
    ({ questionId, questionVersion, lessonId, type, options }, index) => {
      const key = grading[index];
      if (!key || key.questionId !== questionId)
        throw new QuizCoreError(
          "INVALID_SNAPSHOT",
          "The grading key does not match the fixed question order.",
        );
      const selectedAnswerIds = byQuestion.get(questionId);
      const allowed = new Set(options.map(({ id }) => id));
      if (
        !selectedAnswerIds ||
        (type === "SINGLE_CHOICE" && selectedAnswerIds.length !== 1) ||
        selectedAnswerIds.some((id) => !allowed.has(id))
      ) {
        throw new QuizCoreError(
          "INVALID_ANSWERS",
          "Missing or invalid option selection for: " + questionId,
        );
      }
      return {
        questionId,
        questionVersion,
        lessonId,
        selectedAnswerIds,
        correctAnswerIds: [...key.correctAnswerIds],
        isCorrect: isExactSelection(key.correctAnswerIds, selectedAnswerIds),
        explanation: key.explanation,
        references: key.references.map((reference) => ({ ...reference })),
      };
    },
  );
  const correctAnswers = questionResults.filter(
    ({ isCorrect }) => isCorrect,
  ).length;
  return {
    attemptId,
    totalQuestions,
    correctAnswers,
    incorrectAnswers: totalQuestions - correctAnswers,
    score: (100 * correctAnswers) / totalQuestions,
    passed:
      assignment.purpose === "CUSTOM_QUIZ"
        ? null
        : 2 * correctAnswers >= totalQuestions,
    submittedAt,
    questionResults,
  };
}
