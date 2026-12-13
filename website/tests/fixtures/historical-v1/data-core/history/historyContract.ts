import { LEVELS, PHASES } from "../../../../../src/config/curriculum.ts";
import type {
  ActivityItem,
  DailyActivity,
  JsonObject,
  PracticeAttemptSummary,
  ProgressSummary,
  QuizAttemptDetail,
  QuizAttemptSummary,
  Scope,
} from "../../../../../src/features/data-core/dataContracts.ts";
import {
  isContentId,
  isJsonRecord,
  isLessonStatus,
  isOperationId,
  isUtcTimestamp,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";

export function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function validHistoryScope(scope: unknown): scope is Scope {
  if (!isJsonRecord(scope) || !isContentId(scope.scopeId)) return false;
  switch (scope.scopeType) {
    case "GLOBAL":
      return scope.scopeId === "global";
    case "LEVEL":
      return LEVELS.some((level) => level.id === scope.scopeId);
    case "PHASE":
      return PHASES.some((phase) => phase.id === scope.scopeId);
    case "LESSON":
      return true;
    default:
      return false;
  }
}

function validQuizMode(
  value: unknown,
): value is QuizAttemptSummary["quizMode"] {
  return (
    value === "ALL" ||
    value === "RANDOM" ||
    value === "INCORRECT" ||
    value === "UNANSWERED" ||
    value === "BOOKMARKED"
  );
}

function validAssessment(
  value: unknown,
): value is PracticeAttemptSummary["assessmentResult"] {
  return (
    value === "PASSED" ||
    value === "FAILED" ||
    value === "SELF_ASSESSED" ||
    value === "NOT_ASSESSED"
  );
}

function validScore(value: unknown): value is number | null {
  return (
    value === null ||
    (typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 100)
  );
}

export function parseQuizHistoryRow(
  value: unknown,
  columns = false,
): QuizAttemptSummary | undefined {
  if (!isJsonRecord(value)) return undefined;
  const get = (dto: string, db: string) => value[columns ? db : dto];
  const { id } = value;
  const scope = {
    scopeType: get("scopeType", "scope_type"),
    scopeId: get("scopeId", "scope_id"),
  };
  const mode = get("quizMode", "quiz_mode");
  const version = get("assessmentVersion", "assessment_version");
  const total = get("totalQuestions", "total_questions"),
    correct = get("correctAnswers", "correct_answers"),
    incorrect = get("incorrectAnswers", "incorrect_answers");
  const started = get("startedAt", "started_at"),
    submitted = get("submittedAt", "submitted_at");
  if (
    !isOperationId(id) ||
    !validHistoryScope(scope) ||
    !validQuizMode(mode) ||
    (scope.scopeType === "LESSON" && mode !== "ALL") ||
    !isContentId(version) ||
    !isCount(total) ||
    total < 1 ||
    total > 200 ||
    !isCount(correct) ||
    !isCount(incorrect) ||
    correct + incorrect !== total ||
    !isUtcTimestamp(started) ||
    !isUtcTimestamp(submitted) ||
    Date.parse(started) > Date.parse(submitted)
  )
    return undefined;
  return {
    id,
    ...scope,
    quizMode: mode,
    assessmentVersion: version,
    totalQuestions: total,
    correctAnswers: correct,
    incorrectAnswers: incorrect,
    startedAt: started,
    submittedAt: submitted,
  };
}

export function parsePracticeHistoryRow(
  value: unknown,
): PracticeAttemptSummary | undefined {
  if (!isJsonRecord(value)) return undefined;
  const {
    id,
    practice_id,
    practice_version,
    completion_status,
    assessment_result,
    score,
    started_at,
    submitted_at,
  } = value;
  if (
    !isOperationId(id) ||
    !isContentId(practice_id) ||
    !isContentId(practice_version) ||
    !isLessonStatus(completion_status) ||
    !validAssessment(assessment_result) ||
    !validScore(score) ||
    !isUtcTimestamp(started_at) ||
    !isUtcTimestamp(submitted_at) ||
    Date.parse(started_at) > Date.parse(submitted_at)
  )
    return undefined;
  return {
    id,
    practiceId: practice_id,
    practiceVersion: practice_version,
    completionStatus: completion_status,
    assessmentResult: assessment_result,
    score,
    startedAt: started_at,
    submittedAt: submitted_at,
  };
}

export function parseQuizAttemptDetail(
  value: unknown,
): QuizAttemptDetail | undefined {
  const item = parseQuizHistoryRow(value);
  if (
    !item ||
    !isJsonRecord(value) ||
    !Array.isArray(value.answers) ||
    value.answers.length !== item.totalQuestions
  )
    return undefined;
  const used = new Set<string>();
  const answers: QuizAttemptDetail["answers"] = [];
  for (const answer of value.answers) {
    if (
      !isJsonRecord(answer) ||
      !isContentId(answer.questionId) ||
      used.has(answer.questionId) ||
      !isContentId(answer.questionVersion) ||
      !Array.isArray(answer.selectedAnswerIds) ||
      answer.selectedAnswerIds.length === 0 ||
      answer.selectedAnswerIds.length > 200 ||
      !answer.selectedAnswerIds.every(isContentId) ||
      new Set(answer.selectedAnswerIds).size !==
        answer.selectedAnswerIds.length ||
      typeof answer.isCorrect !== "boolean"
    )
      return undefined;
    used.add(answer.questionId);
    answers.push({
      questionId: answer.questionId,
      questionVersion: answer.questionVersion,
      selectedAnswerIds: [...answer.selectedAnswerIds],
      isCorrect: answer.isCorrect,
    });
  }
  return answers.filter((answer) => answer.isCorrect).length ===
    item.correctAnswers
    ? { ...item, answers }
    : undefined;
}

function utcDay(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    isUtcTimestamp(value + "T00:00:00Z")
  );
}

