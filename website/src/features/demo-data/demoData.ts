import type { DataResult } from "../data-core/dataErrors.ts";
import type {
  ArtifactSummary,
  Bookmark,
  LessonStatusMap,
  PracticeAttemptSummary,
  ProgressSummary,
  QuizAttemptSummary,
} from "../data-core/dataContracts.ts";
import { createLocalHistoryRepository } from "../data-core/history/localHistory.ts";
import { createRemoteHistoryRepository } from "../data-core/history/remoteHistory.ts";
import { createLocalLearningRepository } from "../data-core/learning/localLearning.ts";
import { createRemoteLearningRepository } from "../data-core/learning/remoteLearning.ts";
import {
  createLocalArtifactsRepository,
  createLocalBookmarksRepository,
} from "../data-core/practice/localCollections.ts";
import { createLocalPracticeRepository } from "../data-core/practice/localPractice.ts";
import {
  createRemoteArtifactsRepository,
  createRemoteBookmarksRepository,
} from "../data-core/practice/remoteCollections.ts";
import { createLocalReviewRepository } from "../data-core/review/localReview.ts";
import type { PendingRequest } from "../data-core/sync/pendingContract.ts";
import {
  getDemoPractice,
  getDemoQuiz,
  isDemoLesson,
  isDemoTarget,
} from "./demoCatalog.ts";
import type { PreviewRuntime } from "./previewRuntime.ts";

const cancelled = { ok: false, reason: "CANCELLED" } as const;
const knownPractice = (id: string) => Boolean(getDemoPractice(id));

export type DemoSnapshot = {
  lessons: LessonStatusMap;
  quizzes: QuizAttemptSummary[];
  practices: PracticeAttemptSummary[];
  bookmarks: Bookmark[];
  artifacts: ArtifactSummary[];
  summary: ProgressSummary;
};

export async function loadDemoSnapshot(
  runtime: PreviewRuntime,
): Promise<DataResult<DemoSnapshot>> {
  const { db, host, client } = runtime;
  const sync = host.account();
  if (sync && client) {
    const current = () => host.account() === sync;
    const boot = await host.bootstrap();
    if (!boot.ok || !current()) return boot.ok ? cancelled : boot;
    return load(
      createRemoteLearningRepository(client, current),
      createRemoteHistoryRepository(client, current),
      createRemoteBookmarksRepository(client, current),
      createRemoteArtifactsRepository(client, current),
    );
  }
  return host.runAsGuest((owner) =>
    load(
      createLocalLearningRepository(db, owner, isDemoLesson),
      createLocalHistoryRepository(db, owner, isDemoLesson),
      createLocalBookmarksRepository(db, owner, isDemoTarget),
      createLocalArtifactsRepository(db, owner, knownPractice),
    ),
  );
}

async function load(
  learning: Pick<
    ReturnType<typeof createLocalLearningRepository>,
    "getLessonStatusMap"
  >,
  history: ReturnType<typeof createLocalHistoryRepository>,
  bookmarks: ReturnType<typeof createLocalBookmarksRepository>,
  artifacts: ReturnType<typeof createLocalArtifactsRepository>,
): Promise<DataResult<DemoSnapshot>> {
  const [lesson, quiz, practice, bookmark, artifact, summary] =
    await Promise.all([
      learning.getLessonStatusMap(),
      history.getQuizHistory({ limit: 5 }),
      history.getPracticeHistory({ limit: 5 }),
      bookmarks.getBookmarks({ limit: 20 }),
      artifacts.getArtifacts({ limit: 5 }),
      history.getProgressSummary(),
    ]);
  if (!lesson.ok) return lesson;
  if (!quiz.ok) return quiz;
  if (!practice.ok) return practice;
  if (!bookmark.ok) return bookmark;
  if (!artifact.ok) return artifact;
  if (!summary.ok) return summary;
  return {
    ok: true,
    value: {
      lessons: lesson.value,
      quizzes: quiz.value.items,
      practices: practice.value.items,
      bookmarks: bookmark.value.items,
      artifacts: artifact.value.items,
      summary: summary.value,
    },
  };
}

function writeResult(result: DataResult<unknown>): DataResult<"saved"> {
  return result.ok ? { ok: true, value: "saved" } : result;
}

export async function recordDemoAction(
  runtime: PreviewRuntime,
  request: PendingRequest,
): Promise<DataResult<"saved" | "queued">> {
  const { db, host } = runtime;
  const account = host.account();
  if (account) {
    const outcome = await account.enqueue(request);
    if (host.account() !== account) return cancelled;
    if (outcome.ok) return { ok: true, value: "queued" };
    return {
      ok: false,
      reason:
        outcome.reason === "QUEUE_FULL" ? "STORAGE_QUOTA" : outcome.reason,
    };
  }
  return host.runAsGuest(async (owner) => {
    switch (request.kind) {
      case "OPEN_LESSON":
        return writeResult(
          await createLocalLearningRepository(
            db,
            owner,
            isDemoLesson,
          ).openLesson(request.input),
        );
      case "SUBMIT_QUIZ":
        return writeResult(
          await createLocalReviewRepository(db, owner, getDemoQuiz).submitQuiz(
            request.input,
          ),
        );
      case "OPEN_PRACTICE":
      case "SUBMIT_PRACTICE": {
        const practice = createLocalPracticeRepository(
          db,
          owner,
          getDemoPractice,
        );
        return writeResult(
          await (request.kind === "OPEN_PRACTICE"
            ? practice.openPractice(request.input)
            : practice.submitPractice(request.input)),
        );
      }
      case "SET_BOOKMARK":
        return writeResult(
          await createLocalBookmarksRepository(
            db,
            owner,
            isDemoTarget,
          ).setBookmark(request.input),
        );
      case "SAVE_ARTIFACT":
      case "DELETE_ARTIFACT": {
        const artifacts = createLocalArtifactsRepository(
          db,
          owner,
          knownPractice,
        );
        return writeResult(
          await (request.kind === "SAVE_ARTIFACT"
            ? artifacts.saveArtifact(request.input)
            : artifacts.deleteArtifact(request.input)),
        );
      }
    }
  });
}
