import type {
  Bookmark,
  DailyActivity,
  LessonProgress,
  PracticeArtifact,
  PracticeAttemptDetail,
  PracticeProgress,
  QuestionProgress,
  QuizAttemptDetail,
} from "../dataContracts.ts";
import { GUEST_KEY, decodeGuest } from "../../../utils/guestProgress.ts";
import { isContentId, isOperationId } from "../learning/lessonContract.ts";
import {
  normalizeArtifact,
  parseDemoSubmission,
} from "../practice/practiceContract.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";

export type GuestSnapshot = {
  lessonProgress: LessonProgress[];
  questionProgress: QuestionProgress[];
  quizAttempts: QuizAttemptDetail[];
  practiceProgress: PracticeProgress[];
  practiceAttempts: PracticeAttemptDetail[];
  bookmarks: Bookmark[];
  artifacts: PracticeArtifact[];
  dailyActivity: DailyActivity[];
};
export type ActiveOwner = `guest:${string}` | `account:${string}`;
export type ResolvedOwner =
  { mode: "guest" } | { mode: "account"; userId: string };
export type OwnerState = {
  activeOwner: ActiveOwner | null;
  guestId: string | null;
  generation: string | null;
};
export type TransitionFence = {
  before: OwnerState;
  barrier: string;
  snapshot?: GuestSnapshot;
};

export class TransitionStorageError extends Error {
  constructor(
    readonly reason: "STORAGE_ERROR" | "STALE_OWNER" | "LEGACY_PENDING",
  ) {
    super(reason);
  }
}

const businessTables = (db: UserDataDatabase) => [
  db.guestLessonProgress,
  db.guestQuestionProgress,
  db.guestQuizAttempts,
  db.guestPracticeProgress,
  db.guestPracticeAttempts,
  db.guestBookmarks,
  db.guestArtifacts,
  db.guestActivityDaily,
];

const learningTables = (db: UserDataDatabase) => [
  ...businessTables(db),
  db.guestOperationReceipts,
  db.accountCache,
  db.pendingOperations,
  db.quizDrafts,
  db.practiceDrafts,
  db.legacyMigrationEvidence,
];

const iso = (value: number) => new Date(value).toISOString();
const nullable = (value: number | null) => (value === null ? null : iso(value));

