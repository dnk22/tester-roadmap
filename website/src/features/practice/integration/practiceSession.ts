import type { SupabaseClient } from "@supabase/supabase-js";
import type { Dexie } from "dexie";
import { liveQuery } from "dexie";
import type { TargetOwnerFence } from "../../data-core/local/dataDatabaseV2.ts";
import type { TargetPracticeDraft } from "../../data-core/local/draftsV2.ts";
import type { SaveArtifactRequest } from "../../data-core/dataContracts.ts";
import { accountPracticeAccessV2 } from "../../data-core/practice/accountPracticeAccessV2.ts";
import {
  disposeFailedTargetAccountPractice,
  enqueueTargetAccountPractice,
} from "../../data-core/practice/accountPracticePersistenceV2.ts";
import { guestPracticeAccessV2 } from "../../data-core/practice/guestPracticeAccessV2.ts";
import { normalizeArtifact } from "../../data-core/practice/practiceContract.ts";
import { submitTargetGuestPractice } from "../../data-core/practice/guestPracticePersistenceV2.ts";
import type { PracticeRpcResult } from "../../data-core/practice/practiceRpcContractsV2.ts";
import {
  practiceDraftMatchesSubmission,
  restoreTargetPracticeDraft,
  writeTargetPracticeDraft,
} from "../../data-core/practice/practiceDraftsTargetV2.ts";
import type { TargetDataResult } from "../../data-core/sync/errorsV2.ts";
import type { TargetMutation } from "../../data-core/sync/pendingV2.ts";
import {
  unconfirmed,
  type RegistryMode,
  type RegistryResult,
} from "../../data-core/sync/registryAcknowledgementV2.ts";
import {
  DEFAULT_DATA_REQUEST_TIMEOUT_MS,
  withDataRequestDeadline,
} from "../../data-core/sync/requestDeadlineV2.ts";
import {
  resolvePracticePersistence,
  type AssessmentDefinition,
} from "../registry/assessPracticeV2.ts";
import type { PracticeArtifactDraft } from "../shared/practiceExercise.ts";

type PracticeMutation = Extract<
  TargetMutation,
  {
    kind:
      "OPEN_PRACTICE" | "SAVE_ARTIFACT" | "DELETE_ARTIFACT" | "SET_BOOKMARK";
  }
>;
type ReadDraft = Awaited<ReturnType<typeof restoreTargetPracticeDraft>>;
type Change = Parameters<typeof writeTargetPracticeDraft>[0]["change"];
type FailedAction = Parameters<
  typeof disposeFailedTargetAccountPractice
