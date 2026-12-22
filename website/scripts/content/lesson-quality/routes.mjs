import { parseFrontmatter } from "@astrojs/markdown-remark";
import { buildCanonicalSite } from "../../../src/features/content/canonicalSite.ts";
import { createPracticeEngineRegistry } from "../../../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../../../src/features/practice/registry/representativePracticeEngines.ts";
import { unitKey } from "./scope.mjs";

export function routesAt(reader, ref, { includeDrafts = true } = {}) {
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
  const localeBySource = new Map(
    sources.content.map(({ source, data }) => [source, data.locale ?? "vi"]),
  );
  const byUnit = new Map();
  for (const { id, kind, source, path } of [...routes, ...englishRoutes]) {
    if (kind !== "lesson") continue;
    const key = unitKey(id, localeBySource.get(source));
    const entry = byUnit.get(key) ?? [];
    entry.push({
      path,
      source: `website/src/${source}`,
      shellLocale: path.startsWith("/en/") ? "en" : "vi",
    });
    byUnit.set(key, entry);
  }
  return byUnit;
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
