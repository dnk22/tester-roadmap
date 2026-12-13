import {
  localizedShellPaths,
  localeFromPath,
  pathForLocale,
  withoutLocale,
} from "../../i18n/routing.ts";
import { getSiteContent } from "../../utils/siteContent.ts";
import { catalogTaxonomy } from "../content/catalogFilters.ts";
import { loadPracticeCatalog } from "../practice/catalog/loadPracticeCatalog.ts";
import type { ReturnRoutes } from "./routedAuth.ts";

async function collect(): Promise<ReturnRoutes> {
  const [{ site, catalog, legacy }, content] = await Promise.all([
    loadPracticeCatalog(),
    getSiteContent(),
  ]);
  const global = localizedShellPaths.filter(
    (path) => !["/login/", "/register/", "/404/"].includes(path),
  );
  const candidates = [
    ...global.flatMap((path) => [path, pathForLocale(path, "en")]),
    ...[
      ...site.routes,
      ...site.englishRoutes,
      ...catalog.routes,
      ...catalog.englishRoutes,
    ].map(({ path }) => path),
    ...site.staticRouteOwners.map(({ path }) => path),
    ...legacy.map(({ href }) => href),
    ...content.review.map(({ href }) => href),
    "/review/",
  ];
  const paths = [...new Set(candidates)].filter(
    (path) => !["/login/", "/register/", "/404/"].includes(withoutLocale(path)),
  );
  const learnRoutes = [...site.routes, ...site.englishRoutes];
  const practiceRoutes = [...catalog.routes, ...catalog.englishRoutes];
  const headings = await Promise.all([
    ...learnRoutes.flatMap((route) =>
      "source" in route
        ? [
            site
              .article(route.source)
              .then(
                (article) =>
                  [
                    route.path,
                    ["_top", ...article.getHeadings().map(({ slug }) => slug)],
                  ] as const,
              ),
          ]
        : [],
    ),
    ...practiceRoutes.map(({ path, id }) => {
      const related = catalog.detail(id, localeFromPath(path))?.related;
      return [
        path,
        [
          "_top",
          "practice-objectives",
          "practice-context",
          "practice-tasks",
          ...(related?.length ? ["practice-related"] : []),
          "practice-workspace",
        ],
      ] as const;
    }),
  ]);
  return {
    paths,
    headings: Object.fromEntries([
      ...paths.map((path) => [path, ["_top"]] as const),
      ["/", ["_top", "home-topics-title"]],
      ["/en/", ["_top", "home-topics-title"]],
      ...headings,
    ]),
    taxonomy: catalogTaxonomy(site.registry, "vi"),
  };
}
let memo: ReturnType<typeof collect> | undefined;
export function loadReturnRoutes() {
  return import.meta.env.PROD ? (memo ??= collect()) : collect();
}
