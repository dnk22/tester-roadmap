import type {
  ISODateTime,
  MutationResult,
  QuestionProgress,
  QuizMode,
} from "../../data-core/dataContracts.ts";
import type {
  CreateQuizRequest,
  DesignatedAssessment,
  QuizQuestion,
  QuizScope,
  SubmitQuizRequest,
} from "./quizSchemas.ts";

export type QuizPurpose = CreateQuizRequest["purpose"];
/** Small published ancestry surface used for eligibility, never answer data. */
export type QuizCurriculum = {
  resolveDomain(id: string): { entry: { id: string } } | undefined;
  resolveModule(
    id: string,
  ): { entry: { id: string; domainId: string } } | undefined;
  resolveLesson(
    id: string,
  ): { entry: { id: string; moduleId: string } } | undefined;
  listLessons(moduleId: string): readonly { entry: { id: string } }[];
};

export type QuestionFacts = {
  lastResult?: QuestionProgress["lastResult"];
  bookmarked?: boolean;
};

export type AssignmentInputs = {
  registry: QuizCurriculum;
  questions: readonly unknown[];
  assessment?: DesignatedAssessment;
  facts?: ReadonlyMap<string, QuestionFacts>;
  now: number;
  random: () => number;
};

export type AssignedQuestion = Readonly<{
  questionId: string;
  questionVersion: number;
  lessonId: string;
  type: QuizQuestion["type"];
  content: string;
  options: readonly Readonly<QuizQuestion["options"][number]>[];
}>;

export type QuizAssignment = Readonly<{
  attemptId: string;
  purpose: QuizPurpose;
  scope: Readonly<QuizScope>;
  mode: QuizMode;
  assessmentVersion: number | null;
  questions: readonly AssignedQuestion[];
  createdAt: ISODateTime;
  expiresAt: ISODateTime;
}>;

type GradingKey = Readonly<{
  questionId: string;
  correctAnswerIds: readonly string[];
  explanation: string;
  references: readonly Readonly<QuizQuestion["references"][number]>[];
}>;

// Use only in trusted grading contexts or isolated fixtures. Account UI receives QuizAssignment, never the key.
export type QuizSnapshot = Readonly<{
  assignment: QuizAssignment;
  grading: readonly GradingKey[];
}>;

export type QuizResult = {
  attemptId: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  score: number;
  passed: boolean | null;
  submittedAt: ISODateTime;
  questionResults: {
    questionId: string;
    questionVersion: number;
    lessonId: string;
    selectedAnswerIds: string[];
    correctAnswerIds: string[];
    isCorrect: boolean;
    explanation: string;
    references: QuizQuestion["references"];
  }[];
};

// Only the logical contract. Guest/Account adapters and storage are separate checkpoints.
export interface QuizRepository {
  createAssignment(request: CreateQuizRequest): Promise<QuizAssignment>;
  submitQuiz(request: SubmitQuizRequest): Promise<MutationResult<QuizResult>>;
}
