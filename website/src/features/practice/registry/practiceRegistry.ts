import { isContentVisible } from "../../content/contentVisibility.ts";
import type { Locale } from "../../../i18n/locales.ts";
import {
  localizePractice,
  type PracticeDefinition,
} from "../core/practiceSchemas.ts";
import {
  validatePractices,
  type PracticeCurriculum,
  type PracticeSource,
} from "../core/validatePractices.ts";
import {
  createPracticeEngineRegistry,
  type PracticeEngineRegistration,
} from "./practiceEngineRegistry.ts";

type ScopedPractice = Readonly<{
  definition: Readonly<PracticeDefinition>;
  domainId: string;
}>;

function bySlug(a: ScopedPractice, b: ScopedPractice) {
  const left = a.definition.slug;
  const right = b.definition.slug;
  return left === right ? 0 : left < right ? -1 : 1;
}

function present(scoped: ScopedPractice, locale: Locale) {
  return { ...scoped, ...localizePractice(scoped.definition, locale) };
}

export function createPracticeRegistry<TLoaded>(
  sources: readonly PracticeSource[],
  curriculum: PracticeCurriculum,
  registrations: readonly PracticeEngineRegistration<TLoaded>[],
  includeDrafts = false,
) {
  const engines = createPracticeEngineRegistry(registrations);
  const definitions = validatePractices(sources, curriculum, engines.resolve);
  const published: ScopedPractice[] = [];

  for (const definition of definitions) {
    if (!isContentVisible(definition.status, includeDrafts)) continue;
    const module = curriculum.module.get(definition.moduleId);
    if (!module)
      throw new Error(
        "Missing validated practice module: " + definition.moduleId,
      );
    const domain = curriculum.domain.get(module.domainId);
    if (
      !domain ||
      !isContentVisible(domain.status, includeDrafts) ||
      !isContentVisible(module.status, includeDrafts) ||
      definition.lessonIds.some((id) => {
        const lesson = curriculum.lesson.get(id);
        return !lesson || !isContentVisible(lesson.status, includeDrafts);
      })
    )
      continue;
    published.push({ definition, domainId: module.domainId });
  }
  published.sort(bySlug);
  const byId = new Map(published.map((entry) => [entry.definition.id, entry]));
  const byRoute = new Map(
    published.map((entry) => [entry.definition.slug, entry]),
  );

  function resolveEntry(entry: ScopedPractice | undefined, locale: Locale) {
    return entry && present(entry, locale);
  }

  function lookup(select: (entry: ScopedPractice) => boolean, locale: Locale) {
    return published.filter(select).map((entry) => present(entry, locale));
  }

  return {
    authoredRoutes: definitions.map(({ id, slug, status }) => ({
      id,
      slug,
      status,
    })),
    listPublished: (locale: Locale = "vi") =>
      lookup(({ definition }) => definition.status === "published", locale),
    listVisible: (locale: Locale = "vi") =>
      published.map((entry) => present(entry, locale)),
    resolveById: (id: string, locale: Locale = "vi") =>
      resolveEntry(byId.get(id), locale),
    resolveBySlug: (slug: string, locale: Locale = "vi") =>
      resolveEntry(byRoute.get(slug), locale),
    listForDomain: (id: string, locale: Locale = "vi") =>
      lookup((entry) => entry.domainId === id, locale),
    listForModule: (id: string, locale: Locale = "vi") =>
      lookup(({ definition }) => definition.moduleId === id, locale),
    listForLesson: (id: string, locale: Locale = "vi") =>
      lookup(({ definition }) => definition.lessonIds.includes(id), locale),
    resolveEngine: (id: string) => {
      const definition = byId.get(id)?.definition;
      return (
        definition &&
        engines.resolve(definition.componentKey, definition.engineVersion)
      );
    },
  };
}
