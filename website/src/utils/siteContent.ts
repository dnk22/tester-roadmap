import { getCollection, type CollectionEntry } from "astro:content";
import { LEVELS, PHASES } from "../config/curriculum.ts";
import { PRACTICE_COMPONENT_KEYS } from "../config/practiceComponents.ts";
import { lessonData } from "./contentSchemas.ts";
import {
  practiceHref,
  reviewHref,
  validateRelationships,
  type LessonEntry,
} from "./validateRelationships.ts";

function sourceOf(entry: {
  filePath?: string;
  id: string;
  collection: string;
}) {
  return entry.filePath ?? `${entry.collection}/${entry.id}`;
}

function readLessons(docs: readonly CollectionEntry<"docs" | "legacyDocs">[]) {
  const lessons: LessonEntry[] = [];
  for (const doc of docs) {
    const source = sourceOf(doc);
    if (doc.data.lessonId === undefined) {
      if (
        doc.id.startsWith("learn/phase-") &&
        doc.id.split("/").length > 2 &&
        !doc.id.endsWith("/review")
      ) {
        throw new Error(
          `${source} · lessonId: lesson metadata is required for a lesson route.`,
        );
      }
      continue;
    }
    const result = lessonData.safeParse(doc.data);
    if (!result.success) {
      throw new Error(
        `${source} · ${result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")}`,
      );
    }
    lessons.push({ source, data: result.data, href: `/${doc.id}/` });
  }
  return lessons.sort((a, b) => a.data.order - b.data.order);
}

export async function getSiteContent() {
  const [docs, legacyDocs, questionEntries, practiceEntries] =
    await Promise.all([
      getCollection("docs"),
      getCollection("legacyDocs"),
      getCollection("questions"),
      getCollection("practices"),
    ]);
  const allDocs = [...docs, ...legacyDocs];
  const lessons = readLessons(allDocs);
  const questionSets = questionEntries.map((entry) => ({
    source: sourceOf(entry),
    data: entry.data,
  }));
  const practices = practiceEntries.map((entry) => ({
    source: sourceOf(entry),
    data: entry.data,
  }));
  const issues = validateRelationships({
    levels: LEVELS,
    phases: PHASES,
    lessons,
    questionSets,
    practices,
    componentKeys: PRACTICE_COMPONENT_KEYS,
  });
  if (issues.length)
    throw new Error(`Content relationships failed:\n- ${issues.join("\n- ")}`);
  const visibleLessons = lessons.filter(
    ({ data }) => !data.draft && data.status !== "planned",
  );
  const phasesByLesson = new Map(
    visibleLessons.map(({ data }) => [data.lessonId, data.phaseId]),
  );
  const reviewItems = questionSets.flatMap(({ data }) => {
    const phase =
      data.phaseId ??
      (data.lessonId ? phasesByLesson.get(data.lessonId) : undefined);
    return !phase || data.status === "planned"
      ? []
      : [{ data, phaseId: phase, href: reviewHref(data, phase) }];
  });
  const practiceItems = practices
    .filter(({ data }) => data.status !== "planned")
    .map(({ data }) => ({
      data,
      phaseId: data.phaseId,
      href: practiceHref(data),
    }));
  const phasePages: Record<
    "learn" | "review" | "practice",
    Record<string, string>
  > = {
    learn: {},
    review: {},
    practice: {},
  };
  for (const { id, data } of allDocs) {
    if (data.draft || data.status === "planned") continue;
    const [section, phaseId, extra] = id.split("/");
    if (
      (section === "learn" || section === "review" || section === "practice") &&
      phaseId &&
      !extra &&
      PHASES.some((phase) => phase.id === phaseId)
    ) {
      phasePages[section][phaseId] = `/${id}/`;
    }
  }
  return {
    phasePages,
    levels: LEVELS.toSorted((a, b) => a.order - b.order),
    phases: PHASES.toSorted((a, b) => a.order - b.order),
    learn: visibleLessons,
    review: reviewItems,
    practice: practiceItems,
  };
}

export type SiteContent = Awaited<ReturnType<typeof getSiteContent>>;
