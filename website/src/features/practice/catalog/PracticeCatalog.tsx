import { useMemo, useRef } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import CatalogScopeFields from "../../content/CatalogScopeFields.tsx";
import {
  catalogFilterHref,
  type CatalogTaxonomy,
} from "../../content/catalogFilters.ts";
import { useCatalogURLFilters } from "../../content/useCatalogURLFilters.ts";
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
};

export default function PracticeCatalog({ cards, taxonomy, locale }: Props) {
  const { selection, resolver, select, choose, clear } = useCatalogURLFilters(
    taxonomy,
    "practice",
    locale,
  );
  const filtersSurface = useRef<HTMLDivElement>(null);
  const options = selection
    ? practiceOptions(
        resolver.choices(selection),
        cards,
        selection.ok ? selection : undefined,
      )
    : undefined;
  const topics = useMemo(
    () => groupPracticeCards(taxonomy, cards),
    [taxonomy, cards],
  );
  const matching = selection?.ok ? selectPracticeCards(cards, selection) : [];
  const groups = groupPracticeCards(taxonomy, matching);
  const showTopics =
    selection === null ||
    (selection.ok && selection.scope.scopeType === "GLOBAL");

  return (
    <div className="practice-catalog" lang={locale}>
      {showTopics && topics.length > 0 && (
        <ul
          className="practice-topic-list"
          aria-label={t("canonicalTopics", locale)}
        >
          {topics.map((topic) => {
            const target = resolver.choose(
              resolver.reset(),
              "domain",
              topic.id,
            );
            if (!target.ok) return null;
            const count = topic.modules.reduce(
              (total, { cards }) => total + cards.length,
              0,
            );
            return (
              <li className="tl-card" key={topic.id}>
                <h2>
                  <a
                    href={catalogFilterHref("practice", target, locale)}
                    onClick={(event) => {
                      if (
                        event.button !== 0 ||
                        event.metaKey ||
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.altKey
                      )
                        return;
                      event.preventDefault();
                      select(target);
                      filtersSurface.current?.focus();
                    }}
                  >
                    {topic.label}
                  </a>
                </h2>
                {topic.description && <p>{topic.description}</p>}
                <p>
                  {count} {t("practiceCatalogUnit", locale)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
      <div tabIndex={-1} ref={filtersSurface} data-practice-filter-surface>
        <CatalogScopeFields
          selection={selection}
          choices={options}
          choose={choose}
          locale={locale}
          scopeLabel={t("practiceCatalogScope", locale)}
        />
      </div>
      {selection &&
        (!selection.ok || selection.scope.scopeType !== "GLOBAL") && (
          <button className="tl-button outline" type="button" onClick={clear}>
            {t("catalogClear", locale)}
          </button>
        )}
      <div role="status" aria-live="polite">
        {selection?.ok === false ? (
          <p>{t("catalogInvalid", locale)}</p>
        ) : cards.length === 0 ? (
          <p>{t("practiceCatalogUnpublished", locale)}</p>
        ) : selection?.ok ? (
          matching.length === 0 ? (
            <p>{t("practiceCatalogEmpty", locale)}</p>
          ) : (
            <p>
              {t("practiceCatalogMatches", locale)}:{" "}
              <strong>{matching.length}</strong>
            </p>
          )
        ) : null}
      </div>
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={"practice-topic-" + group.id}>
          <h2 id={"practice-topic-" + group.id}>{group.label}</h2>
          {group.modules.map((module) => (
            <section
              key={module.id}
              aria-labelledby={"practice-module-" + module.id}
            >
              <h3 id={"practice-module-" + module.id}>{module.label}</h3>
              <ul className="practice-card-list">
                {module.cards.map((card) => (
                  <li
                    key={card.id}
                    className="tl-card"
                    lang={card.contentLocale}
                  >
                    <h4>
                      <a href={card.href}>{card.title}</a>
                    </h4>
                    <p>{card.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      ))}
    </div>
  );
}
