import type { Locale } from "../../i18n/locales.ts";
import type { QuizScope } from "../quiz/core/quizSchemas.ts";
import type { createContentRegistry } from "./contentRegistry.ts";
import {
  filteredAreaPath,
  type ContentFilters,
  type FilterArea,
} from "./contentRoutes.ts";

type Choice = { id: string; label: string; description?: string };
export type CatalogTaxonomy = {
  domains: Choice[];
  modules: (Choice & { domainId: string })[];
  lessons: (Choice & { moduleId: string })[];
};
export type CatalogFilterKey = "domain" | "module" | "lesson";
const fields = [
  ["domain", "domainId"],
  ["module", "moduleId"],
  ["lesson", "lessonId"],
] as const;

type InvalidReason =
  "DUPLICATE_FILTER" | "UNKNOWN_FILTER" | "INCONSISTENT_FILTER";
export type CatalogSelection =
  | { ok: true; filters: ContentFilters; scope: QuizScope; normalizes: boolean }
  | { ok: false; reason: InvalidReason; key: CatalogFilterKey };

export function catalogTaxonomy(
  registry: Pick<
    ReturnType<typeof createContentRegistry>,
    "listDomains" | "listModules" | "listLessons"
  >,
  locale: Locale,
  options?: { markFallback: boolean },
): CatalogTaxonomy {
  const label = (entry: { title: string; locale: Locale }) =>
    options?.markFallback && entry.locale !== locale
      ? entry.title + " (VI)"
      : entry.title;
  const domains: CatalogTaxonomy["domains"] = [];
  const modules: CatalogTaxonomy["modules"] = [];
  const lessons: CatalogTaxonomy["lessons"] = [];
  for (const { entry: domain } of registry.listDomains(locale)) {
    domains.push({
      id: domain.id,
      label: label(domain),
      description: domain.description,
    });
    for (const { entry: module } of registry.listModules(domain.id, locale)) {
      modules.push({
        id: module.id,
        label: label(module),
        domainId: module.domainId,
      });
      for (const { entry: lesson } of registry.listLessons(module.id, locale))
        lessons.push({
          id: lesson.id,
          label: label(lesson),
          moduleId: lesson.moduleId,
        });
    }
  }
  return { domains, modules, lessons };
}

function invalid(
  reason: InvalidReason,
  key: CatalogFilterKey,
): CatalogSelection {
  return { ok: false, reason, key };
}

export type CatalogFilterLookup = {
  domain: (id: string) => { id: string } | undefined;
  module: (id: string) => { id: string; domainId: string } | undefined;
  lesson: (id: string) => { id: string; moduleId: string } | undefined;
};
export function resolveCatalogSelection(
  lookup: CatalogFilterLookup,
  input: ContentFilters,
): CatalogSelection {
  const domain =
    input.domainId === undefined ? undefined : lookup.domain(input.domainId);
  const module =
    input.moduleId === undefined ? undefined : lookup.module(input.moduleId);
  const lesson =
    input.lessonId === undefined ? undefined : lookup.lesson(input.lessonId);
  if (input.domainId !== undefined && !domain)
    return invalid("UNKNOWN_FILTER", "domain");
  if (input.moduleId !== undefined && !module)
    return invalid("UNKNOWN_FILTER", "module");
  if (input.lessonId !== undefined && !lesson)
    return invalid("UNKNOWN_FILTER", "lesson");
  if (lesson && module && lesson.moduleId !== module.id)
    return invalid("INCONSISTENT_FILTER", "lesson");
  const parentModule = module ?? (lesson && lookup.module(lesson.moduleId));
  if (lesson && !parentModule) return invalid("INCONSISTENT_FILTER", "lesson");
  if (parentModule && domain && parentModule.domainId !== domain.id)
    return invalid("INCONSISTENT_FILTER", "module");
  const parentDomain =
    domain ?? (parentModule && lookup.domain(parentModule.domainId));
  if (parentModule && !parentDomain)
    return invalid("INCONSISTENT_FILTER", "module");
  const filters: ContentFilters = {
    ...(parentDomain ? { domainId: parentDomain.id } : {}),
    ...(parentModule ? { moduleId: parentModule.id } : {}),
    ...(lesson ? { lessonId: lesson.id } : {}),
  };
  const scope: QuizScope = lesson
    ? { scopeType: "LESSON", scopeId: lesson.id }
    : parentModule
      ? { scopeType: "MODULE", scopeId: parentModule.id }
      : parentDomain
        ? { scopeType: "DOMAIN", scopeId: parentDomain.id }
        : { scopeType: "GLOBAL", scopeId: "global" };
  return {
    ok: true,
    filters,
    scope,
    normalizes:
      filters.domainId !== input.domainId ||
      filters.moduleId !== input.moduleId,
  };
}

export function createCatalogFilterResolver(taxonomy: CatalogTaxonomy) {
  const domains = new Map(taxonomy.domains.map((row) => [row.id, row]));
  const modules = new Map(taxonomy.modules.map((row) => [row.id, row]));
  const lessons = new Map(taxonomy.lessons.map((row) => [row.id, row]));

  const resolve = (input: ContentFilters) =>
    resolveCatalogSelection(
      {
        domain: (id) => domains.get(id),
        module: (id) => modules.get(id),
        lesson: (id) => lessons.get(id),
      },
      input,
    );

  function parse(params: URLSearchParams): CatalogSelection {
    const input: ContentFilters = {};
    for (const [key, field] of fields) {
      const values = params.getAll(key);
      if (values.length > 1) return invalid("DUPLICATE_FILTER", key);
      if (values[0] !== undefined) input[field] = values[0];
    }
    return resolve(input);
  }

  function choose(
    current: CatalogSelection,
    key: CatalogFilterKey,
    value: string,
  ): CatalogSelection {
    // Invalid address-bar selections never turn into broader requests. UI
    // offers a separate explicit reset, not an implicit fallback on render.
    if (!current.ok) return current;
    const { domainId, moduleId } = current.filters;
    const chosen = value === "" ? undefined : value;
    if (key === "domain") return resolve({ domainId: chosen });
    if (key === "module") return resolve({ domainId, moduleId: chosen });
    return resolve({ domainId, moduleId, lessonId: chosen });
  }

  function choices(selection: CatalogSelection) {
    return {
      domains: taxonomy.domains,
      modules: selection.ok
        ? taxonomy.modules.filter(
            (row) => row.domainId === selection.filters.domainId,
          )
        : [],
      lessons: selection.ok
        ? taxonomy.lessons.filter(
            (row) => row.moduleId === selection.filters.moduleId,
          )
        : [],
    };
  }
  return { parse, choose, choices, reset: () => resolve({}) };
}

export function catalogFilterHref(
  area: FilterArea,
  selection: Extract<CatalogSelection, { ok: true }>,
  locale: Locale,
) {
  return filteredAreaPath(area, selection.filters, locale);
}
