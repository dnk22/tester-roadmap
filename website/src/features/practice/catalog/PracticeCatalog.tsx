import type { ReactNode } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import CatalogScopeFields from "../../content/CatalogScopeFields.tsx";
import type { CatalogTaxonomy } from "../../content/catalogFilters.ts";
import { useCatalogURLFilters } from "../../content/useCatalogURLFilters.ts";
import { itemMetadata } from "../../learning/learningMetadata.ts";
import {
  groupPracticeCards,
  practiceOptions,
  selectPracticeCards,
  type PracticeCatalogCard,
} from "./practiceCatalog.ts";
import "./practiceCatalog.css";

type Props = {
  cards: readonly PracticeCatalogCard[];
  taxonomy: CatalogTaxonomy;
  locale: Locale;
  children: ReactNode;
};

function ExerciseCard({
  card,
  locale,
  icon,
}: {
  card: PracticeCatalogCard;
  locale: Locale;
  icon: ReactNode;
}) {
  const metadata = itemMetadata(card, locale);
  return (
    <li>
      <a className="tl-card practice-card" href={card.href}>
        <span className="practice-card-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="practice-card-title" lang={card.contentLocale}>
          {card.title}
        </span>
        <span className="tl-muted" lang={card.contentLocale}>
          {card.description}
        </span>
        {card.contentLocale !== locale && (
          <small className="tl-muted">
            {t("learningInVietnamese", locale)}
          </small>
        )}
        <span className="practice-card-footer">
          {metadata && <small className="tl-muted">{metadata}</small>}
          <span>
            {t("practiceCatalogOpen", locale)} <span aria-hidden="true">→</span>
          </span>
        </span>
      </a>
    </li>
  );
}

export default function PracticeCatalog({
  cards,
  taxonomy,
  locale,
  children,
}: Props) {
  const { draft, applied, resolver, choose, reset, apply } =
    useCatalogURLFilters(taxonomy, "practice", locale);
  const options = draft
    ? practiceOptions(
        resolver.choices(draft),
        cards,
        draft.ok ? draft : undefined,
      )
    : undefined;
  const matching = applied?.ok ? selectPracticeCards(cards, applied) : [];
  const groups = groupPracticeCards(taxonomy, matching);
  const message = !applied
    ? "practiceCatalogLoading"
    : !applied.ok
      ? "catalogInvalid"
      : !cards.length
        ? "practiceCatalogUnpublished"
        : !matching.length
          ? "practiceCatalogEmpty"
          : undefined;
  return (
    <div className="practice-catalog not-content" lang={locale}>
      {/* The URL owns restored scope; native history must not replay unsubmitted controls. */}
      <form
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault();
          apply();
        }}
      >
        <CatalogScopeFields
          selection={draft}
          choices={options}
          choose={choose}
          locale={locale}
          reset={reset}
          scopeLabel={t("practiceCatalogScope", locale)}
        >
          <button
            type="submit"
            className="tl-button primary"
            disabled={!draft?.ok}
          >
            {t("practiceCatalogApply", locale)}
          </button>
        </CatalogScopeFields>
      </form>
      <div className="practice-results">
        <div className="catalog-status" role="status" aria-live="polite">
          {applied?.ok && (
            <h2>
              {t("practiceCatalogMatches", locale)}{" "}
              <strong className="tl-badge tl-badge-accent">
                {matching.length}
              </strong>
            </h2>
          )}
          {message && <p className="tl-empty-state">{t(message, locale)}</p>}
        </div>
        {groups.map((group) => (
          <div key={group.id} className="practice-group">
            {groups.length > 1 && <h3>{group.label}</h3>}
            {group.modules.map((module) => {
              const Heading = groups.length > 1 ? "h4" : "h3";
              return (
                <div key={module.id} className="practice-group">
                  {(groups.length > 1 || group.modules.length > 1) && (
                    <Heading>{module.label}</Heading>
                  )}
                  <ul className="practice-card-list" role="list">
                    {module.cards.map((card) => (
                      <ExerciseCard
                        key={card.id}
                        card={card}
                        locale={locale}
                        icon={children}
                      />
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
