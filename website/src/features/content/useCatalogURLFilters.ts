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
) {
  const resolver = useMemo(
    () => createCatalogFilterResolver(taxonomy),
    [taxonomy],
  );
  // Static output cannot know the browser query. Null means unread, not Global.
  const [draft, setDraft] = useState<CatalogSelection | null>(null);
  const [applied, setApplied] = useState<CatalogSelection | null>(null);

  useEffect(() => {
    const hydrate = () => {
      const parsed = resolver.parse(
        new URLSearchParams(window.location.search),
      );
      if (parsed.ok && parsed.normalizes)
        setCatalogURL(area, parsed, locale, "replaceState");
      setDraft(parsed);
      setApplied(parsed);
    };
    hydrate();
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) hydrate();
    };
    window.addEventListener("popstate", hydrate);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("popstate", hydrate);
      window.removeEventListener("pageshow", restore);
    };
  }, [resolver, area, locale]);

  function apply(next = draft) {
    if (!next?.ok) return;
    setCatalogURL(area, next, locale, "pushState");
    setApplied(next);
  }

  return {
    draft,
    applied,
    resolver,
    apply: () => apply(),
    choose: (key: CatalogFilterKey, value: string) => {
      setDraft((current) => current && resolver.choose(current, key, value));
    },
    reset: () => {
      const global = resolver.reset();
      setDraft(global);
      // Quiz scope is committed only by an explicit Start or Resume.
      if (area === "practice") apply(global);
    },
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
