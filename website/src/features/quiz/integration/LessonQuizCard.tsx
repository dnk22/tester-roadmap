import type { ReactNode } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import { QuizCheckIcon } from "../workspace/QuizCheckIcon.tsx";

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
        <QuizCheckIcon />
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
