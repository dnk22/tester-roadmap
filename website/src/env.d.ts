declare namespace App {
  interface Locals {
    catalogRoot?: boolean;
    canonicalArea?: import("./features/content/contentRoutes.ts").ContentArea;
    localeDocument?: import("./i18n/routing.ts").LocaleDocument;
    learningInteractiveIds?: Set<string>;
    contentDraft?: boolean;
    practicePage?: import("./features/practice/catalog/practiceCatalog.ts").PracticeDetailView["breadcrumb"];
    learningPage?: import("./features/learning/learningPage.ts").LearningPage;
  }
}

declare module "virtual:testerlab/canonical-input" {
  export const sources: import("./features/content/manifest/contentManifest.ts").ManifestSources;
  export const sourceRevision: string;
  export const includeDrafts: boolean;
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
