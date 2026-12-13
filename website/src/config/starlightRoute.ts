import {
  defineRouteMiddleware,
  type StarlightRouteData,
} from "@astrojs/starlight/route-data";
import {
  buildCanonicalLearningSidebar,
  type CanonicalNavigationEntry,
} from "../features/content/canonicalSite.ts";
import { loadCanonicalSite } from "../features/content/loadCanonicalSite.ts";
import {
  localeDocumentFor,
  localeFromPath,
  pathForLocale,
} from "../i18n/routing.ts";
import { t } from "../i18n/messages.ts";
import { canonicalSections } from "./canonicalNavigation.ts";
import { catalogTaxonomy } from "../features/content/catalogFilters.ts";
import { loadPracticeCatalog } from "../features/practice/catalog/loadPracticeCatalog.ts";
import { practiceSidebar } from "../features/practice/catalog/practiceCatalog.ts";

type SidebarEntry = StarlightRouteData["sidebar"][number];

function asStarlight(entry: CanonicalNavigationEntry): SidebarEntry {
  return entry.type === "link"
    ? {
        type: "link",
        label: entry.label,
        href: entry.href,
        isCurrent: entry.current,
        badge: undefined,
        attrs: {},
      }
    : {
        type: "group",
        label: entry.label,
        entries: entry.entries.map(asStarlight),
        collapsed: !entry.expanded,
        badge: undefined,
      };
}

export const onRequest = defineRouteMiddleware(
  async ({ locals, url, site }) => {
    const locale = localeFromPath(url.pathname);
    const route = locals.starlightRoute;
    const overview = pathForLocale(canonicalSections.learn.href, locale);
    const doc =
      locals.localeDocument ??
      (url.pathname === overview
        ? localeDocumentFor(url.pathname, locale, true)
        : locale === "en" && route.entryMeta.lang === "vi"
          ? localeDocumentFor(url.pathname, "vi", false)
          : undefined);
    if (doc) {
      const href = (path: string) => (site ? new URL(path, site).href : path);
      route.head = route.head.filter(
        ({ tag, attrs }) =>
          !(
            tag === "link" &&
            (attrs?.rel === "canonical" ||
              (attrs?.rel === "alternate" && !!attrs.hreflang))
          ) &&
          !(
            tag === "meta" &&
            doc.fallback &&
            (attrs?.property === "og:locale" || attrs?.property === "og:url")
          ),
      );
      route.head.push({
        tag: "link",
        attrs: { rel: "canonical", href: href(doc.canonicalPath) },
      });
      for (const [lang, path] of Object.entries(doc.alternates))
        route.head.push({
          tag: "link",
          attrs: { rel: "alternate", hreflang: lang, href: href(path) },
        });
      if (doc.fallback) {
        route.entry.data.pagefind = false;
        route.head.push(
          { tag: "meta", attrs: { name: "robots", content: "noindex,follow" } },
          { tag: "meta", attrs: { property: "og:locale", content: "vi" } },
          {
            tag: "meta",
            attrs: { property: "og:url", content: href(doc.canonicalPath) },
          },
        );
      }
    }
    if (locals.contentDraft) {
      route.entry.data.pagefind = false;
      route.head = route.head.filter(
        ({ tag, attrs }) => !(tag === "meta" && attrs?.name === "robots"),
      );
      route.head.push({
        tag: "meta",
        attrs: { name: "robots", content: "noindex,nofollow" },
      });
    }
    const canonical =
      locals.canonicalArea ??
      (url.pathname === pathForLocale(canonicalSections.learn.href, locale)
        ? "learn"
        : undefined);
    if (canonical) {
      locals.canonicalArea = canonical;
      let items: CanonicalNavigationEntry[];
      if (canonical === "learn")
        items = buildCanonicalLearningSidebar(
          await loadCanonicalSite(),
          url.pathname,
        );
      else if (canonical === "practice") {
        const { site, catalog } = await loadPracticeCatalog();
        items = practiceSidebar(
          catalogTaxonomy(site.registry, locale),
          catalog.cards(locale),
          url.pathname,
        );
      } else
        items = [
          {
            type: "link",
            label: t("overview", locale),
            href: pathForLocale(canonicalSections[canonical].href, locale),
            current:
              url.pathname ===
              pathForLocale(canonicalSections[canonical].href, locale),
          },
        ];
      locals.starlightRoute.hasSidebar = true;
      locals.starlightRoute.sidebar = items.map(asStarlight);
      return;
    }
  },
);
