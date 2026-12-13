import type {
  DailyActivity,
  LessonProgress,
  MutationResult,
  QuestionProgress,
  QuizSubmissionResult,
} from "../../../../../src/features/data-core/dataContracts.ts";
import type { DataResult } from "../../../../../src/features/data-core/dataErrors.ts";
import type {
  LessonRow,
  QuestionRow,
  UserDataDatabase,
} from "../local/dataDatabase.ts";
import {
  type GuestDataOwner,
  ObsoleteDataOwnerError,
  assertGuestOwner,
} from "../local/localOwner.ts";
import { isContentId } from "../../../../../src/features/data-core/learning/lessonContract.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import type { ReviewRepository } from "../repositories.ts";
import {
  type DemoQuizCatalog,
  gradeDemoQuiz,
  normalizeQuiz,
  type NormalizedQuiz,
} from "./quizContract.ts";

const GUEST_QUIZ_HISTORY_LIMIT = 100;

function iso(timestamp: number) {
  return new Date(timestamp).toISOString();
}

function lessonDto(row: LessonRow): LessonProgress {
  return {
    ...row,
    startedAt: iso(row.startedAt),
    completedAt: row.completedAt === null ? null : iso(row.completedAt),
    lastAccessedAt: iso(row.lastAccessedAt),
    updatedAt: iso(row.updatedAt),
  };
}

function questionDto(row: QuestionRow): QuestionProgress {
  return {
    ...row,
    firstAnsweredAt: iso(row.firstAnsweredAt),
    lastAnsweredAt: iso(row.lastAnsweredAt),
    updatedAt: iso(row.updatedAt),
  };
}

function checkedCount(value: number) {
  if (!Number.isInteger(value) || value < 0 || value > 2_147_483_647)
    throw new RangeError("Invalid activity count");
  return value;
}

async function submissionHash(quiz: NormalizedQuiz) {
  const canonicalStart = quiz.startedAt
    .replace(/\+00:00$/, "Z")
    .replace(
      /(?:\.(\d{1,6}))?Z$/,
      (_match, fraction: string | undefined) =>
        "." + (fraction ?? "").padEnd(6, "0") + "Z",
    );
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(
      JSON.stringify([
        "SUBMIT_QUIZ",
        quiz.scopeType,
        quiz.scopeId,
        quiz.quizMode,
        quiz.assessmentVersion,
        canonicalStart,
        quiz.answers,
      ]),
    ),
  );
  return [...new Uint8Array(hash)]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
}

