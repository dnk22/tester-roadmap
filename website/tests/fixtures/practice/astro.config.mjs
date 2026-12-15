import { defineConfig } from "astro/config";
import production from "../../../astro.config.mjs";

// The standard build does not discover these routes or component entries.
export default defineConfig({
  ...production,
  outDir: "./test-results/practice-dist",
  integrations: [
    ...production.integrations,
    {
      name: "testerlab:practice-fixtures",
      hooks: {
        "astro:config:setup": ({ injectRoute }) => {
          injectRoute({
            pattern: "/__fixtures/practice-gallery/[state]",
            entrypoint: new URL("./PracticeGallery.astro", import.meta.url),
            prerender: true,
          });
          injectRoute({
            pattern: "/__fixtures/practice/[scenario]",
            entrypoint: new URL("./PracticeFixturePage.astro", import.meta.url),
            prerender: true,
          });
          injectRoute({
            pattern: "/__fixtures/practice-feature/[scenario]",
            entrypoint: new URL(
              "./RepresentativePracticePage.astro",
              import.meta.url,
            ),
            prerender: true,
          });
        },
      },
    },
  ],
});
