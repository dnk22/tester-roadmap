import { useLocale } from "../../i18n/useLocale.ts";
import { t } from "../../i18n/messages.ts";
import { useId, useState, type SubmitEvent } from "react";
import {
  useProgressMode,
  recordLearningActivity,
} from "../../features/auth/authProgress.ts";
import type { Question } from "../../utils/contentSchemas.ts";

export default function DemoQuestion({ question }: { question: Question }) {
  const locale = useLocale();
  const progressMode = useProgressMode();
  const fieldName = useId();
  const [selected, setSelected] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const correct = question.correctAnswers.includes(selected);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected && !submitted) {
      setSubmitted(true);
      setStorageError(
        recordLearningActivity({
          kind: "question-answered",
          id: question.id,
          answerIds: [selected],
          correct,
        }) === "storage-error",
      );
    }
  }

  function reset() {
    setSelected("");
    setSubmitted(false);
    setStorageError(false);
  }

  return (
    <form className="demo-controls" onSubmit={submit}>
      <fieldset disabled={submitted}>
        <legend>{question.question}</legend>
        {question.options.map((option) => (
          <label className="demo-option" key={option.id}>
            <input
              type="radio"
              name={fieldName}
              value={option.id}
              checked={selected === option.id}
              onChange={() => setSelected(option.id)}
            />
            <span>{option.text}</span>
          </label>
        ))}
      </fieldset>
      {submitted ? (
        <button className="tl-button" type="button" onClick={reset}>
          {t("retryQuestion", locale)}
        </button>
      ) : (
        <button className="tl-button" type="submit" disabled={!selected}>
          {t("checkAnswer", locale)}
        </button>
      )}
      <p
        role="status"
        data-feedback={submitted ? (correct ? "success" : "error") : undefined}
      >
        {submitted
          ? `${correct ? t("correct", locale) : t("incorrect", locale)} ${question.explanation}`
          : ""}
      </p>
      {progressMode !== "guest" ? (
        <p role="status">
          {t(
            progressMode === "account"
              ? "accountProgressUnavailable"
              : "progressSessionUnknown",
            locale,
          )}
        </p>
      ) : (
        storageError && <p role="status">{t("historyFail", locale)}</p>
      )}
    </form>
  );
}
