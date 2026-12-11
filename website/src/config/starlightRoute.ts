import {
  defineRouteMiddleware,
  type StarlightRouteData,
} from "@astrojs/starlight/route-data";
import { getSiteContent, type SiteContent } from "../utils/siteContent.ts";
import { getSection, type Section } from "./navigation.ts";

type SidebarEntry = StarlightRouteData["sidebar"][number];

export const onRequest = defineRouteMiddleware(async ({ locals, url }) => {
  // Read and validate the same collections used to prerender the route bodies.
  const content = await getSiteContent();
  const section = getSection(url.pathname);
  if (!section) return;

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
    const phases = content.phases.filter((phase) => phase.levelId === level.id);
    const phaseEntries: SidebarEntry[] = [];
    for (const phase of phases) {
      const official = items.filter(
        (item) => item.phaseId === phase.id && item.status === "published",
      );
      if (official.length) {
        phaseEntries.push(
          group(
            phase.title,
            official.map((item) => link(item.title, item.href)),
            true,
          ),
        );
      } else if (section.id === "learn") {
        phaseEntries.push(link(phase.title, `/learn/#${phase.id}`, "Dự kiến"));
      }
    }
    if (phaseEntries.length)
      sidebar.push(
        group(`Level ${level.order} · ${level.title}`, phaseEntries, true),
      );
  }

  locals.starlightRoute.hasSidebar = true;
  locals.starlightRoute.sidebar = sidebar;
});

function getSectionItems(content: SiteContent, section: Section["id"]) {
  return content[section].map(({ data, href }) => ({
    title: data.title,
    status: data.status,
    phaseId:
      "phaseId" in data && data.phaseId
        ? data.phaseId
        : content.review.find((entry) => entry.href === href)?.phaseId,
    href,
  }));
}
