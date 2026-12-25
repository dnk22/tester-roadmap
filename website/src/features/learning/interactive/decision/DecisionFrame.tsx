import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import { t } from "../../../../i18n/messages.ts";

export interface DecisionFrameProps {
  locale: Locale;
  fallback: ReactNode;
  children: (promptRef: RefObject<HTMLSpanElement | null>) => ReactNode;
}

export function DecisionFrame({
  locale,
  fallback,
  children,
}: DecisionFrameProps) {
  const [mode, setMode] = useState<"static" | "interactive" | "offer">(
    "static",
  );
  const fallbackRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLSpanElement>(null);
  const activated = useRef(false);

  useEffect(() => {
    const fallback = fallbackRef.current;
    const beingUsed =
      fallback?.matches(":focus-within") ||
      fallback?.querySelector("details[open]");
    setMode(beingUsed ? "offer" : "interactive");
  }, []);

  useEffect(() => {
    if (mode === "interactive" && activated.current) promptRef.current?.focus();
  }, [mode]);

  return (
    <>
      <div
        ref={fallbackRef}
        data-decision-fallback
        hidden={mode === "interactive"}
        inert={mode === "interactive"}
      >
        {fallback}
        {mode === "offer" && (
          <button
            type="button"
            data-decision-activate
            className="tl-button outline tl-size-md"
            onClick={() => {
              activated.current = true;
              setMode("interactive");
            }}
          >
            {t("learningDecisionUseInteractive", locale)}
          </button>
        )}
      </div>
      {mode === "interactive" && children(promptRef)}
    </>
  );
}

interface ActionsProps {
  locale: Locale;
  canConfirm: boolean;
  committed: boolean;
  canAdvance: boolean;
  nextLabel?: string;
  confirmLabel?: string;
  retryLabel?: string;
  primaryConfirm?: boolean;
  singleStep?: boolean;
  onConfirm: () => void;
  onRetry: () => void;
  onNext: () => void;
  onReset: () => void;
}

export function DecisionActions({
  locale,
  canConfirm,
  committed,
  canAdvance,
  nextLabel,
  confirmLabel,
  retryLabel,
  primaryConfirm,
  singleStep,
  onConfirm,
  onRetry,
  onNext,
  onReset,
}: ActionsProps) {
  const confirmEnabled = canConfirm && !committed;
  const clearsSelection = singleStep && !committed;
  const secondaryEnabled = clearsSelection ? canConfirm : committed;
  return (
    <div className="interactive-actions">
      <button
        type="button"
        data-decision-action="confirm"
        className={
          primaryConfirm && confirmEnabled
            ? "tl-button tl-size-md"
            : "tl-button outline tl-size-md"
        }
        aria-disabled={!confirmEnabled}
        onClick={() => {
          if (confirmEnabled) onConfirm();
        }}
      >
        {confirmLabel ?? t("learningDecisionConfirm", locale)}
      </button>
      <button
        type="button"
        data-decision-action={clearsSelection ? "reset" : "retry"}
        className="tl-button outline tl-size-md"
        aria-disabled={!secondaryEnabled}
        onClick={() => {
          if (secondaryEnabled) {
            if (clearsSelection) onReset();
            else onRetry();
          }
        }}
      >
        {clearsSelection
          ? t("learningDecisionClearSelection", locale)
          : (retryLabel ?? t("learningDecisionRetry", locale))}
      </button>
      {!singleStep && canAdvance && (
        <button
          type="button"
          data-decision-action="next"
          className="tl-button outline tl-size-md"
          aria-disabled={!committed}
          onClick={() => {
            if (committed) onNext();
          }}
        >
          {nextLabel ?? t("learningNextStep", locale)}
        </button>
      )}
      {!singleStep && (
        <button
          type="button"
          data-decision-action="reset"
          className="tl-button outline tl-size-md"
          onClick={onReset}
        >
          {t("learningDecisionReset", locale)}
        </button>
      )}
    </div>
  );
}

export function DecisionOptions({
  name,
  prompt,
  promptRef,
  options,
  selected,
  onSelect,
}: {
  name: string;
  prompt: string;
  promptRef?: RefObject<HTMLSpanElement | null>;
  options: readonly { id: string; label: string }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <fieldset className="decision-fieldset">
      <legend>
        {promptRef ? (
          <span ref={promptRef} tabIndex={-1} data-decision-prompt>
            {prompt}
          </span>
        ) : (
          prompt
        )}
      </legend>
      {options.map(({ id, label }) => (
        <label className="decision-option" key={id}>
          <input
            type="radio"
            name={name}
            value={id}
            checked={selected === id}
            onChange={() => onSelect(id)}
          />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function DecisionSelfCheck({
  label,
  children,
  evidence,
}: {
  label: string;
  children: ReactNode;
  evidence?: readonly string[];
}) {
  return (
    <details
      className="decision-self-check"
      data-decision-self-check
      data-decision-evidence={evidence?.join(" ")}
    >
      <summary>{label}</summary>
      {children}
    </details>
  );
}

export function DecisionReason({
  children,
  complete = false,
}: {
  children: string;
  complete?: boolean;
}) {
  return (
    <span data-decision-reason={complete ? "complete" : ""}>{children}</span>
  );
}
