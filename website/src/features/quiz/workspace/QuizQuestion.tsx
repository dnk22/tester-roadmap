import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import type { AssignedQuestion, QuizResult } from "../core/quizContracts.ts";
import { QuizMarkdown } from "./QuizMarkdown.tsx";
import {
  quizLinkUrl,
  quizLocalUrl,
  type QuestionPresentation,
  selectQuestionPresentation,
  type LocalizedMarkdown,
} from "./quizPresentation.ts";

type Feedback = QuizResult["questionResults"][number];

export function QuizQuestion({
  question,
  content,
  inputName,
  locale,
  selected,
  disabled,
  feedback,
  explanation,
  resolveInternalHref,
  resolveLessonHref,
  onSelect,
}: {
  question: AssignedQuestion;
  content?: QuestionPresentation;
  inputName: string;
  locale: Locale;
  selected: readonly string[];
  disabled: boolean;
  feedback?: Feedback;
  explanation?: LocalizedMarkdown;
  resolveInternalHref?: (path: string) => string | undefined;
  resolveLessonHref?: (lessonId: string) => string | undefined;
  onSelect: (ids: readonly string[]) => void;
}) {
  const view = selectQuestionPresentation(question, content, locale);
  const single = question.type === "SINGLE_CHOICE";
  const lessonHref =
    feedback && quizLocalUrl(resolveLessonHref?.(feedback.lessonId));
  return (
    <>
      {view.fallback && (
        <p className="tl-badge" lang={locale}>
          {t("learningInVietnamese", locale)}
        </p>
      )}
      <QuizMarkdown
        content={view.prompt}
        locale={view.locale}
        resolveInternalHref={resolveInternalHref}
      />
      <fieldset className="quiz-options" disabled={disabled || !!feedback}>
        <legend>
          {t(single ? "quizSelectOne" : "quizSelectMany", locale)}
        </legend>
        {question.options.map(({ id, content: original }) => {
          const checked = selected.includes(id);
          const wasCorrect = feedback?.correctAnswerIds.includes(id);
          return (
            <label
              className="quiz-option"
              key={id}
              data-option={id}
              data-feedback={
                feedback
                  ? wasCorrect
                    ? "correct"
                    : checked
                      ? "incorrect"
                      : undefined
                  : undefined
              }
            >
              <input
                name={inputName}
                type={single ? "radio" : "checkbox"}
                value={id}
                checked={checked}
                onChange={({ currentTarget }) =>
                  onSelect(
                    single
                      ? [id]
                      : currentTarget.checked
                        ? [...selected, id]
                        : selected.filter((choice) => choice !== id),
                  )
                }
              />
              <span>
                <QuizMarkdown
                  content={view.options[id] ?? { vi: [original] }}
                  locale={view.locale}
                  inline
                />
                {feedback && (
                  <span className="quiz-option-status">
                    {wasCorrect && (
                      <span className="tl-badge">
                        {t("quizCorrectOption", locale)}
                      </span>
                    )}
                    {checked && (
                      <span className="tl-badge">
                        {t("quizSelectedOption", locale)}
                      </span>
                    )}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </fieldset>
      {feedback && (
        <div
          className={`quiz-feedback tl-alert tl-alert-${feedback.isCorrect ? "success" : "warning"}`}
        >
          <div>
            <strong>
              {t(feedback.isCorrect ? "correct" : "incorrect", locale)}
            </strong>
            {(explanation || feedback.explanation) && (
              <QuizMarkdown
                locale={locale}
                content={explanation ?? { vi: [feedback.explanation] }}
                resolveInternalHref={resolveInternalHref}
              />
            )}
            {lessonHref && (
              <p>
                <a href={lessonHref}>{t("quizReviewLesson", locale)}</a>
              </p>
            )}
            {!!feedback.references.length && (
              <ul aria-label={t("learningReferences", locale)}>
                {feedback.references.map(({ type, url, title }, index) => {
                  const path = quizLocalUrl(url);
                  const href =
                    type === "internal"
                      ? path && quizLocalUrl(resolveInternalHref?.(path))
                      : /^https?:\/\//iu.test(url) && quizLinkUrl(url);
                  return (
                    <li key={index}>
                      {href ? <a href={href}>{title}</a> : <span>{title}</span>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
