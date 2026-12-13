import Dexie from "dexie";
import type {
  ActivityItem,
  JsonObject,
  PracticeAttemptSummary,
  QuizAttemptSummary,
  Scope,
} from "../../../../../src/features/data-core/dataContracts.ts";
import {
  isContentId,
  isOperationId,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import type { DataResult } from "../../../../../src/features/data-core/dataErrors.ts";
import { assertGuestOwner, type GuestDataOwner } from "../local/localOwner.ts";
import {
  attemptBoundary,
  attemptPage,
} from "../../../../../src/features/data-core/history/attemptCursor.ts";
import {
  demoFreeProgress,
  isCount,
  validActivityWindow,
  validHistoryScope,
  validRecentLimit,
} from "./historyContract.ts";
import type { HistoryRepository } from "./historyRepository.ts";

const GLOBAL = { scopeType: "GLOBAL", scopeId: "global" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const iso = (at: number) => new Date(at).toISOString();

type TableName =
  | "guestQuizAttempts"
  | "guestPracticeAttempts"
  | "guestActivityDaily"
  | "guestLessonProgress"
  | "guestBookmarks"
  | "guestArtifacts";

export function createLocalHistoryRepository(
  db: UserDataDatabase,
  owner: GuestDataOwner,
  knownLesson: (lessonId: string) => boolean,
): HistoryRepository {
  async function read<T>(
    tables: TableName[],
    signal: AbortSignal | undefined,
    apply: () => Promise<DataResult<T>>,
  ): Promise<DataResult<T>> {
    const current = () => owner.isCurrent() && !signal?.aborted;
    if (!current()) return cancelled;
    try {
      const result = await db.transaction(
        "r",
        [db.metadata, ...tables.map((table) => db[table])],
        async () => {
          await assertGuestOwner(db, owner);
          return await apply();
        },
      );
      return current() ? result : cancelled;
    } catch (error) {
      return { ok: false, reason: learningStorageError(error) };
    }
  }

  return {
    async getQuizHistory(input = {}, options) {
      const scope = input.scope;
      if (scope !== undefined && !validHistoryScope(scope)) return invalid;
      const boundary = attemptBoundary(
        "guest",
        "quiz",
        [scope?.scopeType ?? null, scope?.scopeId ?? null],
        input,
      );
      if (!boundary) return invalid;

      return read(["guestQuizAttempts"], options?.signal, async () => {
        const after = boundary.after;
        const rows = scope
          ? db.guestQuizAttempts
              .where("[scopeType+scopeId+submittedAt+id]")
              .between(
                [scope.scopeType, scope.scopeId, Dexie.minKey, Dexie.minKey],
                after
                  ? [
                      scope.scopeType,
                      scope.scopeId,
                      Date.parse(after[0]),
                      after[1],
                    ]
                  : [
                      scope.scopeType,
                      scope.scopeId,
                      Dexie.maxKey,
                      Dexie.maxKey,
                    ],
                true,
                false,
              )
              .reverse()
          : after
            ? db.guestQuizAttempts
                .where("[submittedAt+id]")
                .below([Date.parse(after[0]), after[1]])
                .reverse()
            : db.guestQuizAttempts.orderBy("[submittedAt+id]").reverse();
        const data: QuizAttemptSummary[] = (
          await rows.limit(boundary.limit + 1).toArray()
        ).map((row) => ({
          id: row.id,
          scopeType: row.scopeType,
          scopeId: row.scopeId,
          quizMode: row.quizMode,
          assessmentVersion: row.assessmentVersion,
          totalQuestions: row.totalQuestions,
          correctAnswers: row.correctAnswers,
          incorrectAnswers: row.incorrectAnswers,
          startedAt: iso(row.startedAt),
          submittedAt: iso(row.submittedAt),
        }));
        return { ok: true, value: attemptPage(boundary, data) };
      });
    },

    async getQuizAttemptDetail(id, options) {
      if (!isOperationId(id)) return invalid;
      return read(["guestQuizAttempts"], options?.signal, async () => {
        const row = await db.guestQuizAttempts.get(id);
        return row
          ? {
              ok: true,
              value: {
                ...row,
                startedAt: iso(row.startedAt),
                submittedAt: iso(row.submittedAt),
              },
            }
          : { ok: false, reason: "NOT_FOUND" };
      });
    },

    async getPracticeHistory(input = {}, options) {
      const practice = input.practiceId;
      if (practice !== undefined && !isContentId(practice)) return invalid;
      const boundary = attemptBoundary(
        "guest",
        "practice",
        [practice ?? null],
        input,
      );
      if (!boundary) return invalid;
      return read(["guestPracticeAttempts"], options?.signal, async () => {
        const after = boundary.after;
        const rows = practice
          ? db.guestPracticeAttempts
              .where("[practiceId+submittedAt+id]")
              .between(
                [practice, Dexie.minKey, Dexie.minKey],
                after
                  ? [practice, Date.parse(after[0]), after[1]]
                  : [practice, Dexie.maxKey, Dexie.maxKey],
                true,
                false,
              )
              .reverse()
          : after
            ? db.guestPracticeAttempts
                .where("[submittedAt+id]")
                .below([Date.parse(after[0]), after[1]])
                .reverse()
            : db.guestPracticeAttempts.orderBy("[submittedAt+id]").reverse();
        const data: PracticeAttemptSummary[] = (
          await rows.limit(boundary.limit + 1).toArray()
        ).map((row) => ({
          id: row.id,
          practiceId: row.practiceId,
          practiceVersion: row.practiceVersion,
          completionStatus: row.completionStatus,
          assessmentResult: row.assessmentResult,
          score: row.score,
          startedAt: iso(row.startedAt),
          submittedAt: iso(row.submittedAt),
        }));
        return { ok: true, value: attemptPage(boundary, data) };
      });
    },

    async getProgressSummary(scope: Scope = GLOBAL, options) {
      if (
        !validHistoryScope(scope) ||
        (scope.scopeType === "LESSON" && !knownLesson(scope.scopeId))
      )
        return invalid;
      return read(["guestActivityDaily"], options?.signal, async () => {
        if (scope.scopeType !== "GLOBAL")
          return { ok: true, value: demoFreeProgress(null, null) };
        let quiz = 0,
          practice = 0;
        await db.guestActivityDaily.each((day) => {
          quiz += day.quizSubmissions;
          practice += day.practiceSubmissions;
        });
        return isCount(quiz) && isCount(practice)
          ? { ok: true, value: demoFreeProgress(quiz, practice) }
          : { ok: false, reason: "INTERNAL_ERROR" };
      });
    },

    async getDailyActivity(from, to, options) {
      if (!validActivityWindow(from, to)) return invalid;
      return read(["guestActivityDaily"], options?.signal, async () => {
        const rows = await db.guestActivityDaily
          .where("activityDate")
          .between(from, to, true, true)
          .limit(366)
          .toArray();
        return {
          ok: true,
          value: rows.map((row) => ({
            activityDate: row.activityDate,
            lessonsCompleted: row.lessonsCompleted,
            quizSubmissions: row.quizSubmissions,
            questionsAnswered: row.questionsAnswered,
            practiceSubmissions: row.practiceSubmissions,
          })),
        };
      });
    },

    async getRecentActivity(limit = 100, options) {
      if (!validRecentLimit(limit)) return invalid;
      return read(
        [
          "guestLessonProgress",
          "guestQuizAttempts",
          "guestPracticeAttempts",
          "guestBookmarks",
          "guestArtifacts",
        ],
        options?.signal,
        async () => {
          const [lessons, quiz, practice, bookmarks, artifacts] =
            await Promise.all([
              db.guestLessonProgress
                .where("status")
                .equals("COMPLETED")
                .toArray(),
              db.guestQuizAttempts
                .orderBy("[submittedAt+id]")
                .reverse()
                .limit(limit)
                .toArray(),
              db.guestPracticeAttempts
                .orderBy("[submittedAt+id]")
                .reverse()
                .limit(limit)
                .toArray(),
              db.guestBookmarks
                .orderBy("[createdAt+targetType+targetId]")
                .reverse()
                .limit(limit)
                .toArray(),
              db.guestArtifacts
                .orderBy("[updatedAt+id]")
                .reverse()
                .limit(limit)
                .toArray(),
            ]);
          const events: { time: number; item: ActivityItem }[] = [];
          function add(
            type: ActivityItem["type"],
            time: number,
            id: string,
            contentId: string,
            summary: JsonObject,
          ) {
            events.push({
              time,
              item: { type, id, contentId, occurredAt: iso(time), summary },
            });
          }
          for (const row of lessons)
            if (row.completedAt !== null)
              add(
                "LESSON_COMPLETED",
                row.completedAt,
                row.lessonId,
                row.lessonId,
                { status: "COMPLETED" },
              );
          for (const row of quiz)
            add("QUIZ_SUBMITTED", row.submittedAt, row.id, row.scopeId, {
              scopeType: row.scopeType,
              totalQuestions: row.totalQuestions,
              correctAnswers: row.correctAnswers,
            });
          for (const row of practice)
            add("PRACTICE_SUBMITTED", row.submittedAt, row.id, row.practiceId, {
              completionStatus: row.completionStatus,
              assessmentResult: row.assessmentResult,
              score: row.score,
            });
          for (const row of bookmarks)
            add(
              "BOOKMARK_SAVED",
              row.createdAt,
              row.targetType + ":" + JSON.stringify(row.targetId),
              row.targetId,
              { targetType: row.targetType },
            );
          for (const row of artifacts)
            add("ARTIFACT_SAVED", row.updatedAt, row.id, row.practiceId, {
              artifactType: row.artifactType,
            });
          const compare = (a: string, b: string) =>
            a < b ? -1 : a > b ? 1 : 0;
          events.sort(
            (a, b) =>
              b.time - a.time ||
              compare(a.item.type, b.item.type) ||
              compare(b.item.id, a.item.id),
          );
          return {
            ok: true,
            value: events.slice(0, limit).map((event) => event.item),
          };
        },
      );
    },
  };
}
