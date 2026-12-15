import { useId, useLayoutEffect, useRef } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t, type MessageKey } from "../../../i18n/messages.ts";
import type {
  CatalogSelection,
  CatalogTaxonomy,
} from "../../content/catalogFilters.ts";
import type { QuizMode } from "../../data-core/dataContracts.ts";
import { MAX_QUIZ_QUESTIONS } from "../core/quizSchemas.ts";
import type { SavedDraft } from "./QuizCatalog.tsx";
import { modeCopy, SetupIcon } from "./SetupOptions.tsx";

type Props = {
  locale: Locale;
  taxonomy: CatalogTaxonomy;
  selection: CatalogSelection | null;
  mode: QuizMode;
  total?: number;
  eligible?: number;
  draft?: SavedDraft;
  blocked?: MessageKey;
  opening?: boolean;
  failure?: MessageKey;
  retry?: () => void;
  onReplace: (id: string) => void;
};

function ReplaceAttempt({
  locale,
  blocked,
  onReplace,
  draft,
}: Pick<Props, "locale" | "blocked" | "onReplace"> & { draft: SavedDraft }) {
  const modal = useRef<HTMLDialogElement>(null);
  const title = useId();
  return (
    <>
      <button
        type="button"
        className="tl-button ghost"
        disabled={!!blocked}
        aria-haspopup="dialog"
        onClick={() => modal.current?.showModal()}
      >
        {t("quizRetry", locale)}
      </button>
      <dialog
        ref={modal}
        aria-labelledby={title}
        aria-describedby={title + "-note"}
      >
        <h2 id={title}>{t("setupReplace", locale)}</h2>
        <p id={title + "-note"}>{t("setupReplaceNote", locale)}</p>
        <div className="tl-actions">
          <button
            type="button"
            className="tl-button secondary"
            onClick={() => modal.current?.close()}
          >
            {t("setupCancel", locale)}
          </button>
          <button
            type="button"
            className="tl-button"
            disabled={!!blocked}
            onClick={() => {
              if (!modal.current?.open || blocked) return;
              modal.current.close();
              onReplace(draft.attemptId);
            }}
          >
            {t("quizRetry", locale)}
          </button>
        </div>
      </dialog>
    </>
  );
}

// A single action changes positioning with the setup container, not the
// device width. Reserve its measured size including wrapping and safe area.
function useActionClearance() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const root = document.documentElement;
    const viewport = window.visualViewport;
    function measure() {
      if (!bar) return;
      const fixed = getComputedStyle(bar).position === "fixed";
      const inset =
        fixed && viewport && viewport.scale === 1
          ? Math.max(
              0,
              window.innerHeight - viewport.height - viewport.offsetTop,
            )
          : 0;
      bar.style.bottom = inset + "px";
      root.style.setProperty(
        "--qs-clearance",
        (fixed ? bar.getBoundingClientRect().height + inset : 0) + "px",
      );
      const active = document.activeElement;
      if (
        fixed &&
        active instanceof HTMLElement &&
        active.closest(".catalog-form") &&
        !bar.contains(active) &&
        !active.closest("dialog") &&
        active.getBoundingClientRect().bottom > bar.getBoundingClientRect().top
      )
        active.scrollIntoView({ block: "nearest" });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(bar, { box: "border-box" });
    measure();
    window.addEventListener("resize", measure);
    viewport?.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      viewport?.removeEventListener("resize", measure);
      root.style.removeProperty("--qs-clearance");
    };
  }, []);
  return ref;
}

export function SetupSummary({
  locale,
  taxonomy,
  selection,
  mode,
  total,
  eligible,
  draft,
  opening,
  failure,
  blocked,
  retry,
  onReplace,
}: Props) {
  const bar = useActionClearance();
  const reason = useId();
  const label = (items: CatalogTaxonomy["domains"], id?: string) =>
    !selection?.ok
      ? "—"
      : id
        ? items.find((item) => item.id === id)?.label
        : t("catalogAll", locale);
  const filters = selection?.ok ? selection.filters : undefined;
  const disabled = !!opening || (!draft && !!blocked);
  const action = draft ? "quizResumeAttempt" : "catalogStart";
  const rows: [MessageKey, string | number | undefined][] = [
    ["catalogDomain", label(taxonomy.domains, filters?.domainId)],
    ["catalogModule", label(taxonomy.modules, filters?.moduleId)],
    ["setupLesson", label(taxonomy.lessons, filters?.lessonId)],
    ["catalogMode", t(modeCopy[mode][0], locale)],
    ["questionTotal", total],
  ];
  return (
    <section className="qs-summary tl-card">
      <h2>
        {t("setupSummary", locale)}
        <SetupIcon name="summary" />
      </h2>
      <dl>
        {rows.map(([key, value]) => (
          <div key={key}>
            <dt>{t(key, locale)}</dt>
            <dd>{value ?? "—"}</dd>
          </div>
        ))}
      </dl>
      <div role="status">
        <p className="qs-eligible">
          {t("catalogEligible", locale)} <strong>{eligible ?? "—"}</strong>
        </p>
        {eligible !== undefined &&
          eligible > MAX_QUIZ_QUESTIONS &&
          total === MAX_QUIZ_QUESTIONS && (
            <p>{t("catalogBoundedAll", locale)}</p>
          )}
        {draft && (
          <p className="qs-saved">
            <strong>{t("setupSaved", locale)}</strong>
            <br />
            {t("answered", locale)}: {draft.answered}/{draft.count}
          </p>
        )}
        {failure && <p role="alert">{t(failure, locale)}</p>}
        {retry && (
          <button
            type="button"
            className="tl-button secondary"
            disabled={opening}
            onClick={retry}
          >
            {t("catalogRefresh", locale)}
          </button>
        )}
        {draft && !opening && blocked && <p>{t(blocked, locale)}</p>}
      </div>
      <div className="qs-action" ref={bar}>
        <div className="qs-mobile-count">
          <strong>
            {draft ? draft.count : (total ?? "—")} {t("questionsUnit", locale)}
          </strong>
          <span>
            {t("setupAvailable", locale)}: {eligible ?? "—"}
          </span>
        </div>
        <div
          className="qs-trigger"
          tabIndex={disabled ? 0 : undefined}
          role={disabled ? "group" : undefined}
          aria-label={disabled ? t(action, locale) : undefined}
          aria-describedby={disabled ? reason : undefined}
        >
          <button
            className="tl-button tl-full"
            type="submit"
            disabled={disabled}
            aria-describedby={disabled ? reason : undefined}
          >
            {t(action, locale)}
            <SetupIcon name="arrow" />
          </button>
        </div>
        {disabled && blocked && (
          <p id={reason} role="status">
            {t(blocked, locale)}
          </p>
        )}
      </div>
      {draft && (
        <ReplaceAttempt
          key={draft.attemptId}
          {...{ locale, blocked, onReplace, draft }}
        />
      )}
    </section>
  );
}
