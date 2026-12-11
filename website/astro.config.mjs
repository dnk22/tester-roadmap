import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: "Tester Roadmap",
      defaultLocale: "root",
      locales: { root: { label: "Tiếng Việt", lang: "vi" } },
    }),
    react(),
  ],
});
