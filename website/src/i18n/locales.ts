export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_KEY = "testerlab.locale";
export const LOCALE_CHANGED = "testerlab:locale-changed";

export function normalizeLocale(value: unknown): Locale {
  return value === "en" ? "en" : "vi";
}

export function getLocale(): Locale {
  try {
    return normalizeLocale(localStorage.getItem(LOCALE_KEY));
  } catch {
    return "vi";
  }
}

export function rememberLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // The current document can still change language without persistence.
  }
}

export function pinnedLocale(): Locale | undefined {
  if (typeof document === "undefined") return undefined;
  const value = document.querySelector<HTMLElement>("[data-routed-locale]")
    ?.dataset.routedLocale;
  return value === "en" || value === "vi" ? value : undefined;
}

/** The legacy Demo shells still permit in-place translation until cutover. */
export function setLocale(locale: Locale) {
  rememberLocale(locale);
  if (pinnedLocale()) return;
  document.documentElement.dataset.uiLocale = locale;
  window.dispatchEvent(new CustomEvent(LOCALE_CHANGED, { detail: locale }));
}
