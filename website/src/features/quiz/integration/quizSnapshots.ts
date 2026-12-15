import type { Locale } from "../../../i18n/locales.ts";
import { confirmedDesignatedPass } from "../../data-core/learning/progressV2.ts";
import type {
  AccountQuizHistoryV2,
  GuestQuizRowV2,
} from "../../data-core/history/historyV2.ts";
import type { TargetQuizDraft } from "../../data-core/local/draftsV2.ts";
import type { AccountQuizRpcResult } from "../../data-core/review/quizRpcContractsV2.ts";
import type { QuizAssignment, QuizResult } from "../core/quizContracts.ts";
import type {
  LocalizedMarkdown,
  QuestionPresentation,
  QuizDraft,
  QuizMarkdownNode,
  QuizWorkspaceResult,
} from "../workspace/quizPresentation.ts";

type Prepare = (value: string) => Promise<readonly QuizMarkdownNode[]>;

export function workspaceAssignment(draft: TargetQuizDraft): QuizAssignment {
  return {
    attemptId: draft.attemptId,
    purpose: draft.purpose,
    scope: draft.scope,
    mode: draft.mode,
    assessmentVersion: draft.assessmentVersion,
    questions: draft.questions,
    createdAt: new Date(draft.createdAt).toISOString(),
    expiresAt: new Date(draft.expiresAt).toISOString(),
  };
}

export function workspaceDraft(draft: TargetQuizDraft): QuizDraft {
  return {
    attemptId: draft.attemptId,
    activeQuestionId: draft.questions[draft.currentQuestionIndex]?.questionId,
    answers: draft.answers,
  };
}

async function localized(prepare: Prepare, vi: string, en?: string) {
  const original = await prepare(vi);
  return en === undefined
    ? { vi: original }
    : { vi: original, en: await prepare(en) };
}

/** The caller loads the existing safe structural renderer only for a visible attempt. */
export async function assignmentPresentation(
  draft: TargetQuizDraft,
  prepare: Prepare,
  isCurrent: () => boolean,
) {
  const result: Record<string, QuestionPresentation> = Object.create(null);
  for (const question of draft.questions) {
    if (!isCurrent()) return undefined;
    const english = question.translations?.en;
    const options = await Promise.all(
      question.options.map(
        async ({ id, content }, index) =>
          [
            id,
            await localized(prepare, content, english?.options[index]?.content),
          ] as const,
      ),
    );
    result[question.questionId] = {
      questionVersion: question.questionVersion,
      prompt: await localized(prepare, question.content, english?.content),
      options: Object.fromEntries(options),
    };
  }
  return isCurrent() ? result : undefined;
}

type CompletedAccountQuiz = Exclude<
  AccountQuizRpcResult,
  { status: "ALREADY_PROCESSED" }
>;
type QuizReference =
  QuizResult["questionResults"][number]["references"][number];

export async function accountWorkspaceResult(
  result: CompletedAccountQuiz,
  locale: Locale,
  prepare: Prepare,
): Promise<QuizWorkspaceResult> {
  const explanations: Record<string, LocalizedMarkdown> = Object.create(null);
  const questionResults = [];
  for (const question of result.questionResults) {
    const { explanation, references, translations, ...fact } = question;
    const en = translations?.en;
    explanations[fact.questionId] = await localized(
      prepare,
      explanation,
      en?.explanation,
    );
    questionResults.push({
      ...fact,
      explanation,
      references: (locale === "en" && en ? en.references : references) ?? [],
    });
  }
  return { result: { ...result, questionResults }, explanations };
}

export type QuizHistoryDetail = GuestQuizRowV2 | AccountQuizHistoryV2;

export function historicalQuestion(
  answer: QuizHistoryDetail["answers"][number],
  locale: Locale,
) {
  const snapshot = answer.questionSnapshot;
  if (!snapshot) return null;
  const translated =
    "translations" in snapshot && locale === "en"
      ? snapshot.translations?.en
      : undefined;
  const originalLocale =
    "locale" in snapshot ? snapshot.locale : ("vi" as const);
  return {
    lessonId: snapshot.lessonId,
    locale: translated ? ("en" as const) : originalLocale,
    str: (translated ?? snapshot).content,
    options: (translated ?? snapshot).options,
    explanation: (translated ?? snapshot).explanation,
    references: (translated ?? snapshot).references ?? [],
    correctIds: snapshot.correctAnswerIds,
    selectedIds: answer.selectedAnswerIds,
    isCorrect: answer.isCorrect,
  };
}

