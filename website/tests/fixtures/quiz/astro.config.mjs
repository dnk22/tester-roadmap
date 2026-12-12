import { defineConfig } from "astro/config";
import production from "../../../astro.config.mjs";

// Only the explicit fixture build injects these noindex routes.
export default defineConfig({
  ...production,
  outDir: "./test-results/quiz-dist",
  integrations: [
    ...production.integrations,
    {
      name: "testerlab:quiz-fixtures",
      hooks: {
        "astro:config:setup": ({ injectRoute }) => {
          injectRoute({
            pattern: "/__fixtures/quiz/[scenario]",
            entrypoint: new URL("./QuizFixturePage.astro", import.meta.url),
            prerender: true,
          });
        },
      },
    },
  ],
});
