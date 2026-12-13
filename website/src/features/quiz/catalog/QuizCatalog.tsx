import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import {
  catalogFilterHref,
  createCatalogFilterResolver,
  type CatalogFilterKey,
  type CatalogSelection,
  type CatalogTaxonomy,
} from "../../content/catalogFilters.ts";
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
};

type Props = {
  taxonomy: CatalogTaxonomy;
  locale: Locale;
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

function setCatalogURL(
  selection: Extract<CatalogSelection, { ok: true }>,
  locale: Locale,
  method: "pushState" | "replaceState",
) {
  const exact = new URL(
    catalogFilterHref("quizzes", selection, locale),
    window.location.origin,
  );
  exact.hash = window.location.hash;
  if (exact.href !== window.location.href)
    window.history[method](window.history.state, "", exact.href);
}

function CatalogSelect({
  label,
  value,
  disabled,
  onValue,
  children,
}: {
  label: string;
  value: string | number;
  disabled?: boolean;
  onValue: (value: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="catalog-select">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onValue(event.currentTarget.value)}
      >
        {children}
      </select>
    </div>
  );
}

export default function QuizCatalog({
  taxonomy,
  locale,
  reader,
  onStart,
  ownerEpoch,
}: Props) {
  const resolver = useMemo(
    () => createCatalogFilterResolver(taxonomy),
    [taxonomy],
  );
  const [selection, setSelection] = useState<CatalogSelection | null>(null);
  const [mode, setMode] = useState<QuizMode>("RANDOM");
  const [preferredCount, setPreferredCount] = useState<CatalogCount>(10);
  const [epoch, setEpoch] = useState(0);
  const count = mode === "ALL" ? "ALL" : preferredCount;

  useEffect(() => {
    const readURL = () => {
      const result = resolver.parse(
        new URLSearchParams(window.location.search),
      );
      if (result.ok && result.normalizes)
        setCatalogURL(result, locale, "replaceState");
      setSelection(result);
    };
    readURL();
    window.addEventListener("popstate", readURL);
    return () => window.removeEventListener("popstate", readURL);
  }, [resolver, locale]);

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

  const data = accepted?.intent === intent ? accepted?.result : undefined;
  const availability = data?.ok ? data.value : undefined;
  const required =
    availability && catalogAttemptCount(availability.eligible, count, mode);
  const choices = selection ? resolver.choices(selection) : null;
  const invalid = selection?.ok === false;
  const showTopics =
    selection === null ||
    (selection.ok && selection.scope.scopeType === "GLOBAL");

  function select(next: CatalogSelection) {
    if (!next.ok) {
      setSelection(next);
      return;
    }
    setCatalogURL(next, locale, "pushState");
    setSelection(next);
  }
  function choose(key: CatalogFilterKey, value: string) {
    if (selection?.ok) select(resolver.choose(selection, key, value));
  }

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
          });
        }}
      >
        <fieldset className="catalog-filters" disabled={!selection?.ok}>
          <legend>{t("catalogScope", locale)}</legend>
          <CatalogSelect
            label={t("catalogDomain", locale)}
            value={selection?.ok ? (selection.filters.domainId ?? "") : ""}
            onValue={(value) => choose("domain", value)}
          >
            <option value="">{t("catalogAny", locale)}</option>
            {choices?.domains.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </CatalogSelect>
          <CatalogSelect
            label={t("catalogModule", locale)}
            disabled={!selection?.ok || !selection.filters.domainId}
            value={selection?.ok ? (selection.filters.moduleId ?? "") : ""}
            onValue={(value) => choose("module", value)}
          >
            <option value="">{t("catalogAny", locale)}</option>
            {choices?.modules.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </CatalogSelect>
          <CatalogSelect
            label={t("learningArea", locale)}
            disabled={!selection?.ok || !selection.filters.moduleId}
            value={selection?.ok ? (selection.filters.lessonId ?? "") : ""}
            onValue={(value) => choose("lesson", value)}
          >
            <option value="">{t("catalogAny", locale)}</option>
            {choices?.lessons.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </CatalogSelect>
        </fieldset>
        {selection &&
          (!selection.ok || selection.scope.scopeType !== "GLOBAL") && (
            <button
              type="button"
              className="tl-button outline"
              onClick={() => select(resolver.reset())}
            >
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
        <button
          type="submit"
          className="tl-button primary"
          disabled={!onStart || !required}
        >
          {t("catalogStart", locale)}
        </button>
      </form>
    </div>
  );
}
