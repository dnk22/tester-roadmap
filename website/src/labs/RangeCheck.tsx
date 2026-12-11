import { useLocale } from "../i18n/useLocale.ts";
import { t } from "../i18n/messages.ts";
import { useId, useState, type SubmitEvent } from "react";
import { readGuest, summarizeGuest } from "../utils/guestProgress.ts";
import {
  useProgressMode,
  recordLearningActivity,
} from "../features/auth/authProgress.ts";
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
  const progressMode = useProgressMode();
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
      recordLearningActivity({
        kind: "practice-executed",
        id: practiceId,
        outcome,
      }) === "storage-error",
    );
  }
  function reset() {
    setValue("");
    setResult(undefined);
    setStorageError(false);
  }
  function complete() {
    if (progressMode !== "guest") return;
    const alreadyCompleted = summarizeGuest(
      readGuest().data?.events ?? [],
    ).practices.has(practiceId);
    const saved =
      alreadyCompleted ||
      recordLearningActivity({ kind: "practice-completed", id: practiceId }) ===
        "saved";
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
        disabled={
          progressMode !== "guest" ||
          !result ||
          result === "invalid" ||
          completed
        }
        onClick={complete}
      >
        {progressMode === "guest" && completed
          ? t("savedDemo", locale)
          : t("completeDemo", locale)}
      </button>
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
