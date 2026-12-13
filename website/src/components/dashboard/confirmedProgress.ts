import type { SemanticManifest } from "../../features/content/manifest/contentManifestSchema.ts";
import type { ProgressSummaryV2 } from "../../features/data-core/learning/progressV2.ts";

export type PublishedProgressTotals = { lessons: number; practices: number };
export function publishedProgressTotals(
  manifest: Pick<SemanticManifest, "lessons" | "practices">,
): PublishedProgressTotals {
  return {
    lessons: manifest.lessons.filter(({ status }) => status === "published")
      .length,
    practices: manifest.practices.filter(({ status }) => status === "published")
      .length,
  };
}

export type ConfirmedProgress = Pick<
  ProgressSummaryV2,
  "learning" | "practice"
> &
  Partial<Pick<ProgressSummaryV2, "quiz">>;

export function confirmedProgressRows(
  catalog: PublishedProgressTotals,
  summary?: ConfirmedProgress,
) {
  const rows = [
    {
      message: "metricLessons" as const,
      total: summary?.learning.publishedLessons ?? catalog.lessons,
      current:
        summary?.learning.completedLessons ??
        (catalog.lessons === 0 ? 0 : null),
    },
    {
      message: "metricQuestions" as const,
      total: summary?.quiz?.publishedQuestions ?? null,
      current: summary?.quiz?.answeredQuestions ?? null,
    },
    {
      message: "metricPractices" as const,
      total: summary?.practice.publishedPractices ?? catalog.practices,
      current:
        summary?.practice.completedPractices ??
        (catalog.practices === 0 ? 0 : null),
    },
  ];
  return rows.map(({ message, total, current }) => ({
    message,
    total,
    current,
    label: total === null ? "—" : (current ?? "—") + "/" + total,
  }));
}
