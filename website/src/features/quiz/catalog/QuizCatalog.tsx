import { useEffect, useMemo, useState } from "react";
import { type CatalogTaxonomy } from "../../content/catalogFilters.ts";
import CatalogScopeFields from "../../content/CatalogScopeFields.tsx";
import { useCatalogURLFilters } from "../../content/useCatalogURLFilters.ts";
import type { QuizMode } from "../../data-core/dataContracts.ts";
import type { TargetDataResult } from "../../data-core/sync/errorsV2.ts";
import type { Locale } from "../../../i18n/locales.ts";
import { t, type MessageKey } from "../../../i18n/messages.ts";
import type { QuizScope } from "../core/quizSchemas.ts";
import { catalogCountChoices, type CatalogCount } from "./catalogOptions.ts";
import type { CatalogReading, ReadQuizCatalog } from "./catalogReader.ts";
import { SetupOptions } from "./SetupOptions.tsx";
import { SetupSummary } from "./SetupSummary.tsx";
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
export type SavedDraft = {
  attemptId: string;
  count: number;
  answered: number;
  pending: boolean;
};
type AttemptControls = {
  saved(
    intent: QuizCatalogResume,
  ): Promise<TargetDataResult<SavedDraft | null>>;
  resume(intent: QuizCatalogResume): void;
  initialMode?: QuizMode;
};

type Props = {
  taxonomy: CatalogTaxonomy;
  locale: Locale;
  attempts?: AttemptControls;
  workspaceEntry?: boolean;
  opening?: boolean;
  initializing?: boolean;
  failure?: MessageKey;
  dismissFailure?: () => void;
} & (
  | { reader?: undefined; ownerEpoch?: undefined; onStart?: undefined }
  | {
      reader: ReadQuizCatalog;
      ownerEpoch: string;
      onStart?: (request: QuizCatalogStart) => void;
    }
);

