import type {
  ArtifactSummary,
  Bookmark,
  DeleteArtifactRequest,
  DeleteArtifactResult,
  OpenPracticeRequest,
  PracticeArtifact,
  PracticeAttemptDetail,
  PracticeSubmissionResult,
  SaveArtifactRequest,
  SetBookmarkRequest,
  SetBookmarkResult,
  SubmitPracticeRequest,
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
} from "../../../../src/features/data-core/dataContracts.ts";
import type { DataResult } from "../../../../src/features/data-core/dataErrors.ts";

type ReadOptions = Readonly<{ signal?: AbortSignal }>;
type WriteOptions = Readonly<{ signal?: AbortSignal }>;
type OpenLessonRequest = { lessonId: string; operationId: string };
export interface LearningRepository {
  getLessonStatusMap(
    lessonIds?: readonly string[],
    options?: ReadOptions,
  ): Promise<DataResult<LessonStatusMap>>;
  openLesson(
    request: OpenLessonRequest,
    options?: WriteOptions,
  ): Promise<DataResult<MutationResult<LessonProgress>>>;
}

export interface ReviewRepository {
  getQuestionProgress(
    questionIds: readonly string[],
    options?: ReadOptions,
  ): Promise<DataResult<QuestionProgress[]>>;
  submitQuiz(
    request: SubmitQuizRequest,
    options?: WriteOptions,
  ): Promise<DataResult<MutationResult<QuizSubmissionResult>>>;
}

export interface PracticeRepository {
  getPracticeProgress(
    practiceIds: readonly string[],
    options?: ReadOptions,
  ): Promise<DataResult<PracticeProgress[]>>;
  openPractice(
    request: OpenPracticeRequest,
    options?: WriteOptions,
  ): Promise<DataResult<MutationResult<PracticeProgress>>>;
  submitPractice(
    request: SubmitPracticeRequest,
    options?: WriteOptions,
  ): Promise<DataResult<MutationResult<PracticeSubmissionResult>>>;
  getPracticeAttemptDetail(
    attemptId: string,
  ): Promise<DataResult<PracticeAttemptDetail>>;
}

export interface BookmarksRepository {
  setBookmark(
    request: SetBookmarkRequest,
    options?: WriteOptions,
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
  saveArtifact(
    request: SaveArtifactRequest,
    options?: WriteOptions,
  ): Promise<DataResult<MutationResult<PracticeArtifact>>>;
  deleteArtifact(
    request: DeleteArtifactRequest,
    options?: WriteOptions,
  ): Promise<DataResult<MutationResult<DeleteArtifactResult>>>;
  getArtifactDetail(artifactId: string): Promise<DataResult<PracticeArtifact>>;
}

export interface ProgressRepository {
  getProgressSummary(
    scope?: Scope,
    options?: ReadOptions,
  ): Promise<DataResult<ProgressSummary>>;
}
