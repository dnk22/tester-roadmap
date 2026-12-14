import { useRef } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import type { AssignedQuestion } from "../core/quizContracts.ts";

type NavProps = {
  questions: readonly AssignedQuestion[];
  active: number;
  answers: ReadonlyMap<string, readonly string[]>;
  locale: Locale;
  onNavigate: (index: number) => void;
};

function Positions({
  questions,
  active,
  answers,
  locale,
  onNavigate,
}: NavProps) {
  return (
    <ol className="quiz-positions">
      {questions.map(({ questionId }, index) => {
        const answered = answers.has(questionId);
        return (
          <li key={questionId}>
            <button
              type="button"
              className="tl-button secondary quiz-position"
              aria-current={index === active ? "step" : undefined}
              aria-label={`${t("quizGoToQuestion", locale)} ${index + 1}: ${t(answered ? "quizAnswered" : "quizUnanswered", locale)}`}
              onClick={() => onNavigate(index)}
            >
              {index + 1}
              <span aria-hidden="true">{answered ? "✓" : "○"}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function QuizNavigator(props: NavProps) {
  const { locale, onNavigate } = props;
  const label = t("quizAllQuestions", locale);
  const disclosure = useRef<HTMLDetailsElement>(null);
  return (
    <>
      <nav className="quiz-navigator quiz-navigator-wide" aria-label={label}>
        <p>{label}</p>
        <Positions {...props} />
      </nav>
      <details
        ref={disclosure}
        className="quiz-navigator quiz-navigator-narrow"
      >
        <summary>{label}</summary>
        <nav aria-label={label}>
          <Positions
            {...props}
            onNavigate={(index) => {
              if (disclosure.current) disclosure.current.open = false;
              onNavigate(index);
            }}
          />
        </nav>
      </details>
    </>
  );
}

export function LessonQuizNavigator({
  questions,
  active,
  answers,
  locale,
  onNavigate,
  bookmarkedIds,
}: NavProps & { bookmarkedIds?: readonly string[] }) {
  return (
    <nav
      className="lesson-quiz-navigator"
      aria-label={t("quizAllQuestions", locale)}
    >
      <ol className="quiz-positions">
        {questions.map(({ questionId }, index) => {
          const answered = answers.has(questionId);
          const bookmarked = bookmarkedIds?.includes(questionId);
          return (
            <li key={questionId}>
              <button
                type="button"
                className="quiz-compact-position"
                data-answered={answered}
                aria-current={index === active ? "step" : undefined}
                aria-label={`${t("quizGoToQuestion", locale)} ${index + 1}: ${t(answered ? "quizAnswered" : "quizUnanswered", locale)}${bookmarked ? ", " + t("catalogBookmarked", locale) : ""}`}
                onClick={() => onNavigate(index)}
              >
                {index + 1}
                {answered && <span aria-hidden="true">✓</span>}
                {bookmarked && (
                  <span className="quiz-position-bookmark" aria-hidden="true">
                    ★
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function QuizCarousel(props: NavProps & { compact?: boolean }) {
  const { questions, active, locale, onNavigate } = props;
  return (
    <nav
      className="quiz-carousel"
      aria-label={`${t("quizQuestion", locale)} ${active + 1} / ${questions.length}`}
    >
      <div className="tl-actions">
        <button
          type="button"
          className="tl-button secondary"
          disabled={active === 0}
          onClick={() => onNavigate(active - 1)}
        >
          {props.compact && <span aria-hidden="true">←</span>}
          {t("quizPrevious", locale)}
        </button>
        <button
          type="button"
          className="tl-button secondary"
          disabled={active === questions.length - 1}
          onClick={() => onNavigate(active + 1)}
        >
          {t("quizNext", locale)}
          {props.compact && <span aria-hidden="true">→</span>}
        </button>
      </div>
      {!props.compact && questions.length <= 10 && <Positions {...props} />}
    </nav>
  );
}
