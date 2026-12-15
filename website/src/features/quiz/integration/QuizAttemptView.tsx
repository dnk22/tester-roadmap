import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { guardLocaleTransition } from "../../../i18n/localeTransition.ts";
import { stageQuizLocaleResume } from "./quizLocaleResume.ts";
import { t, type MessageKey } from "../../../i18n/messages.ts";
import type { TargetQuizDraft } from "../../data-core/local/draftsV2.ts";
import QuizWorkspace from "../workspace/QuizWorkspace.tsx";
import { LESSON_DEFAULT_COUNT } from "../core/quizSchemas.ts";
import { LessonQuizCard } from "./LessonQuizCard.tsx";
import type {
  QuestionPresentation,
  QuizWorkspaceResult,
} from "../workspace/quizPresentation.ts";
import type { TargetQuizHost } from "./quizHost.ts";
import { quizAttemptMessage } from "./quizErrorMessage.ts";
import {
  QuizPresentationFailure,
  reportPresentationFailure,
  type PresentationFailure,
} from "./QuizPresentationFailure.tsx";
import { QuizHistoryDetailView } from "./QuizHistoryView.tsx";
import type { QuizStart } from "./quizSession.ts";
import {
  accountWorkspaceResult,
  assignmentPresentation,
  guestConfirmedPresentation,
  guestWorkspaceResult,
  workspaceAssignment,
} from "./quizSnapshots.ts";
import { useQuizAttempt } from "./useQuizAttempt.ts";
import { useQuizBookmarks } from "./useQuizBookmarks.ts";
import "./quizIntegration.css";

type Outcome = ReturnType<typeof useQuizAttempt>["outcome"];
type Display = {
  content: Record<string, QuestionPresentation>;
  outcome?: QuizWorkspaceResult;
};
type Props = {
  host: TargetQuizHost;
  start: QuizStart;
  locale: Locale;
  immediate?: boolean;
  resumeAttemptId?: string;
  freshCatalogFor?: (attemptId?: string) => void;
  onBack?: () => void;
  onHistoryChange?: (
    flush: () => Promise<boolean>,
    current: () => boolean,
  ) => Promise<void>;
  onSetupResult?: (failure?: MessageKey) => void;
  reviewHref?: string;
};

function usePresentation(
  draft: TargetQuizDraft | undefined,
  outcome: Outcome,
  locale: Locale,
) {
  const [done, setDone] = useState<{
    draft: TargetQuizDraft;
    outcome: Outcome;
    locale: Locale;
    value?: Display;
    failure?: PresentationFailure;
    revision: number;
  }>();
  const [revision, setRevision] = useState(0);
  const attemptId = draft?.attemptId;
  useEffect(() => {
    if (!draft) return;
    let current = true;
    let stage: PresentationFailure = "import";
    void (async () => {
      const { prepareQuizMarkdown } =
        await import("../workspace/prepareQuizMarkdown.ts");
      if (!current) return;
      stage = "projection";
      const content =
        outcome?.kind === "guest"
          ? await guestConfirmedPresentation(outcome.data, prepareQuizMarkdown)
          : await assignmentPresentation(
              draft,
              prepareQuizMarkdown,
              () => current,
            );
      if (!content || !current) return;
      const confirmed =
        outcome?.kind === "guest"
          ? await guestWorkspaceResult(outcome.data, prepareQuizMarkdown)
          : outcome?.kind === "account"
            ? await accountWorkspaceResult(
                outcome.data,
                locale,
                prepareQuizMarkdown,
              )
            : undefined;
      if (current)
        setDone({
          draft,
          outcome,
          locale,
          value: { content, outcome: confirmed },
          revision,
        });
    })().catch((error: unknown) => {
      if (!current) return;
      reportPresentationFailure(stage, error);
      setDone({ draft, outcome, locale, failure: stage, revision });
    });
    return () => {
      current = false;
    };
    // Questions are immutable for the attempt ID. An edit only advances
    // the draft CAS token and must not redraw the parser surface.
  }, [attemptId, outcome, locale, revision]);
  const display =
    done?.draft.attemptId === attemptId &&
    done?.outcome === outcome &&
    done?.locale === locale &&
    done?.revision === revision
      ? done
      : undefined;
  // Keep the assignment visible while confirmed feedback is prepared.
  const preparingResult =
    !display &&
    (outcome?.kind === "guest" || outcome?.kind === "account") &&
    !!done &&
    done.draft.attemptId === attemptId &&
    done.locale === locale &&
    done.revision === revision &&
    !done.outcome &&
    !!done.value;
  return {
    display: preparingResult ? done : display,
    preparingResult,
    retry: () => setRevision((previous) => previous + 1),
  };
}

