import { Children, useEffect, useId, useRef, type ReactNode } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import type {
  PracticeDefinition,
  PracticeOutcome,
  localizePractice,
} from "../core/practiceSchemas.ts";
import { PracticeTaskPanel } from "./PracticeTaskPanel.tsx";
import { practiceLabels } from "./practiceLabels.ts";
import "./practiceWorkspace.css";

export type PracticeWorkspaceFeedback =
  | { kind: "idle" }
  | { kind: "pending" }
  | { kind: "error"; message?: string }
  | { kind: "result"; outcome: PracticeOutcome; detail?: ReactNode };

type Action = Readonly<{
  request: () => void;
  disabled?: boolean;
}>;
type WorkspaceProps = {
  layout: "standard" | "split";
  pageLayout?: import("../registry/practiceEngineRegistry.ts").PracticeLayout;
  inlineGuidance?: boolean;
  locale: Locale;
  content: Pick<
    ReturnType<typeof localizePractice>,
    "presentation" | "contentLocale" | "isFallback"
  >;
  metadata?: Pick<PracticeDefinition, "difficulty" | "estimatedMinutes">;
  breadcrumbs?: ReactNode;
  headerAction?: ReactNode;
  children?: ReactNode;
  submit?: Action & { label?: string };
  reset?: Action;
  artifact?: Action & { label: string };
  feedback?: PracticeWorkspaceFeedback;
};

const difficultyKeys = {
  beginner: "learningBeginner",
  intermediate: "learningIntermediate",
  advanced: "learningAdvanced",
} as const;

export function PracticeWorkspace({
  layout: standaloneLayout,
  pageLayout,
  inlineGuidance: standaloneGuidance,
  locale,
  content,
  metadata,
  breadcrumbs,
  headerAction,
  children,
  submit,
  reset,
  artifact,
  feedback,
}: WorkspaceProps) {
  const embedded = pageLayout !== undefined;
  const layout = pageLayout?.layout ?? standaloneLayout;
  const inlineGuidance = pageLayout?.inlineGuidance ?? standaloneGuidance;
  const titleId = useId();
  const activityId = useId();
  const activityHeading = useRef<HTMLHeadingElement>(null);
  const activity = useRef<HTMLElement>(null);
  const feedbackRegion = useRef<HTMLDivElement>(null);
  const labels = practiceLabels[locale];
  const { presentation, contentLocale, isFallback } = content;
  const kind = feedback?.kind;
  const pending = kind === "pending";

  useEffect(() => {
    if (kind === "result" || kind === "error") feedbackRegion.current?.focus();
  }, [kind]);

  return (
    <section
      className="practice-workspace"
      data-layout={layout}
      data-inline-guidance={inlineGuidance || undefined}
      aria-labelledby={embedded ? "practice-workspace" : titleId}
      lang={locale}
    >
      {breadcrumbs}
      {!embedded && (
        <header className="practice-workspace-header">
          <div>
            <h2 id={titleId} lang={contentLocale}>
              {presentation.title}
            </h2>
            <p lang={contentLocale}>{presentation.description}</p>
          </div>
          {headerAction}
          {(metadata?.difficulty ||
            metadata?.estimatedMinutes !== undefined) && (
            <ul className="practice-meta">
              {metadata.difficulty && (
                <li className="tl-badge">
                  {t(difficultyKeys[metadata.difficulty], locale)}
                </li>
              )}
              {metadata.estimatedMinutes !== undefined && (
                <li className="tl-badge">
                  {metadata.estimatedMinutes} {t("learningMinutes", locale)}
                </li>
              )}
            </ul>
          )}
        </header>
      )}
      {!embedded && isFallback && (
        <p className="tl-alert tl-alert-info">{labels.fallback}</p>
      )}
      {!embedded && (
        <>
          {presentation.context && (
            <p lang={contentLocale}>{presentation.context}</p>
          )}
          {!!presentation.objectives.length && (
            <div>
              <h3>{labels.objectives}</h3>
              <ul lang={contentLocale}>
                {presentation.objectives.map((objective, index) => (
                  <li key={index}>{objective}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      <div className="practice-layout">
        {!inlineGuidance && (
          <PracticeTaskPanel
            content={presentation}
            contentLocale={contentLocale}
            locale={locale}
          />
        )}
        <section
          className="tl-card practice-activity"
          ref={activity}
          tabIndex={embedded ? -1 : undefined}
          aria-label={embedded ? labels.workspace : undefined}
          aria-labelledby={embedded ? undefined : activityId}
        >
          {!embedded && (
            <h3 id={activityId} ref={activityHeading} tabIndex={-1}>
              {labels.workspace}
            </h3>
          )}
          {Children.toArray(children).length > 0 ? (
            children
          ) : (
            <p className="tl-muted">{labels.unavailable}</p>
          )}
          {(submit || reset || artifact) && (
            <div className="tl-actions">
              {submit && (
                <button
                  className="tl-button"
                  type="button"
                  onClick={submit.request}
                  disabled={pending || submit.disabled}
                >
                  {submit.label ?? labels.submit}
                </button>
              )}
              {reset && (
                <button
                  className="tl-button secondary"
                  type="button"
                  onClick={() => {
                    reset.request();
                    (embedded ? activity : activityHeading).current?.focus();
                  }}
                  disabled={pending || reset.disabled}
                >
                  {t("reset", locale)}
                </button>
              )}
              {artifact && (
                <button
                  className="tl-button secondary"
                  type="button"
                  onClick={artifact.request}
                  disabled={pending || artifact.disabled}
                >
                  {artifact.label}
                </button>
              )}
            </div>
          )}
          {pending && (
            <p role="status" className="tl-alert tl-alert-info">
              {labels.pending}
            </p>
          )}
          {feedback?.kind === "error" && (
            <div
              role="alert"
              className="tl-alert tl-alert-error"
              tabIndex={-1}
              ref={feedbackRegion}
            >
              {feedback.message ?? labels.error}
            </div>
          )}
          {feedback?.kind === "result" && (
            <div
              role="status"
              className={
                "practice-result tl-alert " +
                (feedback.outcome.assessmentResult === "FAILED"
                  ? "tl-alert-warning"
                  : "tl-alert-info")
              }
              tabIndex={-1}
              ref={feedbackRegion}
            >
              <h4>{labels.result}</h4>
              <strong>{labels[feedback.outcome.assessmentResult]}</strong>
              <p>
                {feedback.outcome.completed
                  ? labels.completed
                  : labels.incomplete}
              </p>
              {feedback.detail}
            </div>
          )}
        </section>
      </div>
      {!embedded && presentation.references.length > 0 && (
        <section className="practice-references">
          <h3>{t("learningReferences", locale)}</h3>
          <ul>
            {presentation.references.map(
              ({ title, url, description, language }, index) => (
                <li key={url + ":" + index}>
                  <a href={url} hrefLang={language}>
                    {title}
                  </a>
                  {description && <p lang={contentLocale}>{description}</p>}
                </li>
              ),
            )}
          </ul>
        </section>
      )}
    </section>
  );
}
