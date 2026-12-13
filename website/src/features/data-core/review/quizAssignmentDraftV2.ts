import type { Dexie } from "dexie";
import type {
  QuestionFacts,
  QuizCurriculum,
} from "../../quiz/core/quizContracts.ts";
import { QuizCoreError } from "../../quiz/core/quizErrors.ts";
import {
  createQuizRequestSchema,
  designatedAssessmentSchema,
  QUIZ_VALIDITY_MS,
  type QuizScope,
} from "../../quiz/core/quizSchemas.ts";
import {
  selectTargetCustomQuizQuestions,
  selectTargetDesignatedQuizQuestions,
} from "../../quiz/core/quizSampling.ts";
import {
  questionBankPageSchema,
  type PublishedQuestion,
  type QuestionBankCursor,
} from "../../quiz/provider/questionBankContract.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  targetQuizDraftKey,
  targetQuizDraftSchema,
  type TargetQuizDraft,
} from "../local/draftsV2.ts";
import type { TargetDataResult } from "../sync/errorsV2.ts";
import { accountQuizAssignmentSchema } from "./quizContractsV2.ts";

type LoadPage = (
  scope: QuizScope,
  cursor: QuestionBankCursor | null,
  signal?: AbortSignal,
) => Promise<TargetDataResult<unknown>>;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const conflict = { ok: false, reason: "OPERATION_CONFLICT" } as const;

export async function loadCompleteEligibleQuestionBank(
  scope: QuizScope,
  loadPage: LoadPage,
  signal?: AbortSignal,
): Promise<TargetDataResult<PublishedQuestion[]>> {
  const loaded: PublishedQuestion[] = [];
  let cursor: QuestionBankCursor | null = null;
  let revision: string | undefined;
  let previous = "";
  do {
    if (signal?.aborted) return cancelled;
    const response = await loadPage(scope, cursor, signal);
    if (signal?.aborted) return cancelled;
    if (!response.ok) return response;
    const page = questionBankPageSchema.safeParse(response.value);
    if (!page.success) return { ok: false, reason: "INTERNAL_ERROR" };
    if (revision !== undefined && page.data.questionBankRevision !== revision)
      return { ok: false, reason: "CONTENT_VERSION_MISMATCH" };
    revision = page.data.questionBankRevision;
    for (const question of page.data.questions) {
      if (question.id <= previous)
        return { ok: false, reason: "INTERNAL_ERROR" };
      previous = question.id;
      loaded.push(question);
    }
    const next = page.data.nextCursor;
    if (
      next &&
      (page.data.questions.length === 0 ||
        next.afterId !== previous ||
        next.questionBankRevision !== revision ||
        next.scope.scopeId !== scope.scopeId ||
        next.scope.scopeType !== scope.scopeType)
    )
      return { ok: false, reason: "INTERNAL_ERROR" };
    cursor = next;
  } while (cursor);
  if (signal?.aborted) return cancelled;
  return { ok: true, value: loaded };
}

function belongsToScope(
  registry: QuizCurriculum,
  scope: QuizScope,
  lessonId: string,
) {
  const lesson = registry.resolveLesson(lessonId);
  if (!lesson) return false;
  if (scope.scopeType === "GLOBAL") return true;
  if (scope.scopeType === "LESSON") return scope.scopeId === lessonId;
  if (scope.scopeType === "MODULE")
    return scope.scopeId === lesson.entry.moduleId;
  return (
    registry.resolveModule(lesson.entry.moduleId)?.entry.domainId ===
    scope.scopeId
  );
}

