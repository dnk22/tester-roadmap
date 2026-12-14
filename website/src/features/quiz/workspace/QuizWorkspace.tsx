import { useEffect, useId, useRef, useState } from "react";
import { t } from "../../../i18n/messages.ts";
import {
  LessonQuizNavigator,
  QuizCarousel,
  QuizNavigator,
} from "./QuizNavigator.tsx";
import { QuizQuestion } from "./QuizQuestion.tsx";
import { QuizCheckIcon } from "./QuizCheckIcon.tsx";
import { quizSubmission, readQuizDraft } from "./quizDraft.ts";
import type {
  QuizWorkspaceProps,
  QuizWorkspaceResult,
} from "./quizPresentation.ts";
import "./quizWorkspace.css";

export default function QuizWorkspace(props: QuizWorkspaceProps) {
  return <Workspace key={props.assignment.attemptId} {...props} />;
}

function Workspace({
  assignment,
  content,
  locale,
  draft,
  onDraftChange,
  onSubmit,
  onRetry,
  locked,
  submitting,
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
  const [error, setError] = useState<"submit" | "retry">();
  const inFlight = useRef(false);
  const workspaceHeading = useRef<HTMLHeadingElement>(null);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const titleId = useId();
  const questionId = useId();
  const { questions, attemptId, purpose } = assignment;
  const compact = purpose === "LESSON_QUIZ";
  const [reviewIndex, setReviewIndex] = useState<number>();
  const { activeIndex: draftIndex, answers } = readQuizDraft(assignment, draft);
  const activeIndex =
    locked || outcome ? (reviewIndex ?? draftIndex) : draftIndex;
  const question = questions[activeIndex];
  const result = outcome?.result;
  const showOverlay = pending === "submit" || !!submitting;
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

  const title = t(
    purpose === "LESSON_QUIZ"
      ? "quizKnowledgeCheck"
      : purpose === "MODULE_QUIZ"
        ? "learningChapterQuiz"
        : "quizCustom",
    locale,
  );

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
    setError(undefined);
    setPending("submit");
    try {
      const submitted = await onSubmit(request);
      if (!submitted) return;
      if (submitted.result.attemptId !== attemptId)
        throw new Error("Result does not match this assignment.");
      setOutcome(submitted);
    } catch {
      setError("submit");
    } finally {
      inFlight.current = false;
      setPending(undefined);
    }
  }

  async function retry() {
    if (!onRetry || inFlight.current || !outcome) return;
    inFlight.current = true;
    setError(undefined);
    setPending("retry");
    try {
      await onRetry();
    } catch {
      setError("retry");
    } finally {
      inFlight.current = false;
      setPending(undefined);
    }
  }

  return (
    <section
      className={`quiz-workspace not-content ${compact ? "quiz-workspace-compact" : ""}`}
      aria-labelledby={titleId}
      aria-busy={showOverlay}
      lang={locale}
    >
      <div className="quiz-layout tl-card" inert={showOverlay}>
        <header className="quiz-header">
          <h2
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
          </h2>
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
          ) : result ? (
            <div className="quiz-overview" aria-live="polite">
              <h3 ref={resultHeading} tabIndex={-1}>
                {t("quizResults", locale)}
              </h3>
              <p>
                <strong>
                  {new Intl.NumberFormat(locale, {
                    style: "percent",
                    maximumFractionDigits: 1,
                  }).format(result.score / 100)}
                </strong>
                {result.passed !== null && (
                  <span className="tl-badge">
                    {t(result.passed ? "quizPassed" : "quizNotPassed", locale)}
                  </span>
                )}
              </p>
            </div>
          ) : (
            <div className="quiz-overview">
              <label htmlFor={`${titleId}-progress`}>
                {t("quizAnswered", locale)}: {answers.size} / {questions.length}
              </label>
              <progress
                id={`${titleId}-progress`}
                className="tl-progress"
                max={questions.length}
                value={answers.size}
              />
            </div>
          )}
        </header>
        {!compact && (
          <div className="quiz-nav-slot">
            <QuizNavigator {...nav} />
          </div>
        )}
        <div className="quiz-main">
          <div className="quiz-question-header">
            <h3 id={questionId} ref={questionHeading} tabIndex={-1}>
              {t("quizQuestion", locale)} {activeIndex + 1} / {questions.length}
            </h3>
            {bookmarks && (
              <button
                type="button"
                className="tl-button secondary"
                aria-pressed={isBookmarked}
                disabled={bookmarks.busy}
                onClick={() =>
                  bookmarks.onChange(question.questionId, !isBookmarked)
                }
              >
                <span aria-hidden="true">{isBookmarked ? "★" : "☆"}</span>
                {t("quizBookmark", locale)}
              </button>
            )}
          </div>
          <QuizQuestion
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
          {!compact && <QuizCarousel {...nav} />}
          <footer className="quiz-footer">
            {error && (
              <p className="tl-alert tl-alert-error" role="alert">
                {t(
                  error === "submit" ? "quizSubmitError" : "quizRetryError",
                  locale,
                )}
              </p>
            )}
            {pending === "retry" && (
              <p role="status">{t("quizRetrying", locale)}</p>
            )}
            {!result && (!locked || showOverlay) && (
              <p className="quiz-footer-validation">
                {!request && t("quizSubmitIncomplete", locale)}
              </p>
            )}
            <div className="quiz-footer-actions">
              {compact && <QuizCarousel {...nav} compact />}
              <div className="quiz-primary-actions">
                {!result && (!locked || showOverlay) && (
                  <button
                    type="button"
                    className="tl-button"
                    disabled={!request || !!pending || !!locked}
                    onClick={() => void submit()}
                  >
                    {t(
                      error === "submit" ? "quizRetrySubmission" : "quizSubmit",
                      locale,
                    )}
                  </button>
                )}
                {result && onRetry && (
                  <button
                    type="button"
                    className={`tl-button${reviewHref ? " secondary" : ""}`}
                    disabled={!!pending}
                    onClick={() => void retry()}
                  >
                    {t(reviewHref ? "quizRetryShort" : "quizRetry", locale)}
                  </button>
                )}
                {result && reviewHref && (
                  <a className="tl-button" href={reviewHref}>
                    {t("quizMorePractice", locale)}
                  </a>
                )}
              </div>
            </div>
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