export function createLocalReviewRepository(
  db: UserDataDatabase,
  owner: GuestDataOwner,
  catalog: DemoQuizCatalog,
  now = Date.now,
): ReviewRepository {
  return {
    async getQuestionProgress(questionIds, options) {
      if (!owner.isCurrent() || options?.signal?.aborted)
        return { ok: false, reason: "CANCELLED" };
      if (questionIds.some((id) => !isContentId(id)))
        return { ok: false, reason: "VALIDATION_ERROR" };
      try {
        const rows = await db.transaction(
          "r",
          [db.guestQuestionProgress, db.metadata],
          async () => {
            await assertGuestOwner(db, owner);
            return db.guestQuestionProgress.bulkGet([...new Set(questionIds)]);
          },
        );
        if (!owner.isCurrent() || options?.signal?.aborted)
          return { ok: false, reason: "CANCELLED" };
        return {
          ok: true,
          value: rows.flatMap((row) => (row ? [questionDto(row)] : [])),
        };
      } catch (error) {
        return { ok: false, reason: learningStorageError(error) };
      }
    },

    async submitQuiz(input) {
      if (!owner.isCurrent()) return { ok: false, reason: "CANCELLED" };
      const quiz = normalizeQuiz(input);
      if (!quiz) return { ok: false, reason: "VALIDATION_ERROR" };
      try {
        const payloadHash = await submissionHash(quiz);
        const result = await db.transaction(
          "rw",
          [
            db.guestLessonProgress,
            db.guestOperationReceipts,
            db.guestQuestionProgress,
            db.guestQuizAttempts,
            db.guestActivityDaily,
            db.metadata,
          ],
          async (): Promise<
            DataResult<MutationResult<QuizSubmissionResult>>
          > => {
            await assertGuestOwner(db, owner);
            const {
              attemptId,
              scopeType,
              scopeId,
              quizMode,
              assessmentVersion,
            } = quiz;
            const receipt = await db.guestOperationReceipts.get(attemptId);
            if (receipt)
              return receipt.operationType === "SUBMIT_QUIZ" &&
                receipt.payloadHash === payloadHash
                ? {
                    ok: true,
                    value: {
                      status: "ALREADY_PROCESSED",
                      operationId: attemptId,
                      processedAt: iso(receipt.processedAt),
                      resultReference: receipt.resultReference,
                    },
                  }
                : { ok: false, reason: "OPERATION_CONFLICT" };
            const at = now();
            const start = Date.parse(quiz.startedAt);
            if (start > at) return { ok: false, reason: "VALIDATION_ERROR" };
            const definition = catalog(scopeType, scopeId);
            if (!definition) return { ok: false, reason: "CONTENT_NOT_FOUND" };
            if (definition.version !== assessmentVersion)
              return { ok: false, reason: "CONTENT_VERSION_MISMATCH" };
            const answers = gradeDemoQuiz(quiz, definition);
            if (!answers) return { ok: false, reason: "VALIDATION_ERROR" };
            if (await db.guestQuizAttempts.get(attemptId))
              return { ok: false, reason: "OPERATION_CONFLICT" };

            const totalQuestions = answers.length;
            const correctAnswers = answers.filter(
              (answer) => answer.isCorrect,
            ).length;
            const incorrectAnswers = totalQuestions - correctAnswers;
            await db.guestQuizAttempts.add({
              id: attemptId,
              scopeType,
              scopeId,
              quizMode,
              assessmentVersion,
              totalQuestions,
              correctAnswers,
              incorrectAnswers,
              startedAt: start,
              submittedAt: at,
              answers,
            });
            for (const answer of answers) {
              const old = await db.guestQuestionProgress.get(answer.questionId);
              await db.guestQuestionProgress.put({
                questionId: answer.questionId,
                lastQuestionVersion: answer.questionVersion,
                lastResult: answer.isCorrect ? "CORRECT" : "INCORRECT",
                attemptCount: checkedCount((old?.attemptCount ?? 0) + 1),
                correctCount: checkedCount(
                  (old?.correctCount ?? 0) + Number(answer.isCorrect),
                ),
                incorrectCount: checkedCount(
                  (old?.incorrectCount ?? 0) + Number(!answer.isCorrect),
                ),
                firstAnsweredAt: old?.firstAnsweredAt ?? at,
                lastAnsweredAt: Math.max(old?.lastAnsweredAt ?? at, at),
                updatedAt: Math.max(old?.updatedAt ?? at, at),
              });
            }

            const passed =
              scopeType === "LESSON"
                ? 2 * correctAnswers >= totalQuestions
                : null;
            let lesson =
              scopeType === "LESSON"
                ? await db.guestLessonProgress.get(scopeId)
                : undefined;
            const completed = passed === true && lesson?.status !== "COMPLETED";
            if (completed) {
              lesson = {
                lessonId: scopeId,
                status: "COMPLETED",
                startedAt: lesson?.startedAt ?? at,
                completedAt: Math.max(lesson?.startedAt ?? at, at),
                lastAccessedAt: lesson?.lastAccessedAt ?? at,
                updatedAt: Math.max(lesson?.updatedAt ?? at, at),
              };
              await db.guestLessonProgress.put(lesson);
            }
            const activityDate = iso(at).slice(0, 10);
            const old = await db.guestActivityDaily.get(activityDate);
            const daily: DailyActivity = {
              activityDate,
              lessonsCompleted: checkedCount(
                (old?.lessonsCompleted ?? 0) + Number(completed),
              ),
              quizSubmissions: checkedCount((old?.quizSubmissions ?? 0) + 1),
              questionsAnswered: checkedCount(
                (old?.questionsAnswered ?? 0) + totalQuestions,
              ),
              practiceSubmissions: old?.practiceSubmissions ?? 0,
            };
            await db.guestActivityDaily.put(daily);
            const expired = await db.guestQuizAttempts
              .orderBy("[submittedAt+id]")
              .reverse()
              .offset(GUEST_QUIZ_HISTORY_LIMIT)
              .primaryKeys();
            if (expired.length) await db.guestQuizAttempts.bulkDelete(expired);
            if (!owner.isCurrent()) throw new ObsoleteDataOwnerError();
            await db.guestOperationReceipts.add({
              operationId: attemptId,
              operationType: "SUBMIT_QUIZ",
              payloadHash,
              resultReference: attemptId,
              processedAt: at,
            });
            return {
              ok: true,
              value: {
                attemptId,
                totalQuestions,
                correctAnswers,
                incorrectAnswers,
                passed,
                score: (100 * correctAnswers) / totalQuestions,
                submittedAt: iso(at),
                questionResults: answers.map(({ questionId, isCorrect }) => ({
                  questionId,
                  isCorrect,
                })),
                lessonProgress: lesson ? lessonDto(lesson) : null,
              },
            };
          },
        );
        return owner.isCurrent() ? result : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return { ok: false, reason: learningStorageError(error) };
      }
    },
  };
}
