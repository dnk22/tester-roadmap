import type { ContentKind } from "./contentSchemas.ts";
import { createContentRegistryFromValidated } from "./contentRegistry.ts";
import { areaPath, chapterQuizPath, learningPath } from "./contentRoutes.ts";
import { validateContent } from "./validateContent.ts";
import {
  buildContentManifest,
  type ManifestSources,
} from "./manifest/contentManifest.ts";
import type { ResolvePracticeEngine } from "../practice/core/validatePractices.ts";

export type CanonicalLearningRoute =
  | { kind: ContentKind; id: string; path: string; source: string }
  | { kind: "chapter-quiz"; id: string; path: string };

export type CanonicalNavigationEntry =
  | { type: "link"; label: string; href: string; current: boolean }
  | {
      type: "group";
      label: string;
      expanded: boolean;
      entries: CanonicalNavigationEntry[];
    };

const learnPath = areaPath("learn");
export const canonicalHomeActions = [
  { message: "start", href: learnPath },
  { message: "canonicalQuizzes", href: areaPath("quizzes") },
  { message: "canonicalPractice", href: areaPath("practice") },
] as const;

export function normalizeStaticPath(path: string) {
  const trailing = path.replace(/\/+$/u, "") + "/";
  if (
    !trailing.startsWith("/") ||
    /[?#\\]/u.test(trailing) ||
    trailing.includes("//")
  )
    throw new Error("Invalid static route: " + path);
  return trailing;
}

export function verifyRouteOwners(
  entries: Iterable<{ path: string; owner: string }>,
) {
  const owners = new Map<string, string>();
  for (const { path, owner } of entries) {
    const canonical = normalizeStaticPath(path);
    const prior = owners.get(canonical);
    if (prior !== undefined)
      throw new Error(
        "Route collision at " +
          canonical +
          " (" +
          prior +
          " and " +
          owner +
          ").",
      );
    owners.set(canonical, owner);
  }
  return owners;
}

export function buildCanonicalSite(input: {
  sources: ManifestSources;
  sourceRevision: string;
  resolvePractice: ResolvePracticeEngine;
  otherRoutes?: Iterable<{ path: string; owner: string }>;
}) {
  const sourceFiles = new Set<string>();
  for (const { source } of [
    ...input.sources.content,
    ...input.sources.assessments,
    ...input.sources.practices,
  ]) {
    if (sourceFiles.has(source))
      throw new Error("Duplicate canonical source entry: " + source);
    sourceFiles.add(source);
  }
  // Each projection receives the same build input. All authored statuses join
  // the manifest, while the existing registry only resolves published ancestry.
  const manifest = buildContentManifest(
    input.sources,
    input.sourceRevision,
    input.resolvePractice,
  );
  const validated = validateContent(input.sources.content);
  const registry = createContentRegistryFromValidated(validated);
  const routes: CanonicalLearningRoute[] = [];
  for (const domain of registry.listDomains()) {
    routes.push({
      kind: "domain",
      id: domain.entry.id,
      path: domain.href,
      source: domain.entry.source,
    });
    for (const chapter of registry.listModules(domain.entry.id)) {
      routes.push({
        kind: "module",
        id: chapter.entry.id,
        path: chapter.href,
        source: chapter.entry.source,
      });
      for (const lesson of registry.listLessons(chapter.entry.id)) {
        routes.push({
          kind: "lesson",
          id: lesson.entry.id,
          path: lesson.href,
          source: lesson.entry.source,
        });
      }
      const quiz = registry.quizPath(chapter.entry.id);
      if (
        quiz &&
        manifest.assessments.some(
          (a) => a.purpose === "MODULE_QUIZ" && a.moduleId === chapter.entry.id,
        )
      )
        routes.push({ kind: "chapter-quiz", id: chapter.entry.id, path: quiz });
    }
  }
  // Reserve also the paths that must not emit. A generic document at an
  // archived/draft URL would otherwise look like a covered canonical route.
  const owners = [...(input.otherRoutes ?? [])];
  const {
    domain: domains,
    module: modules,
    lesson: lessons,
  } = validated.canonical;
  for (const d of domains.values())
    owners.push({ path: learningPath("vi", d.slug), owner: d.source });
  for (const m of modules.values()) {
    const d = domains.get(m.domainId)!;
    owners.push(
      { path: learningPath("vi", d.slug, m.slug), owner: m.source },
      {
        path: chapterQuizPath("vi", d.slug, m.slug),
        owner: "chapter quiz " + m.id,
      },
    );
  }
  for (const l of lessons.values()) {
    const m = modules.get(l.moduleId)!;
    const d = domains.get(m.domainId)!;
    owners.push({
      path: learningPath("vi", d.slug, m.slug, l.slug),
      owner: l.source,
    });
  }
  verifyRouteOwners(owners);
  const byPath = new Map(routes.map((route) => [route.path, route]));
  const resolveLearningHref = (path: string) =>
    path === learnPath || byPath.has(path) ? path : undefined;
  function resolveLearningReference(href: string) {
    if (!href.startsWith("/") || href.startsWith("//") || href.includes("\\"))
      return undefined;
    const url = new URL(href, "https://static-output.invalid");
    const path = resolveLearningHref(normalizeStaticPath(url.pathname));
    return path ? path + url.search + url.hash : undefined;
  }
  function resumeHref(confirmedLessonId: string | null | undefined) {
    const candidate =
      confirmedLessonId && registry.resolveLesson(confirmedLessonId);
    return candidate && resolveLearningHref(candidate.href)
      ? candidate.href
      : learnPath;
  }
  return {
    manifest,
    registry,
    curriculum: validated.canonical,
    routes,
    byPath,
    resolveLearningHref,
    resolveLearningReference,
    resumeHref,
  };
}

export type CanonicalSite = ReturnType<typeof buildCanonicalSite>;

export function buildCanonicalLearningSidebar(
  site: CanonicalSite,
  currentPath: string,
): CanonicalNavigationEntry[] {
  const link = (label: string, href: string): CanonicalNavigationEntry => ({
    type: "link",
    label,
    href,
    current: href === currentPath,
  });
  const { registry } = site;
  return [
    link("Tổng quan", learnPath),
    ...registry.listDomains().map((domain): CanonicalNavigationEntry => ({
      type: "group",
      label: domain.entry.title,
      expanded: currentPath.startsWith(domain.href),
      entries: [
        link("Tổng quan chủ đề", domain.href),
        ...registry
          .listModules(domain.entry.id)
          .map((chapter): CanonicalNavigationEntry => {
            const quiz = registry.quizPath(chapter.entry.id);
            const quizHref = quiz && site.resolveLearningHref(quiz);
            return {
              type: "group",
              label: chapter.entry.title,
              expanded: currentPath.startsWith(chapter.href),
              entries: [
                link("Tổng quan chương", chapter.href),
                ...registry
                  .listLessons(chapter.entry.id)
                  .map((lesson) => link(lesson.entry.title, lesson.href)),
                ...(quizHref ? [link("Ôn tập chương", quizHref)] : []),
              ],
            };
          }),
      ],
    })),
  ];
}
