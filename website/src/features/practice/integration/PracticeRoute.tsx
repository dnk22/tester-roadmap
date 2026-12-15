import { useEffect, useMemo, useRef, useState } from "react";
import { guardLocaleTransition } from "../../../i18n/localeTransition.ts";
import { t } from "../../../i18n/messages.ts";
import type {
  PracticeArtifact,
  PracticeProgress,
  SaveArtifactRequest,
} from "../../data-core/dataContracts.ts";
import type { AssessmentDefinition } from "../registry/assessPracticeV2.ts";
import { registryFeedback } from "../../data-core/sync/registryAcknowledgementV2.ts";
import type { LoadedPracticeExercise } from "../registry/representativePracticeEngines.ts";
import type {
  PracticeArtifactDraft,
  PracticeExerciseProps,
} from "../shared/practiceExercise.ts";
import { observationDraftSchema } from "../core/practiceDraftModelV2.ts";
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
import { usePracticeHeader } from "./usePracticeHeader.ts";
import { PracticePlaceholder } from "../shared/PracticePlaceholder.tsx";
import "./practiceIntegration.css";

type Props = Pick<PracticeExerciseProps, "content" | "locale" | "metadata"> & {
  definition: AssessmentDefinition;
  pageLayout: NonNullable<PracticeExerciseProps["pageLayout"]>;
};
type ConnectedProps = Props & { session: TargetPracticeSession };