>[0]["action"];
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const unavailable = { ok: false, reason: "CONTENT_NOT_READY" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;

export type PracticeOwnerSource = {
  db: Dexie;
  client?: Pick<SupabaseClient, "schema">;
  fence: TargetOwnerFence;
  sessionOwner(): string | null;
  contentCompatible(definition: AssessmentDefinition): boolean;
  now?: () => number;
  newId?: () => string;
  accountQueued?: () => void;
  /** Same Account mutation queue as every other registry operation. */
  commitRegistry?: (
    mutation: PracticeMutation,
    signal?: AbortSignal,
    mode?: RegistryMode,
  ) => Promise<RegistryResult<unknown>>;
  subscribeAccount?: (
    notify: (result: PracticeRpcResult) => void,
  ) => () => void;
  refreshConfirmed?: (practiceId: string) => void;
};

export function createTargetPracticeSession(
  input: PracticeOwnerSource,
  definition: AssessmentDefinition,
) {
  const { db, client } = input;
  const now = input.now ?? Date.now;
  const newId = input.newId ?? (() => crypto.randomUUID());
  const userId = input.fence.ownerKey.startsWith("account:")
    ? input.fence.ownerKey.slice("account:".length)
    : null;
  const fence = {
    ...input.fence,
    isCurrent: () => input.fence.isCurrent() && input.sessionOwner() === userId,
  };
  const account = Boolean(userId);
  const practiceId = definition.id;
  const engine = resolvePracticePersistence(definition);
  const current = () =>
    fence.isCurrent() &&
    (!account || Boolean(client)) &&
    Boolean(engine) &&
    input.contentCompatible(definition);
  const local = guestPracticeAccessV2({ db, fence, practiceId, now });
  const remote =
    userId && client
      ? accountPracticeAccessV2({
          client,
          practiceId,
          userId,
          generation: fence.generation,
          isCurrent: fence.isCurrent,
        })
      : undefined;
  const reads = remote ?? local;

  async function bounded<T>(
    run: (signal: AbortSignal) => Promise<TargetDataResult<T>>,
    signal?: AbortSignal,
  ) {
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    const result = await withDataRequestDeadline(
      run,
      DEFAULT_DATA_REQUEST_TIMEOUT_MS,
      signal,
    );
    return fence.isCurrent() && !signal?.aborted ? result : cancelled;
  }
  function accountMutation(
    mutation: PracticeMutation,
    signal?: AbortSignal,
    mode?: RegistryMode,
  ) {
    const commit = input.commitRegistry;
    return commit && fence.isCurrent() && !signal?.aborted
      ? commit(mutation, signal, mode)
      : Promise.resolve(unavailable);
  }
  function restore() {
    return restoreTargetPracticeDraft(db, fence, definition);
  }
  function observe(receive: (view: ReadDraft) => void) {
    const sub = liveQuery(restore).subscribe({
      next: (result) => {
        if (fence.isCurrent()) receive(result);
      },
      error: () => {
        if (fence.isCurrent()) receive({ ok: false, reason: "INTERNAL_ERROR" });
      },
    });
    return () => sub.unsubscribe();
  }
  function edit(change: Change) {
    return current()
      ? writeTargetPracticeDraft({ db, fence, definition, change, now: now() })
      : Promise.resolve(unavailable);
  }
  function canSubmit(draft: TargetPracticeDraft | undefined) {
    return (
      !!draft &&
      current() &&
      Boolean(
        practiceDraftMatchesSubmission(
          definition,
          draft,
          "00000000-0000-4000-8000-000000000000",
        ),
      )
    );
  }

  async function open(
    operationId: string,
    signal?: AbortSignal,
    mode?: RegistryMode,
  ) {
    if (!current() || signal?.aborted) return unavailable;
    const result = account
      ? await accountMutation(
          { kind: "OPEN_PRACTICE", input: { practiceId, operationId } },
          signal,
          mode,
        )
      : await local.open(operationId);
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    if (result?.ok) input.refreshConfirmed?.(practiceId);
    return result ?? unavailable;
  }
  async function submit(draft: TargetPracticeDraft, attemptId: string) {
    if (!current()) return unavailable;
    const bound = practiceDraftMatchesSubmission(definition, draft, attemptId);
    if (!bound) return invalid;
    const options = {
      db,
      fence,
      definition,
      submission: bound.submission,
      expectedUpdatedAt: draft.updatedAt,
    };
    if (account) {
      const result = await enqueueTargetAccountPractice({
        ...options,
        now: now(),
      });
      if (!fence.isCurrent()) return cancelled;
      if (result.ok) input.accountQueued?.();
      return result.ok
        ? ({ ok: true, value: { kind: "QUEUED" as const, attemptId } } as const)
        : result;
    }
    const result = await submitTargetGuestPractice({ ...options, now });
    if (!fence.isCurrent()) return cancelled;
    if (result.ok) input.refreshConfirmed?.(practiceId);
    return result;
  }
  async function failed(
    draft: TargetPracticeDraft,
    operationId: string,
    action: FailedAction,
  ) {
    if (!fence.isCurrent()) return cancelled;
    const result = await disposeFailedTargetAccountPractice({
      db,
      fence,
      attemptId: operationId,
      expectedDraftUpdatedAt: draft.updatedAt,
      action,
      now: now(),
    });
    if (!fence.isCurrent()) return cancelled;
    if (result.ok) {
      if (result.value.kind === "REQUEUED") input.accountQueued?.();
      else input.refreshConfirmed?.(draft.practiceId);
    }
    return result;
  }
  async function setBookmark(
    bookmarked: boolean,
    operationId: string,
    signal?: AbortSignal,
    mode?: RegistryMode,
  ) {
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    if (bookmarked && !current()) return unavailable;
    const result = account
      ? await accountMutation(
          {
            kind: "SET_BOOKMARK",
            input: {
              operationId,
              targetType: "PRACTICE",
              targetId: practiceId,
              bookmarked,
            },
          },
          signal,
          mode,
        )
      : await local.setBookmark(operationId, bookmarked);
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    if (!result?.ok) return result ?? unavailable;
    input.refreshConfirmed?.(practiceId);
    const bookmark = await bounded((abort) => reads.bookmark(abort), signal);
    return account && !bookmark.ok && bookmark.reason !== "CANCELLED"
      ? unconfirmed("unknown")
      : bookmark;
  }
  function newArtifact(draft: PracticeArtifactDraft): SaveArtifactRequest {
    return {
      ...draft,
      practiceId,
      artifactId: newId(),
      operationId: newId(),
      schemaVersion: 1,
    };
  }
  async function saveArtifact(
    request: SaveArtifactRequest,
    signal?: AbortSignal,
    mode?: RegistryMode,
  ) {
    if (!current() || signal?.aborted) return unavailable;
    if (request.practiceId !== practiceId || request.schemaVersion !== 1)
      return invalid;
    const submitted = normalizeArtifact(request);
    if (!submitted) return invalid;
    const result = account
      ? await accountMutation(
          { kind: "SAVE_ARTIFACT", input: { ...request, schemaVersion: 1 } },
          signal,
          mode,
        )
      : await local.saveArtifact(request);
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    if (!result?.ok) return result ?? unavailable;
    input.refreshConfirmed?.(practiceId);
    const detail = await bounded(
      (abort) => reads.artifact(request.artifactId, abort),
      signal,
    );
    if (!account) return detail;
    if (!detail.ok)
      return detail.reason === "CANCELLED" ? detail : unconfirmed("unknown");
    const saved = detail.value;
    // The exact operation was acknowledged above. Return only its matching
    // authoritative artifact, not a subsequent update or a different record.
    const normalized = normalizeArtifact({
      ...submitted,
      content: saved.content,
    });
    return saved.id === submitted.artifactId &&
      saved.practiceId === submitted.practiceId &&
      saved.artifactType === submitted.artifactType &&
      saved.title === submitted.title &&
      saved.schemaVersion === submitted.schemaVersion &&
      normalized &&
      JSON.stringify(normalized.content) === JSON.stringify(submitted.content)
      ? detail
      : unconfirmed("unknown");
  }
  async function deleteArtifact(
    id: string,
    operationId: string,
    signal?: AbortSignal,
    mode?: RegistryMode,
  ) {
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    if (!account || mode !== "resume") {
      const owned = await bounded((abort) => reads.artifact(id, abort), signal);
      if (!owned.ok) {
        if (
          account &&
          (owned.reason === "NETWORK_ERROR" || owned.reason === "RATE_LIMITED")
        )
          return { ...owned, retryAdmission: true as const };
        return !account && owned.reason === "NOT_FOUND"
          ? ({ ok: true, value: null } as const)
          : owned;
      }
    }
    const result = account
      ? await accountMutation(
          { kind: "DELETE_ARTIFACT", input: { artifactId: id, operationId } },
          signal,
          mode,
        )
      : await local.deleteArtifact(operationId, id);
    if (!fence.isCurrent() || signal?.aborted) return cancelled;
    if (result?.ok) input.refreshConfirmed?.(practiceId);
    return result ?? unavailable;
  }

  return {
    fence,
    account,
    engine,
    current,
    newId,
    restore,
    observe,
    edit,
    canSubmit,
    open,
    submit,
    failed,
    subscribeAccount: input.subscribeAccount,
    canWriteCollections: !account || !!input.commitRegistry,
    progress: (signal?: AbortSignal) =>
      bounded((abort) => reads.progress(abort), signal),
    bookmark: (signal?: AbortSignal) =>
      bounded((abort) => reads.bookmark(abort), signal),
    setBookmark,
    newArtifact,
    saveArtifact,
    deleteArtifact,
    artifacts: (filter = {}, signal?: AbortSignal) =>
      bounded((abort) => reads.artifacts(filter, abort), signal),
    artifact: (id: string, signal?: AbortSignal) =>
      bounded((abort) => reads.artifact(id, abort), signal),
    attempts: (filter = {}, signal?: AbortSignal) =>
      bounded((abort) => reads.attempts(filter, abort), signal),
    attempt: (id: string, signal?: AbortSignal) =>
      bounded((abort) => reads.attempt(id, abort), signal),
  };
}

export type TargetPracticeSession = ReturnType<
  typeof createTargetPracticeSession
>;
