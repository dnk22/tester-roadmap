import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { getSection } from "./navigation.ts";

export const onRequest = defineRouteMiddleware(({ locals, url }) => {
  const section = getSection(url.pathname);
  if (!section) return;

  const route = locals.starlightRoute;
  route.hasSidebar = true;
  route.sidebar = [
    {
      type: "link",
      label: section.label,
      href: section.href,
      isCurrent: route.id === section.id,
      badge: undefined,
      attrs: {},
    },
  ];
});