export default function QuizCatalog({
  taxonomy,
  locale,
  reader,
  onStart,
  ownerEpoch,
  attempts,
  opening,
  initializing,
  failure,
  dismissFailure,
  workspaceEntry,
}: Props) {
  const { selection, resolver, commit, choose, clear } = useCatalogURLFilters(
    taxonomy,
    "quizzes",
    locale,
    "explicit",
    workspaceEntry,
  );
  const [mode, setMode] = useState<QuizMode>(attempts?.initialMode ?? "RANDOM");
  const [preferredCount, setPreferredCount] = useState<CatalogCount>();
  const [epoch, setEpoch] = useState(0);

  useEffect(() => {
    if (!reader || opening) return;
    const refresh = () => setEpoch((value) => value + 1);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
    };
  }, [reader, opening]);

  // Displayed facts are reusable only across refreshes of this exact view.
  const context = useMemo(
    () => ({ reader, attempts, selection, mode, ownerEpoch, locale }),
    [reader, attempts, selection, mode, ownerEpoch, locale],
  );
  const intent = useMemo(
    () =>
      selection?.ok && reader
        ? { reader, scope: selection.scope, mode, context }
        : null,
    [context, epoch, failure],
  );
  const [accepted, setAccepted] = useState<{
    intent: NonNullable<typeof intent>;
    result: TargetDataResult<CatalogReading>;
    eligible?: number;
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
        (!Number.isSafeInteger(result.value.eligible) ||
          result.value.eligible < 0 ||
          result.value.mode !== intent.mode ||
          result.value.scope.scopeType !== intent.scope.scopeType ||
          result.value.scope.scopeId !== intent.scope.scopeId)
      )
        result = { ok: false, reason: "CONTENT_VERSION_MISMATCH" };
      setAccepted((previous) => ({
        intent,
        result,
        eligible: result.ok
          ? result.value.eligible
          : (result.reason === "NETWORK_ERROR" ||
                result.reason === "RATE_LIMITED") &&
              previous?.intent.context === context
            ? previous.eligible
            : undefined,
      }));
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
    [context, epoch, failure],
  );
  const [saved, setSaved] = useState<{
    context: typeof context;
    intent: QuizCatalogResume;
    result: TargetDataResult<SavedDraft | null>;
  }>();
  useEffect(() => {
    if (!attempts || !resumeIntent) return;
    let current = true;
    void attempts
      .saved(resumeIntent)
      .then((result) => {
        if (current) setSaved({ context, intent: resumeIntent, result });
      })
      .catch(() => {
        if (current)
          setSaved({
            context,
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

  const data = accepted?.intent === intent ? accepted?.result : undefined;
  const availability = data?.ok ? data.value : undefined;
  // A refresh can keep the last paint for the same owner/scope. Only the
  // exact intent above is ever used for Start/Resume or preference changes.
  const displayedEligible =
    accepted?.intent.context === context ? accepted.eligible : undefined;
  const displayedDraft =
    currentDraft ??
    (!draftStatus && saved?.context === context && saved.result.ok
      ? saved.result.value
      : undefined);
  const counts = catalogCountChoices(displayedEligible, mode, preferredCount);
  // Loading is not a new reading. Commit a fallback only when confirmed,
  // so increasing the scope later cannot resurrect a discarded choice.
  useEffect(() => {
    if (availability) setPreferredCount(counts.selected);
  }, [availability, counts.selected]);
  const choices = selection ? resolver.choices(selection) : undefined;
  const invalid = selection?.ok === false;
  const stateMessage: MessageKey | undefined = invalid
    ? "catalogInvalid"
    : initializing
      ? "catalogLoading"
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

  const blocked = opening
    ? "setupOpening"
    : (stateMessage ??
      (attempts && !draftStatus
        ? "setupDraftLoading"
        : draftStatus?.ok === false
          ? "setupDraftError"
          : currentDraft?.pending
            ? "setupPending"
            : !onStart || !counts.total
              ? "catalogUnavailable"
              : undefined));

  function start(replaceAttemptId?: string) {
    if (
      blocked ||
      !onStart ||
      !availability ||
      !counts.selected ||
      !counts.total ||
      !selection?.ok ||
      currentDraft?.attemptId !== replaceAttemptId
    )
      return;
    commit();
    onStart({
      purpose: "CUSTOM_QUIZ",
      scope: selection.scope,
      mode,
      count: counts.selected,
      revision: availability.revision,
      ...(replaceAttemptId ? { replaceAttemptId } : {}),
    });
  }
  function primary() {
    if (opening) return;
    if (currentDraft && attempts && resumeIntent) {
      commit();
      attempts.resume({
        ...resumeIntent,
        expectedAttemptId: currentDraft.attemptId,
      });
    } else start();
  }
  return (
    <div
      data-action-region=""
      className="quiz-catalog not-content"
      lang={locale}
    >
      <header>
        <h1 id="_top">{t("setupTitle", locale)}</h1>
        <p>{t("setupIntro", locale)}</p>
      </header>
      <form
        className="catalog-form"
        autoComplete="off"
        aria-busy={opening}
        onSubmit={(event) => {
          event.preventDefault();
          primary();
        }}
      >
        <div className="qs-config" inert={opening || initializing || undefined}>
          <section className="tl-card">
            <div className="qs-heading">
              <h2>
                <span aria-hidden="true">1</span>
                {t("catalogScope", locale)}
              </h2>
              <button
                type="button"
                className="tl-button ghost"
                disabled={!selection}
                onClick={() => {
                  dismissFailure?.();
                  clear();
                }}
              >
                {t("reset", locale)}
              </button>
            </div>
            <CatalogScopeFields
              {...{ selection, choices, locale }}
              control="shared"
              choose={(key, value) => {
                dismissFailure?.();
                choose(key, value);
              }}
              lessonLabel={t("setupLesson", locale)}
              anyLabel={t("catalogAll", locale)}
            />
          </section>
          <SetupOptions
            locale={locale}
            mode={mode}
            onMode={(next) => {
              dismissFailure?.();
              setMode(next);
            }}
            disabled={!selection?.ok || !!initializing}
            countsDisabled={!availability}
            counts={counts}
            onCount={(next) => {
              dismissFailure?.();
              setPreferredCount(next);
            }}
          />
        </div>
        <SetupSummary
          {...{ locale, selection, taxonomy, mode, opening, blocked }}
          refreshing={!!displayedDraft && !currentDraft}
          failure={
            failure === "quizNeedsConnection" || failure === "quizRateLimited"
              ? undefined
              : failure
          }
          total={counts.total}
          eligible={displayedEligible}
          draft={displayedDraft ?? undefined}
          retry={
            !reader && !initializing
              ? () => location.reload()
              : data?.ok === false || draftStatus?.ok === false
                ? () => setEpoch((value) => value + 1)
                : undefined
          }
          onReplace={start}
        />
      </form>
    </div>
  );
}
