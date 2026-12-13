import { useEffect, useMemo, useRef, useState } from "react";
import { guardLocaleTransition } from "../../../i18n/localeTransition.ts";
import { t } from "../../../i18n/messages.ts";
import type {
  PracticeArtifact,
  PracticeProgress,
  SaveArtifactRequest,
} from "../../data-core/dataContracts.ts";
import type { AssessmentDefinition } from "../registry/assessPracticeV2.ts";
import type { LoadedPracticeExercise } from "../registry/representativePracticeEngines.ts";
import type {
  PracticeArtifactDraft,
  PracticeExerciseProps,
} from "../shared/practiceExercise.ts";
import { practiceLabels } from "../shared/practiceLabels.ts";
import type { PracticeWorkspaceFeedback } from "../shared/PracticeWorkspace.tsx";
import { PracticeRecordsView } from "./PracticeRecordsView.tsx";
import { practiceResultFeedback } from "./PracticeResultDetail.tsx";
import { useTargetPracticeHost } from "./practiceHost.ts";
import {
  createTargetPracticeSession,
  type TargetPracticeSession,
} from "./practiceSession.ts";
import { usePracticeAttempt } from "./usePracticeAttempt.ts";
import "./practiceIntegration.css";

type Props = Pick<PracticeExerciseProps, "content" | "locale" | "metadata"> & {
  definition: AssessmentDefinition;
};
type ConnectedProps = Props & { session: TargetPracticeSession };

