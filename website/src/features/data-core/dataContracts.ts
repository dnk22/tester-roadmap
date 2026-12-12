export type LessonStatus = "IN_PROGRESS" | "COMPLETED";
export type PracticeStatus = LessonStatus;
export type AssessmentResult =
  "PASSED" | "FAILED" | "SELF_ASSESSED" | "NOT_ASSESSED";
export type QuizScopeType = "LESSON" | "PHASE" | "LEVEL" | "GLOBAL";
export type QuizMode =
  "ALL" | "RANDOM" | "INCORRECT" | "UNANSWERED" | "BOOKMARKED";
export type TargetType = "LESSON" | "QUESTION" | "PRACTICE";
export type ArtifactType = "TEST_CASE" | "BUG_REPORT" | "NOTE";
export type ISODateTime = string;
export type JsonObject = { [key: string]: JsonValue };
export type JsonValue =
  null | boolean | number | string | JsonValue[] | JsonObject;
export type Page<T> = { items: T[]; nextCursor: string | null };
export type PageInput = { cursor?: string; limit?: number };
export type Scope = { scopeType: QuizScopeType; scopeId: string };

export type LessonProgress = {
  lessonId: string;
  status: LessonStatus;
  startedAt: ISODateTime;
  completedAt: ISODateTime | null;
  lastAccessedAt: ISODateTime;
  updatedAt: ISODateTime;
};
export type LessonStatusMap = Record<string, LessonStatus>;
export type QuestionProgress = {
  questionId: string;
  lastQuestionVersion: string;
  lastResult: "CORRECT" | "INCORRECT";
  attemptCount: number;
  correctCount: number;
  incorrectCount: number;
  firstAnsweredAt: ISODateTime;
  lastAnsweredAt: ISODateTime;
  updatedAt: ISODateTime;
};
export type PracticeProgress = {
  practiceId: string;
  completionStatus: PracticeStatus;
  latestAssessmentResult: AssessmentResult;
  attemptCount: number;
  passedCount: number;
  failedCount: number;
  startedAt: ISODateTime;
  completedAt: ISODateTime | null;
  lastAttemptedAt: ISODateTime | null;
  updatedAt: ISODateTime;
};
export type QuizAttemptDetail = Scope & {
  id: string;
  quizMode: QuizMode;
  assessmentVersion: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  startedAt: ISODateTime;
  submittedAt: ISODateTime;
  answers: {
    questionId: string;
    questionVersion: string;
    selectedAnswerIds: string[];
    isCorrect: boolean;
  }[];
};
export type PracticeAttemptDetail = {
  id: string;
  practiceId: string;
  practiceVersion: string;
  completionStatus: PracticeStatus;
  assessmentResult: AssessmentResult;
  score: number | null;
  resultSummary: JsonObject;
  startedAt: ISODateTime;
  submittedAt: ISODateTime;
};
export type ArtifactSummary = {
  id: string;
  practiceId: string;
  artifactType: ArtifactType;
  title: string;
  schemaVersion: number;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};
export type PracticeArtifact = ArtifactSummary & { content: JsonObject };
export type Bookmark = {
  targetType: TargetType;
  targetId: string;
  createdAt: ISODateTime;
};
export type DailyActivity = {
  activityDate: string;
  lessonsCompleted: number;
  quizSubmissions: number;
  questionsAnswered: number;
  practiceSubmissions: number;
};
export type OperationType =
  | "OPEN_LESSON"
  | "SUBMIT_QUIZ"
  | "OPEN_PRACTICE"
  | "SUBMIT_PRACTICE"
  | "SET_BOOKMARK"
  | "SAVE_ARTIFACT"
  | "DELETE_ARTIFACT";
export type AlreadyProcessed = {
  status: "ALREADY_PROCESSED";
  operationId: string;
  processedAt: ISODateTime;
  resultReference: string | null;
};
export type MutationResult<T> = T | AlreadyProcessed;
export type BootstrapSummary = {
  completedLessons: number;
  answeredQuestions: number;
  completedPractices: number;
  correctAnswers: number;
  totalAnswers: number;
};
export type ProgressSummary = BootstrapSummary & {
  publishedLessons: number;
  publishedQuestions: number;
  publishedPractices: number;
  latestCorrectQuestions: number;
  quizSubmissions: number | null;
  practiceSubmissions: number | null;
  learnPercentage: number | null;
  reviewCoveragePercentage: number | null;
  practicePercentage: number | null;
  currentAccuracyPercentage: number | null;
  attemptAccuracyPercentage: number | null;
};
export type SubmitQuizRequest = Scope & {
  attemptId: string;
  quizMode: QuizMode;
  assessmentVersion: string;
  startedAt: ISODateTime;
  answers: { questionId: string; selectedAnswerIds: string[] }[];
};
export type QuizSubmissionResult = {
  attemptId: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  score: number;
  passed: boolean | null;
  submittedAt: ISODateTime;
  questionResults: { questionId: string; isCorrect: boolean }[];
  lessonProgress: LessonProgress | null;
};
export type OpenPracticeRequest = { practiceId: string; operationId: string };
export type SubmitPracticeRequest = {
  attemptId: string;
  practiceId: string;
  practiceVersion: string;
  startedAt: ISODateTime;
  submission: JsonObject;
};
export type PracticeSubmissionResult = {
  attemptId: string;
  practiceId: string;
  completionStatus: PracticeStatus;
  assessmentResult: AssessmentResult;
  score: number | null;
  resultSummary: JsonObject;
  submittedAt: ISODateTime;
  practiceProgress: PracticeProgress;
};
export type SaveArtifactRequest = {
  operationId: string;
  artifactId: string;
  practiceId: string;
  artifactType: ArtifactType;
  title: string;
  content: JsonObject;
  schemaVersion: number;
};
export type DeleteArtifactRequest = { operationId: string; artifactId: string };
export type DeleteArtifactResult = { artifactId: string; deleted: boolean };
export type SetBookmarkRequest = {
  operationId: string;
  targetType: TargetType;
  targetId: string;
  bookmarked: boolean;
};
export type SetBookmarkResult = Omit<Bookmark, "createdAt"> & {
  bookmarked: boolean;
  createdAt: ISODateTime | null;
};
export type QuizAttemptSummary = Omit<QuizAttemptDetail, "answers">;
export type PracticeAttemptSummary = Omit<
  PracticeAttemptDetail,
  "resultSummary"
>;
export type ActivityItem = {
  type:
    | "LESSON_COMPLETED"
    | "QUIZ_SUBMITTED"
    | "PRACTICE_SUBMITTED"
    | "BOOKMARK_SAVED"
    | "ARTIFACT_SAVED";
  id: string;
  contentId: string;
  occurredAt: ISODateTime;
  summary: JsonObject;
};
