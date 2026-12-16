import type { SupabaseClient } from "@supabase/supabase-js";
import type { Dexie } from "dexie";
import { liveQuery } from "dexie";
import type { Locale } from "../../../i18n/locales.ts";
import type { CatalogTaxonomy } from "../../content/catalogFilters.ts";
import {
  createTargetAccountQuizHistory,
  createTargetGuestQuizHistory,
} from "../../data-core/review/quizHistoryListV2.ts";
import { readTargetQuizPending } from "../../data-core/review/quizPendingViewV2.ts";
import { setGuestQuizBookmark } from "../../data-core/review/quizBookmarksV2.ts";
import {
  unconfirmed,
  type RegistryMode,
  type RegistryResult,
} from "../../data-core/sync/registryAcknowledgementV2.ts";
import { loadCompleteEligibleQuestionBank } from "../../data-core/review/quizAssignmentDraftV2.ts";
import type { TargetOwnerFence } from "../../data-core/local/dataDatabaseV2.ts";
import {
  targetQuizDraftKey,
  type TargetQuizDraft,
} from "../../data-core/local/draftsV2.ts";
import {
  disposeFailedTargetAccountQuiz,
  enqueueTargetAccountQuiz,
} from "../../data-core/review/accountQuizPersistenceV2.ts";
import { submitTargetGuestQuiz } from "../../data-core/review/guestQuizPersistenceV2.ts";
import {
  editTargetQuizDraft,
  prepareTargetGuestQuizDraft,
  readTargetQuizDraft,
  saveTargetAccountQuizAssignment,
} from "../../data-core/review/quizAssignmentDraftV2.ts";
import {
  readAccountQuizCatalogFacts,
  readGuestQuizCatalogFacts,
} from "../../data-core/review/quizCatalogFactsV2.ts";
import {
  transitionAccountQuizCreate,
  finalizeAccountQuizCreate,
  readAccountQuizCreate,
  reserveAccountQuizCreate,
} from "../../data-core/review/quizCreateIntentV2.ts";
import type { AccountQuizRpcResult } from "../../data-core/review/quizRpcContractsV2.ts";
import { createTargetQuizRpc } from "../../data-core/review/quizRpcV2.ts";
import type { TargetDataResult } from "../../data-core/sync/errorsV2.ts";
import {
  DEFAULT_DATA_REQUEST_TIMEOUT_MS,
  withDataRequestDeadline,
} from "../../data-core/sync/requestDeadlineV2.ts";
import { createQuizCatalogReader } from "../catalog/catalogReader.ts";
import type {
  QuizCatalogResume,
  QuizCatalogStart,
} from "../catalog/QuizCatalog.tsx";
import {
  createQuizRequestSchema,
  type CreateQuizRequest,
  type DesignatedAssessment,
} from "../core/quizSchemas.ts";
import { createQuestionBankProvider } from "../provider/questionBankProvider.ts";
import type { QuizDraft } from "../workspace/quizPresentation.ts";

export type QuizStart =
  DesignatedAssessment | QuizCatalogStart | QuizCatalogResume;

const cancelled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const stale = { ok: false, reason: "CONTENT_VERSION_MISMATCH" } as const;
const offline = { ok: false, reason: "NETWORK_ERROR" } as const;
const expired = { ok: false, reason: "ASSIGNMENT_EXPIRED" } as const;
const notReady = { ok: false, reason: "CONTENT_NOT_READY" } as const;
const rejectedCreate = new Set([
  "INSUFFICIENT_QUESTIONS",
  "CONTENT_NOT_FOUND",
  "CONTENT_VERSION_MISMATCH",
]);
const closed = new Set([
  "ASSIGNMENT_EXPIRED",
  "ASSIGNMENT_UNAVAILABLE",
  "ASSIGNMENT_REVOKED",
  "ALREADY_SUBMITTED",
]);

function createRequest(start: QuizStart, attemptId: string) {
  switch (start.purpose) {
    case "LESSON_QUIZ":
      return { attemptId, purpose: start.purpose, lessonId: start.lessonId };
    case "MODULE_QUIZ":
      return { attemptId, purpose: start.purpose, moduleId: start.moduleId };
    case "CUSTOM_QUIZ": {
      return {
        attemptId,
        purpose: start.purpose,
        scope: start.scope,
        mode: start.mode,
        count:
          "resumeOnly" in start
            ? start.mode === "ALL"
              ? "ALL"
              : 5
            : start.count,
      };
    }
  }
}

