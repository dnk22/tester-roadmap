export type SummaryIdentity = {
  lessonId: string;
  domainId: string;
  moduleId: string;
  slug: string;
  title: string;
  locale: "vi" | "en";
  version: number;
};
export type SummarySource = SummaryIdentity & { markdown: string };
export type SummaryAssets = Readonly<Record<string, string>>;
export type SummaryDocument = SummarySource & {
  assets: SummaryAssets;
  hierarchy?: readonly string[];
};

export function summaryPath(summary: SummaryIdentity): string {
  const prefix = summary.domainId + "-";
  const moduleFolder = summary.moduleId.startsWith(prefix)
    ? summary.moduleId.slice(prefix.length)
    : summary.moduleId;
  return `${summary.domainId}/${moduleFolder}/${summary.slug}.${summary.locale}.md`;
}

export function summaryResource(summary: SummaryIdentity): string {
  return `/lesson-summary-data/${summary.lessonId}/${summary.locale}-v${summary.version}.json`;
}

export function chooseSummary(
  entries: readonly SummaryIdentity[],
  id: string,
  locale: SummaryIdentity["locale"],
  version: number,
): SummaryIdentity | undefined {
  return (
    entries.find(
      (s) => s.lessonId === id && s.locale === locale && s.version === version,
    ) ??
    (locale === "en"
      ? entries.find(
          (s) =>
            s.lessonId === id && s.locale === "vi" && s.version === version,
        )
      : undefined)
  );
}
