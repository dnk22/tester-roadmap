import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import type { AssignedQuestion, QuizResult } from "../core/quizContracts.ts";
import { QuizMarkdown } from "./QuizMarkdown.tsx";
import { QuizFeedbackResources } from "./QuizFeedbackResources.tsx";
import {
  type QuestionPresentation,
  selectQuestionPresentation,
  type LocalizedMarkdown,
} from "./quizPresentation.ts";

function optionLetter(index: number) {
  let label = "";
  for (let value = index + 1; value > 0; value = Math.floor((value - 1) / 26))
    label = String.fromCharCode(65 + ((value - 1) % 26)) + label;
  return label;
}
type Feedback = QuizResult["questionResults"][number];

export function QuizQuestion({
  question,
  standard,
  content,
  inputName,
  locale,
  selected,
  disabled,
  feedback,
  explanation,
  resolveInternalHref,
  resolveLessonHref,
  resolveLessonTitle,
  onSelect,
}: {
  question: AssignedQuestion;
  standard?: boolean;
  content?: QuestionPresentation;
  inputName: string;
  locale: Locale;
  selected: readonly string[];
  disabled: boolean;
  feedback?: Feedback;
  explanation?: LocalizedMarkdown;
  resolveInternalHref?: (path: string) => string | undefined;
  resolveLessonHref?: (lessonId: string) => string | undefined;
  resolveLessonTitle?: (lessonId: string) => string | undefined;
  onSelect: (ids: readonly string[]) => void;
}) {
  const view = selectQuestionPresentation(question, content, locale);
  const single = question.type === "SINGLE_CHOICE";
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
        {question.options.map(({ id, content: original }, index) => {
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
              {standard && (
                <span className="qw-letter" aria-hidden="true">
                  {optionLetter(index)}
                </span>
              )}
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
              <span className="quiz-option-copy">
                <QuizMarkdown
                  content={view.options[id] ?? { vi: [original] }}
                  locale={view.locale}
                  inline
                />
              </span>
              {feedback && (wasCorrect || checked) && (
                <span className="quiz-option-status">
                  {wasCorrect && (
                    <span className="tl-badge quiz-feedback-badge">
                      {t("quizCorrectOption", locale)}
                    </span>
                  )}
                  {checked && (
                    <span className="tl-badge quiz-feedback-badge">
                      {t("quizSelectedOption", locale)}
                    </span>
                  )}
                </span>
              )}
            </label>
          );
        })}
      </fieldset>
      {feedback && (
        <div
          className={`quiz-feedback tl-alert tl-alert-${feedback.isCorrect ? "success" : "error"}`}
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
            <QuizFeedbackResources
              locale={locale}
              lessonId={feedback.lessonId}
              references={feedback.references}
              resolveInternalHref={resolveInternalHref}
              resolveLessonHref={resolveLessonHref}
              resolveLessonTitle={resolveLessonTitle}
            />
          </div>
        </div>
      )}
    </>
  );
}
