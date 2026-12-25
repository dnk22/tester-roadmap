import { useEffect, useRef, useState, type RefObject } from "react";

export type DecisionFocus = { type: "radio" | "checkbox"; value?: string };

export function useDecisionSession(prompt: RefObject<HTMLSpanElement | null>) {
  const [position, setPosition] = useState({ index: 0, attempt: 0 });
  const focusRequested = useRef<DecisionFocus | "prompt" | null>(null);

  useEffect(() => {
    const requested = focusRequested.current;
    if (!requested) return;
    focusRequested.current = null;
    if (requested === "prompt") {
      prompt.current?.focus();
      return;
    }
    const controls = prompt.current
      ?.closest("[data-decision-active]")
      ?.querySelectorAll<HTMLInputElement>(
        "input[type=" + requested.type + "]",
      );
    const target = Array.from(controls ?? []).find(
      (control) =>
        requested.value === undefined || control.value === requested.value,
    );
    (target ?? prompt.current)?.focus();
  }, [position, prompt]);

  const move = (index: number, focus: DecisionFocus | "prompt" = "prompt") => {
    focusRequested.current = focus;
    setPosition((previous) => ({ index, attempt: previous.attempt + 1 }));
  };

  return { ...position, move };
}
