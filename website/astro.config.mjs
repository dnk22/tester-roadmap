import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import { staticOutputValidation } from "./scripts/validate-output.mjs";

export default defineConfig({
  output: "static",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: "TesterLab",
      favicon: "/favicon.svg",
      routeMiddleware: "./src/config/starlightRoute.ts",
      components: {
        Header: "./src/components/layout/SiteHeader.astro",
        PageFrame: "./src/components/layout/ShellFrame.astro",
        TwoColumnContent: "./src/components/layout/ContentColumns.astro",
        PageSidebar: "./src/components/layout/ContentPanel.astro",
        PageTitle: "./src/components/layout/ContentTitle.astro",
        Footer: "./src/components/layout/SiteFooter.astro",
      },
      customCss: [
        "@fontsource/be-vietnam-pro/400.css",
        "@fontsource/be-vietnam-pro/500.css",
        "@fontsource/be-vietnam-pro/600.css",
        "@fontsource/be-vietnam-pro/700.css",
        "@fontsource-variable/jetbrains-mono",
        "./src/styles/foundation.css",
      ],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/dnk22/tester-roadmap",
        },
      ],
      pagination: false,
      disable404Route: true,
      defaultLocale: "root",
      locales: { root: { label: "Tiếng Việt", lang: "vi" } },
    }),
    react(),
    staticOutputValidation(),
  ],
});
