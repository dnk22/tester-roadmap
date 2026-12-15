import {
  workspaceHref,
  parseWorkspace,
  workspacePath,
} from "../features/quiz/integration/workspaceRoute.ts";
import type { Locale } from "./locales.ts";
import { withoutLocale } from "./routing.ts";
import {
  routedReturnPath,
  safeSectionHash,
  type ReturnRoutes,
} from "../features/auth/routedAuth.ts";
import {
  catalogFilterHref,
  createCatalogFilterResolver,
  type CatalogTaxonomy,
} from "../features/content/catalogFilters.ts";

export type LocaleSwitchContext = {
  headings: readonly string[];
  taxonomy?: CatalogTaxonomy;
  returns?: ReturnRoutes;
};

export function localeSwitchTarget(
  source: URL,
  knownTarget: string,
  locale: Locale,
  context: LocaleSwitchContext,
) {
  const target = new URL(knownTarget, source.origin);
  if (target.origin !== source.origin) return undefined;
  const sourceBase = withoutLocale(source.pathname);
  const targetBase = withoutLocale(target.pathname);
  if (sourceBase !== targetBase) return target;

  if (targetBase === workspacePath) {
    if (!context.taxonomy) return;
    const route = parseWorkspace(source.searchParams, context.taxonomy);
    if (!route) return;
    return new URL(
      workspaceHref(
        locale,
        route.selection.filters,
        route.intent.mode,
        route.intent.expectedAttemptId,
      ),
      source.origin,
    );
  }
  if (
    (targetBase === "/quizzes/" || targetBase === "/practice/") &&
    context.taxonomy
  ) {
    const selection = createCatalogFilterResolver(context.taxonomy).parse(
      source.searchParams,
    );
    if (!selection.ok) return undefined;
    target.search = new URL(
      catalogFilterHref(
        targetBase === "/quizzes/" ? "quizzes" : "practice",
        selection,
        locale,
      ),
      target.origin,
    ).search;
  } else if (
    (targetBase === "/login/" || targetBase === "/register/") &&
    context.returns
  ) {
    if (source.searchParams.has("returnTo"))
      target.searchParams.set(
        "returnTo",
        routedReturnPath(
          source.searchParams.get("returnTo"),
          locale,
          context.returns,
        ),
      );
  }
  const hash = safeSectionHash(source.hash);
  if (hash && context.headings.includes(decodeURIComponent(hash.slice(1))))
    target.hash = hash;
  return target;
}