export default function QuizAttemptView({
  host,
  start,
  locale,
  immediate,
  resumeAttemptId,
  freshCatalogFor,
  onBack,
  onHistoryChange,
  onSetupResult,
  reviewHref,
}: Props) {
  const { session } = host;
  const lesson = start.purpose === "LESSON_QUIZ";
  const attempt = useQuizAttempt(session, start, locale);
  const attemptRef = useRef(attempt);
  attemptRef.current = attempt;
  useEffect(
    () =>
      guardLocaleTransition(async (target) => {
        if (!(await attemptRef.current.flushDraft())) return { ok: false };
        const draft = attemptRef.current.localeDraft();
        if (!draft) return { ok: true };
        return {
          ok: true,
          commit: () =>
            stageQuizLocaleResume(target, {
              generation: session.fence.generation,
              attemptId: draft.attemptId,
              identity: {
                purpose: draft.purpose,
                scope: draft.scope,
                mode: draft.mode,
              },
            }),
        };
      }),
    [session],
  );
  const invoked = useRef(false);
  const historyHeading = useRef<HTMLHeadingElement>(null);
  const receiptStatus = useRef<HTMLParagraphElement>(null);
  const active = attempt.view;
  const draft = active?.draft;
  const {
    display,
    preparingResult,
    retry: retryPresentation,
  } = usePresentation(draft, attempt.outcome, locale);
  const presentationStatus = display?.failure ? (
    <QuizPresentationFailure
      locale={locale}
      stage={display.failure}
      onRetry={retryPresentation}
    />
  ) : (
    <p role="status">{t("quizPreparingPresentation", locale)}</p>
  );
  const bookmarks = useQuizBookmarks(session, draft);
  const outcome = attempt.outcome;
  const error = attempt.error;
  const ended =
    error === "ASSIGNMENT_EXPIRED" ||
    error === "ASSIGNMENT_REVOKED" ||
    error === "ASSIGNMENT_UNAVAILABLE" ||
    error === "CONTENT_NOT_FOUND" ||
    error === "CONTENT_VERSION_MISMATCH";
  const locked =
    !!attempt.busy ||
    attempt.persistFailed ||
    draft?.submissionState === "SUBMIT_PENDING" ||
    Boolean(outcome) ||
    ended;
  const replacesConsumed =
    error === "ALREADY_SUBMITTED" ? draft?.attemptId : undefined;
  const pending = attempt.pending?.ok ? attempt.pending.value : undefined;
  const failed = pending?.status === "FAILED" ? pending.reason : undefined;
  const submitting =
    attempt.busy === "submit" ||
    preparingResult ||
    (!outcome && pending?.status === "SYNCING");

  useEffect(() => {
    if ((immediate || resumeAttemptId) && !invoked.current) {
      invoked.current = true;
      void attempt.open(
        "replaceAttemptId" in start ? start.replaceAttemptId : undefined,
        resumeAttemptId,
      );
    }
  }, [immediate, resumeAttemptId, attempt, start]);

  useEffect(() => {
    if (outcome?.kind === "history") historyHeading.current?.focus();
    if (outcome?.kind === "receipt") receiptStatus.current?.focus();
  }, [outcome]);

  // Keep custom setup (including its single busy CTA) until the existing
  // immediate open has a draft/result. Failed opens return to a fresh reading.
  useEffect(() => {
    if (!onSetupResult || attempt.busy) return;
    if (draft || outcome) onSetupResult();
    else if (error) onSetupResult(quizAttemptMessage(error));
  }, [onSetupResult, attempt.busy, draft, outcome, error]);

  // Reconcile the latest history selection once opening/submission settles.
  // An obsolete flush must not dismiss a newer attempt or consume Forward.
  useEffect(() => {
    if (!onHistoryChange || onSetupResult || attempt.busy) return;
    let navigation = 0;
    const restoreScope = () => {
      const id = ++navigation;
      void onHistoryChange(
        () => attemptRef.current.flushDraft(),
        () => navigation === id,
      );
    };
    restoreScope();
    window.addEventListener("popstate", restoreScope);
    return () => {
      navigation++;
      window.removeEventListener("popstate", restoreScope);
    };
  }, [onHistoryChange, onSetupResult, attempt.busy]);

  if (onSetupResult) return null;

  return (
    <div
      className={`tl-quiz-integration not-content ${lesson ? "lesson-quiz-integration" : ""}`}
      lang={locale}
    >
      {onBack && (
        <button
          type="button"
          className="tl-button secondary"
          disabled={!!attempt.busy}
          onClick={() => {
            void attempt.flushDraft().then((safe) => {
              if (safe) onBack();
            });
          }}
        >
          {t("quizBackToCatalog", locale)}
        </button>
      )}
      {error &&
        !(lesson && !draft) &&
        !(outcome && error === "ALREADY_SUBMITTED") && (
          <p role="alert" className="tl-alert tl-alert-warning">
            {t(quizAttemptMessage(error), locale)}
          </p>
        )}
      {bookmarks.error && (
        <p role="alert" className="tl-alert tl-alert-warning">
          {t(quizAttemptMessage(bookmarks.error), locale)}
        </p>
      )}
      {bookmarks.status && <p role="status">{t(bookmarks.status, locale)}</p>}
      {attempt.persistFailed && !outcome && (
        <button
          type="button"
          className="tl-button secondary"
          onClick={() => void attempt.reload()}
        >
          {t("quizReloadDraft", locale)}
        </button>
      )}
      {!draft && lesson && (
        <LessonQuizCard
          locale={locale}
          count={start.count ?? LESSON_DEFAULT_COUNT}
        >
          <button
            type="button"
            className="tl-button"
            disabled={!!attempt.busy}
            onClick={() => void attempt.open()}
          >
            {t(
              attempt.available ? "quizResumeAttempt" : "quizOpenAttempt",
              locale,
            )}
            <span aria-hidden="true">▷</span>
          </button>
          <div className="lesson-quiz-start-status">
            <p role="status">
              {attempt.busy === "open" ? t("quizRetrying", locale) : ""}
            </p>
            {error && (
              <p role="alert" className="lesson-quiz-start-error">
                {t(quizAttemptMessage(error), locale)}
              </p>
            )}
          </div>
        </LessonQuizCard>
      )}
      {!draft && !lesson && (
        <button
          type="button"
          className="tl-button"
          disabled={!!attempt.busy}
          onClick={() => void attempt.open()}
        >
          {t(
            attempt.available ? "quizResumeAttempt" : "quizOpenAttempt",
            locale,
          )}
        </button>
      )}
      {attempt.busy === "open" && (!lesson || !!draft) && (
        <p role="status">{t("quizRetrying", locale)}</p>
      )}
      {outcome?.kind === "history" && (
        <>
          <h2 tabIndex={-1} ref={historyHeading}>
            {t("quizResults", locale)}
          </h2>
          <QuizHistoryDetailView
            host={host}
            detail={outcome.data}
            locale={locale}
          />
        </>
      )}
      {outcome && ["unverified", "receipt"].includes(outcome.kind) && (
        <p role="status" tabIndex={-1} ref={receiptStatus}>
          {t(
            outcome.kind === "receipt"
              ? "quizReceiptOnly"
              : "quizAttemptUnverified",
            locale,
          )}
        </p>
      )}
      {(outcome?.kind === "unverified" || outcome?.kind === "receipt") && (
        <button
          type="button"
          disabled={!!attempt.busy}
          className="tl-button secondary"
          onClick={() => void attempt.verifyOutcome()}
        >
          {t("catalogRefresh", locale)}
        </button>
      )}
      {outcome &&
        !["guest", "account", "unverified"].includes(outcome.kind) && (
          <div className="quiz-primary-actions">
            <button
              type="button"
              className="tl-button secondary"
              disabled={!!attempt.busy}
              onClick={() =>
                freshCatalogFor
                  ? freshCatalogFor(replacesConsumed)
                  : void attempt.open(replacesConsumed)
              }
            >
              {t(reviewHref ? "quizRetryShort" : "quizRetry", locale)}
            </button>
            {outcome.kind === "history" && reviewHref && (
              <a className="tl-button" href={reviewHref}>
                {t("quizMorePractice", locale)}
              </a>
            )}
          </div>
        )}
      {draft &&
        !outcome &&
        !submitting &&
        draft.submissionState === "SUBMIT_PENDING" && (
          <div className="quiz-attempt-state">
            <p role="status">
              {t(
                session.account
                  ? "quizAttemptPending"
                  : "quizAttemptPendingGuest",
                locale,
              )}
            </p>
            {!session.account && !ended && (
              <button
                type="button"
                className="tl-button"
                disabled={!!attempt.busy || attempt.persistFailed}
                onClick={() => void attempt.submit()}
              >
                {t("quizRetrySubmission", locale)}
              </button>
            )}
            {session.account && failed && (
              <>
                <p role="alert">{t(quizAttemptMessage(failed), locale)}</p>
                {(failed === "NETWORK_ERROR" || failed === "RATE_LIMITED") && (
                  <button
                    type="button"
                    className="tl-button"
                    onClick={() => void attempt.accountRetry("retry")}
                  >
                    {t("quizRetrySubmission", locale)}
                  </button>
                )}
                {(failed === "ASSIGNMENT_EXPIRED" ||
                  failed === "ASSIGNMENT_REVOKED" ||
                  failed === "ASSIGNMENT_UNAVAILABLE") && (
                  <button
                    type="button"
                    className="tl-button"
                    onClick={() =>
                      void attempt.accountRetry("restart", freshCatalogFor)
                    }
                  >
                    {t("quizRetry", locale)}
                  </button>
                )}
                {failed !== "NETWORK_ERROR" &&
                  failed !== "RATE_LIMITED" &&
                  failed !== "ASSIGNMENT_EXPIRED" &&
                  failed !== "ASSIGNMENT_REVOKED" &&
                  failed !== "ASSIGNMENT_UNAVAILABLE" && (
                    <button
                      type="button"
                      className="tl-button secondary"
                      onClick={() =>
                        void attempt.accountRetry("discard", freshCatalogFor)
                      }
                    >
                      {t("quizDiscardFailed", locale)}
                    </button>
                  )}
              </>
            )}
          </div>
        )}
      {draft &&
        !outcome &&
        ended &&
        (!session.account || draft.submissionState === "EDITING") && (
          <button
            type="button"
            className="tl-button secondary"
            disabled={!!attempt.busy}
            onClick={() =>
              freshCatalogFor
                ? freshCatalogFor(draft.attemptId)
                : void attempt.open(draft.attemptId)
            }
          >
            {t("quizRetry", locale)}
          </button>
        )}
      {draft &&
        active &&
        (!outcome || outcome.kind === "guest" || outcome.kind === "account") &&
        (display?.value ? (
          <QuizWorkspace
            assignment={workspaceAssignment(draft)}
            draft={active.draftView}
            locale={locale}
            content={display.value.content}
            confirmed={display.value.outcome}
            locked={locked}
            submitting={submitting}
            preparingResult={preparingResult}
            reviewHref={reviewHref}
            focusOnOpen
            onDraftChange={attempt.change}
            onSubmit={attempt.submit}
            bookmarks={bookmarks.controls}
            onRetry={async () => {
              if (freshCatalogFor) freshCatalogFor();
              else await attempt.open();
            }}
            resolveInternalHref={host.resolveInternalHref}
            resolveLessonHref={host.resolveLessonHref}
            resolveLessonTitle={host.resolveLessonTitle}
          />
        ) : lesson ? (
          <LessonQuizCard locale={locale}>{presentationStatus}</LessonQuizCard>
        ) : (
          presentationStatus
        ))}
    </div>
  );
}
