import { useState } from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import { t } from "../../../../i18n/messages.ts";
import type { StepFlowConfig } from "../interactiveRegistry.ts";
import { useHydrated } from "../useHydrated.ts";
import { moveStep } from "./stepFlow.ts";

interface Props {
  steps: StepFlowConfig["steps"];
  locale: Locale;
}

export default function StepFlow({ steps, locale }: Props) {
  const hydrated = useHydrated();
  const [index, setIndex] = useState(0);

  if (!hydrated) {
    return (
      <ol>
        {steps.map(({ title, description }, index) => (
          <li key={index}>
            <strong>{title}</strong>
            <p>{description}</p>
          </li>
        ))}
      </ol>
    );
  }

  const step = steps[index];
  if (!step) return null;

  return (
    <div>
      <div aria-live="polite" aria-atomic="true">
        <p className="interactive-caption">
          {t("learningStep", locale)} {index + 1}/{steps.length}
        </p>
        <p>
          <strong>{step.title}</strong>
        </p>
        <p>{step.description}</p>
      </div>
      <div className="interactive-actions">
        <button
          type="button"
          className="tl-button outline tl-size-md"
          aria-disabled={index === 0}
          onClick={() =>
            setIndex((current) => moveStep(current, steps.length, -1))
          }
        >
          {t("learningPreviousStep", locale)}
        </button>
        <button
          type="button"
          className="tl-button outline tl-size-md"
          aria-disabled={index === steps.length - 1}
          onClick={() =>
            setIndex((current) => moveStep(current, steps.length, 1))
          }
        >
          {t("learningNextStep", locale)}
        </button>
      </div>
    </div>
  );
}
