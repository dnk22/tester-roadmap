import type { Dexie, Transaction } from "dexie";
import type { Locale } from "../../../i18n/locales.ts";
import {
  ASSIGNMENT_BYTES,
  guestQuizRowSchema,
  jsonBytes,
  quizPrunePlan,
  type GuestQuizRowV2,
} from "../history/historyV2.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import { confirmedDesignatedPass } from "../learning/progressV2.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  targetQuizDraftSchema,
  type TargetQuizDraft,
} from "../local/draftsV2.ts";
import { recordFirstTargetModulePass } from "../local/modulePassV2.ts";
import {
  dailyActivityRowV2Schema,
  lessonRowV2Schema,
  questionRowV2Schema,
} from "../local/recordsV2.ts";
import type { TargetDataResult } from "../sync/errorsV2.ts";
import {
  bindGuestQuizResult,
  guestGradeQuestions,
} from "./guestQuizSnapshotV2.ts";
import { epochSchema } from "./quizContractsV2.ts";
import type {
  GuestGradeRequest,
  GuestGradeResult,
} from "./quizRpcContractsV2.ts";
import {
  DEFAULT_DATA_REQUEST_TIMEOUT_MS,
  withDataRequestDeadline,
} from "../sync/requestDeadlineV2.ts";

const receiptStore = "guestOperationReceipts";
const draftStores = ["metadata", "quizDrafts", receiptStore];
const gradeStores = [
  ...draftStores,
  "guestQuizAttempts",
  "guestQuestionProgress",
  "guestLessonProgress",
  "guestModuleQuizPasses",
  "guestActivityDaily",
];

type GuestReceipt = {
  operationId: string;
  operationType: string;
  payloadHash: string;
  resultReference: string | null;
  processedAt: number;
};
type GuestQuizConfirmation =
  | {
      kind: "COMMITTED";
      history: GuestQuizRowV2;
      fallbackQuestionIds: string[];
    }
  | { kind: "ALREADY_PROCESSED"; attemptId: string; processedAt: number };
type FrozenRequest = NonNullable<ReturnType<typeof guestGradeQuestions>>;

const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const conflict = { ok: false, reason: "OPERATION_CONFLICT" } as const;
const expired = { ok: false, reason: "ASSIGNMENT_EXPIRED" } as const;

function receiptResult(
  receipt: GuestReceipt,
  id: string,
  hash: string,
): TargetDataResult<GuestQuizConfirmation> {
  return receipt.operationType === "SUBMIT_QUIZ" &&
    receipt.payloadHash === hash &&
    receipt.operationId === id &&
    receipt.resultReference === id &&
    epochSchema.safeParse(receipt.processedAt).success
    ? {
        ok: true,
        value: {
          kind: "ALREADY_PROCESSED",
          attemptId: id,
          processedAt: receipt.processedAt,
        },
      }
    : conflict;
}

