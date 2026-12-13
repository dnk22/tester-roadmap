import type {
  ActivityItem,
  DailyActivity,
  Page,
  PageInput,
  PracticeAttemptSummary,
  ProgressSummary,
  QuizAttemptSummary,
  QuizAttemptDetail,
  Scope,
} from "../../../../../src/features/data-core/dataContracts.ts";
import type { DataResult } from "../../../../../src/features/data-core/dataErrors.ts";

export type QuizHistoryInput = PageInput & { scope?: Scope };
export type PracticeHistoryInput = PageInput & { practiceId?: string };
type ReadOptions = Readonly<{ signal?: AbortSignal }>;

export interface HistoryRepository {
  getQuizHistory(
    input?: QuizHistoryInput,
    options?: ReadOptions,
  ): Promise<DataResult<Page<QuizAttemptSummary>>>;
  getQuizAttemptDetail(
    id: string,
    options?: ReadOptions,
  ): Promise<DataResult<QuizAttemptDetail>>;
  getPracticeHistory(
    input?: PracticeHistoryInput,
    options?: ReadOptions,
  ): Promise<DataResult<Page<PracticeAttemptSummary>>>;
  getProgressSummary(
    scope?: Scope,
    options?: ReadOptions,
  ): Promise<DataResult<ProgressSummary>>;
  getDailyActivity(
    from: string,
    to: string,
    options?: ReadOptions,
  ): Promise<DataResult<DailyActivity[]>>;
  getRecentActivity(
    limit?: number,
    options?: ReadOptions,
  ): Promise<DataResult<ActivityItem[]>>;
}
