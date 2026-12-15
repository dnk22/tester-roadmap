import { useId, type ReactNode } from "react";
import type { Locale } from "../../i18n/locales.ts";
import { t } from "../../i18n/messages.ts";
import type {
  CatalogFilterKey,
  CatalogSelection,
  CatalogTaxonomy,
} from "./catalogFilters.ts";
import "./catalogFilters.css";

export function CatalogSelect({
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

export default function CatalogScopeFields({
  selection,
  choices,
  choose,
  locale,
  scopeLabel,
  reset,
  children,
}: {
  selection: CatalogSelection | null;
  choices?: CatalogTaxonomy;
  choose: (key: CatalogFilterKey, value: string) => void;
  locale: Locale;
  scopeLabel?: string;
  reset: () => void;
  children?: ReactNode;
}) {
  const headingId = useId();
  const options = (
    items: readonly { id: string; label: string }[] | undefined,
  ) => [
    <option value="" key="__all">
      {selection?.ok ? t("catalogAny", locale) : "—"}
    </option>,
    ...(items?.map((item) => (
      <option key={item.id} value={item.id}>
        {item.label}
      </option>
    )) ?? []),
  ];
  return (
    <div className="tl-card catalog-scope">
      <div className="catalog-scope-header">
        <h2 id={headingId}>{scopeLabel ?? t("catalogScope", locale)}</h2>
        <button
          type="button"
          className="tl-button ghost"
          onClick={reset}
          disabled={!selection}
        >
          {t("reset", locale)}
        </button>
      </div>
      <fieldset
        className="catalog-filters"
        aria-labelledby={headingId}
        disabled={!selection?.ok}
      >
        <CatalogSelect
          label={t("catalogDomain", locale)}
          value={selection?.ok ? (selection.filters.domainId ?? "") : ""}
          onValue={(value) => choose("domain", value)}
        >
          {options(choices?.domains)}
        </CatalogSelect>
        <CatalogSelect
          label={t("catalogModule", locale)}
          disabled={!selection?.ok || !selection.filters.domainId}
          value={selection?.ok ? (selection.filters.moduleId ?? "") : ""}
          onValue={(value) => choose("module", value)}
        >
          {options(choices?.modules)}
        </CatalogSelect>
        <CatalogSelect
          label={t("catalogLesson", locale)}
          disabled={!selection?.ok || !selection.filters.moduleId}
          value={selection?.ok ? (selection.filters.lessonId ?? "") : ""}
          onValue={(value) => choose("lesson", value)}
        >
          {options(choices?.lessons)}
        </CatalogSelect>
      </fieldset>
      {children}
    </div>
  );
}
