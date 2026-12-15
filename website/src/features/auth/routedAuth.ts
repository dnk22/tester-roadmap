import {
  workspaceHref,
  parseWorkspace,
  workspacePath,
} from "../quiz/integration/workspaceRoute.ts";
import type { Locale } from "../../i18n/locales.ts";
import { pathForLocale, withoutLocale } from "../../i18n/routing.ts";
import type { CatalogTaxonomy } from "../content/catalogFilters.ts";
import {
  catalogFilterHref,
  createCatalogFilterResolver,
} from "../content/catalogFilters.ts";
import { safeReturnPath } from "./authInput.ts";

export type ReturnRoutes = {
  paths: readonly string[];
  taxonomy: CatalogTaxonomy;
  headings: Readonly<Record<string, readonly string[]>>;
};

export function safeSectionHash(value: string) {
  if (!value || value.length > 180) return "";
  try {
    return /^#[\p{L}\p{N}\p{M}_:.-]+$/u.test(decodeURIComponent(value))
      ? value
      : "";
  } catch {
    return "";
  }
}

export function routedReturnPath(
  input: string | null,
  locale: Locale,
  available: ReturnRoutes,
) {
  const fallback = pathForLocale("/", locale);
  const eligible = safeReturnPath(input, fallback);
  const source = new URL(eligible, "https://testerlab.invalid");
  const withoutSlash = source.pathname.endsWith("/")
    ? source.pathname
    : source.pathname + "/";
  const path = pathForLocale(withoutSlash, locale);
  if (!available.paths.includes(path)) return fallback;
  const candidate = safeSectionHash(source.hash);
  const hash =
    candidate &&
    available.headings[path]?.includes(decodeURIComponent(candidate.slice(1)))
      ? candidate
      : "";
  const area = withoutLocale(path);
  if (area === workspacePath) {
    const route = parseWorkspace(source.searchParams, available.taxonomy);
    return route
      ? workspaceHref(
          locale,
          route.selection.filters,
          route.intent.mode,
          route.intent.expectedAttemptId,
        )
      : fallback;
  }
  if (area === "/quizzes/" || area === "/practice/") {
    const selection = createCatalogFilterResolver(available.taxonomy).parse(
      source.searchParams,
    );
    if (!selection.ok) return fallback;
    return (
      catalogFilterHref(
        area === "/quizzes/" ? "quizzes" : "practice",
        selection,
        locale,
      ) + hash
    );
  }
  return path + hash;
}
