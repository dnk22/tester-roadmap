import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { matchesHistory } from "./workspaceRoute.ts";
import { isExactSelection } from "../../../utils/exactSelection.ts";
import type { GuestQuizRowV2 } from "../../data-core/history/historyV2.ts";
import type { TargetQuizDraft } from "../../data-core/local/draftsV2.ts";
import type { readTargetQuizPending } from "../../data-core/review/quizPendingViewV2.ts";
import type { AccountQuizRpcResult } from "../../data-core/review/quizRpcContractsV2.ts";
import type { TargetDataError } from "../../data-core/sync/errorsV2.ts";
import type { TargetQuizSession, QuizStart } from "./quizSession.ts";
import { workspaceDraft, type QuizHistoryDetail } from "./quizSnapshots.ts";
import type {
  QuizDraft,
  QuizWorkspaceProps,
} from "../workspace/quizPresentation.ts";

type Submit = Parameters<QuizWorkspaceProps["onSubmit"]>[0];
type Current = { draft: TargetQuizDraft; draftView: QuizDraft };
type AccountView = Awaited<ReturnType<typeof readTargetQuizPending>>;
type Outcome =
  | { kind: "guest"; data: GuestQuizRowV2 }
  | {
      kind: "account";
      data: Exclude<AccountQuizRpcResult, { status: "ALREADY_PROCESSED" }>;
    }
  | { kind: "history"; data: QuizHistoryDetail }
  | { kind: "receipt" }
  | { kind: "unverified" };

