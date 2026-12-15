import { useId, type ReactNode } from "react";
import type { Locale } from "../../i18n/locales.ts";
import { t } from "../../i18n/messages.ts";
import Select from "../../components/ui/Select.tsx";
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
  control = "native",
}: {
  selection: CatalogSelection | null;
  choices?: CatalogTaxonomy;
  choose: (key: CatalogFilterKey, value: string) => void;
  locale: Locale;
  scopeLabel?: string;
  lessonLabel?: string;
  anyLabel?: string;
  control?: "native" | "shared";
}) {
  const filters = selection?.ok ? selection.filters : undefined;
  const fields = [
    {
      key: "domain",
      label: t("catalogDomain", locale),
      value: filters?.domainId,
      disabled: !filters,
      items: choices?.domains,
    },
    {
      key: "module",
      label: t("catalogModule", locale),
      value: filters?.moduleId,
      disabled: !filters?.domainId,
      items: choices?.modules,
    },
    {
      key: "lesson",
      label: lessonLabel ?? t("learningArea", locale),
      value: filters?.lessonId,
      disabled: !filters?.moduleId,
      items: choices?.lessons,
    },
  ] as const;
  return (
    <fieldset className="catalog-filters" disabled={!filters}>
      <legend>{scopeLabel ?? t("catalogScope", locale)}</legend>
      {fields.map(({ key, label, value, disabled, items }) => {
        const options = [
          { value: "", label: anyLabel ?? t("catalogAny", locale) },
          ...(items?.map(({ id, label }) => ({ value: id, label })) ?? []),
        ];
        const onValue = (next: string) => choose(key, next);
        if (control === "shared")
          return (
            <Select
              key={key}
              label={label}
              disabled={disabled}
              value={filters ? (value ?? "") : undefined}
              options={filters ? options : []}
              onChange={onValue}
            />
          );
        return (
          <CatalogSelect
            key={key}
            label={label}
            value={value ?? ""}
            disabled={key === "domain" ? undefined : disabled}
            onValue={onValue}
          >
            {options.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </CatalogSelect>
        );
      })}
    </fieldset>
  );
}
