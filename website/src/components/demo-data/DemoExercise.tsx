import { useId, useState, type SubmitEvent } from "react";
import type { Locale } from "../../i18n/locales.ts";
import { t } from "../../i18n/messages.ts";
import {
  DEMO_LESSON_ID,
  DEMO_PRACTICE_ID,
  DEMO_REVISION,
  demoAssessment,
} from "../../features/demo-data/demoCatalog.ts";
import type { PendingRequest } from "../../features/data-core/sync/pendingContract.ts";

type Props = {
  locale: Locale;
  busy: boolean;
  record: (action: PendingRequest) => void;
};

export function DemoQuiz({
  locale,
  busy,
  record,
  lesson,
}: Props & { lesson: boolean }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [startedAt, setStartedAt] = useState(() => new Date().toISOString());
  const group = useId();
  const complete = demoAssessment.questions.every(({ id }) => answers[id]);
  const reset = () => {
    setAnswers({});
    setStartedAt(new Date().toISOString());
  };
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !complete) return;
    record({
      kind: "SUBMIT_QUIZ",
      input: {
        attemptId: crypto.randomUUID(),
        scopeType: lesson ? "LESSON" : "PHASE",
        scopeId: lesson ? DEMO_LESSON_ID : "phase-01",
        quizMode: "ALL",
        assessmentVersion: DEMO_REVISION,
        startedAt,
        answers: demoAssessment.questions.flatMap(({ id }) =>
          answers[id]
            ? [{ questionId: id, selectedAnswerIds: [answers[id]] }]
            : [],
        ),
      },
    });
  }
  return (
    <form className="demo-controls" onSubmit={submit}>
      <h3>
        {t(lesson ? "previewLessonQuiz" : "previewStandaloneQuiz", locale)}
      </h3>
      {demoAssessment.questions.map((question) => (
        <fieldset key={question.id} disabled={busy}>
          <legend>{question.question}</legend>
          {question.options.map((option) => (
            <label className="demo-option" key={option.id}>
              <input
                type="radio"
                name={`${group}-${question.id}`}
                value={option.id}
                checked={answers[question.id] === option.id}
                onChange={() =>
                  setAnswers({ ...answers, [question.id]: option.id })
                }
              />
              <span>{option.text}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <div className="demo-actions">
        <button
          className="tl-button"
          type="submit"
          disabled={busy || !complete}
        >
          {t("checkAnswer", locale)}
        </button>
        <button
          className="tl-button secondary"
          type="button"
          disabled={busy}
          onClick={reset}
        >
          {t("reset", locale)}
        </button>
      </div>
    </form>
  );
}

export function DemoPractice({ locale, busy, record }: Props) {
  const inputId = useId();
  const [quantity, setQuantity] = useState("");
  const [startedAt, setStartedAt] = useState(() => new Date().toISOString());
  const value = quantity.trim();
  const valid = /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value));
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !valid) return;
    record({
      kind: "SUBMIT_PRACTICE",
      input: {
        attemptId: crypto.randomUUID(),
        practiceId: DEMO_PRACTICE_ID,
        practiceVersion: DEMO_REVISION,
        startedAt,
        submission: { kind: "RANGE", quantity: Number(value) },
      },
    });
  }
  return (
    <form className="demo-controls" onSubmit={submit}>
      <label htmlFor={inputId}>{t("quantity", locale)}</label>
      <input
        className="tl-input"
        id={inputId}
        inputMode="numeric"
        value={quantity}
        disabled={busy}
        onChange={(event) => setQuantity(event.target.value)}
      />
      <div className="demo-actions">
        <button type="submit" className="tl-button" disabled={busy || !valid}>
          {t("check", locale)}
        </button>
        <button
          type="button"
          className="tl-button secondary"
          disabled={busy}
          onClick={() => {
            setQuantity("");
            setStartedAt(new Date().toISOString());
          }}
        >
          {t("reset", locale)}
        </button>
      </div>
    </form>
  );
}
