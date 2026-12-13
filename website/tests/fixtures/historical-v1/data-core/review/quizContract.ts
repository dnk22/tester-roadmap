import { isExactSelection } from "../../../../../src/utils/exactSelection.ts";
import type { SubmitQuizRequest } from "../../../../../src/features/data-core/dataContracts.ts";
import {
  isContentId,
  isOperationId,
  isUtcTimestamp,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";

export type DemoQuizDefinition = {
  version: string;
  questions: readonly {
    id: string;
    type: "single-choice" | "multi-choice";
    optionIds: readonly string[];
    correctAnswerIds: readonly string[];
  }[];
};

export type DemoQuizCatalog = (
  scopeType: "LESSON" | "PHASE",
  scopeId: string,
) => DemoQuizDefinition | undefined;

export type NormalizedQuiz = SubmitQuizRequest & {
  scopeType: "LESSON" | "PHASE";
  quizMode: "ALL";
};

export function normalizeQuiz(
  input: SubmitQuizRequest,
): NormalizedQuiz | undefined {
  const {
    attemptId,
    scopeId,
    scopeType,
    quizMode,
    assessmentVersion,
    startedAt,
    answers,
  } = input;
  if (
    !isOperationId(attemptId) ||
    !isContentId(scopeId) ||
    !isContentId(assessmentVersion) ||
    (scopeType !== "LESSON" && scopeType !== "PHASE") ||
    quizMode !== "ALL" ||
    !isUtcTimestamp(startedAt) ||
    !Array.isArray(answers) ||
    answers.length < 1 ||
    answers.length > 200
  )
    return undefined;
  const seen = new Set<string>();
  const clean: SubmitQuizRequest["answers"] = [];
  for (const answer of answers) {
    if (
      !answer ||
      !isContentId(answer.questionId) ||
      seen.has(answer.questionId) ||
      !Array.isArray(answer.selectedAnswerIds) ||
      answer.selectedAnswerIds.length < 1 ||
      answer.selectedAnswerIds.length > 200 ||
      !answer.selectedAnswerIds.every(isContentId) ||
      new Set(answer.selectedAnswerIds).size !== answer.selectedAnswerIds.length
    )
      return undefined;
    seen.add(answer.questionId);
    clean.push({
      questionId: answer.questionId,
      selectedAnswerIds: [...answer.selectedAnswerIds].sort(),
    });
  }
  clean.sort((a, b) =>
    a.questionId < b.questionId ? -1 : a.questionId > b.questionId ? 1 : 0,
  );
  return {
    attemptId,
    scopeId,
    scopeType,
    quizMode,
    assessmentVersion,
    startedAt,
    answers: clean,
  };
}

export function gradeDemoQuiz(
  quiz: NormalizedQuiz,
  definition: DemoQuizDefinition,
) {
  if (quiz.answers.length !== definition.questions.length) return undefined;
  const byId = new Map(
    definition.questions.map((question) => [question.id, question]),
  );
  const results = [];
  for (const answer of quiz.answers) {
    const question = byId.get(answer.questionId);
    if (
      !question ||
      (question.type === "single-choice" &&
        answer.selectedAnswerIds.length !== 1) ||
      !answer.selectedAnswerIds.every((choice) =>
        question.optionIds.includes(choice),
      )
    )
      return undefined;
    const isCorrect = isExactSelection(
      question.correctAnswerIds,
      answer.selectedAnswerIds,
    );
    results.push({ ...answer, questionVersion: definition.version, isCorrect });
  }
  return results;
}
