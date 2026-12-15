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
  lessonLabel,
  anyLabel,
}: {
  selection: CatalogSelection | null;
  choices?: CatalogTaxonomy;
  choose: (key: CatalogFilterKey, value: string) => void;
  locale: Locale;
  scopeLabel?: string;
  lessonLabel?: string;
  anyLabel?: string;
}) {
  const options = (
    items: readonly { id: string; label: string }[] | undefined,
  ) => [
    <option value="" key="__all">
      {anyLabel ?? t("catalogAny", locale)}
    </option>,
    ...(items?.map((item) => (
      <option key={item.id} value={item.id}>
        {item.label}
      </option>
    )) ?? []),
  ];
  return (
    <fieldset className="catalog-filters" disabled={!selection?.ok}>
      <legend>{scopeLabel ?? t("catalogScope", locale)}</legend>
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
        label={lessonLabel ?? t("learningArea", locale)}
        disabled={!selection?.ok || !selection.filters.moduleId}
        value={selection?.ok ? (selection.filters.lessonId ?? "") : ""}
        onValue={(value) => choose("lesson", value)}
      >
        {options(choices?.lessons)}
      </CatalogSelect>
    </fieldset>
  );
}
