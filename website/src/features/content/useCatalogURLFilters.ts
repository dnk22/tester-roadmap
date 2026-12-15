import { useEffect, useMemo, useState } from "react";
import type { Locale } from "../../i18n/locales.ts";
import type { FilterArea } from "./contentRoutes.ts";
import {
  catalogFilterHref,
  createCatalogFilterResolver,
  type CatalogFilterKey,
  type CatalogSelection,
  type CatalogTaxonomy,
} from "./catalogFilters.ts";

export function useCatalogURLFilters(
  taxonomy: CatalogTaxonomy,
  area: FilterArea,
  locale: Locale,
  apply: "immediate" | "explicit" = "immediate",
) {
  const resolver = useMemo(
    () => createCatalogFilterResolver(taxonomy),
    [taxonomy],
  );
  // Static output cannot know the browser query. Null means unread, not Global.
  const [selection, setSelection] = useState<CatalogSelection | null>(null);

  useEffect(() => {
    const hydrate = () => {
      const parsed = resolver.parse(
        new URLSearchParams(window.location.search),
      );
      if (parsed.ok && parsed.normalizes)
        setCatalogURL(area, parsed, locale, "replaceState");
      setSelection(parsed);
    };
    hydrate();
    window.addEventListener("popstate", hydrate);
    return () => window.removeEventListener("popstate", hydrate);
  }, [resolver, area, locale]);

  function select(next: CatalogSelection) {
    if (next.ok && apply === "immediate")
      setCatalogURL(area, next, locale, "pushState");
    setSelection(next);
  }

  return {
    selection,
    resolver,
    select,
    commit: () => {
      if (selection?.ok) setCatalogURL(area, selection, locale, "pushState");
    },
    choose: (key: CatalogFilterKey, value: string) => {
      if (selection?.ok) select(resolver.choose(selection, key, value));
    },
    clear: () => select(resolver.reset()),
  };
}

function setCatalogURL(
  area: FilterArea,
  selection: Extract<CatalogSelection, { ok: true }>,
  locale: Locale,
  method: "pushState" | "replaceState",
) {
  const exact = new URL(
    catalogFilterHref(area, selection, locale),
    window.location.origin,
  );
  exact.hash = window.location.hash;
  if (exact.href !== window.location.href)
    window.history[method](window.history.state, "", exact.href);
}
