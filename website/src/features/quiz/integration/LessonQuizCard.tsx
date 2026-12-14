import type { ReactNode } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";

export type LessonQuizReviewLinks = {
  lesson: string;
  module: string;
};

export function LessonQuizIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="m9 9 1 1 2-2m2 2h2m-7 5 1 1 2-2m2 2h2" />
    </svg>
  );
}

export function LessonQuizCard({
  locale,
  count,
  children,
}: {
  locale: Locale;
  count?: number;
  children: ReactNode;
}) {
  return (
    <div className="lesson-quiz-start">
      <span className="lesson-quiz-icon">
        <LessonQuizIcon />
      </span>
      <div className="lesson-quiz-intro">
        <h2>{t("quizKnowledgeCheck", locale)}</h2>
        {count !== undefined && (
          <p>
            {t("quizLessonIntro", locale).replace("{count}", String(count))}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

export function LessonQuizReviewActions({
  links,
  locale,
}: {
  links: LessonQuizReviewLinks;
  locale: Locale;
}) {
  return (
    <nav className="lesson-quiz-review-actions" aria-label={t("quizMorePractice", locale)}>
      <a className="tl-button secondary" href={links.lesson}>
        {t("quizReviewMoreLesson", locale)}
      </a>
      <a className="tl-button secondary" href={links.module}>
        {t("quizReviewMoreModule", locale)}
      </a>
    </nav>
  );
}
