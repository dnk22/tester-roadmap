import type {
  AssignedQuestion,
  QuizAssignment,
} from "../core/quizContracts.ts";
import type { QuizDraft } from "./quizPresentation.ts";

export function quizSelection(
  question: AssignedQuestion,
  selection: readonly string[] = [],
) {
  const chosen = new Set(selection);
  const ordered = question.options
    .filter(({ id }) => chosen.has(id))
    .map(({ id }) => id);
  return question.type === "SINGLE_CHOICE" && ordered.length > 1 ? [] : ordered;
}

export function readQuizDraft(
  assignment: Pick<QuizAssignment, "questions" | "attemptId">,
  draft: QuizDraft,
) {
  const matching = assignment.attemptId === draft.attemptId;
  const answers = new Map<string, string[]>();
  for (const question of assignment.questions) {
    const ids = quizSelection(
      question,
      matching && Object.hasOwn(draft.answers, question.questionId)
        ? draft.answers[question.questionId]
        : undefined,
    );
    if (ids.length) answers.set(question.questionId, ids);
  }
  const activeIndex = matching
    ? assignment.questions.findIndex(
        ({ questionId }) => questionId === draft.activeQuestionId,
      )
    : -1;
  return { answers, activeIndex: Math.max(0, activeIndex) };
}

export function quizSubmission(
  assignment: Pick<QuizAssignment, "questions" | "attemptId">,
  answers: ReadonlyMap<string, readonly string[]>,
) {
  if (!assignment.questions.length) return undefined;
  const ordered = assignment.questions.map((question) => ({
    questionId: question.questionId,
    selectedAnswerIds: quizSelection(
      question,
      answers.get(question.questionId),
    ),
  }));
  if (ordered.some(({ selectedAnswerIds }) => !selectedAnswerIds.length))
    return undefined;
  return { attemptId: assignment.attemptId, answers: ordered };
}
