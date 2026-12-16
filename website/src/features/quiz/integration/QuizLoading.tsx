import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import {
  LESSON_DEFAULT_COUNT,
  type DesignatedAssessment,
} from "../core/quizSchemas.ts";
import { LessonQuizCard } from "./LessonQuizCard.tsx";
import "./quizIntegration.css";

export function QuizLoading({
  locale,
  assessment,
  workspace,
}: {
  locale: Locale;
  assessment?: DesignatedAssessment;
  workspace?: boolean;
}) {
  const placeholder = (
    <div
      role="status"
      className="quiz-placeholder"
      id={workspace ? "_top" : undefined}
    >
      <span className="sr-only">{t("quizPreparingPresentation", locale)}</span>
      <span aria-hidden="true" />
      {!assessment && (
        <>
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </>
      )}
    </div>
  );
  if (assessment?.purpose !== "LESSON_QUIZ") return placeholder;
  return (
    <div
      className="tl-quiz-integration lesson-quiz-integration not-content"
      lang={locale}
    >
      <LessonQuizCard
        locale={locale}
        count={assessment.count ?? LESSON_DEFAULT_COUNT}
      >
        {placeholder}
        <div className="lesson-quiz-start-status" />
      </LessonQuizCard>
    </div>
  );
}
