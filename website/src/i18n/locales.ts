export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_KEY = "testerlab.locale";

export function normalizeLocale(value: unknown): Locale {
  return value === "en" ? "en" : "vi";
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
