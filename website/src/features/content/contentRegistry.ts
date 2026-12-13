import type { Locale } from "../../i18n/locales.ts";
import type {
  ContentMetadata,
  DomainMetadata,
  LessonMetadata,
  ModuleMetadata,
} from "./contentSchemas.ts";
import {
  chapterQuizPath,
  filteredAreaPath,
  learningPath,
  type ContentFilters,
  type FilterArea,
} from "./contentRoutes.ts";
import {
  validateContent,
  type ContentEntry,
  type ContentSource,
} from "./validateContent.ts";

type LocalizedEntry<T extends ContentMetadata> = {
  entry: Readonly<ContentEntry<T>>;
  requestedLocale: Locale;
  contentLocale: Locale;
  isFallback: boolean;
  href: string;
};

function localize<T extends ContentMetadata>(
  vi: ContentEntry<T>,
  en: ContentEntry<T> | undefined,
  requestedLocale: Locale,
  href: string,
): LocalizedEntry<T> {
  const translation = requestedLocale === "en" ? en : undefined;
  const applicable =
    translation?.kind !== "lesson" ||
    translation.translatedFromVersion === translation.version;
  const entry = (applicable ? translation : undefined) ?? vi;
  return {
    entry,
    requestedLocale,
    contentLocale: entry.locale,
    isFallback: entry.locale !== requestedLocale,
    href,
  };
}

function indexChildren<T extends ContentMetadata>(
  items: Iterable<ContentEntry<T>>,
  parentOf: (item: T) => string,
) {
  const index = new Map<string, ContentEntry<T>[]>();
  for (const item of items) {
    if (item.status !== "published") continue;
    const parent = parentOf(item);
    const siblings = index.get(parent);
    if (siblings) siblings.push(item);
    else index.set(parent, [item]);
  }
  for (const siblings of index.values())
    siblings.sort((a, b) => a.order - b.order);
  return index;
}

function published<T extends ContentMetadata>(entry?: ContentEntry<T>) {
  return entry?.status === "published" ? entry : undefined;
}

function defined<T>(result: T | undefined): result is T {
  return result !== undefined;
}

export function createContentRegistry(sources: readonly ContentSource[]) {
  return createContentRegistryFromValidated(validateContent(sources));
}

export function createContentRegistryFromValidated({
  canonical: vi,
  english: en,
}: ReturnType<typeof validateContent>) {
  const domains = [...vi.domain.values()]
    .filter((domain) => domain.status === "published")
    .sort((a, b) => a.order - b.order);
  const modules = indexChildren<ModuleMetadata>(
    vi.module.values(),
    (m) => m.domainId,
  );
  const lessons = indexChildren<LessonMetadata>(
    vi.lesson.values(),
    (l) => l.moduleId,
  );

  function resolveDomain(id: string, locale: Locale = "vi") {
    const domain = published(vi.domain.get(id));
    return domain
      ? localize<DomainMetadata>(
          domain,
          en.domain.get(id),
          locale,
          learningPath(locale, domain.slug),
        )
      : undefined;
  }

  function resolveModule(id: string, locale: Locale = "vi") {
    const module = published(vi.module.get(id));
    const domain = module && published(vi.domain.get(module.domainId));
    return module && domain
      ? localize<ModuleMetadata>(
          module,
          en.module.get(id),
          locale,
          learningPath(locale, domain.slug, module.slug),
        )
      : undefined;
  }

  function resolveLesson(id: string, locale: Locale = "vi") {
    const lesson = published(vi.lesson.get(id));
    const module = lesson && published(vi.module.get(lesson.moduleId));
    const domain = module && published(vi.domain.get(module.domainId));
    return lesson && module && domain
      ? localize<LessonMetadata>(
          lesson,
          en.lesson.get(id),
          locale,
          learningPath(locale, domain.slug, module.slug, lesson.slug),
        )
      : undefined;
  }

  function listDomains(locale: Locale = "vi") {
    return domains.map(({ id }) => resolveDomain(id, locale)).filter(defined);
  }

  function listModules(domainId: string, locale: Locale = "vi") {
    if (!published(vi.domain.get(domainId))) return [];
    return (modules.get(domainId) ?? [])
      .map(({ id }) => resolveModule(id, locale))
      .filter(defined);
  }

  function listLessons(moduleId: string, locale: Locale = "vi") {
    if (!resolveModule(moduleId)) return [];
    return (lessons.get(moduleId) ?? [])
      .map(({ id }) => resolveLesson(id, locale))
      .filter(defined);
  }

  function quizPath(moduleId: string, locale: Locale = "vi") {
    const module = published(vi.module.get(moduleId));
    const domain = module && published(vi.domain.get(module.domainId));
    return module && domain
      ? chapterQuizPath(locale, domain.slug, module.slug)
      : undefined;
  }

  function lessonNavigation(lessonId: string, locale: Locale = "vi") {
    const lesson = resolveLesson(lessonId, locale);
    if (!lesson) return undefined;
    const moduleId = lesson.entry.moduleId;
    const siblings = listLessons(moduleId, locale);
    const index = siblings.findIndex(({ entry }) => entry.id === lessonId);
    const previous = siblings[index - 1];
    const following = siblings[index + 1];
    const quiz = quizPath(moduleId, locale);
    return {
      previous: previous ? { kind: "lesson" as const, lesson: previous } : null,
      next: following
        ? { kind: "lesson" as const, lesson: following }
        : quiz
          ? { kind: "chapter-quiz" as const, moduleId, href: quiz }
          : null,
    };
  }

  function filterPath(
    area: FilterArea,
    filters: ContentFilters = {},
    locale: Locale = "vi",
  ) {
    const { domainId, moduleId, lessonId } = filters;
    if (area === "practice" && lessonId !== undefined) return undefined;
    const lesson = lessonId === undefined ? undefined : resolveLesson(lessonId);
    if (
      lessonId !== undefined &&
      (!lesson ||
        (moduleId !== undefined && lesson.entry.moduleId !== moduleId))
    )
      return undefined;
    const resolvedModuleId = lesson?.entry.moduleId ?? moduleId;
    const module =
      resolvedModuleId === undefined
        ? undefined
        : resolveModule(resolvedModuleId);
    if (
      resolvedModuleId !== undefined &&
      (!module ||
        (domainId !== undefined && module.entry.domainId !== domainId))
    )
      return undefined;
    const resolvedDomainId = module?.entry.domainId ?? domainId;
    if (resolvedDomainId !== undefined && !resolveDomain(resolvedDomainId))
      return undefined;

    return filteredAreaPath(
      area,
      { domainId: resolvedDomainId, moduleId: resolvedModuleId, lessonId },
      locale,
    );
  }

  return {
    resolveDomain,
    resolveModule,
    resolveLesson,
    listDomains,
    listModules,
    listLessons,
    quizPath,
    lessonNavigation,
    filterPath,
  };
}