export function useQuizAttempt(
  session: TargetQuizSession,
  start: QuizStart,
  locale: Locale,
) {
  const [view, setView] = useState<Current>();
  const [busy, setBusy] = useState<"open" | "submit">();
  const [error, setError] = useState<TargetDataError>();
  const [persistFailed, setPersistFailed] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>();
  const [pending, setPending] = useState<AccountView>();
  const [available, setAvailable] = useState(false);
  const current = useRef<TargetQuizDraft>(undefined);
  const life = useRef<AbortController>(undefined);
  const write = useRef(Promise.resolve());
  const writeFailed = useRef(false);
  const running = useRef(false);

  function recoverable(draft: TargetQuizDraft | null) {
    if (!draft) return;
    current.current = draft;
    setView({ draft, draftView: workspaceDraft(draft) });
  }

  useEffect(() => {
    const controller = new AbortController();
    life.current = controller;
    if (!("resumeOnly" in start))
      void session.read(start).then((result) => {
        if (controller.signal.aborted || !session.fence.isCurrent()) return;
        if (!result.ok) setError(result.reason);
        else setAvailable(Boolean(result.value));
      });
    return () => {
      controller.abort();
    };
  }, [session, start]);

  useEffect(() => {
    const draft = view?.draft;
    if (!session.account || !draft) return;
    let stillHere = true;
    let requested = false;
    const unsubscribe =
      draft.submissionState === "SUBMIT_PENDING"
        ? session.watchPending(draft, (value) => {
            if (!stillHere || !session.fence.isCurrent()) return;
            setPending(value);
            if (value.ok && value.value === null && !requested) {
              requested = true;
              void session
                .historyDetail(draft.attemptId, life.current?.signal)
                .then((detail) => {
                  if (!stillHere || !session.fence.isCurrent()) return;
                  setOutcome(
                    (prev) =>
                      prev ??
                      (detail.ok
                        ? { kind: "history", data: detail.value }
                        : { kind: "unverified" }),
                  );
                });
            }
          })
        : undefined;
    const unconfirm = session.subscribeConfirmedAccount?.((result) => {
      if (
        !stillHere ||
        !session.fence.isCurrent() ||
        ("status" in result ? result.resultReference : result.attemptId) !==
          draft.attemptId
      )
        return;
      if (!("status" in result)) {
        setOutcome({ kind: "account", data: result });
      } else
        void session
          .historyDetail(draft.attemptId, life.current?.signal)
          .then((detail) => {
            if (!stillHere || !session.fence.isCurrent()) return;
            if (detail.ok) setOutcome({ kind: "history", data: detail.value });
            else setOutcome({ kind: "receipt" });
          });
    });
    return () => {
      stillHere = false;
      unsubscribe?.();
      unconfirm?.();
    };
  }, [session, view?.draft]);

  function active() {
    return !life.current?.signal.aborted && session.fence.isCurrent();
  }

  async function open(replaces?: string, resumeAttemptId?: string) {
    if (running.current || !active()) return;
    running.current = true;
    setBusy("open");
    setError(undefined);
    try {
      const expected =
        resumeAttemptId ??
        ("expectedAttemptId" in start ? start.expectedAttemptId : undefined);
      const result = await session.start(
        start,
        replaces,
        life.current?.signal,
        expected,
      );
      if (!active()) return;
      if (!result.ok) {
        // An exact URL can recover a submitted attempt after the draft was
        // consumed/replaced, but cannot authorize creation or another draft.
        if ("resumeOnly" in start && expected) {
          if (
            result.reason === "OPERATION_CONFLICT" ||
            result.reason === "NOT_FOUND" ||
            result.reason === "ALREADY_SUBMITTED"
          ) {
            const detail = await session.historyDetail(
              expected,
              life.current?.signal,
            );
            if (!active()) return;
            if (detail.ok && matchesHistory(detail.value, start, expected)) {
              setOutcome({ kind: "history", data: detail.value });
              return;
            }
          }
          setError(result.reason);
          return;
        }
        setError(result.reason);
        if (result.reason === "ALREADY_SUBMITTED") {
          const found = current.current
            ? ({ ok: true, value: current.current } as const)
            : await session.read(start);
          if (
            active() &&
            found.ok &&
            found.value &&
            (!expected || found.value.attemptId === expected)
          ) {
            recoverable(found.value);
            const detail = await session.historyDetail(
              found.value.attemptId,
              life.current?.signal,
            );
            if (active())
              setOutcome(
                detail.ok
                  ? { kind: "history", data: detail.value }
                  : { kind: "receipt" },
              );
          }
          return;
        }
        if (
          [
            "ASSIGNMENT_EXPIRED",
            "ASSIGNMENT_REVOKED",
            "ASSIGNMENT_UNAVAILABLE",
          ].includes(result.reason) &&
          !current.current
        ) {
          const old = await session.read(start);
          if (
            active() &&
            old.ok &&
            (!expected || old.value?.attemptId === expected)
          )
            recoverable(old.value);
        }
        return;
      }
      writeFailed.current = false;
      setPersistFailed(false);
      setOutcome(undefined);
      setPending(undefined);
      recoverable(result.value);
    } catch {
      if (active()) setError("NETWORK_ERROR");
    } finally {
      running.current = false;
      if (active()) setBusy(undefined);
    }
  }

  function change(draftView: QuizDraft) {
    const before = current.current;
    if (
      !before ||
      !active() ||
      running.current ||
      writeFailed.current ||
      before.attemptId !== draftView.attemptId ||
      before.submissionState !== "EDITING"
    )
      return;
    setView({ draft: before, draftView });
    write.current = write.current
      .then(async () => {
        const saved = current.current;
        if (
          !saved ||
          !session.fence.isCurrent() ||
          writeFailed.current ||
          saved.attemptId !== draftView.attemptId
        )
          return;
        const result = await session.edit(saved, draftView);
        if (result.ok) current.current = result.value;
        else {
          writeFailed.current = true;
          if (!active()) return;
          setPersistFailed(true);
          setError(result.reason);
        }
      })
      .catch(() => {
        if (!active()) return;
        writeFailed.current = true;
        setPersistFailed(true);
        setError("INTERNAL_ERROR");
      });
  }

  async function reload() {
    if (!active() || running.current || !current.current) return;
    await write.current;
    const last = current.current;
    const restored = await session.readExact(last.draftKey);
    if (!active()) return;
    if (!restored.ok) {
      setError(restored.reason);
      return;
    }
    if (restored.value?.attemptId !== last.attemptId) {
      const detail = await session.historyDetail(
        last.attemptId,
        life.current?.signal,
      );
      if (!active()) return;
      writeFailed.current = false;
      setPersistFailed(false);
      setError(undefined);
      setOutcome(
        detail.ok
          ? { kind: "history", data: detail.value }
          : { kind: "unverified" },
      );
      return;
    }

    writeFailed.current = false;
    setPersistFailed(false);
    setError(undefined);
    recoverable(restored.value);
  }

  async function submit(request?: Submit) {
    if (!active() || running.current) return undefined;
    running.current = true;
    setBusy("submit");
    setError(undefined);
    try {
      await write.current;
      const latest = current.current;
      if (!latest || !active() || writeFailed.current) return undefined;
      if (
        request &&
        (request.attemptId !== latest.attemptId ||
          request.answers.length !== latest.questions.length ||
          !request.answers.every(
            ({ questionId, selectedAnswerIds }, i) =>
              latest.questions[i]?.questionId === questionId &&
              isExactSelection(
                latest.answers[questionId] ?? [],
                selectedAnswerIds,
              ),
          ))
      ) {
        setError("OPERATION_CONFLICT");
        return undefined;
      }
      const result = await session.submit(latest, locale, life.current?.signal);
      if (!active()) return undefined;
      if (result.ok && result.value.kind === "COMMITTED") {
        setOutcome({ kind: "guest", data: result.value.history });
      } else if (result.ok && result.value.kind === "ALREADY_PROCESSED") {
        const detail = await session.historyDetail(
          latest.attemptId,
          life.current?.signal,
        );
        if (active())
          setOutcome(
            detail.ok
              ? { kind: "history", data: detail.value }
              : { kind: "receipt" },
          );
      } else {
        // A Guest attempt may have frozen before transport failed. Account
        // ENQUEUED is durable but not confirmed. Read the exact current row.
        const persisted = await session.readExact(latest.draftKey);
        if (!active()) return undefined;
        if (persisted.ok && persisted.value?.attemptId === latest.attemptId)
          recoverable(persisted.value);
        else if (!persisted.ok) {
          writeFailed.current = true;
          setPersistFailed(true);
          setError(persisted.reason);
          return undefined;
        } else {
          const detail = await session.historyDetail(
            latest.attemptId,
            life.current?.signal,
          );
          if (!active()) return undefined;
          setOutcome(
            (previous) =>
              previous ??
              (detail.ok
                ? { kind: "history", data: detail.value }
                : { kind: "unverified" }),
          );
          return undefined;
        }
        if (!result.ok) setError(result.reason);
      }
    } catch {
      if (active()) {
        writeFailed.current = true;
        setPersistFailed(true);
        setError("INTERNAL_ERROR");
      }
    } finally {
      running.current = false;
      if (active()) setBusy(undefined);
    }
    return undefined;
  }

  async function flushDraft() {
    let observed: Promise<void>;
    do {
      observed = write.current;
      await observed;
    } while (observed !== write.current);
    if (!active() || writeFailed.current) return false;
    if (!running.current) return true;
    const draft = current.current;
    if (!draft) return false;
    const persisted = await session.readExact(draft.draftKey);
    return (
      active() &&
      persisted.ok &&
      persisted.value?.attemptId === draft.attemptId &&
      persisted.value.submissionState === "SUBMIT_PENDING"
    );
  }
  async function flushForReturn() {
    if (!(await flushDraft()) || running.current || !active()) return false;
    const last = current.current;
    if (!last || outcome) return true;
    const row = await session.readExact(last.draftKey);
    if (!active()) return false;
    if (
      row.ok &&
      row.value?.attemptId === last.attemptId &&
      row.value.updatedAt === last.updatedAt
    )
      return true;
    if (row.ok) {
      writeFailed.current = true;
      setPersistFailed(true);
      setError("OPERATION_CONFLICT");
    }
    return false;
  }
  const localeDraft = () => outcomeKnownDraft();
  function outcomeKnownDraft() {
    return outcome ? undefined : current.current;
  }

  async function verifyOutcome() {
    const draft = current.current;
    if (!draft || !active() || running.current) return;
    running.current = true;
    setBusy("open");
    try {
      const detail = await session.historyDetail(
        draft.attemptId,
        life.current?.signal,
      );
      if (active() && detail.ok)
        setOutcome({ kind: "history", data: detail.value });
    } finally {
      running.current = false;
      if (active()) setBusy(undefined);
    }
  }

  async function accountRetry(
    action: "retry" | "restart" | "discard",
    freshCatalogFor?: () => void,
  ) {
    const draft = current.current;
    if (!active() || !draft || running.current) return;
    running.current = true;
    setBusy("submit");
    setError(undefined);
    let cleared = false;
    try {
      const reply = await session.retryAccount(
        draft,
        {
          retry: "RETRY_SAME_ATTEMPT",
          restart: "RESTART_EXPIRED_ASSIGNMENT",
          discard: "DISCARD_FAILED",
        }[action] as Parameters<TargetQuizSession["retryAccount"]>[1],
      );
      if (!active()) return;
      if (!reply.ok) setError(reply.reason);
      else if (reply.value !== "REQUEUED") cleared = true;
    } finally {
      running.current = false;
      if (active()) setBusy(undefined);
    }
    if (cleared && active()) {
      current.current = undefined;
      setView(undefined);
      setPending(undefined);
      if (freshCatalogFor) freshCatalogFor();
      else if (action === "restart") await open();
    }
  }

  return {
    view,
    busy,
    error,
    outcome,
    available,
    pending,
    persistFailed,
    change,
    reload,
    open,
    submit,
    accountRetry,
    verifyOutcome,
    flushDraft,
    flushForReturn,
    localeDraft,
  };
}
