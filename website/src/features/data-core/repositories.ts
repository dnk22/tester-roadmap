import type {
  ArtifactSummary,
  Bookmark,
  LessonProgress,
  LessonStatusMap,
  MutationResult,
  Page,
  PageInput,
  PracticeProgress,
  ProgressSummary,
  QuestionProgress,
  QuizSubmissionResult,
  SubmitQuizRequest,
  Scope,
  TargetType,
} from "./dataContracts.ts";
import type { DataResult } from "./dataErrors.ts";

type ReadOptions = Readonly<{ signal?: AbortSignal }>;
type OpenLessonRequest = { lessonId: string; operationId: string };
type OpenPracticeRequest = { practiceId: string; operationId: string };
type SetBookmarkRequest = {
  operationId: string;
  targetType: TargetType;
  targetId: string;
  bookmarked: boolean;
};
type SetBookmarkResult = Omit<Bookmark, "createdAt"> & {
  bookmarked: boolean;
  createdAt: string | null;
};

export interface LearningRepository {
  getLessonStatusMap(
    lessonIds?: readonly string[],
    options?: ReadOptions,
  ): Promise<DataResult<LessonStatusMap>>;
  openLesson(
    request: OpenLessonRequest,
  ): Promise<DataResult<MutationResult<LessonProgress>>>;
}

export interface ReviewRepository {
  getQuestionProgress(
    questionIds: readonly string[],
    options?: ReadOptions,
  ): Promise<DataResult<QuestionProgress[]>>;
  submitQuiz(
    request: SubmitQuizRequest,
  ): Promise<DataResult<MutationResult<QuizSubmissionResult>>>;
}

export interface PracticeRepository {
  getPracticeProgress(
    practiceIds: readonly string[],
    options?: ReadOptions,
  ): Promise<DataResult<PracticeProgress[]>>;
  openPractice(
    request: OpenPracticeRequest,
  ): Promise<DataResult<MutationResult<PracticeProgress>>>;
}

export interface BookmarksRepository {
  setBookmark(
    request: SetBookmarkRequest,
  ): Promise<DataResult<MutationResult<SetBookmarkResult>>>;
  getBookmarks(
    input?: PageInput & { targetType?: TargetType },
    options?: ReadOptions,
  ): Promise<DataResult<Page<Bookmark>>>;
}

export interface ArtifactsRepository {
  getArtifacts(
    input?: PageInput & {
      practiceId?: string;
      artifactType?: ArtifactSummary["artifactType"];
    },
    options?: ReadOptions,
  ): Promise<DataResult<Page<ArtifactSummary>>>;
}

export interface ProgressRepository {
  getProgressSummary(
    scope?: Scope,
    options?: ReadOptions,
  ): Promise<DataResult<ProgressSummary>>;
}