async function fingerprint(draft: TargetQuizDraft, request: FrozenRequest) {
  const bytes = new TextEncoder().encode(
    JSON.stringify({
      kind: "SUBMIT_QUIZ",
      attemptId: draft.attemptId,
      purpose: draft.purpose,
      scope: draft.scope,
      mode: draft.mode,
      assessmentVersion: draft.assessmentVersion,
      request,
    }),
  );
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function addCount(value: number, difference: number) {
  const count = value + difference;
  if (!Number.isInteger(count) || count < 0 || count > 2_147_483_647)
    throw new Error("Quiz count does not fit the target contract.");
  return count;
}

async function recordQuestionProgress(
  tx: Transaction,
  history: GuestQuizRowV2,
) {
  const table = tx.table("guestQuestionProgress");
  for (const answer of history.answers) {
    const raw: unknown = await table.get(answer.questionId);
    const old = raw === undefined ? undefined : questionRowV2Schema.parse(raw);
    const at = history.submittedAt;
    const later = old && old.lastAnsweredAt > at ? old : undefined;
    await table.put(
      questionRowV2Schema.parse({
        questionId: answer.questionId,
        lastQuestionVersion:
          later?.lastQuestionVersion ?? answer.questionVersion,
        lastResult:
          later?.lastResult ?? (answer.isCorrect ? "CORRECT" : "INCORRECT"),
        attemptCount: addCount(old?.attemptCount ?? 0, 1),
        correctCount: addCount(
          old?.correctCount ?? 0,
          Number(answer.isCorrect),
        ),
        incorrectCount: addCount(
          old?.incorrectCount ?? 0,
          Number(!answer.isCorrect),
        ),
        firstAnsweredAt: Math.min(old?.firstAnsweredAt ?? at, at),
        lastAnsweredAt: Math.max(old?.lastAnsweredAt ?? at, at),
        updatedAt: Math.max(old?.updatedAt ?? at, at),
      }),
    );
  }
}

async function recordDesignatedProgress(
  tx: Transaction,
  fence: TargetOwnerFence,
  history: GuestQuizRowV2,
) {
  if (!confirmedDesignatedPass(history.correctAnswers, history.totalQuestions))
    return false;
  const at = history.submittedAt;
  if (history.purpose === "MODULE_QUIZ" && history.assessmentVersion !== null) {
    await recordFirstTargetModulePass(tx, fence, {
      moduleId: history.scopeId,
      assessmentVersion: history.assessmentVersion,
      attemptId: history.id,
      passedAt: at,
    });
    return false;
  }
  if (history.purpose !== "LESSON_QUIZ") return false;
  const lessons = tx.table("guestLessonProgress");
  const raw: unknown = await lessons.get(history.scopeId);
  const lesson = raw === undefined ? undefined : lessonRowV2Schema.parse(raw);
  if (lesson?.status === "COMPLETED") return false;
  const startedAt = Math.min(lesson?.startedAt ?? at, at);
  await lessons.put(
    lessonRowV2Schema.parse({
      lessonId: history.scopeId,
      status: "COMPLETED",
      startedAt,
      completedAt: at,
      lastAccessedAt: lesson?.lastAccessedAt ?? at,
      updatedAt: Math.max(lesson?.updatedAt ?? at, at),
    }),
  );
  return true;
}

async function recordGuestActivity(
  tx: Transaction,
  history: GuestQuizRowV2,
  lessonCompleted: boolean,
) {
  const activityDate = new Date(history.submittedAt).toISOString().slice(0, 10);
  const table = tx.table("guestActivityDaily");
  const raw: unknown = await table.get(activityDate);
  const old =
    raw === undefined ? undefined : dailyActivityRowV2Schema.parse(raw);
  await table.put(
    dailyActivityRowV2Schema.parse({
      activityDate,
      lessonsCompleted: addCount(
        old?.lessonsCompleted ?? 0,
        Number(lessonCompleted),
      ),
      quizSubmissions: addCount(old?.quizSubmissions ?? 0, 1),
      questionsAnswered: addCount(
        old?.questionsAnswered ?? 0,
        history.totalQuestions,
      ),
      practiceSubmissions: old?.practiceSubmissions ?? 0,
    }),
  );
}

/** Target-only online submission. The active v1 host never imports this module. */
export async function submitTargetGuestQuiz(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  draft: TargetQuizDraft;
  locale: Locale;
  grade: (
    request: GuestGradeRequest,
    signal?: AbortSignal,
  ) => Promise<TargetDataResult<GuestGradeResult>>;
  now?: () => number;
  timeoutMs?: number;
  signal?: AbortSignal;
}): Promise<TargetDataResult<GuestQuizConfirmation>> {
  const { db, draft, grade, signal } = input;
  const now = input.now ?? Date.now;
  const timeout = input.timeoutMs ?? DEFAULT_DATA_REQUEST_TIMEOUT_MS;
  if (!Number.isSafeInteger(timeout) || timeout < 1) return invalid;
  const cancelled = { ok: false, reason: "CANCELLED" } as const;
  const fence: TargetOwnerFence = {
    ...input.fence,
    isCurrent: () => input.fence.isCurrent() && !signal?.aborted,
  };
  if (!fence.isCurrent()) return { ok: false, reason: "CANCELLED" };
  const candidate = targetQuizDraftSchema.safeParse(draft);
  if (
    !candidate.success ||
    !fence.ownerKey.startsWith("guest:") ||
    candidate.data.ownerKey !== fence.ownerKey
  )
    return invalid;
  const expected = candidate.data;
  const answers = guestGradeQuestions(expected);
  if (!answers) return invalid;

  try {
    const hash = await fingerprint(expected, answers);
    const key = [fence.ownerKey, expected.draftKey];
    const frozen = await db.transaction("rw", draftStores, async (tx) => {
      await assertTargetOwner(tx, fence);
      const prior = await tx
        .table<GuestReceipt, string>(receiptStore)
        .get(expected.attemptId);
      if (prior)
        return {
          kind: "TERMINAL",
          result: receiptResult(prior, expected.attemptId, hash),
        } as const;
      const present = targetQuizDraftSchema.safeParse(
        await tx.table("quizDrafts").get(key),
      );
      if (
        !present.success ||
        present.data.attemptId !== expected.attemptId ||
        present.data.draftKey !== expected.draftKey
      )
        return { kind: "TERMINAL", result: conflict } as const;

      const saved = present.data;
      const savedQuestions = guestGradeQuestions(saved);
      if (
        !savedQuestions ||
        JSON.stringify(savedQuestions) !== JSON.stringify(answers) ||
        JSON.stringify(saved.questions) !==
          JSON.stringify(expected.questions) ||
        saved.assessmentVersion !== expected.assessmentVersion ||
        saved.createdAt !== expected.createdAt ||
        saved.expiresAt !== expected.expiresAt
      )
        return { kind: "TERMINAL", result: conflict } as const;
      const at = now();
      if (!epochSchema.safeParse(at).success || at < saved.createdAt)
        return { kind: "TERMINAL", result: invalid } as const;
      if (at >= saved.expiresAt)
        return { kind: "TERMINAL", result: expired } as const;
      if (saved.submissionState === "SUBMIT_PENDING" && saved.submissionLocale)
        return { kind: "FROZEN", draft: saved } as const;
      if (
        saved.submissionState !== "EDITING" ||
        saved.updatedAt !== expected.updatedAt
      )
        return { kind: "TERMINAL", result: conflict } as const;

      const pinned = targetQuizDraftSchema.parse({
        ...saved,
        submissionState: "SUBMIT_PENDING",
        submissionLocale: input.locale,
        // Preserve the logical edit token even when the wall clock has not advanced.
        updatedAt: Math.max(at, saved.updatedAt),
      });
      await tx.table("quizDrafts").put(pinned);
      await assertTargetOwner(tx, fence);
      return { kind: "FROZEN", draft: pinned } as const;
    });
    if (!fence.isCurrent()) return cancelled;
    if (frozen.kind === "TERMINAL") return frozen.result;

    // Network and hashing are outside Dexie transactions. The pending draft
    // stays intact if the caller cancels or the grade deadline expires.
    const result = await withDataRequestDeadline(
      (abort) => grade(answers, abort),
      timeout,
      signal,
    );
    if (!fence.isCurrent()) return cancelled;
    if (!result.ok) return result;
    const receivedAt = now();
    const bound = bindGuestQuizResult(frozen.draft, result.value, receivedAt);

    const completed = await db.transaction(
      "rw",
      gradeStores,
      async (tx): Promise<TargetDataResult<GuestQuizConfirmation>> => {
        await assertTargetOwner(tx, fence);
        const receipts = tx.table<GuestReceipt, string>(receiptStore);
        const prior = await receipts.get(expected.attemptId);
        if (prior) return receiptResult(prior, expected.attemptId, hash);
        const drafts = tx.table("quizDrafts");
        const current = targetQuizDraftSchema.safeParse(await drafts.get(key));
        if (
          !current.success ||
          JSON.stringify(current.data) !== JSON.stringify(frozen.draft)
        )
          return conflict;
        if (
          receivedAt >= frozen.draft.expiresAt ||
          now() >= frozen.draft.expiresAt
        )
          return expired;
        if (!bound || jsonBytes(bound.history) > ASSIGNMENT_BYTES)
          return { ok: false, reason: "INTERNAL_ERROR" };

        const history = bound.history;
        const attempts = tx.table<GuestQuizRowV2, string>("guestQuizAttempts");
        if (await attempts.get(history.id)) return conflict;
        await attempts.add(history);
        await recordQuestionProgress(tx, history);
        const lessonCompleted = await recordDesignatedProgress(
          tx,
          fence,
          history,
        );
        await recordGuestActivity(tx, history, lessonCompleted);
        const retained = (await attempts.toArray()).map((row) =>
          guestQuizRowSchema.parse(row),
        );
        const expiredHistory = quizPrunePlan(retained).removeIds;
        if (expiredHistory.length) await attempts.bulkDelete(expiredHistory);
        await receipts.add({
          operationId: history.id,
          operationType: "SUBMIT_QUIZ",
          payloadHash: hash,
          resultReference: history.id,
          processedAt: history.submittedAt,
        });
        await drafts.delete(key);
        await assertTargetOwner(tx, fence);
        return { ok: true, value: { kind: "COMMITTED", ...bound } };
      },
    );
    return fence.isCurrent() ? completed : cancelled;
  } catch (error) {
    return fence.isCurrent()
      ? { ok: false, reason: learningStorageError(error) }
      : cancelled;
  }
}
