import type { Locale } from "../../i18n/locales.ts";
import { CHAPTER_QUIZ_SEGMENT } from "./contentSchemas.ts";

export type ContentArea = "learn" | "quizzes" | "practice";
export type FilterArea = Exclude<ContentArea, "learn">;

export type ContentFilters = {
  domainId?: string;
  moduleId?: string;
  lessonId?: string;
};

export function areaPath(area: ContentArea, locale: Locale = "vi") {
  return (locale === "en" ? "/en/" : "/") + area + "/";
}

// Slugs passed by the registry have passed the curriculum metadata schema.
export function learningPath(
  locale: Locale,
  ...slugs:
    | [domain: string]
    | [domain: string, module: string]
    | [domain: string, module: string, leaf: string]
) {
  return areaPath("learn", locale) + slugs.join("/") + "/";
}

export function chapterQuizPath(
  locale: Locale,
  domainSlug: string,
  moduleSlug: string,
) {
  return learningPath(locale, domainSlug, moduleSlug, CHAPTER_QUIZ_SEGMENT);
}

/** Only use with a slug from the validated practice registry. */
export function practicePath(slug: string, locale: Locale = "vi") {
  return areaPath("practice", locale) + slug + "/";
}

export function filteredAreaPath(
  area: FilterArea,
  { domainId, moduleId, lessonId }: ContentFilters,
  locale: Locale,
) {
  const params = new URLSearchParams();
  if (domainId !== undefined) params.set("domain", domainId);
  if (moduleId !== undefined) params.set("module", moduleId);
  if (lessonId !== undefined) params.set("lesson", lessonId);
  const query = params.toString();
  return areaPath(area, locale) + (query ? "?" + query : "");
}

/** Unapproved aliases must not resurrect routes removed at coordinated cutover. */
export const retiredContentPaths = [
  "/getting-started/",
  "/roadmap/",
  "/learn/demo/",
  "/learn/demo-markdown/",
  "/review/",
  "/review/demo/",
  "/practice/demo/",
] as const;