/** Presentation only. Never create a draft or read today's bank for a past result. */
export function projectHistory(history: QuizHistoryDetail, locale: Locale) {
  const answers: GuestQuizRowV2["answers"] = [];
  const questions: TargetQuizDraft["questions"] = [];
  for (const answer of history.answers) {
    const rendered = historicalQuestion(answer, locale);
    if (!answer.questionSnapshot || !rendered) return;
    const { questionId, questionVersion } = answer;
    const snapshot = {
      lessonId: rendered.lessonId,
      type: answer.questionSnapshot.type,
      content: rendered.str,
      options: rendered.options,
    };
    questions.push({ questionId, questionVersion, ...snapshot });
    answers.push({
      ...answer,
      questionSnapshot: {
        ...snapshot,
        correctAnswerIds: rendered.correctIds,
        explanation: rendered.explanation,
        references: rendered.references,
        locale: rendered.locale,
      },
    });
  }
  const row: GuestQuizRowV2 = {
    ...history,
    answers,
    startedAt: new Date(history.startedAt).getTime(),
    submittedAt: new Date(history.submittedAt).getTime(),
  };
  return {
    row,
    assignment: { questions, purpose: row.purpose, attemptId: row.id },
    draftView: {
      attemptId: row.id,
      answers: Object.fromEntries(
        answers.map((a) => [a.questionId, a.selectedAnswerIds]),
      ),
    },
  };
}
export async function guestWorkspaceResult(
  history: GuestQuizRowV2,
  prepare: Prepare,
): Promise<QuizWorkspaceResult> {
  const explanations: Record<string, LocalizedMarkdown> = Object.create(null);
  const questionResults = [];
  for (const answer of history.answers) {
    const snapshot = answer.questionSnapshot;
    const nodes = await prepare(snapshot.explanation);
    explanations[answer.questionId] =
      snapshot.locale === "vi"
        ? { vi: nodes }
        : { vi: [], en: nodes, originalLocale: "en" };
    const references: QuizReference[] = snapshot.references ?? [];
    questionResults.push({
      questionId: answer.questionId,
      questionVersion: answer.questionVersion,
      lessonId: snapshot.lessonId,
      selectedAnswerIds: answer.selectedAnswerIds,
      correctAnswerIds: snapshot.correctAnswerIds,
      isCorrect: answer.isCorrect,
      explanation: snapshot.explanation,
      references,
    });
  }
  return {
    result: {
      attemptId: history.id,
      totalQuestions: history.totalQuestions,
      correctAnswers: history.correctAnswers,
      incorrectAnswers: history.incorrectAnswers,
      submittedAt: new Date(history.submittedAt).toISOString(),
      score: (100 * history.correctAnswers) / history.totalQuestions,
      // Projection of committed facts only; this never grants progress or writes state.
      passed:
        history.purpose === "CUSTOM_QUIZ"
          ? null
          : confirmedDesignatedPass(
              history.correctAnswers,
              history.totalQuestions,
            ),
      questionResults,
    },
    explanations,
  };
}

export async function guestConfirmedPresentation(
  history: GuestQuizRowV2,
  prepare: Prepare,
): Promise<Record<string, QuestionPresentation>> {
  const present: Record<string, QuestionPresentation> = Object.create(null);
  for (const answer of history.answers) {
    const snapshot = answer.questionSnapshot;
    const localizedOriginal = async (
      str: string,
    ): Promise<LocalizedMarkdown> => {
      const nodes = await prepare(str);
      return snapshot.locale === "vi"
        ? { vi: nodes }
        : { vi: [], en: nodes, originalLocale: "en" };
    };
    present[answer.questionId] = {
      questionVersion: answer.questionVersion,
      prompt: await localizedOriginal(snapshot.content),
      options: Object.fromEntries(
        await Promise.all(
          snapshot.options.map(
            async ({ id, content }) =>
              [id, await localizedOriginal(content)] as const,
          ),
        ),
      ),
    };
  }
  return present;
}
