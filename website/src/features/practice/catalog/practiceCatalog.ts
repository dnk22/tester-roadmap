import type { Locale } from "../../../i18n/locales.ts";
import { localeFromPath, pathForLocale } from "../../../i18n/routing.ts";
import { t } from "../../../i18n/messages.ts";
import type {
  CanonicalNavigationEntry,
  CanonicalSite,
} from "../../content/canonicalSite.ts";
import {
  normalizeStaticPath,
  verifyRouteOwners,
} from "../../content/canonicalSite.ts";
import type {
  CatalogSelection,
  CatalogTaxonomy,
} from "../../content/catalogFilters.ts";
import {
  areaPath,
  filteredAreaPath,
  practicePath,
  retiredContentPaths,
} from "../../content/contentRoutes.ts";
import { createPracticeRegistry } from "../registry/practiceRegistry.ts";
import type { PracticeEngineRegistration } from "../registry/practiceEngineRegistry.ts";
import type { PracticeSource } from "../core/validatePractices.ts";

export type PracticeDetailView = NonNullable<
  ReturnType<ReturnType<typeof buildPracticeCatalog>["detail"]>
>;
export type PracticeCatalogCard = {
  id: string;
  href: string;
  domainId: string;
  moduleId: string;
  lessonIds: readonly string[];
  difficulty?: "beginner" | "intermediate" | "advanced";
  estimatedMinutes?: number;
  title: string;
  description: string;
  contentLocale: Locale;
};

export function buildPracticeCatalog<T>(input: {
  site: Pick<CanonicalSite, "registry" | "curriculum" | "resolveLearningHref">;
  sources: readonly PracticeSource[];
  registrations: readonly PracticeEngineRegistration<T>[];
  otherRoutes?: Iterable<{ path: string; owner: string }>;
  legacyRoutes?: Iterable<{ path: string; owner: string }>;
  includeDrafts?: boolean;
}) {
  const practices = createPracticeRegistry(
    input.sources,
    input.site.curriculum,
    input.registrations,
    input.includeDrafts,
  );
  const otherRoutes = [...(input.otherRoutes ?? [])];
  verifyRouteOwners([
    ...otherRoutes,
    ...(input.legacyRoutes ?? []),
    ...retiredContentPaths
      .filter((path) => path.startsWith("/practice/"))
      .flatMap((path) =>
        (["vi", "en"] as const).map((locale) => ({
          path: pathForLocale(path, locale),
          owner: "Retired Practice route",
        })),
      ),
    ...practices.authoredRoutes.flatMap(({ id, slug }) =>
      (["vi", "en"] as const).map((locale) => ({
        path: practicePath(slug, locale),
        owner: "Practice " + id,
      })),
    ),
  ]);
  // Practice detail paths are reserved for registered definitions. Generic
  // docs or static pages may not create an apparently eligible orphan.
  for (const { path, owner } of otherRoutes) {
    const canonical = normalizeStaticPath(path);
    if (
      (canonical.startsWith("/practice/") && canonical !== "/practice/") ||
      (canonical.startsWith("/en/practice/") && canonical !== "/en/practice/")
    )
      throw new Error(
        "Unexpected route in Practice namespace: " +
          canonical +
          " (" +
          owner +
          ").",
      );
  }
  const routes = practices.listVisible().map(({ definition }) => ({
    id: definition.id,
    slug: definition.slug,
    path: practicePath(definition.slug),
  }));
  const emitted = new Map(routes.map(({ id, path }) => [id, path]));
  const englishRoutes = routes.map((route) => ({
    ...route,
    path: pathForLocale(route.path, "en"),
  }));
  function card(
    {
      definition,
      domainId,
      presentation,
      contentLocale,
    }: ReturnType<typeof practices.listVisible>[number],
    locale: Locale,
  ): PracticeCatalogCard {
    return {
      id: definition.id,
      href: practicePath(definition.slug, locale),
      domainId,
      moduleId: definition.moduleId,
      lessonIds: [...definition.lessonIds],
      difficulty: definition.difficulty,
      estimatedMinutes: definition.estimatedMinutes,
      title: presentation.title,
      description: presentation.description,
      contentLocale,
    };
  }

  function cards(locale: Locale): PracticeCatalogCard[] {
    return practices.listVisible(locale).map((entry) => card(entry, locale));
  }

  function relatedToLesson(
    lessonId: string,
    locale: Locale,
  ): PracticeCatalogCard[] {
    // Both locales emit only this exact set of published Practice IDs.
    return practices.listForLesson(lessonId, locale).flatMap((entry) => {
      const path = emitted.get(entry.definition.id);
      return path
        ? [{ ...card(entry, locale), href: pathForLocale(path, locale) }]
        : [];
    });
  }

  function detail(id: string, locale: Locale = "vi") {
    const found = practices.resolveById(id, locale);
    if (!found) return undefined;
    const { definition, presentation, contentLocale, isFallback } = found;
    const module = input.site.registry.resolveModule(
      definition.moduleId,
      locale,
    );
    const domain =
      module &&
      input.site.registry.resolveDomain(module.entry.domainId, locale);
    if (!module || !domain)
      throw new Error("Missing published Practice ancestry: " + id);
    const related = definition.lessonIds.map((lessonId) => {
      const requested = input.site.registry.resolveLesson(lessonId, locale);
      const requestedHref =
        requested && input.site.resolveLearningHref(requested.href);
      const lesson = requestedHref
        ? requested
        : input.site.registry.resolveLesson(lessonId, "vi");
      const href = lesson && input.site.resolveLearningHref(lesson.href);
      if (!lesson || !href)
        throw new Error(
          "Practice " + id + " has no emitted related lesson: " + lessonId,
        );
      return {
        id: lessonId,
        href,
        title: lesson.entry.title,
        locale: lesson.contentLocale,
      };
    });
    const domainId = domain.entry.id;
    const moduleId = module.entry.id;
    return {
      id,
      layout: practices.resolveEngine(id)?.presentation ?? {
        layout: "standard" as const,
      },
      breadcrumb: {
        locale,
        areaHref: areaPath("practice", locale),
        breadcrumbs: [
          {
            title: domain.entry.title,
            locale: domain.contentLocale,
            href: filteredAreaPath("practice", { domainId }, locale),
          },
          {
            title: module.entry.title,
            locale: module.contentLocale,
            href: filteredAreaPath("practice", { domainId, moduleId }, locale),
          },
        ],
        content: {
          entry: { kind: "practice" as const, title: presentation.title },
          contentLocale,
        },
      },
      presentation,
      contentLocale,
      isFallback,
      related,
      difficulty: definition.difficulty,
      estimatedMinutes: definition.estimatedMinutes,
      moduleTitle: module.entry.title,
      moduleLocale: module.contentLocale,
      domainTitle: domain.entry.title,
      domainLocale: domain.contentLocale,
      assessmentMethod: definition.assessmentMethod,
    };
  }
  function workspace(id: string, locale: Locale) {
    const found = practices.resolveById(id, locale);
    if (!found) return undefined;
    const { definition, presentation, contentLocale, isFallback } = found;
    const {
      version,
      componentKey,
      engineVersion,
      type,
      assessmentMethod,
      config,
      status,
      difficulty,
      estimatedMinutes,
    } = definition;
    return {
      definition: {
        id,
        version,
        componentKey,
        engineVersion,
        type,
        assessmentMethod,
        config,
        status,
      },
      content: { presentation, contentLocale, isFallback },
      metadata: { difficulty, estimatedMinutes },
    };
  }
  return { routes, englishRoutes, cards, detail, relatedToLesson, workspace };
}

