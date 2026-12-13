import { useEffect, useRef, useState } from "react";
import type { JsonObject } from "../../data-core/dataContracts.ts";
import type { TargetPracticeDraft } from "../../data-core/local/draftsV2.ts";
import type { TargetDataError } from "../../data-core/sync/errorsV2.ts";
import { registryFeedback } from "../../data-core/sync/registryAcknowledgementV2.ts";
import {
  readConfirmedPractice,
  type ConfirmedPractice,
} from "./PracticeResultDetail.tsx";
import type { TargetPracticeSession } from "./practiceSession.ts";

type Read = Extract<
  Awaited<ReturnType<TargetPracticeSession["restore"]>>,
  { ok: true }
>["value"];
type Outcome =
  | { kind: "confirmed"; result: ConfirmedPractice }
  | { kind: "receipt" }
  | { kind: "unverified" };
const retryable = new Set(["NETWORK_ERROR", "RATE_LIMITED"]);

export function usePracticeAttempt(
  session: TargetPracticeSession,
  config: unknown,
) {
  const [state, setState] = useState<Read>();
  const [data, setData] = useState<JsonObject>();
  const [busy, setBusy] = useState<"submit" | "reset">();
  const [error, setError] = useState<TargetDataError>();
  const [unwritten, setUnwritten] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>();
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [openError, setOpenError] = useState(false);
  const [openStatus, setOpenStatus] =
    useState<ReturnType<typeof registryFeedback>>();
  const opening = useRef<AbortSignal>(undefined);
  const actor = useRef<AbortController>(undefined);
  const viewId = useRef<string>(undefined);
  const resumeOpen = useRef(false);
  const running = useRef(false);
  const writes = useRef(Promise.resolve());
  const writeCount = useRef(0);
  const failed = useRef(false);
  const saved = useRef<TargetPracticeDraft>(undefined);
  const expected = useRef<{ id: string; timestamp: number }>(undefined);
  const outcomeKnown = useRef(false);
  const codec = session.engine?.draft;
  const active = () =>
    actor.current?.signal.aborted === false && session.fence.isCurrent();

  function apply(next: Read) {
    setState(next);
    saved.current = "draft" in next ? next.draft : undefined;
    setData(saved.current?.data ?? codec?.blank());
  }
  function record(next: Outcome) {
    outcomeKnown.current = true;
    setOutcome(next);
    setRefreshIndex((value) => value + 1);
  }
  async function verify(
    attemptId: string,
    receipt: boolean,
    signal?: AbortSignal,
  ) {
    const result = await session.attempt(attemptId, signal);
    if (!active() || signal?.aborted || expected.current?.id !== attemptId)
      return;
    if (result.ok) record({ kind: "confirmed", result: result.value });
    else if (receipt) record({ kind: "receipt" });
    else if (!outcomeKnown.current) setOutcome({ kind: "unverified" });
  }

  async function openView(signal?: AbortSignal) {
    if (
      (opening.current && !opening.current.aborted) ||
      !session.current() ||
      !signal ||
      signal.aborted
    )
      return;
    opening.current = signal;
    viewId.current ??= session.newId();
    setOpenError(false);
    setOpenStatus(undefined);
    try {
      const reply = await session.open(
        viewId.current,
        signal,
        resumeOpen.current ? "resume" : "start",
      );
      if (!active() || signal?.aborted) return;
      if (reply.ok) setRefreshIndex((value) => value + 1);
      else if (reply.reason !== "CANCELLED") {
        const message = registryFeedback(reply.reason);
        setOpenStatus(message);
        setOpenError(!message);
        resumeOpen.current = reply.reason !== "STORAGE_QUOTA";
      }
    } catch {
      if (active() && !signal?.aborted) setOpenError(true);
    } finally {
      if (opening.current === signal) opening.current = undefined;
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    actor.current = controller;
    const current = () =>
      !controller.signal.aborted && session.fence.isCurrent();
    void openView(controller.signal);
    const observe = session.observe((message) => {
      if (!current()) return;
      if (!message.ok) {
        setError(message.reason);
        return;
      }
      const next = message.value;
      if (next.kind === "PENDING" || next.kind === "FAILED") {
        expected.current = {
          id: next.operationId,
          timestamp: next.draft.updatedAt,
        };
        apply(next);
        return;
      }
      // Keep CAS edits in flight stable. A confirmed disappearance cannot
      // inject an older draft/table result into the active form.
      if (writeCount.current || running.current || failed.current) return;
      const locked = expected.current;
      if (
        locked &&
        session.account &&
        (!("draft" in next) || next.draft.updatedAt !== locked.timestamp) &&
        !outcomeKnown.current
      )
        void verify(locked.id, false, controller.signal);
      apply(next);
    });
    const stop = session.subscribeAccount?.((confirmation) => {
      if (!current()) return;
      const attemptId =
        "status" in confirmation
          ? confirmation.resultReference
          : confirmation.attemptId;
      if (attemptId !== expected.current?.id) return;
      if ("status" in confirmation)
        void verify(attemptId, true, controller.signal);
      else record({ kind: "confirmed", result: confirmation });
    });
    return () => {
      controller.abort();
      observe();
      stop?.();
    };
    // Session identity includes owner, practice and engine version, not locale.
  }, [session]);

  function edit(raw: JsonObject) {
    if (
      !active() ||
      !codec ||
      running.current ||
      failed.current ||
      state?.kind === "INCOMPATIBLE" ||
      state?.kind === "PENDING" ||
      state?.kind === "FAILED"
    )
      return;
    const normalized = codec.normalize(config, raw);
    if (!normalized) {
      setError("VALIDATION_ERROR");
      return;
    }
    setError(undefined);
    outcomeKnown.current = false;
    expected.current = undefined;
    setOutcome(undefined);
    setData(normalized);
    writeCount.current++;
    writes.current = writes.current
      .then(async () => {
        // Preserve a true edit even if the current view has unmounted, but
        // never write after the app owner fence changes.
        if (!session.fence.isCurrent() || failed.current) return;
        const reply = await session.edit({
          kind: "EDIT",
          expectedUpdatedAt: saved.current?.updatedAt ?? null,
          data: normalized,
        });
        if (reply.ok) {
          saved.current = reply.value;
          if (active()) setState({ kind: "EDITING", draft: reply.value });
        } else {
          failed.current = true;
          if (active()) {
            setUnwritten(true);
            setError(reply.reason);
          }
        }
      })
      .catch(() => {
        failed.current = true;
        if (active()) {
          setUnwritten(true);
          setError("INTERNAL_ERROR");
        }
      })
      .finally(() => {
        writeCount.current--;
      });
  }
  async function reload() {
    await writes.current;
    if (!active() || running.current) return;
    const reply = await session.restore();
    if (!active()) return;
    if (!reply.ok) {
      setError(reply.reason);
      return;
    }
    failed.current = false;
    setUnwritten(false);
    setError(undefined);
    if (reply.value.kind === "ABSENT" && expected.current)
      void verify(expected.current.id, false, actor.current?.signal);
    apply(reply.value);
  }
  async function reset(kind: "RESET" | "RESTART_INCOMPATIBLE" = "RESET") {
    if (!active() || running.current) return;
    running.current = true;
    setBusy("reset");
    try {
      await writes.current;
      if (!active() || failed.current) return;
      const draft = saved.current;
      if (draft) {
        const reply = await session.edit({
          kind,
          expectedUpdatedAt: draft.updatedAt,
        });
        if (!active()) return;
        if (!reply.ok) {
          setError(reply.reason);
          return;
        }
        apply({ kind: "EDITING", draft: reply.value });
      } else apply({ kind: "ABSENT" });
      expected.current = undefined;
      outcomeKnown.current = false;
      setError(undefined);
      setOutcome(undefined);
    } finally {
      running.current = false;
      if (active()) setBusy(undefined);
    }
  }
  async function submit() {
    if (!active() || running.current) return;
    running.current = true;
    setBusy("submit");
    setError(undefined);
    try {
      await writes.current;
      const draft = saved.current;
      if (!active() || failed.current || !draft || !session.canSubmit(draft))
        return;
      const attemptId =
        expected.current?.timestamp === draft.updatedAt
          ? expected.current.id
          : session.newId();
      expected.current = { id: attemptId, timestamp: draft.updatedAt };
      const reply = await session.submit(draft, attemptId);
      if (!active()) return;
      if (!reply.ok) {
        setError(reply.reason);
        return;
      }
      if (reply.value.kind === "COMMITTED") {
        const value = readConfirmedPractice(reply.value.attempt);
        if (value) record({ kind: "confirmed", result: value });
        else record({ kind: "receipt" });
        apply({ kind: "ABSENT" });
      } else if (reply.value.kind === "ALREADY_PROCESSED") {
        await verify(attemptId, true, actor.current?.signal);
        apply({ kind: "ABSENT" });
      } else {
        const currentDraft = await session.restore();
        if (!active()) return;
        if (!currentDraft.ok) {
          failed.current = true;
          setUnwritten(true);
          setError(currentDraft.reason);
        } else {
          apply(currentDraft.value);
          if (
            !outcomeKnown.current &&
            currentDraft.value.kind !== "PENDING" &&
            currentDraft.value.kind !== "FAILED"
          )
            await verify(attemptId, false, actor.current?.signal);
        }
      }
    } finally {
      running.current = false;
      if (active()) setBusy(undefined);
    }
  }
  async function retryOrDiscard() {
    if (!active() || running.current || state?.kind !== "FAILED") return;
    running.current = true;
    setBusy("submit");
    try {
      const result = await session.failed(
        state.draft,
        state.operationId,
        retryable.has(state.reason) ? "RETRY_SAME_ATTEMPT" : "DISCARD_FAILED",
      );
      if (!active()) return;
      if (!result.ok) {
        setError(result.reason);
        return;
      }
      const old = state.operationId;
      const after = await session.restore();
      if (!active()) return;
      if (!after.ok) {
        setError(after.reason);
        return;
      }
      apply(after.value);
      // A peer may have finished while this action was running, so a final
      // Dexie observation alone cannot be required for reconciliation.
      if (
        after.value.kind !== "PENDING" &&
        after.value.kind !== "FAILED" &&
        !outcomeKnown.current
      )
        await verify(old, false, actor.current?.signal);
    } finally {
      running.current = false;
      if (active()) setBusy(undefined);
    }
  }
  async function flush() {
    let observed: Promise<void>;
    do {
      observed = writes.current;
      await observed;
    } while (observed !== writes.current);
    if (!active() || failed.current) return false;
    if (!running.current) return true;
    const persisted = await session.restore();
    return active() && persisted.ok && persisted.value.kind === "PENDING";
  }

  return {
    state,
    data,
    busy,
    error,
    unwritten,
    outcome,
    refreshIndex,
    openError,
    openStatus,
    retryOpen: () => openView(actor.current?.signal),
    edit,
    reset,
    submit,
    reload,
    retryOrDiscard,
    flush,
    canSubmit: session.canSubmit(saved.current),
  };
}
