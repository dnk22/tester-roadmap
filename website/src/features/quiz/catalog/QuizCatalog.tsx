import { useEffect, useMemo, useState } from "react";
import {
  catalogFilterHref,
  type CatalogTaxonomy,
} from "../../content/catalogFilters.ts";
import CatalogScopeFields, {
  CatalogSelect,
} from "../../content/CatalogScopeFields.tsx";
import { useCatalogURLFilters } from "../../content/useCatalogURLFilters.ts";
import type { QuizMode } from "../../data-core/dataContracts.ts";
import type { TargetDataResult } from "../../data-core/sync/errorsV2.ts";
import type { Locale } from "../../../i18n/locales.ts";
import { t, type MessageKey } from "../../../i18n/messages.ts";
import type { QuizScope } from "../core/quizSchemas.ts";
import {
  catalogAttemptCount,
  catalogCounts,
  catalogModes,
  type CatalogCount,
} from "./catalogOptions.ts";
import type { CatalogReading, ReadQuizCatalog } from "./catalogReader.ts";
import "./quizCatalog.css";

export type QuizCatalogStart = {
  purpose: "CUSTOM_QUIZ";
  scope: QuizScope;
  mode: QuizMode;
  count: CatalogCount;
  revision: string;
  replaceAttemptId?: string;
};

export type QuizCatalogResume = Pick<
  QuizCatalogStart,
  "purpose" | "scope" | "mode"
> & {
  resumeOnly: true;
  expectedAttemptId?: string;
};
type SavedDraft = { attemptId: string; count: number };
type AttemptControls = {
  saved(
    intent: QuizCatalogResume,
  ): Promise<TargetDataResult<SavedDraft | null>>;
  resume(intent: QuizCatalogResume): void;
  replacement?: { mode: QuizMode; attemptId?: string };
};

type Props = {
  taxonomy: CatalogTaxonomy;
  locale: Locale;
  attempts?: AttemptControls;
} & (
  | { reader?: undefined; ownerEpoch?: undefined; onStart?: undefined }
  | {
      reader: ReadQuizCatalog;
      ownerEpoch: string;
      onStart?: (request: QuizCatalogStart) => void;
    }
);

const modeLabels: Record<QuizMode, MessageKey> = {
  RANDOM: "catalogRandom",
  ALL: "catalogAll",
  UNANSWERED: "catalogUnanswered",
  INCORRECT: "catalogIncorrect",
  BOOKMARKED: "catalogBookmarked",
};

