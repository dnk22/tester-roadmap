import type { Locale } from "./locales.ts";

export const englishShellPages = [
  { kind: "home", path: "/" },
  { kind: "quizzes", path: "/quizzes/" },
  { kind: "practice", path: "/practice/" },
  { kind: "progress", path: "/progress/" },
  { kind: "login", path: "/login/" },
  { kind: "register", path: "/register/" },
  { kind: "404", path: "/404/" },
] as const;

export const localizedShellPaths = [
  ...englishShellPages.map(({ path }) => path),
  "/learn/", // This path is owned by Starlight's translated Overview doc.
];

export function localeFromPath(path: string): Locale {
  return path === "/en" || path.startsWith("/en/") ? "en" : "vi";
}

export function withoutLocale(path: string) {
  if (path === "/en") return "/";
  return path.startsWith("/en/") ? path.slice(3) : path;
}

/** Supply a verified local route path, not an arbitrary URL or a filter. */
export function pathForLocale(path: string, locale: Locale) {
  const base = withoutLocale(path);
  return locale === "en" ? "/en" + base : base;
}

export function usesRoutedLocale(path: string, canonicalArea?: string) {
  return (
    !!canonicalArea ||
    localeFromPath(path) === "en" ||
    localizedShellPaths.some((entry) => entry === path) ||
    path === "/404.html"
  );
}

export type LocaleDocument = {
  contentLocale: Locale;
  canonicalPath: string;
  alternates: Partial<Record<Locale, string>>;
  fallback: boolean;
};

export function localeDocumentFor(
  path: string,
  actual: Locale,
  hasEnglish: boolean,
): LocaleDocument {
  const locale = localeFromPath(path);
  const fallback = locale === "en" && actual === "vi";
  return {
    contentLocale: actual,
    canonicalPath: fallback
      ? pathForLocale(path, "vi")
      : path === "/404/"
        ? "/404.html"
        : path,
    alternates:
      !fallback && hasEnglish
        ? { vi: pathForLocale(path, "vi"), en: pathForLocale(path, "en") }
        : {},
    fallback,
  };
}
