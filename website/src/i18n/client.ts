import { pinnedLocale, type Locale } from "./locales.ts";
import { t, type MessageKey } from "./messages.ts";
import { localeFromPath } from "./routing.ts";

export function currentLocale(): Locale {
  return typeof document === "undefined"
    ? "vi"
    : (pinnedLocale() ?? localeFromPath(location.pathname));
}

export function translate(key: MessageKey) {
  return t(key, currentLocale());
}

export function initializeLocale() {
  document.documentElement.dataset.uiLocale = currentLocale();
}
