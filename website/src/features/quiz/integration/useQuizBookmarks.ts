import { useEffect, useRef, useState } from "react";
import type { TargetQuizDraft } from "../../data-core/local/draftsV2.ts";
import type { TargetDataError } from "../../data-core/sync/errorsV2.ts";
import type { TargetQuizSession } from "./quizSession.ts";

export function useQuizBookmarks(
  session: TargetQuizSession,
  draft: TargetQuizDraft | undefined,
) {
  const [saved, setSaved] = useState<{
    attemptId: string;
    ids: readonly string[];
  }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<TargetDataError>();
  const controller = useRef<AbortController>(undefined);
  const inFlight = useRef(false);
  const attemptId = draft?.attemptId;
  useEffect(() => {
    if (!draft || !session.bookmarksEnabled) return;
    const actor = new AbortController();
    controller.current = actor;
    setError(undefined);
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
    return () => actor.abort();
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
    setBusy(true);
    setError(undefined);
    try {
      const result = await session.setBookmark(draft, id, value, signal);
      if (!active()) return;
      if (result.ok)
        setSaved({
          attemptId: draft.attemptId,
          ids: result.value
            ? [...new Set([...saved.ids, id])]
            : saved.ids.filter((savedId) => id !== savedId),
        });
      else setError(result.reason);
    } catch {
      if (active()) setError("NETWORK_ERROR");
    } finally {
      if (active()) {
        inFlight.current = false;
        setBusy(false);
      }
    }
  }
  return {
    error,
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
