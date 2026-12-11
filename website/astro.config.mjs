import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import { staticOutputValidation } from "./scripts/validate-output.mjs";

export default defineConfig({
  output: "static",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: "Tester Roadmap",
      routeMiddleware: "./src/config/starlightRoute.ts",
      components: { Header: "./src/components/layout/SiteHeader.astro" },
      customCss: ["./src/styles/foundation.css"],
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
