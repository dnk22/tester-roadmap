import type { Dexie, Transaction } from "dexie";
import type { AssessmentDefinition } from "../../practice/registry/assessPracticeV2.ts";
import { practicePrunePlan } from "../history/historyV2.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import { targetPracticeDraftSchema } from "../local/draftsV2.ts";
import {
  dailyActivityRowV2Schema,
  practiceAttemptRowV2Schema,
  practiceProgressRowV2Schema,
  type GuestPracticeAttemptV2,
} from "../local/recordsV2.ts";
import { epochSchema } from "../review/quizContractsV2.ts";
import type { TargetDataResult } from "../sync/errorsV2.ts";
import { practiceDraftMatchesSubmission } from "./practiceDraftsTargetV2.ts";
import {
  frozenPracticeInput,
  sameFrozenPracticeInput,
  targetPracticeSubmissionSchema,
} from "./practiceSubmissionTargetV2.ts";

const stores = [
  "metadata",
  "practiceDrafts",
  "guestOperationReceipts",
  "guestPracticeAttempts",
  "guestPracticeProgress",
  "guestActivityDaily",
];
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const conflict = { ok: false, reason: "OPERATION_CONFLICT" } as const;
const inconsistent = { ok: false, reason: "INTERNAL_ERROR" } as const;

type GuestPracticeResult =
  | { kind: "COMMITTED"; attempt: GuestPracticeAttemptV2 }
  | { kind: "ALREADY_PROCESSED"; attemptId: string; processedAt: number };
type Receipt = {
  operationId: string;
  operationType: string;
  payloadHash: string;
  resultReference: string | null;
  processedAt: number;
};

async function recordProgress(
  tx: Transaction,
  attempt: GuestPracticeAttemptV2,
) {
  const progress = tx.table("guestPracticeProgress");
  const existing: unknown = await progress.get(attempt.practiceId);
  const old =
    existing === undefined
      ? undefined
      : practiceProgressRowV2Schema.parse(existing);
  const at = attempt.submittedAt;
  const startedAt = Math.min(
    old?.startedAt ?? attempt.startedAt,
    attempt.startedAt,
  );
  const updated = practiceProgressRowV2Schema.parse({
    practiceId: attempt.practiceId,
    completionStatus: "COMPLETED",
    latestAssessmentResult:
      (old?.lastAttemptedAt ?? -1) > at
        ? old?.latestAssessmentResult
        : attempt.assessmentResult,
    attemptCount: (old?.attemptCount ?? 0) + 1,
    passedCount:
      (old?.passedCount ?? 0) + Number(attempt.assessmentResult === "PASSED"),
    failedCount:
      (old?.failedCount ?? 0) + Number(attempt.assessmentResult === "FAILED"),
    startedAt,
    completedAt: old?.completedAt ?? at,
    lastAttemptedAt: Math.max(at, old?.lastAttemptedAt ?? at),
    updatedAt: Math.max(at, old?.updatedAt ?? at),
  });
  await progress.put(updated);
  const activity = tx.table("guestActivityDaily");
  const day = new Date(at).toISOString().slice(0, 10);
  const raw: unknown = await activity.get(day);
  const daily =
    raw === undefined
      ? {
          activityDate: day,
          lessonsCompleted: 0,
          quizSubmissions: 0,
          questionsAnswered: 0,
          practiceSubmissions: 0,
        }
      : dailyActivityRowV2Schema.parse(raw);
  await activity.put(
    dailyActivityRowV2Schema.parse({
      ...daily,
      practiceSubmissions: daily.practiceSubmissions + 1,
    }),
  );
}

async function submissionFingerprint(request: string) {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(request),
  );
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

/** Guest practice is local and atomic, with no Account mutation or background queue. */
export async function submitTargetGuestPractice(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  definition: AssessmentDefinition;
  submission: unknown;
  expectedUpdatedAt: number;
  now?: () => number;
}): Promise<TargetDataResult<GuestPracticeResult>> {
  const { db, fence, definition, expectedUpdatedAt } = input;
  if (!fence.isCurrent()) return cancelled;
  const parsed = targetPracticeSubmissionSchema.safeParse(input.submission);
  if (!fence.ownerKey.startsWith("guest:") || !parsed.success) return invalid;
  const request = parsed.data;
  try {
    const payloadHash = await submissionFingerprint(
      frozenPracticeInput(request),
    );
    if (!fence.isCurrent()) return cancelled;
    const result = await db.transaction(
      "rw",
      stores,
      async (tx): Promise<TargetDataResult<GuestPracticeResult>> => {
        await assertTargetOwner(tx, fence);
        const receipts = tx.table<Receipt, string>("guestOperationReceipts");
        const prior = await receipts.get(request.attemptId);
        if (prior)
          return prior.operationType === "SUBMIT_PRACTICE" &&
            prior.operationId === request.attemptId &&
            prior.resultReference === request.attemptId &&
            prior.payloadHash === payloadHash &&
            epochSchema.safeParse(prior.processedAt).success
            ? {
                ok: true,
                value: {
                  kind: "ALREADY_PROCESSED",
                  attemptId: request.attemptId,
                  processedAt: prior.processedAt,
                },
              }
            : conflict;

        const drafts = tx.table("practiceDrafts");
        const key = [fence.ownerKey, request.practiceId];
        const draft = targetPracticeDraftSchema.safeParse(
          await drafts.get(key),
        );
        if (
          !draft.success ||
          draft.data.updatedAt !== expectedUpdatedAt ||
          request.practiceId !== definition.id
        )
          return conflict;
        const bound = practiceDraftMatchesSubmission(
          definition,
          draft.data,
          request.attemptId,
        );
        if (!bound || !sameFrozenPracticeInput(request, bound.submission))
          return invalid;
        const at = (input.now ?? Date.now)();
        if (!epochSchema.safeParse(at).success || at < draft.data.startedAt)
          return invalid;
        const attempt = practiceAttemptRowV2Schema.safeParse({
          id: request.attemptId,
          practiceId: request.practiceId,
          practiceVersion: request.practiceVersion,
          engineVersion: request.engineVersion,
          completionStatus: bound.outcome.completed
            ? "COMPLETED"
            : "IN_PROGRESS",
          assessmentResult: bound.outcome.assessmentResult,
          score: null,
          resultSummary: bound.resultSummary,
          startedAt: draft.data.startedAt,
          submittedAt: at,
        });
        if (!attempt.success || !bound.outcome.completed) return inconsistent;
        const history = tx.table<GuestPracticeAttemptV2, string>(
          "guestPracticeAttempts",
        );
        if (await history.get(attempt.data.id)) return conflict;
        await history.add(attempt.data);
        await recordProgress(tx, attempt.data);
        const pruned = practicePrunePlan(await history.toArray());
        if (pruned.length) await history.bulkDelete(pruned);
        await receipts.add({
          operationId: request.attemptId,
          operationType: "SUBMIT_PRACTICE",
          payloadHash,
          resultReference: request.attemptId,
          processedAt: at,
        });
        await drafts.delete(key);
        await assertTargetOwner(tx, fence);
        return {
          ok: true,
          value: { kind: "COMMITTED", attempt: attempt.data },
        };
      },
    );
    return fence.isCurrent() ? result : cancelled;
  } catch (error) {
    return fence.isCurrent()
      ? { ok: false, reason: learningStorageError(error) }
      : cancelled;
  }
}
