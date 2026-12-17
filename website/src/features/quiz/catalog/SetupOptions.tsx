import type { Locale } from "../../../i18n/locales.ts";
import { t, type MessageKey } from "../../../i18n/messages.ts";
import type { QuizMode } from "../../data-core/dataContracts.ts";
import {
  catalogModes,
  type CatalogCount,
  type catalogCountChoices,
} from "./catalogOptions.ts";

export const modeCopy: Record<QuizMode, [MessageKey, MessageKey]> = {
  RANDOM: ["catalogRandom", "setupRandom"],
  ALL: ["catalogAll", "setupAll"],
  UNANSWERED: ["catalogUnanswered", "setupUnanswered"],
  INCORRECT: ["catalogIncorrect", "setupIncorrect"],
  BOOKMARKED: ["catalogBookmarked", "setupBookmarked"],
};

export function SetupIcon({ name }: { name: QuizMode | "arrow" | "summary" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
      <use href={"#qs-" + name} />
    </svg>
  );
}

type Props = {
  locale: Locale;
  mode: QuizMode;
  onMode: (mode: QuizMode) => void;
  disabled: boolean;
  countsDisabled: boolean;
  counts: ReturnType<typeof catalogCountChoices>;
  onCount: (count: CatalogCount) => void;
};

export function SetupOptions({
  locale,
  mode,
  onMode,
  disabled,
  countsDisabled,
  counts,
  onCount,
}: Props) {
  return (
    <section className="tl-card">
      <h2>
        <span aria-hidden="true">2</span>
        {t("setupOptions", locale)}
      </h2>
      <fieldset className="qs-modes" disabled={disabled}>
        <legend>{t("catalogMode", locale)}</legend>
        {catalogModes.map((value) => (
          <label key={value}>
            <span className="qs-icon">
              <SetupIcon name={value} />
            </span>
            <span>
              <strong>{t(modeCopy[value][0], locale)}</strong>
              <small>{t(modeCopy[value][1], locale)}</small>
            </span>
            <input
              type="radio"
              name="mode"
              value={value}
              checked={mode === value}
              onChange={() => onMode(value)}
            />
          </label>
        ))}
      </fieldset>
      {counts.marks.length > 0 && (
        <fieldset className="qs-counts" disabled={countsDisabled}>
          <legend>{t("questionTotal", locale)}</legend>
          {counts.marks.map((mark) => (
            <label key={mark}>
              <input
                type="radio"
                name="count"
                value={mark}
                checked={counts.selected === mark}
                onChange={() => onCount(mark)}
              />
              {mark === "ALL" ? t("catalogAll", locale) : mark}
            </label>
          ))}
        </fieldset>
      )}
    </section>
  );
}
