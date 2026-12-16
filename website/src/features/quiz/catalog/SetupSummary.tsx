import { BusyButton } from "../../../components/ui/BusyButton.tsx";
import { FixedBottomActionBar } from "../../../components/ui/FixedBottomActionBar.tsx";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog.tsx";
import { useId, useState } from "react";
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
  refreshing?: boolean;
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
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="tl-button ghost"
        disabled={!!blocked}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {t("quizRetry", locale)}
      </button>
      <ConfirmDialog
        open={open}
        title={t("setupReplace", locale)}
        description={t("setupReplaceNote", locale)}
        cancel={t("setupCancel", locale)}
        confirm={t("quizRetry", locale)}
        disabled={!!blocked}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          onReplace(draft.attemptId);
        }}
      />
    </>
  );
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
  refreshing,
  failure,
  blocked,
  retry,
  onReplace,
}: Props) {
  const reason = useId();
  const label = (items: CatalogTaxonomy["domains"], id?: string) =>
    !selection?.ok
      ? "—"
      : id
        ? items.find((item) => item.id === id)?.label
        : t("catalogAll", locale);
  const filters = selection?.ok ? selection.filters : undefined;
  const disabled = !!opening || !!refreshing || (!draft && !!blocked);
  const action = draft ? "quizResumeAttempt" : "catalogStart";
  const rows: [MessageKey, string | number | undefined][] = [
    ["catalogDomain", label(taxonomy.domains, filters?.domainId)],
    ["catalogModule", label(taxonomy.modules, filters?.moduleId)],
    ["setupLesson", label(taxonomy.lessons, filters?.lessonId)],
    ["catalogMode", t(modeCopy[mode][0], locale)],
    ["questionTotal", total],
  ];
  return (
    <section data-toast-avoid-end="" className="qs-summary tl-card">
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
        {draft && !disabled && blocked && blocked !== "catalogLoading" && (
          <p>{t(blocked, locale)}</p>
        )}
      </div>
      {failure && <p role="alert">{t(failure, locale)}</p>}
      <FixedBottomActionBar className="qs-action">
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
          <BusyButton
            busy={opening || refreshing}
            className="tl-button tl-full"
            type="submit"
            disabled={disabled}
            aria-describedby={disabled ? reason : undefined}
          >
            {t(action, locale)}
            <SetupIcon name="arrow" />
          </BusyButton>
        </div>
        {disabled && blocked && (
          <p
            id={reason}
            role="status"
            className={
              opening ||
              blocked === "catalogLoading" ||
              blocked === "setupDraftLoading"
                ? "qs-busy-reason"
                : undefined
            }
          >
            {t(blocked, locale)}
          </p>
        )}
      </FixedBottomActionBar>
      {draft && (
        <ReplaceAttempt
          key={draft.attemptId}
          {...{ locale, blocked, onReplace, draft }}
        />
      )}
    </section>
  );
}
