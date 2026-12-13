declare namespace App {
  interface Locals {
    canonicalArea?: import("./features/content/contentRoutes.ts").ContentArea;
    localeDocument?: import("./i18n/routing.ts").LocaleDocument;
    learningInteractiveIds?: Set<string>;
    testerContent?: import("./utils/siteContent.ts").SiteContent;
  }
}

declare module "virtual:testerlab/canonical-input" {
  export const sources: import("./features/content/manifest/contentManifest.ts").ManifestSources;
  export const sourceRevision: string;
  export const pageFiles: string[];
  export const publicHTML: string[];
  export const articles: Record<
    string,
    () => Promise<
      Pick<
        import("astro").MarkdownInstance<Record<string, unknown>>,
        "Content" | "getHeadings"
      >
    >
  >;
}
