import type { QuizScope } from "../../quiz/core/quizSchemas.ts";
import type {
  ISODateTime,
  LessonStatus,
  LessonStatusMap,
} from "../dataContracts.ts";

export type DerivedLearningState = LessonStatus | "NOT_STARTED" | "UNAVAILABLE";
export type LearningProgressSummary = {
  publishedLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  publishedModules: number | null;
  completedModules: number | null;
  passedModuleQuizzes: number | null;
  lessonCompletionPercentage: number | null;
  moduleCompletionPercentage: number | null;
};
export type QuizProgressSummary = {
  publishedQuestions: number;
  answeredQuestions: number;
  unansweredQuestions: number;
  currentVersionAnsweredQuestions: number;
  currentCorrectQuestions: number;
  currentIncorrectQuestions: number;
  needsReviewQuestions: number;
  totalAnswers: number;
  correctAnswers: number;
  incorrectAnswers: number;
  coveragePercentage: number | null;
  currentAccuracyPercentage: number | null;
  attemptAccuracyPercentage: number | null;
};
export type PracticeProgressSummary = {
  publishedPractices: number;
  completedPractices: number;
  inProgressPractices: number;
  completionPercentage: number | null;
};
export type ProgressSummaryV2 = {
  scope: QuizScope;
  learning: LearningProgressSummary;
  quiz: QuizProgressSummary;
  practice: PracticeProgressSummary;
  activity: {
    quizSubmissions: number | null;
    practiceSubmissions: number | null;
  };
};
export type BootstrapV2 = {
  lessonStatusMap: LessonStatusMap;
  summary: ProgressSummaryV2;
  lastAccessedLessonId: string | null;
  updatedAt: ISODateTime;
};

export function ratio(numerator: number, denominator: number) {
  return denominator === 0 ? null : (100 * numerator) / denominator;
}

export function confirmedDesignatedPass(correct: number, total: number) {
  return total > 0 && 2 * correct >= total;
}

export function lessonCompletion(
  status: LessonStatus | undefined,
  submission?: {
    purpose: "LESSON_QUIZ" | "MODULE_QUIZ" | "CUSTOM_QUIZ";
    confirmed: boolean;
    correct: number;
    total: number;
  },
): LessonStatus | "NOT_STARTED" {
  if (
    status === "COMPLETED" ||
    (submission?.confirmed &&
      submission.purpose === "LESSON_QUIZ" &&
      confirmedDesignatedPass(submission.correct, submission.total))
  )
    return "COMPLETED";
  return status ?? "NOT_STARTED";
}

export function moduleCompletion(facts: {
  eligible: boolean;
  lessons: readonly (LessonStatus | undefined)[];
  assessmentVersion: number | null;
  passedVersions: readonly number[];
  startedDesignatedQuiz: boolean;
}): DerivedLearningState {
  if (
    !facts.eligible ||
    !facts.lessons.length ||
    facts.assessmentVersion === null
  )
    return "UNAVAILABLE";
  if (
    facts.lessons.every((status) => status === "COMPLETED") &&
    facts.passedVersions.includes(facts.assessmentVersion)
  )
    return "COMPLETED";
  if (
    facts.lessons.some(Boolean) ||
    facts.passedVersions.length ||
    facts.startedDesignatedQuiz
  )
    return "IN_PROGRESS";
  return "NOT_STARTED";
}

export function domainCompletion(
  modules: readonly DerivedLearningState[],
): DerivedLearningState {
  if (!modules.length || modules.includes("UNAVAILABLE")) return "UNAVAILABLE";
  if (modules.every((status) => status === "COMPLETED")) return "COMPLETED";
  return modules.some((status) => status !== "NOT_STARTED")
    ? "IN_PROGRESS"
    : "NOT_STARTED";
}

type QuestionProgressFact = {
  attemptCount: number;
  correctCount: number;
  incorrectCount: number;
  lastResult: "CORRECT" | "INCORRECT";
  lastQuestionVersion: number;
};
export function questionDisplay(
  progress: QuestionProgressFact | undefined,
  version: number,
) {
  if (!progress?.attemptCount) return "UNANSWERED";
  return progress.lastQuestionVersion === version
    ? progress.lastResult
    : "NEEDS_REVIEW";
}

export function quizMetrics(
  published: ReadonlyMap<string, number> | undefined,
  progress: ReadonlyMap<string, QuestionProgressFact>,
): QuizProgressSummary | undefined {
  if (!published) return undefined;
  let correct = 0,
    incorrect = 0,
    needsReview = 0,
    correctAnswers = 0,
    incorrectAnswers = 0;
  for (const [id, version] of published) {
    const record = progress.get(id);
    if (!record?.attemptCount) continue;
    const result = questionDisplay(record, version);
    if (result === "CORRECT") correct++;
    else if (result === "INCORRECT") incorrect++;
    else needsReview++;
    correctAnswers += record.correctCount;
    incorrectAnswers += record.incorrectCount;
  }
  const current = correct + incorrect,
    answered = current + needsReview;
  const total = correctAnswers + incorrectAnswers;
  return {
    publishedQuestions: published.size,
    answeredQuestions: answered,
    unansweredQuestions: published.size - answered,
    currentVersionAnsweredQuestions: current,
    currentCorrectQuestions: correct,
    currentIncorrectQuestions: incorrect,
    needsReviewQuestions: needsReview,
    totalAnswers: total,
    correctAnswers,
    incorrectAnswers,
    coveragePercentage: ratio(answered, published.size),
    currentAccuracyPercentage: ratio(correct, current),
    attemptAccuracyPercentage: ratio(correctAnswers, total),
  };
}

