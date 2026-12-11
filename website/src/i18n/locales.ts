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

export function setLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // The current document can still change language without persistence.
  }
  document.documentElement.dataset.uiLocale = locale;
  window.dispatchEvent(new CustomEvent(LOCALE_CHANGED, { detail: locale }));
}
