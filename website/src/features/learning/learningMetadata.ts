import type { Locale } from "../../i18n/locales.ts";
import { t } from "../../i18n/messages.ts";
import type { OverviewItem } from "./learningPage.ts";

export const difficultyKeys = {
  beginner: "learningBeginner",
  intermediate: "learningIntermediate",
  advanced: "learningAdvanced",
} as const;

export function childCount(
  kind: "domain" | "module",
  count: number,
  locale: Locale,
) {
  const unit =
    kind === "domain"
      ? t(count === 1 ? "learningChapterUnit" : "learningChapterUnits", locale)
      : t(count === 1 ? "learningLessonUnit" : "learningLessonUnits", locale);
  return count + " " + unit;
}

export function overviewCount(
  kind: "domain" | "module",
  count: number,
  draftLessonCount: number | undefined,
  locale: Locale,
) {
  const published = childCount(kind, count, locale);
  if (kind !== "module" || !draftLessonCount) return published;
  const unit = t(
    draftLessonCount === 1
      ? "learningDraftLessonUnit"
      : "learningDraftLessonUnits",
    locale,
  );
  const draft = draftLessonCount + " " + unit;
  return count ? published + " · " + draft : draft;
}

export function itemMetadata(item: OverviewItem, locale: Locale) {
  return [
    item.difficulty && t(difficultyKeys[item.difficulty], locale),
    item.estimatedMinutes &&
      item.estimatedMinutes + " " + t("learningMinutes", locale),
    item.lessonCount !== undefined &&
      childCount("module", item.lessonCount, locale),
  ]
    .filter(Boolean)
    .join(" · ");
}
