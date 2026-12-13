import {
  getLocale,
  LOCALE_CHANGED,
  LOCALE_KEY,
  normalizeLocale,
  pinnedLocale,
  type Locale,
} from "./locales.ts";
import { messages, t, type MessageKey } from "./messages.ts";

export function currentLocale(): Locale {
  return typeof document === "undefined"
    ? "vi"
    : (pinnedLocale() ??
        normalizeLocale(
          document.documentElement.dataset.uiLocale ?? getLocale(),
        ));
}

export function translate(key: MessageKey) {
  return t(key, currentLocale());
}

function isKey(value: string | undefined): value is MessageKey {
  return value !== undefined && Object.hasOwn(messages, value);
}

export function applyLocale(locale: Locale) {
  if (pinnedLocale()) return;
  document.documentElement.dataset.uiLocale = locale;
  for (const node of document.querySelectorAll<HTMLElement>("[data-ui-text]")) {
    if (!isKey(node.dataset.uiText)) continue;
    node.textContent = t(node.dataset.uiText, locale);
    node.lang = locale;
  }
  for (const [data, attribute] of [
    ["uiAria", "aria-label"],
    ["uiPlaceholder", "placeholder"],
    ["uiTitle", "title"],
  ] as const) {
    const selector =
      data === "uiAria"
        ? "[data-ui-aria]"
        : data === "uiPlaceholder"
          ? "[data-ui-placeholder]"
          : "[data-ui-title]";
    for (const node of document.querySelectorAll<HTMLElement>(selector)) {
      const key = node.dataset[data];
      if (isKey(key)) node.setAttribute(attribute, t(key, locale));
    }
  }
  // Narrow adapter for Starlight's generated search trigger and sidebar labels.
  // Never translate article text or question content by matching arbitrary DOM text.
  const searchButton = document.querySelector(
    "site-search button[data-open-modal]",
  );
  const searchLabel = searchButton?.querySelector("span");
  if (searchLabel) searchLabel.textContent = t("search", locale);
  searchButton?.setAttribute("aria-label", t("search", locale));
  for (const node of document.querySelectorAll<HTMLElement>(
    "#starlight__sidebar:not([data-canonical-sidebar]) :is(a, summary, .sl-badge)",
  )) {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const value = text.textContent?.trim();
      if (!value) continue;
      for (const key of [
        "overview",
        "learn",
        "review",
        "practice",
        "demoGroup",
        "planned",
        "phaseOverview",
      ] as const) {
        const vi = t(key, "vi"),
          en = t(key, "en");
        if (
          value === vi ||
          value === en ||
          (key === "overview" && /^(Tổng quan|Overview) · /.test(value))
        ) {
          text.textContent =
            value === vi || value === en
              ? t(key, locale)
              : value
                  .replace(/^(Tổng quan|Overview)/, t(key, locale))
                  .replace(
                    /(Học tập|Learn|Ôn tập|Review|Luyện tập|Practice)$/,
                    (match) => {
                      const section = (
                        ["learn", "review", "practice"] as const
                      ).find(
                        (id) => t(id, "vi") === match || t(id, "en") === match,
                      );
                      return section ? t(section, locale) : match;
                    },
                  );
          break;
        }
      }
    }
  }
  for (const notice of document.querySelectorAll<HTMLElement>(
    "[data-locale-fallback]",
  ))
    notice.hidden = locale !== "en";
}

export function initializeLocale() {
  const route = pinnedLocale();
  if (route) {
    document.documentElement.dataset.uiLocale = route;
    return;
  }
  applyLocale(getLocale());
  window.addEventListener(LOCALE_CHANGED, (event) => {
    applyLocale(normalizeLocale((event as CustomEvent<Locale>).detail));
  });
  window.addEventListener("storage", (event) => {
    if (event.key === LOCALE_KEY || event.key === null) {
      const locale = getLocale();
      document.documentElement.dataset.uiLocale = locale;
      window.dispatchEvent(new CustomEvent(LOCALE_CHANGED, { detail: locale }));
    }
  });
}
