import { useEffect, useId, useRef, useState } from "react";
import { BusyButton } from "../../../components/ui/BusyButton.tsx";
import { notify } from "../../../components/ui/notify.ts";
import { t } from "../../../i18n/messages.ts";
import {
  LessonQuizNavigator,
  QuizCarousel,
  BookmarkIcon,
  QuizNavigator,
} from "./QuizNavigator.tsx";
import { QuizQuestion } from "./QuizQuestion.tsx";
import { QuizCheckIcon } from "./QuizCheckIcon.tsx";
import { quizSubmission, readQuizDraft } from "./quizDraft.ts";
import type {
  QuizWorkspaceProps,
  QuizWorkspaceResult,
} from "./quizPresentation.ts";
import { FixedBottomActionBar } from "../../../components/ui/FixedBottomActionBar.tsx";
import "./quizWorkspace.css";
import "./standard.css";

export default function QuizWorkspace(props: QuizWorkspaceProps) {
  return <Workspace key={props.assignment.attemptId} {...props} />;
}

function Workspace({
  assignment,
  variant = "standard",
  scopeTitle,
  content,
  locale,
  draft,
  onDraftChange,
  onSubmit,
  onRetry,
  locked,
  submitting,
  submissionPending,
  preparingResult,
  reviewHref,
  focusOnOpen,
  confirmed,
  bookmarks,
  resolveInternalHref,
  resolveLessonHref,
  resolveLessonTitle,
}: QuizWorkspaceProps) {
  const [localOutcome, setOutcome] = useState<QuizWorkspaceResult>();
  const outcome = confirmed ?? localOutcome;
  const [pending, setPending] = useState<"submit" | "retry">();
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      notify.dismiss("quiz-callback");
    };
  }, []);
  const inFlight = useRef(false);

  const workspaceHeading = useRef<HTMLHeadingElement>(null);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const generated = useId();
  const titleId =
    variant !== "compact" && assignment.purpose === "CUSTOM_QUIZ"
      ? "_top"
      : generated;
  const Title = titleId === "_top" ? "h1" : "h2";
  const questionId = useId();
  const { questions, attemptId } = assignment;
  const compact = variant === "compact";
  const [reviewIndex, setReviewIndex] = useState<number>();
  const { activeIndex: draftIndex, answers } = readQuizDraft(assignment, draft);
  const activeIndex =
    locked || outcome ? (reviewIndex ?? draftIndex) : draftIndex;
  const question = questions[activeIndex];
  const result = outcome?.result;
  const showOverlay = pending === "submit" || !!submitting;
  // Keep the editing footer underneath the first submit overlay, but do
  // not reinsert it on retries of a frozen, already-pending submission.
  const showSubmission =
    !result && !submissionPending && (!locked || showOverlay);
  const resultLabel = result
    ? [
        `${result.correctAnswers}/${result.totalQuestions} ${t("quizCorrectCount", locale)}`,
        new Intl.NumberFormat(locale, {
          style: "percent",
          maximumFractionDigits: 1,
        }).format(result.score / 100),
        ...(result.passed === null
          ? []
          : [t(result.passed ? "quizPassed" : "quizNotPassed", locale)]),
      ].join(" · ")
    : "";

  useEffect(() => {
    if (moveFocus.current) {
      moveFocus.current = false;
      questionHeading.current?.focus();
    }
  }, [activeIndex]);

  useEffect(() => {
    if (focusOnOpen && !result) workspaceHeading.current?.focus();
  }, [attemptId, focusOnOpen, result]);

  useEffect(() => {
    if (result) resultHeading.current?.focus();
  }, [result]);

  const title = compact
    ? t("quizKnowledgeCheck", locale)
    : (scopeTitle ?? t("workspaceGlobal", locale));
  const Footer = compact ? "div" : FixedBottomActionBar;
  if (!question)
    return (
      <p className="tl-alert tl-alert-warning">
        {t("quizUnavailable", locale)}
      </p>
    );

  const presentation = Object.hasOwn(content, question.questionId)
    ? content[question.questionId]
    : undefined;
  const nav = {
    questions,
    active: activeIndex,
    locale,
    answers,
    onNavigate: navigate,
  };
  const selection = answers.get(question.questionId) ?? [];
  const feedback = result?.questionResults.find(
    (entry) => entry.questionId === question.questionId,
  );
  const request = quizSubmission(assignment, answers);
  const isBookmarked =
    bookmarks?.questionIds.includes(question.questionId) ?? false;

  function navigate(index: number) {
    const next = questions[index];
    if (!next) return;
    if (index === activeIndex) {
      questionHeading.current?.focus();
      return;
    }
    moveFocus.current = true;
    if (locked || outcome) {
      setReviewIndex(index);
      return;
    }
    onDraftChange({
      attemptId,
      activeQuestionId: next.questionId,
      answers: Object.fromEntries(answers),
    });
  }

  async function submit() {
    if (!request || inFlight.current || outcome || locked) return;
    inFlight.current = true;
    notify.dismiss("quiz-callback");
    setPending("submit");
    try {
      const submitted = await onSubmit(request);
      if (!submitted) return;
      if (submitted.result.attemptId !== attemptId)
        throw new Error("Result does not match this assignment.");
      setOutcome(submitted);
    } catch {
      if (mounted.current)
        notify.error(t("quizSubmitError", locale), "quiz-callback");
    } finally {
      inFlight.current = false;
      setPending(undefined);
    }
  }

  async function retry() {
    if (!onRetry || inFlight.current || !outcome) return;
    inFlight.current = true;
    notify.dismiss("quiz-callback");
    setPending("retry");
    try {
      await onRetry();
    } catch {
      if (mounted.current)
        notify.error(t("quizRetryError", locale), "quiz-callback");
    } finally {
      inFlight.current = false;
      setPending(undefined);
    }
  }

  return (
    <section
      className={`quiz-workspace not-content ${compact ? "quiz-workspace-compact" : "qw-standard"}`}
      aria-labelledby={titleId}
      data-action-region={compact ? undefined : ""}
      aria-busy={showOverlay}
      lang={locale}
    >
      <div
        className={compact ? "quiz-layout tl-card" : "qw-layout"}
        inert={showOverlay}
      >
        <header className={compact ? "quiz-header" : "qw-header tl-card"}>
          <Title
            id={titleId}
            ref={workspaceHeading}
            tabIndex={focusOnOpen ? -1 : undefined}
          >
            {compact && (
              <span className="quiz-compact-title-icon">
                <QuizCheckIcon size={18} />
              </span>
            )}
            {title}
          </Title>
          {compact ? (
            <>
              {result ? (
                <h3
                  className="quiz-compact-count quiz-result-badge"
                  data-passed={result.passed ?? undefined}
                  ref={resultHeading}
                  tabIndex={-1}
                  aria-label={t("quizResults", locale)}
                  aria-live="polite"
                >
                  {resultLabel}
                </h3>
              ) : (
                <span
                  className="quiz-compact-count"
                  title={t("quizAnswered", locale)}
                  aria-label={`${t("quizAnswered", locale)}: ${answers.size} / ${questions.length}`}
                >
                  {answers.size} / {questions.length}
                </span>
              )}
              <LessonQuizNavigator
                {...nav}
                bookmarkedIds={bookmarks?.questionIds}
                results={result?.questionResults}
              />
            </>
          ) : (
            !result && (
              <>
                <label htmlFor={titleId + "-progress"}>
                  {t("quizAnswered", locale)}:{" "}
                  {Math.floor((100 * answers.size) / questions.length)}%
                </label>
                <progress
                  id={titleId + "-progress"}
                  className="tl-progress"
                  max={questions.length}
                  value={answers.size}
                />
              </>
            )
          )}
        </header>
        {!compact && (
          <QuizNavigator
            {...nav}
            bookmarkedIds={bookmarks?.questionIds}
            resultLabel={resultLabel}
            busy={showOverlay}
          />
        )}
        <div className={compact ? "quiz-main" : "quiz-main tl-card"}>
          <div className="quiz-question-header">
            <h3 id={questionId} ref={questionHeading} tabIndex={-1}>
              {t("quizQuestion", locale)} {activeIndex + 1} / {questions.length}
            </h3>
            {bookmarks && (
              <BusyButton
                type="button"
                className="tl-button secondary"
                aria-pressed={isBookmarked}
                data-toast-avoid-end={compact ? undefined : ""}
                busy={bookmarks.busy}
                onClick={() =>
                  bookmarks.onChange(question.questionId, !isBookmarked)
                }
              >
                {compact ? (
                  <span aria-hidden="true">{isBookmarked ? "★" : "☆"}</span>
                ) : (
                  <BookmarkIcon selected={isBookmarked} />
                )}
                <span className="quiz-bookmark-label">
                  {t("quizBookmark", locale)}
                </span>
              </BusyButton>
            )}
          </div>
          <QuizQuestion
            standard={!compact}
            question={question}
            content={presentation}
            inputName={questionId}
            locale={locale}
            selected={feedback?.selectedAnswerIds ?? selection}
            disabled={!!pending || !!result || !!locked}
            feedback={feedback}
            explanation={outcome?.explanations?.[question.questionId]}
            resolveInternalHref={resolveInternalHref}
            resolveLessonHref={resolveLessonHref}
            resolveLessonTitle={resolveLessonTitle}
            onSelect={(ids) => {
              if (inFlight.current || result || locked) return;
              const next = new Map<string, readonly string[]>(answers);
              next.set(question.questionId, ids);
              onDraftChange({
                attemptId,
                activeQuestionId: question.questionId,
                answers: Object.fromEntries(next),
              });
            }}
          />

          <footer className="quiz-footer">
            {compact && showSubmission && (
              <p className="quiz-footer-validation">
                {!request && t("quizSubmitIncomplete", locale)}
              </p>
            )}
            <Footer className="quiz-footer-actions">
              <QuizCarousel {...nav} compact={compact} />
              <div className="quiz-primary-actions">
                {showSubmission && (
                  <BusyButton
                    type="button"
                    className="tl-button"
                    aria-describedby={
                      !compact && !request ? questionId + "-reason" : undefined
                    }
                    busy={showOverlay}
                    disabled={!request || !!pending || !!locked}
                    onClick={() => void submit()}
                  >
                    {t("quizSubmit", locale)}
                  </BusyButton>
                )}
                {result && onRetry && (
                  <BusyButton
                    type="button"
                    className={`tl-button${reviewHref ? " secondary" : ""}`}
                    disabled={!!pending}
                    busy={pending === "retry"}
                    onClick={() => void retry()}
                  >
                    {t(reviewHref ? "quizRetryShort" : "quizRetry", locale)}
                  </BusyButton>
                )}
                {result && reviewHref && (
                  <a className="tl-button" href={reviewHref}>
                    {t("quizMorePractice", locale)}
                  </a>
                )}
              </div>
              {!compact && !request && showSubmission && (
                <span hidden id={questionId + "-reason"}>
                  {t("quizSubmitIncomplete", locale)}
                </span>
              )}
            </Footer>
          </footer>
        </div>
      </div>
      {showOverlay && (
        <div className="quiz-submit-overlay" role="status">
          <span className="quiz-submit-spinner" aria-hidden="true" />
          <strong>
            {t(
              preparingResult ? "quizPreparingResult" : "quizSubmitting",
              locale,
            )}
          </strong>
        </div>
      )}
    </section>
  );
}