export default function QuizCatalog({
  taxonomy,
  locale,
  reader,
  onStart,
  ownerEpoch,
  attempts,
}: Props) {
  const { selection, resolver, select, choose, clear } = useCatalogURLFilters(
    taxonomy,
    "quizzes",
    locale,
  );
  const [mode, setMode] = useState<QuizMode>(
    attempts?.replacement?.mode ?? "RANDOM",
  );
  const [preferredCount, setPreferredCount] = useState<CatalogCount>(10);
  const [epoch, setEpoch] = useState(0);
  const count = mode === "ALL" ? "ALL" : preferredCount;

  useEffect(() => {
    if (!reader) return;
    const refresh = () => setEpoch((value) => value + 1);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [reader]);

  const intent = useMemo(
    () =>
      selection?.ok && reader
        ? { reader, scope: selection.scope, mode, ownerEpoch, epoch }
        : null,
    [selection, reader, mode, ownerEpoch, epoch],
  );
  const [accepted, setAccepted] = useState<{
    intent: NonNullable<typeof intent>;
    result: TargetDataResult<CatalogReading>;
  } | null>(null);

  useEffect(() => {
    if (!intent) return;
    const controller = new AbortController();
    void (async () => {
      let result: TargetDataResult<CatalogReading>;
      try {
        result = await intent.reader(
          intent.scope,
          intent.mode,
          controller.signal,
        );
      } catch {
        result = { ok: false, reason: "NETWORK_ERROR" };
      }
      if (controller.signal.aborted) return;
      if (
        result.ok &&
        (result.value.mode !== intent.mode ||
          result.value.scope.scopeType !== intent.scope.scopeType ||
          result.value.scope.scopeId !== intent.scope.scopeId)
      )
        result = { ok: false, reason: "CONTENT_VERSION_MISMATCH" };
      setAccepted({ intent, result });
    })();
    return () => controller.abort();
  }, [intent]);

  const resumeIntent = useMemo(
    () =>
      selection?.ok && attempts
        ? ({
            purpose: "CUSTOM_QUIZ",
            resumeOnly: true,
            scope: selection.scope,
            mode,
          } as const)
        : undefined,
    [selection, attempts, mode, ownerEpoch, epoch],
  );
  const [saved, setSaved] = useState<{
    intent: QuizCatalogResume;
    result: TargetDataResult<SavedDraft | null>;
  }>();
  useEffect(() => {
    if (!attempts || !resumeIntent) return;
    let current = true;
    void attempts
      .saved(resumeIntent)
      .then((result) => {
        if (current) setSaved({ intent: resumeIntent, result });
      })
      .catch(() => {
        if (current)
          setSaved({
            intent: resumeIntent,
            result: { ok: false, reason: "INTERNAL_ERROR" },
          });
      });
    return () => {
      current = false;
    };
  }, [attempts, resumeIntent]);
  const draftStatus =
    saved?.intent === resumeIntent ? saved?.result : undefined;
  const currentDraft = draftStatus?.ok ? draftStatus.value : undefined;
  const replace =
    currentDraft && attempts?.replacement?.attemptId === currentDraft.attemptId;
  const canStartNew =
    !attempts || (draftStatus?.ok && (!currentDraft || replace));

  const data = accepted?.intent === intent ? accepted?.result : undefined;
  const availability = data?.ok ? data.value : undefined;
  const required =
    availability && catalogAttemptCount(availability.eligible, count, mode);
  const choices = selection ? resolver.choices(selection) : undefined;
  const invalid = selection?.ok === false;
  const showTopics =
    selection === null ||
    (selection.ok && selection.scope.scopeType === "GLOBAL");

  const stateMessage: MessageKey | undefined = invalid
    ? "catalogInvalid"
    : !reader
      ? "canonicalQuizUnavailable"
      : !selection || (intent && !data)
        ? "catalogLoading"
        : data?.ok === false
          ? data.reason === "CONTENT_VERSION_MISMATCH"
            ? "catalogStale"
            : data.reason === "CONTENT_NOT_READY"
              ? "catalogContentNotReady"
              : "catalogUnavailable"
          : availability?.eligible === 0
            ? "catalogEmpty"
            : undefined;

  return (
    <div className="quiz-catalog" lang={locale}>
      {showTopics && taxonomy.domains.length > 0 && (
        <ul
          className="catalog-topics"
          aria-label={t("canonicalTopics", locale)}
        >
          {taxonomy.domains.map((topic) => {
            const target = resolver.choose(
              resolver.reset(),
              "domain",
              topic.id,
            );
            if (!target.ok) return null;
            const total = availability?.topicCounts.get(topic.id);
            return (
              <li className="tl-card" key={topic.id}>
                <h2>
                  <a
                    href={catalogFilterHref("quizzes", target, locale)}
                    onClick={(event) => {
                      if (
                        event.button !== 0 ||
                        event.metaKey ||
                        event.altKey ||
                        event.ctrlKey ||
                        event.shiftKey
                      )
                        return;
                      event.preventDefault();
                      select(target);
                    }}
                  >
                    {topic.label}
                  </a>
                </h2>
                {topic.description && <p>{topic.description}</p>}
                {total !== undefined && (
                  <p>
                    {total} {t("questionsUnit", locale)}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <form
        className="catalog-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (
            !onStart ||
            !canStartNew ||
            !availability ||
            required === undefined ||
            !selection?.ok ||
            !intent
          )
            return;
          onStart({
            purpose: "CUSTOM_QUIZ",
            scope: selection.scope,
            mode,
            count,
            revision: availability.revision,
            ...(replace ? { replaceAttemptId: currentDraft.attemptId } : {}),
          });
        }}
      >
        <CatalogScopeFields {...{ selection, choices, choose, locale }} />
        {selection &&
          (!selection.ok || selection.scope.scopeType !== "GLOBAL") && (
            <button type="button" className="tl-button outline" onClick={clear}>
              {t("catalogClear", locale)}
            </button>
          )}
        <div className="catalog-filters">
          <CatalogSelect
            label={t("catalogMode", locale)}
            disabled={!selection?.ok}
            value={mode}
            onValue={(next) => {
              const current = catalogModes.find((value) => value === next);
              if (current) setMode(current);
            }}
          >
            {catalogModes.map((value) => (
              <option key={value} value={value}>
                {t(modeLabels[value], locale)}
              </option>
            ))}
          </CatalogSelect>
          <CatalogSelect
            label={t("questionTotal", locale)}
            disabled={!selection?.ok || mode === "ALL"}
            value={count}
            onValue={(next) => {
              const current = catalogCounts.find(
                (value) => String(value) === next,
              );
              if (current !== undefined) setPreferredCount(current);
            }}
          >
            {catalogCounts.map((value) => (
              <option
                key={value}
                value={value}
                disabled={
                  value !== "ALL" &&
                  availability !== undefined &&
                  value > availability.eligible
                }
              >
                {value === "ALL" ? t("catalogAll", locale) : value}
              </option>
            ))}
          </CatalogSelect>
        </div>
        <div role="status" aria-live="polite">
          {stateMessage && <p>{t(stateMessage, locale)}</p>}
          {availability && (
            <p>
              {t("catalogEligible", locale)}:{" "}
              <strong>{availability.eligible}</strong>
            </p>
          )}
          {availability &&
            availability.eligible > 0 &&
            required === undefined && <p>{t("catalogCountTooHigh", locale)}</p>}
          {count === "ALL" && <p>{t("catalogBoundedAll", locale)}</p>}
        </div>
        {data?.ok === false && (
          <button
            type="button"
            className="tl-button secondary"
            onClick={() => setEpoch((value) => value + 1)}
          >
            {t("catalogRefresh", locale)}
          </button>
        )}
        {attempts && resumeIntent && currentDraft && !replace && (
          <button
            type="button"
            className="tl-button secondary"
            onClick={() =>
              attempts.resume({
                ...resumeIntent,
                expectedAttemptId: currentDraft.attemptId,
              })
            }
          >
            {t("quizResumeAttempt", locale)} ({currentDraft.count}{" "}
            {t("questionsUnit", locale)})
          </button>
        )}
        <button
          type="submit"
          className="tl-button primary"
          disabled={!onStart || !required || !canStartNew}
        >
          {t("catalogStart", locale)}
        </button>
      </form>
    </div>
  );
}