async function readSnapshot(db: UserDataDatabase): Promise<GuestSnapshot> {
  const [
    lessons,
    questions,
    quizzes,
    practices,
    attempts,
    bookmarks,
    artifacts,
    daily,
  ] = await Promise.all([
    db.guestLessonProgress.toArray(),
    db.guestQuestionProgress.toArray(),
    db.guestQuizAttempts.toArray(),
    db.guestPracticeProgress.toArray(),
    db.guestPracticeAttempts.toArray(),
    db.guestBookmarks.toArray(),
    db.guestArtifacts.toArray(),
    db.guestActivityDaily.toArray(),
  ]);
  return {
    lessonProgress: lessons.map((row) => ({
      lessonId: row.lessonId,
      status: row.status,
      startedAt: iso(row.startedAt),
      completedAt: nullable(row.completedAt),
      lastAccessedAt: iso(row.lastAccessedAt),
      updatedAt: iso(row.updatedAt),
    })),
    questionProgress: questions.map((row) => ({
      questionId: row.questionId,
      lastQuestionVersion: row.lastQuestionVersion,
      lastResult: row.lastResult,
      attemptCount: row.attemptCount,
      correctCount: row.correctCount,
      incorrectCount: row.incorrectCount,
      firstAnsweredAt: iso(row.firstAnsweredAt),
      lastAnsweredAt: iso(row.lastAnsweredAt),
      updatedAt: iso(row.updatedAt),
    })),
    quizAttempts: quizzes.map((row) => ({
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
      answers: row.answers.map((answer) => {
        if (
          !Array.isArray(answer.selectedAnswerIds) ||
          !answer.selectedAnswerIds.every(isContentId)
        )
          throw new TransitionStorageError("STORAGE_ERROR");
        return {
          questionId: answer.questionId,
          questionVersion: answer.questionVersion,
          selectedAnswerIds: [...answer.selectedAnswerIds],
          isCorrect: answer.isCorrect,
        };
      }),
    })),
    practiceProgress: practices.map((row) => ({
      practiceId: row.practiceId,
      completionStatus: row.completionStatus,
      latestAssessmentResult: row.latestAssessmentResult,
      attemptCount: row.attemptCount,
      passedCount: row.passedCount,
      failedCount: row.failedCount,
      startedAt: iso(row.startedAt),
      completedAt: nullable(row.completedAt),
      lastAttemptedAt: nullable(row.lastAttemptedAt),
      updatedAt: iso(row.updatedAt),
    })),
    practiceAttempts: attempts.map((row) => {
      const resultSummary = parseDemoSubmission(row.resultSummary);
      if (!resultSummary) throw new TransitionStorageError("STORAGE_ERROR");
      return {
        id: row.id,
        practiceId: row.practiceId,
        practiceVersion: row.practiceVersion,
        completionStatus: row.completionStatus,
        assessmentResult: row.assessmentResult,
        score: row.score,
        resultSummary,
        startedAt: iso(row.startedAt),
        submittedAt: iso(row.submittedAt),
      };
    }),
    bookmarks: bookmarks.map((row) => ({
      targetId: row.targetId,
      targetType: row.targetType,
      createdAt: iso(row.createdAt),
    })),
    artifacts: artifacts.map((row) => {
      const {
        id,
        practiceId,
        artifactType,
        title,
        content,
        schemaVersion,
        createdAt,
        updatedAt,
      } = row;
      const valid = normalizeArtifact({
        operationId: id,
        artifactId: id,
        practiceId,
        artifactType,
        title,
        content,
        schemaVersion,
      });
      if (!valid) throw new TransitionStorageError("STORAGE_ERROR");
      return {
        id,
        practiceId,
        artifactType,
        title,
        content: valid.content,
        schemaVersion,
        createdAt: iso(createdAt),
        updatedAt: iso(updatedAt),
      };
    }),
    dailyActivity: daily.map((row) => ({
      activityDate: row.activityDate,
      lessonsCompleted: row.lessonsCompleted,
      quizSubmissions: row.quizSubmissions,
      questionsAnswered: row.questionsAnswered,
      practiceSubmissions: row.practiceSubmissions,
    })),
  };
}

function ownerKey(value: unknown): value is ActiveOwner {
  return (
    typeof value === "string" &&
    ((value.startsWith("guest:") && isOperationId(value.slice(6))) ||
      (value.startsWith("account:") && isOperationId(value.slice(8))))
  );
}