function ConnectedPractice({
  session,
  definition,
  content,
  locale,
  metadata,
}: ConnectedProps) {
  const lifecycle = usePracticeAttempt(session, definition.config);
  const lifecycleRef = useRef(lifecycle);
  lifecycleRef.current = lifecycle;
  useEffect(
    () =>
      guardLocaleTransition(async () => ({
        ok: await lifecycleRef.current.flush(),
      })),
    [session],
  );
  const [module, setModule] = useState<LoadedPracticeExercise>();
  const [loadError, setLoadError] = useState(false);
  const [savedArtifact, setSavedArtifact] = useState<PracticeArtifact>();
  const [artifactState, setArtifactState] = useState<
    "saving" | "saved" | "error"
  >();
  const [bookmarked, setBookmarked] = useState<boolean>();
  const [progress, setProgress] = useState<PracticeProgress>();
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const [bookmarkError, setBookmarkError] = useState(false);
  const actor = useRef<AbortController>(undefined);
  const artifactSent = useRef<{
    payload: string;
    request: SaveArtifactRequest;
  }>(undefined);
  const bookmarkSent = useRef<{ next: boolean; operationId: string }>(
    undefined,
  );

  useEffect(() => {
    const controller = new AbortController();
    actor.current = controller;
    const active = () => !controller.signal.aborted && session.current();
    void session.engine
      ?.load?.()
      .then((value) => {
        if (active()) setModule(value);
      })
      .catch(() => {
        if (active()) setLoadError(true);
      });
    void session.bookmark(controller.signal).then((result) => {
      if (active() && result.ok) setBookmarked(result.value);
    });
    return () => controller.abort();
  }, [session]);
  useEffect(() => {
    const controller = new AbortController();
    void session
      .progress(controller.signal)
      .then((result) => {
        if (
          !controller.signal.aborted &&
          session.fence.isCurrent() &&
          result.ok
        )
          setProgress(result.value ?? undefined);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [session, lifecycle.refreshIndex]);
  const active = () =>
    actor.current?.signal.aborted === false && session.current();

  async function saveArtifact(draft: PracticeArtifactDraft) {
    if (!active() || artifactState === "saving") return;
    // A lost acknowledgment retries the exact artifact and operation IDs.
    const payload = JSON.stringify(draft);
    if (artifactSent.current?.payload !== payload)
      artifactSent.current = { payload, request: session.newArtifact(draft) };
    setArtifactState("saving");
    const result = await session.saveArtifact(
      artifactSent.current.request,
      actor.current?.signal,
    );
    if (!active()) return;
    if (result.ok) {
      setSavedArtifact(result.value);
      setArtifactState("saved");
      artifactSent.current = undefined;
    } else setArtifactState("error");
  }
  async function toggleBookmark() {
    if (!active() || typeof bookmarked !== "boolean" || bookmarkBusy) return;
    if (bookmarkSent.current?.next !== !bookmarked)
      bookmarkSent.current = {
        next: !bookmarked,
        operationId: session.newId(),
      };
    setBookmarkBusy(true);
    setBookmarkError(false);
    const result = await session.setBookmark(
      bookmarkSent.current.next,
      bookmarkSent.current.operationId,
      actor.current?.signal,
    );
    if (!active()) return;
    setBookmarkBusy(false);
    if (result.ok) {
      setBookmarked(result.value);
      bookmarkSent.current = undefined;
    } else setBookmarkError(true);
  }

  const Engine = module?.default;
  const model = lifecycle.state;
  const pending = model?.kind === "PENDING";
  const incompatible = model?.kind === "INCOMPATIBLE";
  const failed = model?.kind === "FAILED";
  const queueLocked = pending || failed;
  const feedback: PracticeWorkspaceFeedback | undefined =
    pending || lifecycle.busy === "submit"
      ? { kind: "pending" }
      : lifecycle.error
        ? {
            kind: "error",
            message: lifecycle.unwritten
              ? t("practiceDraftNotSaved", locale)
              : undefined,
          }
        : lifecycle.outcome?.kind === "confirmed"
          ? practiceResultFeedback(lifecycle.outcome.result, locale)
          : undefined;

  return (
    <div
      className="practice-connected not-content"
      data-practice-connected={
        Engine && !queueLocked && !incompatible && !!model ? "true" : undefined
      }
      lang={locale}
    >
      {(!Engine || !model) && !loadError && (
        <p role="status">{t("catalogLoading", locale)}</p>
      )}
      {loadError && <p role="alert">{practiceLabels[locale].unavailable}</p>}
      {session.canWriteCollections && typeof bookmarked === "boolean" && (
        <button
          type="button"
          className="tl-button secondary"
          aria-pressed={bookmarked}
          disabled={bookmarkBusy}
          onClick={() => void toggleBookmark()}
        >
          {t("practiceBookmark", locale)}
        </button>
      )}
      {bookmarkError && <p role="alert">{practiceLabels[locale].error}</p>}
      {lifecycle.openError && (
        <div>
          <p role="alert">{t("practiceOpenRecordError", locale)}</p>
          <button
            type="button"
            className="tl-button secondary"
            onClick={() => void lifecycle.retryOpen()}
          >
            {t("catalogRefresh", locale)}
          </button>
        </div>
      )}
      {progress && (
        <p data-confirmed-practice-status={progress.completionStatus}>
          {t(
            progress.completionStatus === "COMPLETED"
              ? "practiceProgressComplete"
              : "practiceProgressOpen",
            locale,
          )}
          {progress.attemptCount > 0 && (
            <> · {practiceLabels[locale][progress.latestAssessmentResult]}</>
          )}
        </p>
      )}
      {incompatible && (
        <div>
          <p role="alert">{t("practiceDraftIncompatible", locale)}</p>
          <button
            type="button"
            className="tl-button"
            disabled={!!lifecycle.busy}
            onClick={() => void lifecycle.reset("RESTART_INCOMPATIBLE")}
          >
            {t("practiceDraftRestart", locale)}
          </button>
        </div>
      )}
      {pending && <p role="status">{t("practiceSubmissionQueued", locale)}</p>}
      {failed && (
        <div>
          <p role="alert">{practiceLabels[locale].error}</p>
          <button
            type="button"
            className="tl-button secondary"
            disabled={!!lifecycle.busy}
            onClick={() => void lifecycle.retryOrDiscard()}
          >
            {t(
              model.reason === "NETWORK_ERROR" ||
                model.reason === "RATE_LIMITED"
                ? "quizRetrySubmission"
                : "quizDiscardFailed",
              locale,
            )}
          </button>
        </div>
      )}
      {lifecycle.unwritten && (
        <button
          type="button"
          className="tl-button secondary"
          onClick={() => void lifecycle.reload()}
        >
          {t("quizReloadDraft", locale)}
        </button>
      )}
      {lifecycle.outcome?.kind === "receipt" && (
        <p role="status">{t("practiceConfirmedNoDetail", locale)}</p>
      )}
      {lifecycle.outcome?.kind === "unverified" && (
        <p role="status">{t("practiceUnverified", locale)}</p>
      )}
      {Engine && model && !incompatible && !queueLocked && (
        <Engine
          config={definition.config}
          content={content}
          locale={locale}
          metadata={metadata}
          lifecycle={{
            draft: lifecycle.data,
            locked: lifecycle.unwritten || !!lifecycle.busy,
            canSubmit: lifecycle.canSubmit,
            edit: lifecycle.edit,
            reset: () => void lifecycle.reset(),
            submit: () => void lifecycle.submit(),
            feedback,
          }}
          onArtifactRequest={
            session.canWriteCollections
              ? (draft) => void saveArtifact(draft)
              : undefined
          }
        />
      )}
      {artifactState === "saving" && (
        <p role="status">{t("practiceSaving", locale)}</p>
      )}
      {artifactState === "saved" && (
        <p role="status">{t("practiceSaved", locale)}</p>
      )}
      {artifactState === "error" && (
        <p role="alert">{practiceLabels[locale].error}</p>
      )}
      <PracticeRecordsView
        session={session}
        locale={locale}
        refresh={lifecycle.refreshIndex}
        saved={savedArtifact}
      />
    </div>
  );
}

export default function PracticeRoute(props: Props) {
  const owner = useTargetPracticeHost();
  const definition = props.definition;
  const session = useMemo(
    () => owner && createTargetPracticeSession(owner, definition),
    [owner, definition],
  );
  return session?.current() && session.engine?.load ? (
    <ConnectedPractice
      key={
        session.fence.generation +
        ":" +
        definition.id +
        ":" +
        definition.version
      }
      {...props}
      session={session}
    />
  ) : (
    <p className="tl-muted">
      {t("practiceCatalogWorkspaceUnavailable", props.locale)}
    </p>
  );
}
