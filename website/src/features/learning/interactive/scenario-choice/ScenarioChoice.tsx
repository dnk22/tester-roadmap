import { useState, type RefObject } from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import { t } from "../../../../i18n/messages.ts";
import {
  DecisionActions,
  DecisionFrame,
  DecisionOptions,
  DecisionReason,
  DecisionSelfCheck,
} from "../decision/DecisionFrame.tsx";
import type { ScenarioChoiceConfig } from "../decision/decisionSchemas.ts";
import {
  useDecisionSession,
  type DecisionFocus,
} from "../decision/useDecisionSession.ts";
import "./scenario-choice.css";

type Step = ScenarioChoiceConfig["steps"][number];

interface Props {
  id: string;
  config: ScenarioChoiceConfig;
  locale: Locale;
}

function ScenarioContext({ step }: { step: Step }) {
  return (
    <div data-decision-context>
      <p>{step.context}</p>
      {step.records && (
        <dl className="decision-records">
          {step.records.map(({ label, text }, index) => (
            <div key={index}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function ActiveChoice({
  id,
  step,
  locale,
  promptRef,
  position,
  count,
  move,
}: {
  id: string;
  step: Step;
  locale: Locale;
  promptRef: RefObject<HTMLSpanElement | null>;
  position: number;
  count: number;
  move: (index: number, focus?: DecisionFocus) => void;
}) {
  const [selected, setSelected] = useState("");
  const [committed, setCommitted] = useState("");
  const response = step.options.find(({ id }) => id === committed);
  const singleStep = count === 1;
  return (
    <div data-decision-active data-decision-step={step.id}>
      {!singleStep && (
        <p className="interactive-caption">
          <span ref={promptRef} tabIndex={-1}>
            {t("learningStep", locale)} {position + 1}/{count}
          </span>
        </p>
      )}
      <ScenarioContext step={step} />
      <DecisionOptions
        name={id}
        prompt={step.prompt}
        promptRef={singleStep ? promptRef : undefined}
        options={step.options}
        selected={selected}
        onSelect={(option) => {
          setSelected(option);
          setCommitted("");
        }}
      />
      {!selected && <p>{t("learningDecisionChooseOption", locale)}</p>}
      <div
        role="status"
        aria-atomic="true"
        data-decision-feedback
        className="decision-feedback"
      >
        {response && (
          <p>
            <strong>{response.label.replace(/\.+$/, "")}: </strong>
            <DecisionReason>{response.feedback}</DecisionReason>
          </p>
        )}
      </div>
      <DecisionActions
        locale={locale}
        primaryConfirm
        singleStep={singleStep}
        canConfirm={selected !== ""}
        committed={!!response}
        canAdvance={position + 1 < count}
        onConfirm={() => setCommitted(selected)}
        onRetry={() => move(position, { type: "radio" })}
        onNext={() => move(position + 1)}
        onReset={() => move(0)}
      />
    </div>
  );
}

function ScenarioSession({
  id,
  config,
  locale,
  promptRef,
}: Props & {
  promptRef: RefObject<HTMLSpanElement | null>;
}) {
  const { index, attempt, move } = useDecisionSession(promptRef);
  const step = config.steps[index];
  if (!step) return null;
  return (
    <ActiveChoice
      key={attempt}
      id={id}
      step={step}
      locale={locale}
      promptRef={promptRef}
      position={index}
      count={config.steps.length}
      move={move}
    />
  );
}

export default function ScenarioChoice({ id, config, locale }: Props) {
  return (
    <DecisionFrame
      locale={locale}
      fallback={
        <>
          <p>{t("learningDecisionStaticInstruction", locale)}</p>
          {config.steps.map((step, index) => (
            <section key={step.id} data-decision-static-step={step.id}>
              <ScenarioContext step={step} />
              <p>
                <strong>{step.prompt}</strong>
              </p>
              <ul>
                {step.options.map(({ id, label }) => (
                  <li key={id}>{label}</li>
                ))}
              </ul>
              <DecisionSelfCheck
                label={
                  t("learningDecisionSelfCheck", locale) + " " + (index + 1)
                }
              >
                <dl className="decision-records">
                  {step.options.map(({ id, label, feedback }) => (
                    <div key={id}>
                      <dt>{label}</dt>
                      <dd>
                        <DecisionReason>{feedback}</DecisionReason>
                      </dd>
                    </div>
                  ))}
                </dl>
              </DecisionSelfCheck>
            </section>
          ))}
        </>
      }
    >
      {(promptRef) => (
        <ScenarioSession
          id={id}
          config={config}
          locale={locale}
          promptRef={promptRef}
        />
      )}
    </DecisionFrame>
  );
}
