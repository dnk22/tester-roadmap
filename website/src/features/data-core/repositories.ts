import type { DataResult } from "./dataErrors.ts";

// Logical application read/write boundaries only; no database or wire schema.
export type LessonProgress = Readonly<{
  lessonId: string;
  status: "IN_PROGRESS" | "COMPLETED";
}>;

export type QuestionProgress = Readonly<{
  questionId: string;
  result: "CORRECT" | "INCORRECT";
  attempts: number;
  correct: number;
  incorrect: number;
}>;

export type PracticeProgress = Readonly<{
  practiceId: string;
  status: "IN_PROGRESS" | "COMPLETED";
  assessment: "PASSED" | "FAILED" | "SELF_ASSESSED" | "NOT_ASSESSED";
}>;

export type BookmarkTarget = Readonly<{
  type: "LESSON" | "QUESTION" | "PRACTICE";
  id: string;
}>;

export type ArtifactSummary = Readonly<{
  id: string;
  practiceId: string;
  type: "TEST_CASE" | "BUG_REPORT" | "NOTE";
  title: string;
}>;

export type ProgressCounts = Readonly<{ done: number; total: number }>;
export type ProgressSummary = Readonly<{
  learning: ProgressCounts;
  review: ProgressCounts;
  practice: ProgressCounts;
}>;

export type DataReadOptions = Readonly<{ signal?: AbortSignal }>;
export type DataPage<T> = Readonly<{
  items: readonly T[];
  nextCursor: string | null;
}>;

export interface LearningRepository {
  getLessonProgress(
    lessonId: string,
    options?: DataReadOptions,
  ): Promise<DataResult<LessonProgress | null>>;
  openLesson(
    lessonId: string,
    operationId?: string,
  ): Promise<DataResult<LessonProgress>>;
}

export interface ReviewRepository {
  getQuestionProgress(
    ids: readonly string[],
    options?: DataReadOptions,
  ): Promise<DataResult<readonly QuestionProgress[]>>;
}

export interface PracticeRepository {
  getPracticeProgress(
    practiceId: string,
    options?: DataReadOptions,
  ): Promise<DataResult<PracticeProgress | null>>;
  openPractice(
    practiceId: string,
    operationId?: string,
  ): Promise<DataResult<PracticeProgress>>;
}

export interface BookmarksRepository {
  setBookmark(
    target: BookmarkTarget,
    bookmarked: boolean,
    operationId: string,
  ): Promise<DataResult<boolean>>;
  listBookmarks(
    cursor?: string,
    options?: DataReadOptions,
  ): Promise<DataResult<DataPage<BookmarkTarget>>>;
}

export interface ArtifactsRepository {
  listArtifacts(
    practiceId: string,
    cursor?: string,
    options?: DataReadOptions,
  ): Promise<DataResult<DataPage<ArtifactSummary>>>;
}

export interface ProgressRepository {
  getSummary(options?: DataReadOptions): Promise<DataResult<ProgressSummary>>;
}