export function validActivityWindow(from: string, to: string) {
  return (
    utcDay(from) &&
    utcDay(to) &&
    to >= from &&
    Date.parse(to) - Date.parse(from) <= 365 * 86_400_000
  );
}

export function parseDailyRow(value: unknown): DailyActivity | undefined {
  if (!isJsonRecord(value)) return undefined;
  const {
    activity_date,
    lessons_completed,
    quiz_submissions,
    questions_answered,
    practice_submissions,
  } = value;
  if (
    !utcDay(activity_date) ||
    !isCount(lessons_completed) ||
    !isCount(quiz_submissions) ||
    !isCount(questions_answered) ||
    !isCount(practice_submissions)
  )
    return undefined;
  return {
    activityDate: activity_date,
    lessonsCompleted: lessons_completed,
    quizSubmissions: quiz_submissions,
    questionsAnswered: questions_answered,
    practiceSubmissions: practice_submissions,
  };
}

export function validRecentLimit(value: number) {
  return Number.isInteger(value) && value >= 1 && value <= 100;
}

export function parseActivity(value: unknown): ActivityItem | undefined {
  if (!isJsonRecord(value)) return undefined;
  const { type, id, contentId, occurredAt, summary } = value;
  if (
    typeof id !== "string" ||
    !id ||
    id.length > 512 ||
    !isContentId(contentId) ||
    !isUtcTimestamp(occurredAt) ||
    !isJsonRecord(summary)
  )
    return undefined;
  let safe: JsonObject;
  switch (type) {
    case "LESSON_COMPLETED":
      if (summary.status !== "COMPLETED") return undefined;
      safe = { status: "COMPLETED" };
      break;
    case "QUIZ_SUBMITTED":
      if (
        !validHistoryScope({
          scopeType: summary.scopeType,
          scopeId: contentId,
        }) ||
        typeof summary.scopeType !== "string" ||
        !isCount(summary.totalQuestions) ||
        summary.totalQuestions < 1 ||
        summary.totalQuestions > 200 ||
        !isCount(summary.correctAnswers) ||
        summary.correctAnswers > summary.totalQuestions
      )
        return undefined;
      safe = {
        scopeType: summary.scopeType,
        totalQuestions: summary.totalQuestions,
        correctAnswers: summary.correctAnswers,
      };
      break;
    case "PRACTICE_SUBMITTED":
      if (
        !isLessonStatus(summary.completionStatus) ||
        !validAssessment(summary.assessmentResult) ||
        !validScore(summary.score)
      )
        return undefined;
      safe = {
        completionStatus: summary.completionStatus,
        assessmentResult: summary.assessmentResult,
        score: summary.score,
      };
      break;
    case "BOOKMARK_SAVED":
      if (
        summary.targetType !== "LESSON" &&
        summary.targetType !== "QUESTION" &&
        summary.targetType !== "PRACTICE"
      )
        return undefined;
      safe = { targetType: summary.targetType };
      break;
    case "ARTIFACT_SAVED":
      if (
        summary.artifactType !== "NOTE" &&
        summary.artifactType !== "TEST_CASE" &&
        summary.artifactType !== "BUG_REPORT"
      )
        return undefined;
      safe = { artifactType: summary.artifactType };
      break;
    default:
      return undefined;
  }
  return { type, id, contentId, occurredAt, summary: safe };
}

export function demoFreeProgress(
  quiz: number | null,
  practice: number | null,
): ProgressSummary {
  return {
    completedLessons: 0,
    answeredQuestions: 0,
    completedPractices: 0,
    correctAnswers: 0,
    totalAnswers: 0,
    publishedLessons: 0,
    publishedQuestions: 0,
    publishedPractices: 0,
    latestCorrectQuestions: 0,
    quizSubmissions: quiz,
    practiceSubmissions: practice,
    learnPercentage: null,
    reviewCoveragePercentage: null,
    practicePercentage: null,
    currentAccuracyPercentage: null,
    attemptAccuracyPercentage: null,
  };
}

export function parseProgress(
  value: unknown,
  global: boolean,
): ProgressSummary | undefined {
  if (!isJsonRecord(value)) return undefined;
  const quiz = value.quizSubmissions,
    practice = value.practiceSubmissions;
  if (
    global
      ? !isCount(quiz) || !isCount(practice)
      : quiz !== null || practice !== null
  )
    return undefined;
  if (
    !(quiz === null || isCount(quiz)) ||
    !(practice === null || isCount(practice))
  )
    return undefined;
  const expected = demoFreeProgress(quiz, practice);
  for (const [key, field] of Object.entries(expected))
    if (value[key] !== field) return undefined;
  return expected;
}
