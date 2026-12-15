import type { createContentRegistry } from "../content/contentRegistry.ts";
import { areaPath } from "../content/contentRoutes.ts";
import type { Locale } from "../../i18n/locales.ts";

export type PublishedHref = (canonicalPath: string) => string | undefined;
type Registry = ReturnType<typeof createContentRegistry>;
type Domain = NonNullable<ReturnType<Registry["resolveDomain"]>>;
type Chapter = NonNullable<ReturnType<Registry["resolveModule"]>>;
type Lesson = NonNullable<ReturnType<Registry["resolveLesson"]>>;
type Entry = Domain | Chapter | Lesson;

export type LearningItem = {
  id: string;
  title: string;
  description: string;
  locale: Locale;
  href?: string;
};

export type OverviewItem = LearningItem & {
  published: boolean;
  difficulty?: Chapter["entry"]["difficulty"];
  estimatedMinutes?: number;
  lessonCount?: number;
};

type LessonLink = {
  title: string;
  locale: Locale;
  href: string;
  kind: "lesson";
};
type Link = LessonLink | { kind: "chapter-quiz"; locale: Locale; href: string };

type Context = {
  locale: Locale;
  breadcrumbs: LearningItem[];
  areaHref?: string;
};

type Overview = Context &
  (
    | { kind: "domain"; content: Domain; children: OverviewItem[] }
    | { kind: "module"; content: Chapter; children: OverviewItem[] }
  );

export type LessonPage = Context & {
  kind: "lesson";
  content: Lesson;
  previous?: LessonLink;
  next?: Link;
};

export type LearningPage = Overview | LessonPage;

function projectItem(source: Entry, resolveHref: PublishedHref): LearningItem {
  const { id, title, description } = source.entry;
  return {
    id,
    title,
    description,
    locale: source.contentLocale,
    href: resolveHref(source.href),
  };
}

export function getLearningPage(
  registry: Registry,
  kind: LearningPage["kind"],
  id: string,
  locale: Locale,
  resolveHref: PublishedHref,
): LearningPage | undefined {
  const areaHref = resolveHref(areaPath("learn", locale));
  const item = (entry: Entry) => projectItem(entry, resolveHref);

  if (kind === "domain") {
    const content = registry.resolveDomain(id, locale);
    return (
      content && {
        kind,
        content,
        locale,
        areaHref,
        breadcrumbs: [],
        children: registry.listModules(id, locale).map((chapter) => ({
          ...item(chapter),
          published: chapter.entry.status === "published",
          difficulty: chapter.entry.difficulty,
          lessonCount: registry
            .listLessons(chapter.entry.id, locale)
            .filter(({ entry }) => entry.status === "published").length,
        })),
      }
    );
  }

  if (kind === "module") {
    const content = registry.resolveModule(id, locale);
    if (!content) return undefined;
    const domain = registry.resolveDomain(content.entry.domainId, locale);
    if (!domain) return undefined;
    return {
      kind,
      content,
      locale,
      areaHref,
      breadcrumbs: [item(domain)],
      children: registry.listLessons(id, locale).map((lesson) => ({
        ...item(lesson),
        published: lesson.entry.status === "published",
        difficulty: lesson.entry.difficulty,
        estimatedMinutes: lesson.entry.estimatedMinutes,
      })),
    };
  }

  const content = registry.resolveLesson(id, locale);
  if (!content) return undefined;
  const chapter = registry.resolveModule(content.entry.moduleId, locale);
  const domain =
    chapter && registry.resolveDomain(chapter.entry.domainId, locale);
  if (!chapter || !domain) return undefined;

  const nav = registry.lessonNavigation(id, locale);
  function lessonLink(target: Lesson | undefined): LessonLink | undefined {
    const href = target && resolveHref(target.href);
    if (!target || !href) return undefined;
    return {
      kind: "lesson",
      title: target.entry.title,
      locale: target.contentLocale,
      href,
    };
  }

  let next: Link | undefined;
  if (nav?.next?.kind === "lesson") next = lessonLink(nav.next.lesson);
  if (nav?.next?.kind === "chapter-quiz") {
    // A canonical path alone does not mean a quiz exists.
    const href = resolveHref(nav.next.href);
    if (href) next = { kind: "chapter-quiz", locale, href };
  }
  return {
    kind,
    content,
    locale,
    areaHref,
    breadcrumbs: [item(domain), item(chapter)],
    previous: lessonLink(nav?.previous?.lesson),
    next,
  };
}