async function saveDraft(
  db: Dexie,
  fence: TargetOwnerFence,
  draft: TargetQuizDraft,
  replaceAttemptId?: string,
): Promise<TargetDataResult<TargetQuizDraft>> {
  try {
    const saved = await db.transaction(
      "rw",
      ["metadata", "quizDrafts", "guestOperationReceipts"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        if (
          fence.ownerKey.startsWith("guest:") &&
          (await tx.table("guestOperationReceipts").get(draft.attemptId))
        )
          return conflict;
        const table = tx.table("quizDrafts");
        const raw: unknown = await table.get([draft.ownerKey, draft.draftKey]);
        if (raw !== undefined) {
          const match = targetQuizDraftSchema.safeParse(raw);
          if (!match.success) return conflict;
          if (match.data.attemptId === draft.attemptId)
            return { ok: true, value: match.data } as const;
          if (
            match.data.attemptId !== replaceAttemptId ||
            (match.data.submissionState === "SUBMIT_PENDING" &&
              !fence.ownerKey.startsWith("guest:"))
          )
            return conflict;
          if (
            fence.ownerKey.startsWith("guest:") &&
            (await tx.table("guestOperationReceipts").get(match.data.attemptId))
          )
            return conflict;
        } else if (replaceAttemptId !== undefined) {
          return conflict;
        }
        await table.put(draft);
        await assertTargetOwner(tx, fence);
        return { ok: true, value: draft } as const;
      },
    );
    return fence.isCurrent() ? saved : cancelled;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

export async function readTargetQuizDraft(
  db: Dexie,
  fence: TargetOwnerFence,
  draftKey: string,
): Promise<TargetDataResult<TargetQuizDraft | null>> {
  if (!fence.isCurrent()) return cancelled;
  try {
    const found = await db.transaction(
      "r",
      ["metadata", "quizDrafts"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const raw: unknown = await tx
          .table("quizDrafts")
          .get([fence.ownerKey, draftKey]);
        if (raw === undefined) return null;
        return targetQuizDraftSchema.parse(raw);
      },
    );
    return fence.isCurrent() ? { ok: true, value: found } : cancelled;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

export async function editTargetQuizDraft(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  draftKey: string;
  attemptId: string;
  expectedUpdatedAt: number;
  answers: TargetQuizDraft["answers"];
  questionIndex: number;
  now: number;
}): Promise<TargetDataResult<TargetQuizDraft>> {
  const {
    db,
    fence,
    draftKey,
    attemptId,
    expectedUpdatedAt,
    answers,
    questionIndex,
    now,
  } = input;
  if (!fence.isCurrent()) return cancelled;
  if (!Number.isSafeInteger(now) || now < 0) return invalid;
  try {
    const outcome = await db.transaction(
      "rw",
      ["metadata", "quizDrafts"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const table = tx.table("quizDrafts");
        const parsed = targetQuizDraftSchema.safeParse(
          await table.get([fence.ownerKey, draftKey]),
        );
        if (
          !parsed.success ||
          parsed.data.attemptId !== attemptId ||
          parsed.data.updatedAt !== expectedUpdatedAt ||
          parsed.data.submissionState !== "EDITING"
        )
          return conflict;
        if (now >= parsed.data.expiresAt)
          return { ok: false, reason: "ASSIGNMENT_EXPIRED" } as const;
        const next = targetQuizDraftSchema.safeParse({
          ...parsed.data,
          currentQuestionIndex: questionIndex,
          answers,
          updatedAt: Math.max(now, parsed.data.updatedAt + 1),
        });
        if (!next.success) return invalid;
        await table.put(next.data);
        await assertTargetOwner(tx, fence);
        return { ok: true, value: next.data } as const;
      },
    );
    return fence.isCurrent() ? outcome : cancelled;
  } catch (error) {
    return { ok: false, reason: learningStorageError(error) };
  }
}

export async function saveTargetAccountQuizAssignment(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  assignment: unknown;
  replaceAttemptId?: string;
}): Promise<TargetDataResult<TargetQuizDraft>> {
  const { db, fence, replaceAttemptId } = input;
  if (!fence.isCurrent()) return cancelled;
  const assignment = accountQuizAssignmentSchema.safeParse(input.assignment);
  if (!fence.ownerKey.startsWith("account:") || !assignment.success)
    return invalid;
  const { createdAt, expiresAt, ...identity } = assignment.data;
  const draft = targetQuizDraftSchema.safeParse({
    ...identity,
    ownerKey: fence.ownerKey,
    draftKey: targetQuizDraftKey(identity),
    createdAt: Date.parse(createdAt),
    updatedAt: Date.parse(createdAt),
    expiresAt: Date.parse(expiresAt),
    currentQuestionIndex: 0,
    answers: {},
    submissionState: "EDITING",
  });
  return draft.success
    ? saveDraft(db, fence, draft.data, replaceAttemptId)
    : invalid;
}

export async function prepareTargetGuestQuizDraft(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  request: unknown;
  registry: QuizCurriculum;
  assessment?: unknown;
  facts?: ReadonlyMap<string, QuestionFacts>;
  loadPage: LoadPage;
  random: () => number;
  now?: () => number;
  signal?: AbortSignal;
  replaceAttemptId?: string;
}): Promise<TargetDataResult<TargetQuizDraft>> {
  const { db, registry, facts, loadPage, signal, random, replaceAttemptId } =
    input;
  const fence = {
    ...input.fence,
    isCurrent: () => input.fence.isCurrent() && !signal?.aborted,
  };
  if (!fence.isCurrent()) return cancelled;
  const request = createQuizRequestSchema.safeParse(input.request);
  if (!request.success || !fence.ownerKey.startsWith("guest:")) return invalid;
  const body = request.data;
  const scope: QuizScope =
    body.purpose === "CUSTOM_QUIZ"
      ? body.scope
      : body.purpose === "LESSON_QUIZ"
        ? { scopeType: "LESSON", scopeId: body.lessonId }
        : { scopeType: "MODULE", scopeId: body.moduleId };
  if (
    (scope.scopeType === "LESSON" && !registry.resolveLesson(scope.scopeId)) ||
    (scope.scopeType === "MODULE" && !registry.resolveModule(scope.scopeId)) ||
    (scope.scopeType === "DOMAIN" && !registry.resolveDomain(scope.scopeId))
  )
    return { ok: false, reason: "CONTENT_NOT_FOUND" };
  const definition = designatedAssessmentSchema.safeParse(input.assessment);
  if (
    body.purpose !== "CUSTOM_QUIZ" &&
    (!definition.success ||
      definition.data.purpose !== body.purpose ||
      (definition.data.purpose === "LESSON_QUIZ"
        ? definition.data.lessonId
        : definition.data.moduleId) !== scope.scopeId)
  )
    return invalid;
  const identity = {
    purpose: body.purpose,
    scope,
    mode: body.purpose === "CUSTOM_QUIZ" ? body.mode : ("RANDOM" as const),
    assessmentVersion:
      body.purpose === "CUSTOM_QUIZ" || !definition.success
        ? null
        : definition.data.version,
  };
  const key = targetQuizDraftKey(identity);
  try {
    const existing = await db.transaction(
      "r",
      ["metadata", "quizDrafts", "guestOperationReceipts"],
      async (tx) => {
        await assertTargetOwner(tx, fence);
        const done = Boolean(
          await tx.table("guestOperationReceipts").get(body.attemptId),
        );
        const draft = targetQuizDraftSchema.safeParse(
          await tx.table("quizDrafts").get([fence.ownerKey, key]),
        );
        return { done, draft: draft.success ? draft.data : undefined };
      },
    );
    if (!fence.isCurrent()) return cancelled;
    if (existing.done) return conflict;
    if (existing.draft?.attemptId === body.attemptId) {
      return existing.draft.expiresAt <= (input.now ?? Date.now)()
        ? { ok: false, reason: "ASSIGNMENT_EXPIRED" }
        : { ok: true, value: existing.draft };
    }
    if (existing.draft && existing.draft.attemptId !== replaceAttemptId)
      return conflict;

    const bank = await loadCompleteEligibleQuestionBank(
      scope,
      loadPage,
      signal,
    );
    if (!fence.isCurrent()) return cancelled;
    if (!bank.ok) return bank;
    if (
      bank.value.some(
        (question) => !belongsToScope(registry, scope, question.lessonId),
      )
    )
      return { ok: false, reason: "CONTENT_VERSION_MISMATCH" };
    const selected =
      body.purpose === "CUSTOM_QUIZ"
        ? selectTargetCustomQuizQuestions(body, bank.value, random, facts)
        : definition.success
          ? selectTargetDesignatedQuizQuestions(
              bank.value,
              definition.data,
              random,
              body.purpose === "MODULE_QUIZ"
                ? registry
                    .listLessons(body.moduleId)
                    .map(({ entry }) => entry.id)
                : [],
            )
          : [];
    const now = (input.now ?? Date.now)();
    const draft = targetQuizDraftSchema.safeParse({
      ...identity,
      ownerKey: fence.ownerKey,
      draftKey: key,
      attemptId: body.attemptId,
      questions: selected.map(
        ({ id, version, lessonId, type, content, options, translations }) => ({
          questionId: id,
          questionVersion: version,
          lessonId,
          type,
          content,
          options,
          translations,
        }),
      ),
      answers: {},
      currentQuestionIndex: 0,
      createdAt: now,
      updatedAt: now,
      expiresAt: now + QUIZ_VALIDITY_MS,
      submissionState: "EDITING",
    });
    return draft.success
      ? saveDraft(db, fence, draft.data, replaceAttemptId)
      : invalid;
  } catch (error) {
    if (!fence.isCurrent()) return cancelled;
    if (error instanceof QuizCoreError) {
      if (
        error.code === "INSUFFICIENT_QUESTIONS" ||
        error.code === "MODULE_COVERAGE_MISSING" ||
        error.code === "QUESTION_CAP_EXCEEDED"
      )
        return { ok: false, reason: "INSUFFICIENT_QUESTIONS" };
      return invalid;
    }
    return { ok: false, reason: learningStorageError(error) };
  }
}
