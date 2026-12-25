import { useRef, useState, type RefObject } from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import { t } from "../../../../i18n/messages.ts";
import {
  DecisionActions,
  DecisionFrame,
  DecisionOptions,
  DecisionReason,
  DecisionSelfCheck,
} from "../decision/DecisionFrame.tsx";
import type { ArtifactInspectorConfig } from "../decision/decisionSchemas.ts";
import {
  useDecisionSession,
  type DecisionFocus,
} from "../decision/useDecisionSession.ts";
import { splitEvidenceText } from "./evidenceExcerpts.ts";
import { inspectionFeedback, statusFeedback } from "./inspectorFeedback.ts";
import "./evidence-excerpts.css";

type Step = ArtifactInspectorConfig["steps"][number];
type Pair = NonNullable<Extract<Step, { mode: "inspect" }>["pairs"]>[number];
interface Props {
  id: string;
  config: ArtifactInspectorConfig;
  locale: Locale;
}

function EvidenceColumns({
  step,
  locale,
  selected,
  toggle,
  excerptIdPrefix,
  confirmed = false,
  staticAnchors = false,
  activeFeedback,
}: {
  step: Step;
  locale: Locale;
  staticAnchors?: boolean;
  excerptIdPrefix?: string;
  confirmed?: boolean;
  activeFeedback?: ReadonlySet<string>;
  selected?: readonly string[];
  toggle?: (id: string) => void;
}) {
  return (
    <div className="decision-evidence-columns" data-decision-context>
      {step.columns.map(({ id, label, clauses }) => (
        <section className="decision-evidence-column" key={id}>
          <p>
            <strong>{label}</strong>
          </p>
          {clauses.map(({ id, label, text, regions }) => {
            const parts = splitEvidenceText(
              text,
              excerptIdPrefix ? regions : [],
            );
            const excerptIds = new Map<string, string[]>();
            const originalText = parts.map(({ text, excerpt }) => {
              if (
                !excerptIdPrefix ||
                !excerpt ||
                !selected?.includes(excerpt.regionId)
              )
                return text;
              const { regionId, ordinal } = excerpt;
              const spanId = [excerptIdPrefix, regionId, ordinal].join(":");
              const ids = excerptIds.get(regionId) ?? [];
              ids.push(spanId);
              excerptIds.set(regionId, ids);
              return (
                <span
                  key={spanId}
                  id={spanId}
                  data-inspection-highlight={
                    confirmed ? "confirmed" : "selected"
                  }
                >
                  {text}
                </span>
              );
            });

            return (
              <div className="decision-clause" key={id}>
                <p>
                  <strong>{label}</strong>
                </p>
                <p data-inspection-original>{originalText}</p>
                {staticAnchors && Boolean(regions?.length) && (
                  <ul>
                    {regions?.map(({ id, label }) => (
                      <li key={id}>{label}</li>
                    ))}
                  </ul>
                )}
                {toggle &&
                  regions?.map((region) => {
                    const { id, label } = region;
                    const marked = selected?.includes(id) ?? false;
                    const reason =
                      "feedback" in region ? region.feedback : undefined;
                    return (
                      <div className="decision-region" key={id}>
                        <label className="decision-option">
                          <input
                            type="checkbox"
                            value={id}
                            checked={marked}
                            aria-describedby={excerptIds.get(id)?.join(" ")}
                            onChange={() => toggle(id)}
                          />
                          <span>
                            {label}
                            {marked && (
                              <span aria-hidden="true" data-decision-selected>
                                {" · "}
                                {t("learningDecisionEvidenceSelected", locale)}
                              </span>
                            )}
                          </span>
                        </label>
                        {activeFeedback?.has(id) && reason && (
                          <p
                            className="decision-region-feedback"
                            data-decision-inline-feedback
                            tabIndex={-1}
                          >
                            <DecisionReason>{reason}</DecisionReason>
                          </p>
                        )}
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}

function PairFeedback({ pair }: { pair: Pair }) {
  return (
    <>
      {pair.comparison && (
        <div
          className="decision-pair"
          role="group"
          aria-label={pair.comparison.label}
        >
          <p>
            <strong>{pair.comparison.label}</strong>
          </p>
          <p>{pair.comparison.condition}</p>
          <dl className="decision-pair-branches">
            {pair.comparison.branches.map(({ label, outcome }, index) => (
              <div key={index}>
                <dt>{label}</dt>
                <dd>{outcome}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <p className="decision-pair-reason">
        <DecisionReason>{pair.feedback}</DecisionReason>
      </p>
    </>
  );
}

function StaticInspectorStep({
  step,
  locale,
  index,
}: {
  step: Step;
  locale: Locale;
  index: number;
}) {
  return (
    <section data-decision-static-step={step.id} data-decision-mode={step.mode}>
      {step.context && <p>{step.context}</p>}
      <p>
        <strong>{step.prompt}</strong>
      </p>
      <EvidenceColumns
        step={step}
        locale={locale}
        staticAnchors={step.mode === "status"}
      />
      {step.mode === "inspect" ? (
        <>
          <p>{t("learningDecisionInspectInstruction", locale)}</p>
          {step.columns.flatMap(({ clauses }) =>
            clauses.flatMap(({ regions }) =>
              (regions ?? []).map(({ id, label, feedback }) => (
                <DecisionSelfCheck key={id} label={label}>
                  <p>
                    <DecisionReason>{feedback}</DecisionReason>
                  </p>
                </DecisionSelfCheck>
              )),
            ),
          )}
          {step.pairs?.map((pair, index) => (
            <DecisionSelfCheck
              key={pair.selections.join(":")}
              label={
                t("learningDecisionComparePair", locale) + " " + (index + 1)
              }
            >
              <p data-decision-evidence={pair.selections.join(" ")}>
                <strong>{pair.label}</strong>
              </p>
              <PairFeedback pair={pair} />
            </DecisionSelfCheck>
          ))}
          <DecisionSelfCheck label={t("learningDecisionCompareOther", locale)}>
            <p>
              <DecisionReason>{step.unrelatedFeedback}</DecisionReason>
            </p>
          </DecisionSelfCheck>
        </>
      ) : (
        <>
          <ul>
            {step.choices.map(({ id, label }) => (
              <li key={id}>{label}</li>
            ))}
          </ul>
          <DecisionSelfCheck
            label={t("learningDecisionSelfCheck", locale) + " " + (index + 1)}
            evidence={step.completeEvidence}
          >
            <dl className="decision-records">
              {step.choices.map(({ id, label, feedback, completeFeedback }) => (
                <div key={id}>
                  <dt>{label}</dt>
                  <dd>
                    {completeFeedback ? (
                      <>
                        <p>
                          <strong>
                            {t("learningDecisionPartialEvidence", locale)}:{" "}
                          </strong>
                          <DecisionReason>{feedback}</DecisionReason>
                        </p>
                        <p>
                          <strong>
                            {t("learningDecisionCompleteEvidence", locale)}
                            :{" "}
                          </strong>
                          <DecisionReason complete>
                            {completeFeedback}
                          </DecisionReason>
                        </p>
                      </>
                    ) : (
                      <p>
                        <DecisionReason>{feedback}</DecisionReason>
                      </p>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </DecisionSelfCheck>
        </>
      )}
    </section>
  );
}

function ActiveInspection({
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
  const activeRef = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [atLimit, setAtLimit] = useState(false);
  const regionsExist = step.columns.some(({ clauses }) =>
    clauses.some(({ regions }) => regions?.length),
  );
  const evidence =
    confirmed && step.mode === "inspect"
      ? inspectionFeedback(step, marks)
      : undefined;
  const result =
    confirmed && step.mode === "status"
      ? statusFeedback(step, status, marks)
      : undefined;
  const inline = evidence && !evidence.pair ? evidence.selected : [];
  const announcement = inline.length
    ? t("learningDecisionEvidenceReady", locale)
    : evidence?.pair || result
      ? t("learningDecisionFeedbackReady", locale)
      : "";

  const toggle = (region: string) => {
    const active = marks.includes(region);
    if (!active && step.mode === "inspect" && marks.length >= 2) {
      setAtLimit(true);
      return;
    }
    setAtLimit(false);
    setConfirmed(false);
    setMarks(active ? marks.filter((id) => id !== region) : [...marks, region]);
  };

  return (
    <div ref={activeRef} data-decision-active data-decision-step={step.id}>
      <p className="interactive-caption">
        <span ref={promptRef} tabIndex={-1}>
          {t("learningStep", locale)} {position + 1}/{count}
        </span>
      </p>
      {step.context && <p>{step.context}</p>}
      {step.mode === "inspect" && (
        <p>
          <strong>{step.prompt}</strong>
        </p>
      )}
      {regionsExist && (
        <p>
          {t(
            step.mode === "inspect"
              ? "learningDecisionInspectInstruction"
              : "learningDecisionEvidenceInstruction",
            locale,
          )}
        </p>
      )}
      <EvidenceColumns
        step={step}
        locale={locale}
        selected={marks}
        toggle={toggle}
        excerptIdPrefix={id + ":" + step.id + ":excerpt"}
        confirmed={confirmed}
        activeFeedback={new Set(inline.map(({ id }) => id))}
      />
      {step.mode === "status" && (
        <DecisionOptions
          name={id}
          prompt={step.prompt}
          options={step.choices}
          selected={status}
          onSelect={(id) => {
            setStatus(id);
            setConfirmed(false);
          }}
        />
      )}
      {step.mode === "status" && !status && (
        <p>{t("learningDecisionChooseStatus", locale)}</p>
      )}
      {atLimit && (
        <p role="status">{t("learningDecisionEvidenceLimit", locale)}</p>
      )}
      <div role="status" aria-atomic="true" className="decision-announcement">
        {announcement}
      </div>
      <div data-decision-feedback className="decision-feedback">
        {evidence?.pair && <PairFeedback pair={evidence.pair} />}
        {evidence?.unrelated && (
          <p>
            <DecisionReason>{evidence.unrelated}</DecisionReason>
          </p>
        )}
        {result && (
          <p>
            <strong>{result.label}: </strong>
            <DecisionReason>{result.text}</DecisionReason>
          </p>
        )}
      </div>
      {inline.length > 0 && (
        <button
          type="button"
          className="tl-button outline tl-size-md decision-evidence-jump"
          data-decision-jump
          onClick={() =>
            activeRef.current
              ?.querySelector<HTMLElement>("[data-decision-inline-feedback]")
              ?.focus()
          }
        >
          {t("learningDecisionJumpToEvidence", locale)}
        </button>
      )}
      <DecisionActions
        locale={locale}
        canConfirm={step.mode === "inspect" ? marks.length > 0 : status !== ""}
        committed={confirmed}
        canAdvance={position + 1 < count}
        nextLabel={step.nextLabel}
        confirmLabel={
          step.mode === "inspect"
            ? t("learningDecisionInspectConfirm", locale)
            : undefined
        }
        retryLabel={
          step.mode === "inspect"
            ? t("learningDecisionInspectRetry", locale)
            : undefined
        }
        onConfirm={() => {
          setConfirmed(true);
          setAtLimit(false);
        }}
        onRetry={() =>
          move(
            position,
            step.mode === "inspect" && marks[0]
              ? { type: "checkbox", value: marks[0] }
              : undefined,
          )
        }
        onNext={() => move(position + 1)}
        onReset={() => move(0)}
      />
    </div>
  );
}

function InspectorSession({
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
    <ActiveInspection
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

export default function ArtifactInspector({ id, config, locale }: Props) {
  const [first, ...remaining] = config.steps;
  if (!first) return null;
  return (
    <DecisionFrame
      locale={locale}
      fallback={
        <>
          <p>{t("learningDecisionStaticInstruction", locale)}</p>
          <StaticInspectorStep step={first} locale={locale} index={0} />
          {remaining.map((step, index) => (
            <details className="decision-self-check" key={step.id}>
              <summary>
                {config.steps[index]?.nextLabel ??
                  t("learningStep", locale) + " " + (index + 2)}
              </summary>
              <StaticInspectorStep
                step={step}
                locale={locale}
                index={index + 1}
              />
            </details>
          ))}
        </>
      }
    >
      {(promptRef) => (
        <InspectorSession
          id={id}
          config={config}
          locale={locale}
          promptRef={promptRef}
        />
      )}
    </DecisionFrame>
  );
}
