import type {
  PracticeAttemptDetail,
  PracticeProgress,
  PracticeSubmissionResult,
} from "../../../../../src/features/data-core/dataContracts.ts";
import {
  isContentId,
  isOperationId,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import type { PracticeRow, UserDataDatabase } from "../local/dataDatabase.ts";
import type { GuestDataOwner } from "../local/localOwner.ts";
import type { PracticeRepository } from "../repositories.ts";
import {
  canonicalUtc,
  iso,
  localPracticeAccess,
  LocalPracticeError,
} from "./localMutation.ts";
import {
  gradeDemoPractice,
  normalizePracticeSubmit,
  type PracticeCatalog,
  validOpenPractice,
} from "./demoPracticeContract.ts";

const GUEST_PRACTICE_HISTORY_LIMIT = 50;

function progress(row: PracticeRow): PracticeProgress {
  return {
    ...row,
    startedAt: iso(row.startedAt),
    updatedAt: iso(row.updatedAt),
    completedAt: row.completedAt === null ? null : iso(row.completedAt),
    lastAttemptedAt:
      row.lastAttemptedAt === null ? null : iso(row.lastAttemptedAt),
  };
}

function increment(value: number, by: number) {
  const next = value + by;
  if (!Number.isInteger(next) || next < 0 || next > 2_147_483_647)
    throw new LocalPracticeError("INTERNAL_ERROR");
  return next;
}

export function createLocalPracticeRepository(
  db: UserDataDatabase,
  owner: GuestDataOwner,
  catalog: PracticeCatalog,
  now = Date.now,
): PracticeRepository {
  const access = localPracticeAccess(db, owner, now);
  return {
    async getPracticeProgress(ids, options) {
      if (!ids.every(isContentId))
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.read("guestPracticeProgress", options?.signal, async () =>
        (await db.guestPracticeProgress.bulkGet([...new Set(ids)])).flatMap(
          (row) => (row ? [progress(row)] : []),
        ),
      );
    },

    async openPractice(request) {
      if (!validOpenPractice(request))
        return { ok: false, reason: "VALIDATION_ERROR" };
      return access.mutate(
        {
          id: request.operationId,
          kind: "OPEN_PRACTICE",
          payload: [request.practiceId],
          stores: ["guestPracticeProgress"],
        },
        async (at) => {
          const practiceId = request.practiceId;
          if (!catalog(practiceId))
            throw new LocalPracticeError("CONTENT_NOT_FOUND");
          const old = await db.guestPracticeProgress.get(practiceId);
          if (old) return { value: progress(old) };
          const row: PracticeRow = {
            practiceId,
            completionStatus: "IN_PROGRESS",
            latestAssessmentResult: "NOT_ASSESSED",
            attemptCount: 0,
            passedCount: 0,
            failedCount: 0,
            startedAt: at,
            completedAt: null,
            lastAttemptedAt: null,
            updatedAt: at,
          };
          await db.guestPracticeProgress.add(row);
          return { value: progress(row) };
        },
      );
    },

    async submitPractice(request) {
      const input = normalizePracticeSubmit(request);
      if (!input) return { ok: false, reason: "VALIDATION_ERROR" };
      const { attemptId, practiceId, practiceVersion, startedAt, submission } =
        input;
      return access.mutate<PracticeSubmissionResult>(
        {
          id: attemptId,
          kind: "SUBMIT_PRACTICE",
          payload: [
            practiceId,
            practiceVersion,
            canonicalUtc(startedAt),
            submission,
          ],
          stores: [
            "guestPracticeProgress",
            "guestPracticeAttempts",
            "guestActivityDaily",
          ],
        },
        async (at) => {
          const start = Date.parse(startedAt);
          if (start > at) throw new LocalPracticeError("VALIDATION_ERROR");
          const version = catalog(practiceId);
          if (!version) throw new LocalPracticeError("CONTENT_NOT_FOUND");
          if (version.version !== practiceVersion)
            throw new LocalPracticeError("CONTENT_VERSION_MISMATCH");
          if (await db.guestPracticeAttempts.get(attemptId))
            throw new LocalPracticeError("OPERATION_CONFLICT");

          const grade = gradeDemoPractice(submission, version);
          await db.guestPracticeAttempts.add({
            id: attemptId,
            practiceId,
            practiceVersion,
            startedAt: start,
            submittedAt: at,
            completionStatus: "COMPLETED",
            ...grade,
          });
          const old = await db.guestPracticeProgress.get(practiceId);
          const first = old?.startedAt ?? at;
          const row: PracticeRow = {
            practiceId,
            startedAt: first,
            completionStatus: "COMPLETED",
            latestAssessmentResult: grade.assessmentResult,
            attemptCount: increment(old?.attemptCount ?? 0, 1),
            passedCount: increment(
              old?.passedCount ?? 0,
              Number(grade.assessmentResult === "PASSED"),
            ),
            failedCount: increment(
              old?.failedCount ?? 0,
              Number(grade.assessmentResult === "FAILED"),
            ),
            completedAt: old?.completedAt ?? Math.max(first, at),
            lastAttemptedAt: Math.max(first, old?.lastAttemptedAt ?? first, at),
            updatedAt: Math.max(old?.updatedAt ?? first, at),
          };
          await db.guestPracticeProgress.put(row);
          const activityDate = iso(at).slice(0, 10);
          const daily = await db.guestActivityDaily.get(activityDate);
          await db.guestActivityDaily.put({
            activityDate,
            lessonsCompleted: daily?.lessonsCompleted ?? 0,
            quizSubmissions: daily?.quizSubmissions ?? 0,
            questionsAnswered: daily?.questionsAnswered ?? 0,
            practiceSubmissions: increment(daily?.practiceSubmissions ?? 0, 1),
          });
          const expired = await db.guestPracticeAttempts
            .orderBy("[submittedAt+id]")
            .reverse()
            .offset(GUEST_PRACTICE_HISTORY_LIMIT)
            .primaryKeys();
          if (expired.length)
            await db.guestPracticeAttempts.bulkDelete(expired);
          return {
            reference: attemptId,
            value: {
              attemptId,
              practiceId,
              completionStatus: "COMPLETED",
              ...grade,
              submittedAt: iso(at),
              practiceProgress: progress(row),
            },
          };
        },
      );
    },

    async getPracticeAttemptDetail(id) {
      if (!isOperationId(id)) return { ok: false, reason: "VALIDATION_ERROR" };
      return access.read<PracticeAttemptDetail>(
        "guestPracticeAttempts",
        undefined,
        async () => {
          const row = await db.guestPracticeAttempts.get(id);
          if (!row) throw new LocalPracticeError("NOT_FOUND");
          return {
            ...row,
            startedAt: iso(row.startedAt),
            submittedAt: iso(row.submittedAt),
          };
        },
      );
    },
  };
}