function scopeOf(request: CreateQuizRequest) {
  if (request.purpose === "LESSON_QUIZ")
    return { scopeType: "LESSON" as const, scopeId: request.lessonId };
  if (request.purpose === "MODULE_QUIZ")
    return { scopeType: "MODULE" as const, scopeId: request.moduleId };
  return request.scope;
}

function identity(start: QuizStart, request: CreateQuizRequest) {
  return {
    purpose: request.purpose,
    scope: scopeOf(request),
    mode:
      request.purpose === "CUSTOM_QUIZ" ? request.mode : ("RANDOM" as const),
    assessmentVersion: start.purpose === "CUSTOM_QUIZ" ? null : start.version,
  };
}

export function createTargetQuizSession(input: {
  db: Dexie;
  fence: TargetOwnerFence;
  client: Pick<SupabaseClient, "schema">;
  sessionOwner(): string | null;
  taxonomy: CatalogTaxonomy;
  online(): boolean;
  now?: () => number;
  newId?: () => string;
  random?: () => number;
  accountQueued?: () => void;
  shareAuth?<T>(work: () => Promise<T>): Promise<T>;
  /** The one app dispatcher queues and reconciles this UUID before resolving. */
  commitAccountBookmark?: (
    mutation: {
      operationId: string;
      targetType: "QUESTION";
      targetId: string;
      bookmarked: boolean;
    },
    signal?: AbortSignal,
    mode?: RegistryMode,
  ) => Promise<RegistryResult<unknown>>;
  subscribeConfirmedAccount?: (
    listen: (result: AccountQuizRpcResult) => void,
  ) => () => void;
  confirmed?: (draft: TargetQuizDraft) => void;
}) {
  const { db, online } = input;
  const now = input.now ?? Date.now;
  const newId = input.newId ?? (() => crypto.randomUUID());
  const account = input.fence.ownerKey.startsWith("account:");
  const uid = account ? input.fence.ownerKey.slice("account:".length) : null;
  const fence = {
    ...input.fence,
    isCurrent: () => input.fence.isCurrent() && input.sessionOwner() === uid,
  };
  const rpc = createTargetQuizRpc(input.client);
  const guestHistory = createTargetGuestQuizHistory(db, fence);
  const accountHistory =
    uid &&
    createTargetAccountQuizHistory(input.client, {
      userId: uid,
      generation: fence.generation,
      isCurrent: fence.isCurrent,
    });
  const history = accountHistory || guestHistory.list;
  async function historyDetail(id: string, signal?: AbortSignal) {
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    const result = account
      ? await withDataRequestDeadline(
          (abort) => rpc.getAccountDetail(id, abort),
          DEFAULT_DATA_REQUEST_TIMEOUT_MS,
          signal,
        )
      : await guestHistory.detail(id, signal);
    return fence.isCurrent() && !signal?.aborted ? result : cancelled;
  }
  function watchPending(
    draft: TargetQuizDraft,
    onValue: (
      result: Awaited<ReturnType<typeof readTargetQuizPending>>,
    ) => void,
  ) {
    const subscription = liveQuery(() =>
      readTargetQuizPending(db, fence, draft),
    ).subscribe({
      next: (result) => {
        if (fence.isCurrent()) onValue(result);
      },
      error: () => {
        if (fence.isCurrent()) onValue({ ok: false, reason: "INTERNAL_ERROR" });
      },
    });
    return () => subscription.unsubscribe();
  }

  const bank = createQuestionBankProvider(input.client);
  const readFacts = account
    ? readAccountQuizCatalogFacts(input.client, fence, input.sessionOwner)
    : readGuestQuizCatalogFacts(db, fence);
  const catalog = createQuizCatalogReader({
    bank,
    readFacts,
    ownerIsCurrent: fence.isCurrent,
    taxonomy: input.taxonomy,
  });

  async function readAssessment(
    start: DesignatedAssessment,
    signal?: AbortSignal,
  ) {
    const scope =
      start.purpose === "LESSON_QUIZ"
        ? { scopeType: "LESSON" as const, scopeId: start.lessonId }
        : { scopeType: "MODULE" as const, scopeId: start.moduleId };
    const summary = await withDataRequestDeadline(
      (abort) => bank.getSummary(scope, abort),
      DEFAULT_DATA_REQUEST_TIMEOUT_MS,
      signal,
    );
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    if (!summary.ok) return summary;
    const assessment = summary.value.assessment;
    if (!assessment) return { ok: false, reason: "CONTENT_NOT_FOUND" } as const;
    if (assessment.version !== start.version) return stale;
    return {
      ok: true,
      value: { ...assessment, revision: summary.value.questionBankRevision },
    } as const;
  }

  function draftStart(start: QuizStart, attemptId = newId()) {
    const request = createQuizRequestSchema.safeParse(
      createRequest(start, attemptId),
    );
    return request.success
      ? {
          request: request.data,
          key: targetQuizDraftKey(identity(start, request.data)),
        }
      : undefined;
  }

  function read(start: QuizStart) {
    const parsed = draftStart(start, "00000000-0000-4000-8000-000000000000");
    return parsed
      ? readTargetQuizDraft(db, fence, parsed.key)
      : Promise.resolve(invalid);
  }

  async function startQuiz(
    start: QuizStart,
    replaces?: string,
    signal?: AbortSignal,
    resumeAttemptId?: string,
  ): Promise<TargetDataResult<TargetQuizDraft>> {
    const parsed = draftStart(start);
    if (!parsed) return invalid;
    const active = {
      ...fence,
      isCurrent: () => fence.isCurrent() && !signal?.aborted,
    };
    const existing = await readTargetQuizDraft(db, active, parsed.key);
    if (!existing.ok) return existing;
    if (
      resumeAttemptId &&
      (!existing.value ||
        replaces ||
        existing.value.attemptId !== resumeAttemptId)
    )
      return { ok: false, reason: "OPERATION_CONFLICT" };
    if (existing.value && !replaces) {
      if (
        start.purpose === "CUSTOM_QUIZ" &&
        (!("resumeOnly" in start) ||
          (start.expectedAttemptId &&
            start.expectedAttemptId !== existing.value.attemptId))
      )
        return { ok: false, reason: "OPERATION_CONFLICT" };
      if (
        existing.value.submissionState === "EDITING" &&
        now() >= existing.value.expiresAt
      )
        return expired;
      if (account && online() && existing.value.submissionState === "EDITING") {
        const previous = existing.value;
        const restored = await withDataRequestDeadline(
          (abort) => rpc.restoreAccount(previous.attemptId, abort),
          DEFAULT_DATA_REQUEST_TIMEOUT_MS,
          signal,
        );
        if (!active.isCurrent()) return cancelled;
        if (
          !restored.ok &&
          restored.reason !== "NETWORK_ERROR" &&
          restored.reason !== "RATE_LIMITED"
        )
          return restored.reason === "NOT_FOUND"
            ? { ok: false, reason: "ASSIGNMENT_UNAVAILABLE" }
            : restored;
        if (
          restored.ok &&
          (targetQuizDraftKey(restored.value) !== existing.value.draftKey ||
            restored.value.assessmentVersion !==
              existing.value.assessmentVersion ||
            Date.parse(restored.value.expiresAt) !== existing.value.expiresAt ||
            JSON.stringify(restored.value.questions) !==
              JSON.stringify(existing.value.questions))
        )
          return { ok: false, reason: "ASSIGNMENT_UNAVAILABLE" };
      }
      return { ok: true, value: existing.value };
    }
    if ("resumeOnly" in start) return { ok: false, reason: "NOT_FOUND" };
    if (!online()) return offline;
    if (account) {
      const pendingCreate = await readAccountQuizCreate(db, active, parsed.key);
      if (!pendingCreate.ok) return pendingCreate;
      let intent = pendingCreate.value;
      let replay = intent !== null;
      if (intent && intent.replaces !== replaces)
        return { ok: false, reason: "OPERATION_CONFLICT" };
      if (!intent) {
        const reserved = await reserveAccountQuizCreate({
          db,
          fence: active,
          key: parsed.key,
          now: now(),
          request: parsed.request,
          replaces,
        });
        if (!reserved.ok) return reserved;
        ({ intent, replay } = reserved.value);
      }
      const call = <T>(
        fn: (abort: AbortSignal) => Promise<TargetDataResult<T>>,
      ) => withDataRequestDeadline(fn, DEFAULT_DATA_REQUEST_TIMEOUT_MS, signal);
      const attemptId = intent.request.attemptId;
      // Restore before applying current-state gates when create may already
      // have committed. Existing fixed assignments survive bank publication.
      let response = replay
        ? await call((abort) => rpc.restoreAccount(attemptId, abort))
        : undefined;
      if (!active.isCurrent()) return cancelled;
      const shouldCreate =
        !response || (!response.ok && response.reason === "NOT_FOUND");
      if (shouldCreate) {
        if (start.purpose !== "CUSTOM_QUIZ") {
          const current = await readAssessment(start, signal);
          if (!current.ok) {
            // Never discard a UUID that might already have reached the server.
            if (
              current.reason === "CONTENT_VERSION_MISMATCH" ||
              current.reason === "CONTENT_NOT_FOUND"
            )
              await transitionAccountQuizCreate(
                db,
                active,
                intent,
                "CLEAR_UNSENT",
              );
            return current;
          }
        }
        const willSend = await transitionAccountQuizCreate(
          db,
          active,
          intent,
          "SEND",
        );
        if (!willSend.ok) return willSend;
        if (!active.isCurrent()) return cancelled;
        const frozenIntent = intent;
        response = await call((abort) =>
          rpc.createAccount(
            frozenIntent.request,
            start.purpose === "CUSTOM_QUIZ" ? null : start.version,
            abort,
          ),
        );
      }
      if (!active.isCurrent()) return cancelled;
      if (!response) return { ok: false, reason: "INTERNAL_ERROR" };
      if (!response.ok) {
        // The create RPC checks for an existing receipt before rejecting a
        // selection. Retrying with a new count must not replay a rejected
        // request. Transport/unknown outcomes still retain the original UUID.
        if (
          closed.has(response.reason) ||
          response.reason === "VALIDATION_ERROR" ||
          (shouldCreate && rejectedCreate.has(response.reason))
        )
          await transitionAccountQuizCreate(
            db,
            active,
            intent,
            "CLEAR_TERMINAL",
          );
        return response;
      }
      if (targetQuizDraftKey(response.value) !== parsed.key) return stale;
      return saveTargetAccountQuizAssignment({
        db,
        fence: active,
        assignment: response.value,
        replaceAttemptId: replaces,
        finalize: finalizeAccountQuizCreate(active, intent),
      });
    }

    const request = parsed.request;
    async function prepare() {
      const assessment =
        start.purpose === "CUSTOM_QUIZ"
          ? null
          : await readAssessment(start, signal);
      if (assessment && !assessment.ok) return assessment;
      return prepareTargetGuestQuizDraft({
        db,
        fence: active,
        request,
        assessment:
          assessment?.ok && start.purpose !== "CUSTOM_QUIZ"
            ? { ...start, count: assessment.value.questionCount }
            : undefined,
        assessmentLessonIds: assessment?.ok
          ? assessment.value.lessonIds
          : undefined,
        replaceAttemptId: replaces,
        random: input.random ?? Math.random,
        now,
        signal,
        readFacts,
        async loadPage(scope, cursor, abort) {
          const page = await withDataRequestDeadline(
            (deadline) => bank.getPage(scope, cursor, undefined, deadline),
            DEFAULT_DATA_REQUEST_TIMEOUT_MS,
            abort,
          );
          return page.ok &&
            assessment?.ok &&
            page.value.questionBankRevision !== assessment.value.revision
            ? stale
            : page;
        },
      });
    }
    const first = await prepare();
    return !first.ok &&
      first.reason === "CONTENT_VERSION_MISMATCH" &&
      active.isCurrent()
      ? prepare()
      : first;
  }

  async function setBookmark(
    draft: Pick<TargetQuizDraft, "ownerKey" | "questions">,
    id: string,
    bookmarked: boolean,
    signal?: AbortSignal,
    request?: { operationId: string; resume: boolean },
  ): Promise<RegistryResult<boolean>> {
    const active = () => fence.isCurrent() && !signal?.aborted;
    if (!active()) return cancelled;
    const question = draft.questions.find(
      ({ questionId }) => questionId === id,
    );
    if (!question || draft.ownerKey !== fence.ownerKey) return invalid;
    const operationId = request?.operationId ?? newId();
    if (account) {
      if (!input.commitAccountBookmark) return notReady;
      const reply = await input.commitAccountBookmark(
        {
          targetType: "QUESTION",
          targetId: id,
          bookmarked,
          operationId,
        },
        signal,
        request?.resume ? "resume" : "start",
      );
      if (!active()) return cancelled;
      if (!reply.ok) return reply;
    } else {
      if (bookmarked) {
        if (!online()) return offline;
        const scoped = await loadCompleteEligibleQuestionBank(
          { scopeType: "LESSON", scopeId: question.lessonId },
          (scope, cursor, abort) =>
            withDataRequestDeadline(
              (deadline) => bank.getPage(scope, cursor, undefined, deadline),
              DEFAULT_DATA_REQUEST_TIMEOUT_MS,
              abort,
            ),
          signal,
        );
        if (!scoped.ok) return scoped;
        if (!scoped.value.some(({ id: known }) => known === id))
          return { ok: false, reason: "CONTENT_NOT_FOUND" };
      }
      const result = await setGuestQuizBookmark({
        db,
        fence: { ...fence, isCurrent: active },
        id,
        operationId,
        bookmarked,
        now: now(),
      });
      if (!result.ok) return result;
    }
    if (!active()) return cancelled;
    const facts = await readFacts([id], signal);
    if (!active()) return cancelled;
    if (!facts.ok)
      return account && facts.reason !== "CANCELLED"
        ? unconfirmed("unknown")
        : facts;
    return { ok: true, value: facts.value.get(id)?.bookmarked === true };
  }

  async function edit(draft: TargetQuizDraft, view: QuizDraft) {
    const index = draft.questions.findIndex(
      ({ questionId }) => questionId === view.activeQuestionId,
    );
    if (draft.attemptId !== view.attemptId || index < 0) return invalid;
    return editTargetQuizDraft({
      db,
      fence,
      draftKey: draft.draftKey,
      attemptId: draft.attemptId,
      expectedUpdatedAt: draft.updatedAt,
      questionIndex: index,
      answers: Object.fromEntries(
        Object.entries(view.answers).map(([key, value]) => [key, [...value]]),
      ),
      now: now(),
    });
  }

  async function submit(
    draft: TargetQuizDraft,
    locale: Locale,
    signal?: AbortSignal,
  ) {
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    if (draft.submissionState === "EDITING" && now() >= draft.expiresAt)
      return expired;
    if (account) {
      const queued = await enqueueTargetAccountQuiz(db, fence, draft, now());
      if (!fence.isCurrent()) return cancelled;
      if (queued.ok) input.accountQueued?.();
      return queued.ok
        ? ({ ok: true, value: { kind: "QUEUED" } } as const)
        : queued;
    }
    const result = await submitTargetGuestQuiz({
      db,
      fence,
      draft,
      locale,
      now,
      signal,
      grade: (request, abort) =>
        online()
          ? rpc.gradeGuest(
              request,
              draft.purpose === "CUSTOM_QUIZ" ||
                draft.assessmentVersion === null
                ? null
                : {
                    purpose: draft.purpose,
                    scopeId: draft.scope.scopeId,
                    version: draft.assessmentVersion,
                  },
              abort,
            )
          : Promise.resolve(offline),
    });
    if (!fence.isCurrent()) return cancelled;
    if (result.ok) input.confirmed?.(draft);
    return result;
  }

  async function retryAccount(
    draft: TargetQuizDraft,
    action: Parameters<typeof disposeFailedTargetAccountQuiz>[0]["action"],
  ) {
    const result = await disposeFailedTargetAccountQuiz({
      db,
      fence,
      action,
      attemptId: draft.attemptId,
      draftKey: draft.draftKey,
      now: now(),
    });
    if (!fence.isCurrent()) return cancelled;
    if (result.ok) {
      if (result.value === "REQUEUED") input.accountQueued?.();
      // Discarding is not confirmation. The host may refresh authoritative
      // reads after an invalidation without changing progress here.
    }
    return result;
  }

  return {
    catalog,
    history,
    historyDetail,
    watchPending,
    subscribeConfirmedAccount: input.subscribeConfirmedAccount,
    fence,
    account,
    readFacts,
    newBookmarkId: newId,
    setBookmark,
    bookmarksEnabled: !account || !!input.commitAccountBookmark,
    read,
    start: (...params: Parameters<typeof startQuiz>) =>
      account && input.shareAuth
        ? input.shareAuth(() => startQuiz(...params))
        : startQuiz(...params),
    edit,
    submit,
    retryAccount,
    readExact: (key: string) => readTargetQuizDraft(db, fence, key),
  };
}

export type TargetQuizSession = ReturnType<typeof createTargetQuizSession>;