function ConnectedPractice({
  session,
  definition,
  content,
  locale,
  metadata,
  pageLayout,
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
  const v2Observation =
    definition.componentKey === "system-observation" &&
    definition.engineVersion === 2;
  const [savedArtifact, setSavedArtifact] = useState<PracticeArtifact>();
  const [artifactState, setArtifactState] = useState<
    "saving" | "saved" | "error"
  >();
  const [artifactStatus, setArtifactStatus] =
    useState<ReturnType<typeof registryFeedback>>();
  const [bookmarked, setBookmarked] = useState<boolean>();
  const [progress, setProgress] = useState<PracticeProgress>();
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const [bookmarkError, setBookmarkError] = useState(false);
  const [bookmarkStatus, setBookmarkStatus] =
    useState<ReturnType<typeof registryFeedback>>();
  const actor = useRef<AbortController>(undefined);
  const artifactSent = useRef<{
    payload: string;
    request: SaveArtifactRequest;
    resume: boolean;
  }>(undefined);
  const bookmarkSent = useRef<{
    next: boolean;
    operationId: string;
    resume: boolean;
  }>(undefined);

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
    const same = artifactSent.current?.payload === payload;
    if (!same)
      artifactSent.current = {
        payload,
        request: session.newArtifact(draft),
        resume: false,
      };
    const sent = artifactSent.current;
    if (!sent) return;
    setArtifactState("saving");
    setArtifactStatus(undefined);
    const result = await session.saveArtifact(
      sent.request,
      actor.current?.signal,
      sent.resume ? "resume" : "start",
    );
    if (!active()) return;
    if (result.ok) {
      setSavedArtifact(result.value);
      setArtifactState("saved");
      artifactSent.current = undefined;
    } else {
      const message = registryFeedback(result.reason);
      setArtifactStatus(message);
      setArtifactState(
        message || result.reason === "CANCELLED" ? undefined : "error",
      );
      sent.resume = result.reason !== "STORAGE_QUOTA";
    }
  }
  async function savePlannedNote(request: SaveArtifactRequest, retry: boolean) {
    if (!active()) return "retry" as const;
    setArtifactState("saving");
    setArtifactStatus(undefined);
    try {
      const result = await session.saveArtifact(
        request,
        actor.current?.signal,
        retry ? "resume" : "start",
      );
      if (!active()) return "retry" as const;
      if (result.ok) {
        setSavedArtifact(result.value);
        setArtifactState("saved");
        return "saved" as const;
      }
      setArtifactStatus(registryFeedback(result.reason));
      setArtifactState("error");
      return result.reason === "VALIDATION_ERROR" ||
        result.reason === "STORAGE_QUOTA"
        ? ("rejected" as const)
        : ("retry" as const);
    } catch {
      if (active()) setArtifactState("error");
      return "retry" as const;
    }
  }

  async function toggleBookmark() {
    if (!active() || typeof bookmarked !== "boolean" || bookmarkBusy) return;
    const same = bookmarkSent.current?.next === !bookmarked;
    if (!same)
      bookmarkSent.current = {
        next: !bookmarked,
        operationId: session.newId(),
        resume: false,
      };
    const sent = bookmarkSent.current;
    if (!sent) return;
    setBookmarkBusy(true);
    setBookmarkError(false);
    setBookmarkStatus(undefined);
    const result = await session.setBookmark(
      sent.next,
      sent.operationId,
      actor.current?.signal,
      sent.resume ? "resume" : "start",
    );
    if (!active()) return;
    setBookmarkBusy(false);
    if (result.ok) {
      setBookmarked(result.value);
      bookmarkSent.current = undefined;
    } else {
      const message = registryFeedback(result.reason);
      setBookmarkStatus(message);
      setBookmarkError(!message && result.reason !== "CANCELLED");
      sent.resume = result.reason !== "STORAGE_QUOTA";
    }
  }

  const Engine = module?.default;
  const model = lifecycle.state;
  const pending = model?.kind === "PENDING";
  const incompatible = model?.kind === "INCOMPATIBLE";
  const failed = model?.kind === "FAILED";
  const legacyNote =
    incompatible && v2Observation && model.draft.engineVersion === 1
      ? observationDraftSchema.safeParse(model.draft.data).data?.note
      : undefined;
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

  const header = usePracticeHeader({
    bookmarked: session.canWriteCollections ? bookmarked : undefined,
    busy: bookmarkBusy,
    toggle: toggleBookmark,
    feedback: bookmarkError
      ? practiceLabels[locale].error
      : bookmarkStatus && t(bookmarkStatus, locale),
    error: bookmarkError,
    progress,
    status:
      progress &&
      t(
        progress.completionStatus === "COMPLETED"
          ? "practiceProgressComplete"
          : "practiceProgressOpen",
        locale,
      ) +
        (progress.attemptCount > 0
          ? " · " + practiceLabels[locale][progress.latestAssessmentResult]
          : ""),
  });
  return (
    <div
      ref={header}
      className="practice-connected not-content"
      data-practice-connected={
        Engine && !queueLocked && !incompatible && !!model ? "true" : undefined
      }
      lang={locale}
    >
      {(!Engine || !model) && (
        <PracticePlaceholder
          pageLayout={pageLayout}
          content={content}
          locale={locale}
          state={loadError ? "unavailable" : "loading"}
        />
      )}
      {(lifecycle.openError || lifecycle.openStatus) && (
        <div>
          {lifecycle.openStatus ? (
            <p role="status">{t(lifecycle.openStatus, locale)}</p>
          ) : (
            <p role="alert">{t("practiceOpenRecordError", locale)}</p>
          )}
          <button
            type="button"
            className="tl-button secondary"
            onClick={() => void lifecycle.retryOpen()}
          >
            {t("catalogRefresh", locale)}
          </button>
        </div>
      )}
      {incompatible && (
        <div>
          <p role="alert">{t("practiceDraftIncompatible", locale)}</p>
          {legacyNote?.trim() && (
            <details>
              <summary>{t("practiceObservationLegacyNote", locale)}</summary>
              <textarea
                className="tl-input"
                aria-label={t("practiceObservationLegacyNote", locale)}
                value={legacyNote}
                readOnly
              />
            </details>
          )}
          <button
            type="button"
            className="tl-button"
            disabled={!!lifecycle.busy}
            onClick={() => {
              if (
                !v2Observation ||
                window.confirm(t("practiceObservationRestart", locale))
              )
                void lifecycle.reset("RESTART_INCOMPATIBLE");
            }}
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
          pageLayout={pageLayout}
          observationNote={
            v2Observation && session.canWriteCollections
              ? {
                  prepare: session.newArtifact,
                  save: savePlannedNote,
                }
              : undefined
          }
          lifecycle={{
            draft: lifecycle.data,
            locked: lifecycle.unwritten || !!lifecycle.busy,
            canSubmit: lifecycle.canSubmit,
            edit: lifecycle.edit,
            reset: () => void lifecycle.reset(),
            submit: () => void lifecycle.submit(),
            flush: lifecycle.flush,
            feedback,
          }}
          onArtifactRequest={
            !v2Observation && session.canWriteCollections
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
      {artifactStatus && <p role="status">{t(artifactStatus, locale)}</p>}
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
  // An absent owner during initial hydration is not a rejected session.
  const [waiting, setWaiting] = useState(true);
  useEffect(() => {
    if (owner) return;
    const timer = window.setTimeout(() => setWaiting(false), 3000);
    return () => window.clearTimeout(timer);
  }, [owner]);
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
    <PracticePlaceholder
      {...props}
      state={!owner && waiting ? "loading" : "unavailable"}
    />
  );
}
