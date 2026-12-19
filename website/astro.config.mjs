import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { parseAuthConfig } from "./src/features/auth/authConfig.ts";
import { canonicalInput } from "./scripts/content/canonical-input.mjs";
import { pdfStaticInput } from "./scripts/pdf/static-input.mjs";
import { staticOutputValidation } from "./scripts/validate-output.mjs";

// Validate before bundling so even a misconfigured secret never reaches JS output.
const localEnv = Object.assign(
  {},
  ...[".env", ".env.local"].map((file) => {
    const path = new URL(file, import.meta.url);
    return existsSync(path) ? parseEnv(readFileSync(path, "utf8")) : {};
  }),
);
const authConfig = parseAuthConfig(
  process.env.PUBLIC_SUPABASE_URL ?? localEnv.PUBLIC_SUPABASE_URL,
  process.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    localEnv.PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
export default defineConfig({
  vite: {
    define: {
      __TESTERLAB_AUTH_CONFIG__: JSON.stringify(authConfig),
    },
  },
  output: "static",
  trailingSlash: "always",
  prerenderConflictBehavior: "error",
  integrations: [
    canonicalInput(authConfig),
    pdfStaticInput(),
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
      locales: {
        root: { label: "Tiếng Việt", lang: "vi" },
        en: { label: "English", lang: "en" },
      },
    }),
    react(),
    staticOutputValidation(),
  ],
});
