import { defineConfig } from "astro/config";
import production from "../../../astro.config.mjs";

// This integration is never imported by the normal site or CI build.
export default defineConfig({
  ...production,
  outDir: "./test-results/learning-dist",
  integrations: [
    ...production.integrations,
    {
      name: "testerlab:learning-fixtures",
      hooks: {
        "astro:config:setup": ({ injectRoute }) => {
          injectRoute({
            pattern: "/__fixtures/learning/gallery/[theme]",
            entrypoint: new URL("./GalleryPage.astro", import.meta.url),
            prerender: true,
          });
          injectRoute({
            pattern: "/__fixtures/learning/[scenario]",
            entrypoint: new URL("./FixturePage.astro", import.meta.url),
            prerender: true,
          });
        },
      },
    },
  ],
});
