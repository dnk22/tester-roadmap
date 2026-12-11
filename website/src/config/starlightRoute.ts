import {
  defineRouteMiddleware,
  type StarlightRouteData,
} from "@astrojs/starlight/route-data";
import { getSiteContent } from "../utils/siteContent.ts";
import { getSection, getSectionItems } from "./navigation.ts";

type SidebarEntry = StarlightRouteData["sidebar"][number];

export const onRequest = defineRouteMiddleware(async ({ locals, url }) => {
  const section = getSection(url.pathname);
  if (!section) return;
  // Reuse the validated content in the shell, not a separate client-side index.
  const content = await getSiteContent();
  locals.testerContent = content;

  const currentItem = getSectionItems(content, section.id).find(
    ({ href }) => href === url.pathname,
  );
  if (currentItem?.status === "demo") {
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
    const phases = content.phases.filter((phase) => phase.levelId === level.id);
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
            overview ?? `/learn/#${phase.id}`,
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
});
