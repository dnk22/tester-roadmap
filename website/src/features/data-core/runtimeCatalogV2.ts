import type { Locale } from "../../i18n/locales.ts";
import { pathForLocale } from "../../i18n/routing.ts";
import type { CanonicalSite } from "../content/canonicalSite.ts";
import {
  catalogTaxonomy,
  type CatalogTaxonomy,
} from "../content/catalogFilters.ts";
import type {
  ManifestAssessment,
  SemanticManifest,
} from "../content/manifest/contentManifestSchema.ts";
import type { AssessmentDefinition } from "../practice/registry/assessPracticeV2.ts";
import type { QuizCurriculum } from "../quiz/core/quizContracts.ts";
import type { QuizScope } from "../quiz/core/quizSchemas.ts";
import {
  contentExpectationSchema,
  type ContentExpectation,
} from "./contentExpectationV2.ts";

type Lesson = Pick<
  SemanticManifest["lessons"][number],
  "id" | "moduleId" | "version"
> & {
  href: string;
  title: string;
  contentLocale: Locale;
};
type Practice = Pick<
  SemanticManifest["practices"][number],
  "id" | "moduleId" | "lessonIds" | "componentKey" | "engineVersion" | "version"
>;
export type BrowserRuntimeCatalog = Readonly<{
  expectation: ContentExpectation;
  taxonomy: CatalogTaxonomy;
  lessons: readonly Lesson[];
  practices: readonly Practice[];
  assessments: readonly ManifestAssessment[];
  learningPaths: readonly string[];
}>;

/** Uses the same immutable publication projection that generated static paths. */
export function buildBrowserRuntimeCatalog(
  site: Pick<
    CanonicalSite,
    "manifest" | "registry" | "resolveLearningHref" | "routes" | "englishRoutes"
  > &
    Partial<Pick<CanonicalSite, "releaseRegistry">>,
  locale: Locale,
): BrowserRuntimeCatalog {
  const registry = site.releaseRegistry ?? site.registry;
  const taxonomy = catalogTaxonomy(registry, locale);
  return {
    expectation: contentExpectationSchema.parse({
      schemaVersion: site.manifest.schemaVersion,
      contentDigest: site.manifest.contentDigest,
    }),
    taxonomy,
    learningPaths: (locale === "en" ? site.englishRoutes : site.routes)
      .filter(({ kind, id }) => {
        switch (kind) {
          case "domain":
            return Boolean(registry.resolveDomain(id, locale));
          case "module":
          case "chapter-quiz":
            return Boolean(registry.resolveModule(id, locale));
          case "lesson":
            return Boolean(registry.resolveLesson(id, locale));
        }
      })
      .map(({ path }) => path),
    lessons: taxonomy.lessons.flatMap(({ id }) => {
      const found = registry.resolveLesson(id, locale);
      if (!found || !site.resolveLearningHref(found.href))
        throw new Error("Invalid public runtime lesson " + id);
      return [
        {
          id,
          moduleId: found.entry.moduleId,
          version: found.entry.version,
          href: found.href,
          title: found.entry.title,
          contentLocale: found.contentLocale,
        },
      ];
    }),
    practices: site.manifest.practices
      .filter(({ status }) => status === "published")
      .map(
        ({
          id,
          moduleId,
          lessonIds,
          componentKey,
          version,
          engineVersion,
        }) => ({
          id,
          moduleId,
          lessonIds,
          componentKey,
          version,
          engineVersion,
        }),
      ),
    assessments: site.manifest.assessments.filter((row) =>
      row.purpose === "LESSON_QUIZ"
        ? taxonomy.lessons.some(({ id }) => id === row.lessonId)
        : taxonomy.modules.some(({ id }) => id === row.moduleId),
    ),
  };
}

export function createRuntimeCatalogIndex(
  input: BrowserRuntimeCatalog,
  locale: Locale,
) {
  const topics = new Map(input.taxonomy.domains.map((row) => [row.id, row]));
  const chapters = new Map(input.taxonomy.modules.map((row) => [row.id, row]));
  const lessons = new Map(input.lessons.map((row) => [row.id, row]));
  const practices = new Map(input.practices.map((row) => [row.id, row]));
  const approvedPaths = new Set([
    pathForLocale("/learn/", locale),
    ...input.learningPaths,
  ]);
  function read<T>(index: ReadonlyMap<string, T>, id: string) {
    const entry = index.get(id);
    return entry ? { entry } : undefined;
  }
  const curriculum: QuizCurriculum = {
    resolveDomain: (id) => read(topics, id),
    resolveModule: (id) => read(chapters, id),
    resolveLesson: (id) => read(lessons, id),
    listLessons: (id) =>
      input.lessons.flatMap((entry) =>
        entry.moduleId === id ? [{ entry }] : [],
      ),
  };
  function moduleScopes(id: string): QuizScope[] | undefined {
    const chapter = chapters.get(id);
    return chapter
      ? [
          { scopeType: "MODULE", scopeId: chapter.id },
          { scopeType: "DOMAIN", scopeId: chapter.domainId },
        ]
      : undefined;
  }
  function resolveLessonScopes(id: string): QuizScope[] | undefined {
    const lesson = lessons.get(id);
    const scopes = lesson && moduleScopes(lesson.moduleId);
    return scopes
      ? [{ scopeType: "LESSON", scopeId: id }, ...scopes]
      : undefined;
  }
  function resolvePracticeScopes(id: string): QuizScope[] | undefined {
    const practice = practices.get(id);
    const scopes = practice && moduleScopes(practice.moduleId);
    return scopes
      ? [
          ...scopes,
          ...practice.lessonIds.map((scopeId) => ({
            scopeType: "LESSON" as const,
            scopeId,
          })),
        ]
      : undefined;
  }
  function compatiblePractice(definition: AssessmentDefinition) {
    const published = practices.get(definition.id);
    return (
      !!published &&
      published.version === definition.version &&
      published.engineVersion === definition.engineVersion &&
      published.componentKey === definition.componentKey
    );
  }
  function resolveInternalHref(href: string) {
    if (!href.startsWith("/") || href.startsWith("//") || href.includes("\\"))
      return undefined;
    try {
      const url = new URL(href, "https://testerlab.invalid");
      const pathname = pathForLocale(url.pathname, locale);
      return approvedPaths.has(pathname)
        ? pathname + url.search + url.hash
        : undefined;
    } catch {
      return undefined;
    }
  }
  return {
    curriculum,
    lessons,
    practices,
    resolveLessonScopes,
    resolvePracticeScopes,
    compatiblePractice,
    resolveInternalHref,
    upgradeCatalog: {
      ids: {
        DOMAIN: new Set(topics.keys()),
        MODULE: new Set(chapters.keys()),
        LESSON: new Set(lessons.keys()),
        // Ordinary artifacts never contain today's bank. An unverified v1
        // bank record blocks the upgrade rather than being implicitly kept.
        QUESTION: new Set<string>(),
        PRACTICE: new Set(practices.keys()),
      },
    },
  };
}
