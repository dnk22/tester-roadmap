import { defineConfig } from "astro/config";
import production from "../../../astro.config.mjs";

export default defineConfig({
  ...production,
  outDir: "./test-results/data-core-v2-dist",
  integrations: [
    ...production.integrations,
    {
      name: "testerlab:data-core-v2-fixture",
      hooks: {
        "astro:config:setup": ({ injectRoute }) => {
          injectRoute({
            pattern: "/__fixtures/data-core-v2",
            entrypoint: new URL("./Fixture.astro", import.meta.url),
            prerender: true,
          });
        },
      },
    },
  ],
});
