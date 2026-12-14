import type { APIRoute, GetStaticPaths } from "astro";
import { summaries as all } from "virtual:testerlab/pdf-summaries";
import { localeFromPath } from "../../../i18n/routing.ts";
import { loadCanonicalSite } from "../../../features/content/loadCanonicalSite.ts";
import {
  chooseSummary,
  type SummaryDocument,
} from "../../../features/pdf/core/summary.ts";

export const getStaticPaths: GetStaticPaths = async () => {
  const site = await loadCanonicalSite();
  const needed = new Set<string>();
  for (const route of [...site.routes, ...site.englishRoutes]) {
    if (route.kind !== "lesson") continue;
    const lesson = site.registry.resolveLesson(
      route.id,
      localeFromPath(route.path),
    );
    if (!lesson || lesson.entry.status === "archived") continue;
    const selected = chooseSummary(
      all,
      route.id,
      lesson.contentLocale,
      lesson.entry.version,
    );
    if (selected) needed.add(selected.lessonId + ":" + selected.locale);
  }
  return all
    .filter((s) => needed.has(s.lessonId + ":" + s.locale))
    .map((summary) => ({
      params: {
        lessonId: summary.lessonId,
        version: summary.locale + "-v" + summary.version,
      },
      props: { summary },
    }));
};

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(props.summary as SummaryDocument), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