export function createDataTransitionStorage(
  db: UserDataDatabase,
  legacy: Pick<Storage, "getItem" | "removeItem">,
  newId = () => crypto.randomUUID(),
) {
  async function read(): Promise<OwnerState> {
    const [active, guest, generation, schema] = await db.metadata.bulkGet([
      "activeOwner",
      "guestId",
      "dataGeneration",
      "schemaVersion",
    ]);
    const activeOwner = active?.value ?? null;
    const guestId = guest?.value ?? null;
    const generationId = generation?.value ?? null;
    if (schema && schema.value !== 1)
      throw new TransitionStorageError("STORAGE_ERROR");
    if (
      (activeOwner !== null && !ownerKey(activeOwner)) ||
      (guestId !== null && !isOperationId(guestId)) ||
      (generationId !== null && !isOperationId(generationId))
    )
      throw new TransitionStorageError("STORAGE_ERROR");
    if (
      (activeOwner?.startsWith("guest:") &&
        activeOwner !== `guest:${guestId}`) ||
      (activeOwner?.startsWith("account:") && guestId !== null) ||
      (activeOwner !== null && generationId === null)
    )
      throw new TransitionStorageError("STORAGE_ERROR");
    return { activeOwner, guestId, generation: generationId };
  }

  async function claim(before: OwnerState) {
    const now = await read();
    if (
      now.activeOwner !== before.activeOwner ||
      now.generation !== before.generation ||
      now.guestId !== before.guestId
    )
      throw new TransitionStorageError("STALE_OWNER");
  }

  async function expectFence(token: TransitionFence) {
    const current = await read();
    if (current.activeOwner !== null || current.generation !== token.barrier)
      throw new TransitionStorageError("STALE_OWNER");
  }

  async function writeOwner(state: OwnerState) {
    await db.metadata.bulkPut([
      { key: "schemaVersion", value: 1 },
      { key: "activeOwner", value: state.activeOwner },
      { key: "dataGeneration", value: state.generation },
    ]);
    if (state.guestId)
      await db.metadata.put({ key: "guestId", value: state.guestId });
    else await db.metadata.delete("guestId");
    return state;
  }

  function assign(mode: ResolvedOwner, existingGuest?: string): OwnerState {
    if (mode.mode === "account" && !isOperationId(mode.userId))
      throw new TransitionStorageError("STORAGE_ERROR");
    const guestId = mode.mode === "guest" ? (existingGuest ?? newId()) : null;
    return {
      activeOwner:
        mode.mode === "account" ? `account:${mode.userId}` : `guest:${guestId}`,
      guestId,
      generation: newId(),
    };
  }

  async function clear(token: TransitionFence, target: ResolvedOwner) {
    const next = assign(target);
    return db.transaction(
      "rw",
      [db.metadata, ...learningTables(db)],
      async () => {
        await expectFence(token);
        // A coordinated caller must stop legacy writers first. Never clear other
        // localStorage keys: locale, layout, theme and the SDK session are separate.
        if (legacy.getItem(GUEST_KEY) !== null) {
          legacy.removeItem(GUEST_KEY);
          if (legacy.getItem(GUEST_KEY) !== null)
            throw new TransitionStorageError("LEGACY_PENDING");
        }
        for (const table of learningTables(db)) await table.clear();
        if (legacy.getItem(GUEST_KEY) !== null)
          throw new TransitionStorageError("LEGACY_PENDING");
        await db.metadata.clear();
        return writeOwner(next);
      },
    );
  }

  return {
    read,
    async begin(before: OwnerState, capture = false): Promise<TransitionFence> {
      const barrier = newId();
      return db.transaction(
        "rw",
        [db.metadata, ...(capture ? businessTables(db) : [])],
        async () => {
          await claim(before);
          if (
            capture &&
            (!before.activeOwner?.startsWith("guest:") ||
              legacy.getItem(GUEST_KEY) !== null)
          )
            throw new TransitionStorageError("LEGACY_PENDING");
          const snapshot = capture ? await readSnapshot(db) : undefined;
          await writeOwner({
            ...before,
            activeOwner: null,
            generation: barrier,
          });
          return {
            before,
            barrier,
            ...(snapshot === undefined ? {} : { snapshot }),
          };
        },
      );
    },

    async restore(token: TransitionFence) {
      return db.transaction("rw", db.metadata, async () => {
        await expectFence(token);
        return writeOwner({ ...token.before, generation: newId() });
      });
    },

    clear,

    // Called only after provider resolution, under the same exclusive lock
    // as explicit actions. No account mode hydrates until this succeeds.
    async reconcile(target: ResolvedOwner) {
      const current = await read();
      if (
        (target.mode === "account" &&
          current.activeOwner === `account:${target.userId}`) ||
        (target.mode === "guest" && current.activeOwner?.startsWith("guest:"))
      )
        return current;

      if (
        target.mode === "guest" &&
        current.activeOwner === null &&
        current.guestId
      ) {
        // A crashed pending Guest action can be restored only when the SDK
        // actually resolves to Guest. Account transitions never keep guestId.
        return db.transaction("rw", db.metadata, async () => {
          await claim(current);
          return writeOwner(assign(target, current.guestId ?? undefined));
        });
      }
      if (
        target.mode === "guest" &&
        current.activeOwner === null &&
        current.generation === null
      ) {
        const old = legacy.getItem(GUEST_KEY);
        let guestId;
        try {
          guestId = decodeGuest(old)?.guestId;
          if (guestId !== undefined && !isOperationId(guestId))
            throw new Error("Invalid guest identifier");
        } catch {
          throw new TransitionStorageError("LEGACY_PENDING");
        }
        return db.transaction("rw", db.metadata, async () => {
          await claim(current);
          return writeOwner(assign(target, guestId));
        });
      }
      const barrier = newId();
      await db.transaction("rw", db.metadata, async () => {
        await claim(current);
        await writeOwner({
          ...current,
          activeOwner: null,
          generation: barrier,
        });
      });
      return clear({ before: current, barrier }, target);
    },
  };
}
export type DataTransitionStorage = ReturnType<
  typeof createDataTransitionStorage
>;