export function selectPracticeCards(
  cards: readonly PracticeCatalogCard[],
  selection: CatalogSelection,
) {
  if (!selection.ok) return [];
  const { domainId, moduleId, lessonId } = selection.filters;
  return cards.filter(
    (card) =>
      (domainId === undefined || domainId === card.domainId) &&
      (moduleId === undefined || moduleId === card.moduleId) &&
      (lessonId === undefined || card.lessonIds.includes(lessonId)),
  );
}

export function practiceOptions(
  taxonomy: CatalogTaxonomy,
  cards: readonly PracticeCatalogCard[],
  selection?: Extract<CatalogSelection, { ok: true }>,
): CatalogTaxonomy {
  const domains = new Set(cards.map(({ domainId }) => domainId));
  const modules = new Set(cards.map(({ moduleId }) => moduleId));
  const lessons = new Set(cards.flatMap(({ lessonIds }) => lessonIds));
  const selected = selection?.filters;
  if (selected?.domainId) domains.add(selected.domainId);
  if (selected?.moduleId) modules.add(selected.moduleId);
  if (selected?.lessonId) lessons.add(selected.lessonId);
  return {
    domains: taxonomy.domains.filter(({ id }) => domains.has(id)),
    modules: taxonomy.modules.filter(({ id }) => modules.has(id)),
    lessons: taxonomy.lessons.filter(({ id }) => lessons.has(id)),
  };
}

export function groupPracticeCards(
  taxonomy: CatalogTaxonomy,
  cards: readonly PracticeCatalogCard[],
) {
  const byModule = new Map<string, PracticeCatalogCard[]>();
  for (const card of cards) {
    const group = byModule.get(card.moduleId);
    if (group) group.push(card);
    else byModule.set(card.moduleId, [card]);
  }
  const byDomain = new Map<
    string,
    Array<{ id: string; label: string; cards: PracticeCatalogCard[] }>
  >();
  for (const { id, label, domainId } of taxonomy.modules) {
    const eligible = byModule.get(id);
    if (!eligible?.length) continue;
    const group = byDomain.get(domainId) ?? [];
    group.push({ id, label, cards: eligible });
    byDomain.set(domainId, group);
  }
  return taxonomy.domains.flatMap(({ id, label, description }) => {
    const modules = byDomain.get(id);
    return modules ? [{ id, label, description, modules }] : [];
  });
}

export function practiceSidebar(
  taxonomy: CatalogTaxonomy,
  cards: readonly PracticeCatalogCard[],
  currentPath: string,
): CanonicalNavigationEntry[] {
  const locale = localeFromPath(currentPath);
  const overview = pathForLocale("/practice/", locale);
  return [
    {
      type: "link",
      label: t("overview", locale),
      href: overview,
      current: currentPath === overview,
    },
    ...groupPracticeCards(taxonomy, cards).map(
      ({ label, modules }): CanonicalNavigationEntry => ({
        type: "group",
        label,
        expanded: modules.some(({ cards }) =>
          cards.some(({ href }) => href === currentPath),
        ),
        entries: modules.map((module) => ({
          type: "group",
          label: module.label,
          expanded: module.cards.some(({ href }) => href === currentPath),
          entries: module.cards.map(({ title, href }) => ({
            type: "link",
            label: title,
            href,
            current: href === currentPath,
          })),
        })),
      }),
    ),
  ];
}
