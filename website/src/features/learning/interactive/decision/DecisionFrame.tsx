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
  onConfirm,
  onRetry,
  onNext,
  onReset,
}: ActionsProps) {
  return (
    <div className="interactive-actions">
      <button
        type="button"
        data-decision-action="confirm"
        className="tl-button outline tl-size-md"
        aria-disabled={!canConfirm || committed}
        onClick={() => {
          if (canConfirm && !committed) onConfirm();
        }}
      >
        {confirmLabel ?? t("learningDecisionConfirm", locale)}
      </button>
      <button
        type="button"
        data-decision-action="retry"
        className="tl-button outline tl-size-md"
        aria-disabled={!committed}
        onClick={() => {
          if (committed) onRetry();
        }}
      >
        {retryLabel ?? t("learningDecisionRetry", locale)}
      </button>
      {canAdvance && (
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
      <button
        type="button"
        data-decision-action="reset"
        className="tl-button outline tl-size-md"
        onClick={onReset}
      >
        {t("learningDecisionReset", locale)}
      </button>
    </div>
  );
}

export function DecisionOptions({
  name,
  prompt,
  options,
  selected,
  onSelect,
}: {
  name: string;
  prompt: string;
  options: readonly { id: string; label: string }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <fieldset className="decision-fieldset">
      <legend>{prompt}</legend>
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
