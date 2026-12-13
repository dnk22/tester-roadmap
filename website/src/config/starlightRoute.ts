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
import { getSiteContent } from "../utils/siteContent.ts";
import { getSection, getSectionItems } from "./navigation.ts";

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
    const section = getSection(url.pathname);
    if (!section) return;
    // Reuse the validated content in the shell, not a separate client-side index.
    const content = await getSiteContent();
    locals.testerContent = content;

    const currentItem = getSectionItems(content, section.id).find(
      ({ href }) => href === url.pathname,
    );
    if (currentItem?.status === "demo") {
      route.entry.data.pagefind = false;
      locals.starlightRoute.head.push({
        tag: "meta",
        attrs: { name: "robots", content: "noindex" },
      });
    }

    function link(
      label: string,
      href: string,
      badge?: "Demo" | "Dự kiến",
    ): SidebarEntry {
      return {
        type: "link",
        label,
        href,
        isCurrent: url.pathname === href,
        badge: badge ? { text: badge, variant: "default" } : undefined,
        attrs: {},
      };
    }

    function group(
      label: string,
      entries: SidebarEntry[],
      collapsed: boolean,
    ): SidebarEntry {
      return { type: "group", label, entries, collapsed, badge: undefined };
    }

    const items = getSectionItems(content, section.id);
    const sidebar = [link(`Tổng quan · ${section.label}`, section.href)];
    const demos = items.filter((item) => item.status === "demo");
    if (demos.length)
      sidebar.push(
        group(
          "Bản thử nghiệm",
          demos.map((item) => link(item.title, item.href, "Demo")),
          false,
        ),
      );

    for (const level of content.levels) {
      const phases = content.phases.filter(
        (phase) => phase.levelId === level.id,
      );
      const phaseEntries: SidebarEntry[] = [];
      for (const phase of phases) {
        const official = items.filter(
          (item) => item.phaseId === phase.id && item.status === "published",
        );
        if (official.length) {
          const overview = content.phasePages[section.id][phase.id];
          phaseEntries.push(
            group(
              phase.title,
              [
                ...(overview ? [link("Tổng quan phase", overview)] : []),
                ...official.map((item) => link(item.title, item.href)),
              ],
              true,
            ),
          );
        } else if (section.id === "learn") {
          const overview = content.phasePages.learn[phase.id];
          phaseEntries.push(
            link(
              phase.title,
              overview ?? `/roadmap/#${phase.id}`,
              overview ? undefined : "Dự kiến",
            ),
          );
        }
      }
      if (phaseEntries.length)
        sidebar.push(
          group(`Level ${level.order} · ${level.title}`, phaseEntries, true),
        );
    }

    locals.starlightRoute.hasSidebar = true;
    locals.starlightRoute.sidebar = sidebar;
  },
);