export function practiceMetrics(
  eligibleIds: readonly string[] | undefined,
  progress: ReadonlyMap<string, LessonStatus>,
): PracticeProgressSummary | undefined {
  if (!eligibleIds) return undefined;
  const ids = new Set(eligibleIds);
  let completed = 0,
    started = 0;
  for (const id of ids) {
    const status = progress.get(id);
    if (status === "COMPLETED") completed++;
    else if (status === "IN_PROGRESS") started++;
  }
  return {
    publishedPractices: ids.size,
    completedPractices: completed,
    inProgressPractices: started,
    completionPercentage: ratio(completed, ids.size),
  };
}

export function learningMetrics(
  scope: QuizScope,
  lessons: readonly (LessonStatus | undefined)[] | undefined,
  modules:
    | readonly { state: DerivedLearningState; currentPass: boolean }[]
    | undefined,
): LearningProgressSummary | undefined {
  if (
    !lessons ||
    (scope.scopeType !== "LESSON" &&
      (!modules || modules.some((row) => row.state === "UNAVAILABLE")))
  )
    return undefined;
  const completedLessons = lessons.filter(
    (status) => status === "COMPLETED",
  ).length;
  const inProgressLessons = lessons.filter(
    (status) => status === "IN_PROGRESS",
  ).length;
  const applicableModules = scope.scopeType === "LESSON" ? undefined : modules;
  const publishedModules = applicableModules?.length ?? null;
  const completedModules =
    applicableModules?.filter((row) => row.state === "COMPLETED").length ??
    null;
  return {
    publishedLessons: lessons.length,
    completedLessons,
    inProgressLessons,
    publishedModules,
    completedModules,
    passedModuleQuizzes:
      applicableModules?.filter((row) => row.currentPass).length ?? null,
    lessonCompletionPercentage: ratio(completedLessons, lessons.length),
    moduleCompletionPercentage:
      completedModules === null || publishedModules === null
        ? null
        : ratio(completedModules, publishedModules),
  };
}

export function activityMetrics(
  exact:
    | Readonly<{ quizSubmissions: number; practiceSubmissions: number }>
    | undefined,
): ProgressSummaryV2["activity"] {
  // Counts cannot be reconstructed from the bounded retained history.
  return {
    quizSubmissions: exact?.quizSubmissions ?? null,
    practiceSubmissions: exact?.practiceSubmissions ?? null,
  };
}

type GuestModuleProgressFacts = {
  moduleId: string;
  lessonIds: readonly string[];
  assessmentVersion: number | null;
};

export type GuestPublishedProgressScope = {
  scope: QuizScope;
  lessonIds: readonly string[];
  modules?: readonly GuestModuleProgressFacts[];
  practiceIds: readonly string[];
  /** Complete, revision-consistent eligible facts only. Undefined means unavailable. */
  questionVersions?: ReadonlyMap<string, number>;
};

export type GuestProgressFactsV2 = {
  lessons: ReadonlyMap<string, LessonStatus>;
  questions: ReadonlyMap<string, QuestionProgressFact>;
  practices: ReadonlyMap<string, LessonStatus>;
  passes: ReadonlyMap<string, readonly number[]>;
  retainedDesignatedModules: ReadonlySet<string>;
  totalActivity?: { quizSubmissions: number; practiceSubmissions: number };
};

export type GuestAggregateProgressV2 =
  | { kind: "COMPLETE"; summary: ProgressSummaryV2 }
  | { kind: "BANK_UNAVAILABLE"; partial: Omit<ProgressSummaryV2, "quiz"> };

/** Same formulas as Account SQL; no aggregation from incomplete bank pages. */
export function aggregateGuestProgressV2(
  published: GuestPublishedProgressScope,
  local: GuestProgressFactsV2,
): GuestAggregateProgressV2 | undefined {
  const { scope, lessonIds, modules, practiceIds, questionVersions } =
    published;
  const lessonStatuses = [...new Set(lessonIds)].map((id) =>
    local.lessons.get(id),
  );
  const eligibleModules = modules?.filter(
    (module) =>
      module.lessonIds.length !== 0 && module.assessmentVersion !== null,
  );
  const derivedModules = eligibleModules?.map((module) => {
    const versions = local.passes.get(module.moduleId) ?? [];
    const { assessmentVersion } = module;
    return {
      currentPass:
        assessmentVersion !== null && versions.includes(assessmentVersion),
      state: moduleCompletion({
        eligible: true,
        lessons: [...new Set(module.lessonIds)].map((id) =>
          local.lessons.get(id),
        ),
        assessmentVersion,
        passedVersions: versions,
        startedDesignatedQuiz: local.retainedDesignatedModules.has(
          module.moduleId,
        ),
      }),
    };
  });
  const learning = learningMetrics(scope, lessonStatuses, derivedModules);
  const practice = practiceMetrics(practiceIds, local.practices);
  if (!learning || !practice) return undefined;
  const activity = activityMetrics(
    scope.scopeType === "GLOBAL" ? local.totalActivity : undefined,
  );
  const quiz = quizMetrics(questionVersions, local.questions);
  return quiz
    ? {
        kind: "COMPLETE",
        summary: { scope, learning, quiz, practice, activity },
      }
    : {
        kind: "BANK_UNAVAILABLE",
        partial: { scope, learning, practice, activity },
      };
}
