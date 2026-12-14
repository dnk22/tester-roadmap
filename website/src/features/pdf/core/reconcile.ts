import type { SummaryIdentity } from "./summary.ts";

export type LessonIdentity = {
  id: string;
  moduleId: string;
  slug: string;
  locale: "vi" | "en";
};
export type ModuleIdentity = { id: string; domainId: string };

export function validateSummaryIdentities(
  summaries: readonly SummaryIdentity[],
  lessons: readonly LessonIdentity[],
  modules: readonly ModuleIdentity[],
): void {
  for (const summary of summaries) {
    const lesson = lessons.find((entry) => entry.id === summary.lessonId);
    const module = modules.find((entry) => entry.id === summary.moduleId);
    const slugOwner = lessons.find(
      (entry) =>
        entry.moduleId === summary.moduleId && entry.slug === summary.slug,
    );
    if (
      (lesson &&
        (lesson.moduleId !== summary.moduleId ||
          lesson.slug !== summary.slug)) ||
      (module && module.domainId !== summary.domainId) ||
      (slugOwner && slugOwner.id !== summary.lessonId)
    )
      throw new Error(
        `Lesson Summary identity does not match the curriculum: ${summary.lessonId} / ${summary.locale}`,
      );
    // Source-only approval (or advancing a future version before the web lesson)
    // is valid; the download resolver requires exact current version parity.
  }
}
