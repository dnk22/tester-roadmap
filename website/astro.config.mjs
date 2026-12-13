import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import { defineConfig, fontProviders } from "astro/config";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { parseAuthConfig } from "./src/features/auth/authConfig.ts";
import { canonicalInput } from "./scripts/content/canonical-input.mjs";
import { staticOutputValidation } from "./scripts/validate-output.mjs";
import { fontsourceVariants } from "./scripts/fontsource-variants.mjs";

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
  fonts: [
    {
      name: "Be Vietnam Pro",
      cssVariable: "--tl-font-sans",
      provider: fontProviders.local(),
      fallbacks: ["sans-serif"],
      display: "swap",
      options: {
        variants: fontsourceVariants(
          [400, 500, 600, 700].map(
            (weight) => `@fontsource/be-vietnam-pro/${weight}.css`,
          ),
        ),
      },
    },
    {
      name: "JetBrains Mono Variable",
      cssVariable: "--tl-font-mono",
      provider: fontProviders.local(),
      fallbacks: ["monospace"],
      display: "swap",
      options: {
        variants: fontsourceVariants(["@fontsource-variable/jetbrains-mono"]),
      },
    },
  ],
  output: "static",
  trailingSlash: "always",
  prerenderConflictBehavior: "error",
  integrations: [
    canonicalInput(),
    starlight({
      title: "TesterLab",
      favicon: "/favicon.svg",
      routeMiddleware: "./src/config/starlightRoute.ts",
      components: {
        Head: "./src/components/layout/SiteHead.astro",
        Header: "./src/components/layout/SiteHeader.astro",
        PageFrame: "./src/components/layout/ShellFrame.astro",
        TwoColumnContent: "./src/components/layout/ContentColumns.astro",
        PageSidebar: "./src/components/layout/ContentPanel.astro",
        PageTitle: "./src/components/layout/ContentTitle.astro",
        Footer: "./src/components/layout/SiteFooter.astro",
      },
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
      locales: {
        root: { label: "Tiếng Việt", lang: "vi" },
        en: { label: "English", lang: "en" },
      },
    }),
    react(),
    staticOutputValidation(),
  ],
});
