import { useEffect, useRef, useState } from "react";
import { notify } from "../../../components/ui/notify.ts";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import type { TargetQuizDraft } from "../../data-core/local/draftsV2.ts";
import type { TargetDataError } from "../../data-core/sync/errorsV2.ts";
import { registryFeedback } from "../../data-core/sync/registryAcknowledgementV2.ts";
import type { TargetQuizSession } from "./quizSession.ts";

export function useQuizBookmarks(
  session: TargetQuizSession,
  locale: Locale,
  draft:
    Pick<TargetQuizDraft, "ownerKey" | "questions" | "attemptId"> | undefined,
) {
  const [saved, setSaved] = useState<{
    attemptId: string;
    ids: readonly string[];
  }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<TargetDataError>();
  const [status, setStatus] = useState<ReturnType<typeof registryFeedback>>();
  const controller = useRef<AbortController>(undefined);
  const inFlight = useRef(false);
  const operations = useRef(
    new Map<string, { operationId: string; value: boolean; resume: boolean }>(),
  );
  const attemptId = draft?.attemptId;
  useEffect(() => {
    if (!draft || !session.bookmarksEnabled) return;
    const actor = new AbortController();
    controller.current = actor;
    setError(undefined);
    setStatus(undefined);
    operations.current.clear();
    setBusy(false);
    inFlight.current = false;
    const active = () => !actor.signal.aborted && session.fence.isCurrent();
    void session
      .readFacts(
        draft.questions.map(({ questionId }) => questionId),
        actor.signal,
      )
      .then((result) => {
        if (!active()) return;
        if (result.ok)
          setSaved({
            attemptId: draft.attemptId,
            ids: [...result.value]
              .filter(([, value]) => value.bookmarked)
              .map(([id]) => id),
          });
      })
      .catch(() => {});
    return () => {
      actor.abort();
      notify.dismiss("quiz-bookmark");
    };
    // The assigned question set is immutable for this attempt.
  }, [session, attemptId]);

  async function update(id: string, value: boolean) {
    const signal = controller.current?.signal;
    const active = () => !signal?.aborted && session.fence.isCurrent();
    if (
      !draft ||
      saved?.attemptId !== draft.attemptId ||
      inFlight.current ||
      !active()
    )
      return;
    inFlight.current = true;
    notify.dismiss("quiz-bookmark");
    const failed = () =>
      notify.error(t("quizBookmarkFailed", locale), "quiz-bookmark");
    setBusy(true);
    setError(undefined);
    setStatus(undefined);
    let sent = operations.current.get(id);
    if (!sent || sent.value !== value) {
      sent = { operationId: session.newBookmarkId(), value, resume: false };
      operations.current.set(id, sent);
    }
    try {
      const result = await session.setBookmark(draft, id, value, signal, sent);
      if (!active()) return;
      if (result.ok) {
        operations.current.delete(id);
        setSaved({
          attemptId: draft.attemptId,
          ids: result.value
            ? [...new Set([...saved.ids, id])]
            : saved.ids.filter((savedId) => id !== savedId),
        });
      } else {
        const message = registryFeedback(result.reason);
        if (message) setStatus(message);
        else if (
          result.reason === "NETWORK_ERROR" ||
          result.reason === "RATE_LIMITED" ||
          result.reason === "INTERNAL_ERROR"
        )
          failed();
        else if (
          result.reason !== "REGISTRY_PENDING" &&
          result.reason !== "REGISTRY_UNVERIFIED" &&
          result.reason !== "REGISTRY_DISCARDED" &&
          result.reason !== "CANCELLED"
        )
          setError(result.reason);
        sent.resume = result.reason !== "STORAGE_QUOTA";
      }
    } catch {
      if (active()) failed();
    } finally {
      if (active()) {
        inFlight.current = false;
        setBusy(false);
      }
    }
  }
  return {
    error,
    status,
    controls:
      saved?.attemptId === attemptId && saved
        ? {
            questionIds: saved.ids,
            busy,
            onChange: (id: string, value: boolean) => void update(id, value),
          }
        : undefined,
  };
}
