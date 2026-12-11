import { useLocale } from "../i18n/useLocale.ts";
import { t } from "../i18n/messages.ts";
import { useId, useState, type SubmitEvent } from "react";
import {
  readGuest,
  recordGuest,
  summarizeGuest,
} from "../utils/guestProgress.ts";
import { checkQuantity } from "./checkQuantity.ts";

const MESSAGES = {
  accepted: "accepted",
  rejected: "rejected",
  invalid: "invalid",
} as const;

const FEEDBACK = {
  accepted: "success",
  rejected: "error",
  invalid: "warning",
} as const;

export default function RangeCheck({ practiceId }: { practiceId: string }) {
  const locale = useLocale();
  const inputId = useId();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<keyof typeof MESSAGES>();
  const [storageError, setStorageError] = useState(false);
  const [completed, setCompleted] = useState(false);
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const outcome = checkQuantity(value);
    setResult(outcome);
    setStorageError(
      !recordGuest({ kind: "practice-executed", id: practiceId, outcome }),
    );
  }
  function reset() {
    setValue("");
    setResult(undefined);
    setStorageError(false);
  }
  function complete() {
    const alreadyCompleted = summarizeGuest(
      readGuest().data?.events ?? [],
    ).practices.has(practiceId);
    const saved =
      alreadyCompleted ||
      recordGuest({ kind: "practice-completed", id: practiceId });
    setCompleted(saved);
    setStorageError(!saved);
  }

  return (
    <form className="demo-controls" onSubmit={submit}>
      <label htmlFor={inputId}>{t("quantity", locale)}</label>
      <input
        className="tl-input"
        id={inputId}
        inputMode="numeric"
        autoComplete="off"
        value={value}
        aria-invalid={result === "invalid" ? true : undefined}
        onChange={(event) => {
          setValue(event.target.value);
          setResult(undefined);
        }}
      />
      <div className="demo-actions">
        <button className="tl-button" type="submit">
          {t("check", locale)}
        </button>
        <button type="button" className="tl-button secondary" onClick={reset}>
          {t("reset", locale)}
        </button>
      </div>
      <p role="status" data-feedback={result && FEEDBACK[result]}>
        {result ? t(MESSAGES[result], locale) : t("notExecuted", locale)}
      </p>
      <button
        type="button"
        className="secondary"
        disabled={!result || result === "invalid" || completed}
        onClick={complete}
      >
        {completed ? t("savedDemo", locale) : t("completeDemo", locale)}
      </button>
      {storageError && <p role="status">{t("historyFail", locale)}</p>}
    </form>
  );
}
