import { parseFrontmatter } from "@astrojs/markdown-remark";
import { buildCanonicalSite } from "../../../src/features/content/canonicalSite.ts";
import { createPracticeEngineRegistry } from "../../../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../../../src/features/practice/registry/representativePracticeEngines.ts";
import { unitKey } from "./scope.mjs";

export function routePlanAt(reader, ref, { includeDrafts = true } = {}) {
  const read = (directory, pattern, parse) =>
    reader
      .paths(ref, `website/src/${directory}/`)
      .filter((path) => pattern.test(path))
      .map((path) => ({
        source: path.slice("website/src/".length),
        data: parse(reader.read(ref, path)),
      }));
  const sources = {
    content: read(
      "content/docs/learn",
      /(?:^|\/)_.*\.mdx?$/u,
      (value) => parseFrontmatter(value).frontmatter,
    ),
    assessments: read("content/assessments", /\.json$/u, JSON.parse),
    practices: read("content/practices", /\.json$/u, JSON.parse),
  };
  const { resolve } = createPracticeEngineRegistry(
    representativePracticeEngines,
  );
  const { routes, englishRoutes } = buildCanonicalSite({
    sources,
    sourceRevision: ref,
    resolvePractice: resolve,
    includeDrafts,
  });
  const metadata = new Map(
    sources.content.map(({ source, data }) => [source, data]),
  );
  const lessons = new Map();
  const overviews = new Map();
  for (const { id, kind, source, path } of [...routes, ...englishRoutes]) {
    if (kind !== "lesson" && kind !== "module") continue;
    const { locale = "vi", title, moduleId, status } = metadata.get(source);
    const shellLocale = path.startsWith("/en/") ? "en" : "vi";
    if (kind === "module") {
      overviews.set(unitKey(id, shellLocale), {
        id,
        status,
        path,
        title,
        locale,
        shellLocale,
        lessons: [],
      });
      continue;
    }
    const key = unitKey(id, locale);
    const entry = lessons.get(key) ?? [];
    entry.push({ path, source: `website/src/${source}`, shellLocale });
    lessons.set(key, entry);
    overviews
      .get(unitKey(moduleId, shellLocale))
      ?.lessons.push({ path, title });
  }
  return { lessons, overviews };
}

export function routesAt(reader, ref, options) {
  return routePlanAt(reader, ref, options).lessons;
}

export function newDraftOverviews(previous, candidate, units) {
  const paths = new Set(
    units
      .filter(
        ({ lesson, mode }) => lesson.status === "draft" && mode === "lesson",
      )
      .flatMap(({ key }) => candidate.lessons.get(key) ?? [])
      .map(({ path }) => path),
  );
  return [...candidate.overviews]
    .filter(
      ([key, { status, lessons }]) =>
        status === "draft" &&
        !previous.overviews.has(key) &&
        lessons.some(({ path }) => paths.has(path)),
    )
    .map(([, overview]) => overview);
}

export function publishedF02Overviews(previous, releasePlan, units) {
  const id = "foundation-f02";
  const affected = units.filter(
    ({ lesson, mode }) =>
      mode === "lesson" &&
      lesson.status === "published" &&
      parseFrontmatter(lesson.source).frontmatter.moduleId === id,
  );
  if (!affected.length) return [];
  const keys = ["vi", "en"].map((locale) => unitKey(id, locale));
  if (!keys.every((key) => previous.overviews.get(key)?.status === "published"))
    return [];
  const overviews = keys.map((key) => releasePlan.overviews.get(key));
  if (overviews.some((overview) => overview?.status !== "published"))
    throw new Error("Missing a Published F02 Overview shell.");
  for (const { key } of affected) {
    const routes = releasePlan.lessons.get(key);
    if (
      !routes?.length ||
      routes.some(
        ({ path, shellLocale }) =>
          !overviews
            .find((overview) => overview.shellLocale === shellLocale)
            ?.lessons.some((link) => link.path === path),
      )
    )
      throw new Error(
        "Affected Published F02 lesson is not in its release Overview.",
      );
  }
  return overviews;
}

export function changedRouteUnits(previous, candidate) {
  const touched = new Set();
  for (const [key, routes] of candidate) {
    if (!previous.has(key)) continue; // Newly authored units are admitted from source.
    const prior = new Set(previous.get(key).map(({ path }) => path));
    // Gaining a route or publishing to a new URL needs the actual lesson
    // gate. Losing only an EN fallback to a new translation does not
    // re-admit an unchanged historical VI source.
    if (routes.some(({ path }) => !prior.has(path))) touched.add(key);
  }
  return touched;
}
