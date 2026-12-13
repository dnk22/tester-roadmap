import type {
  LessonData,
  Practice,
  QuestionSet,
} from "../../../../src/utils/contentSchemas.ts";

export type Source<T> = { source: string; data: T };
export type LessonEntry = Source<LessonData> & { href: string };

type ContentInput = {
  levels: readonly { id: string; order: number }[];
  phases: readonly { id: string; levelId: string; order: number }[];
  lessons: readonly LessonEntry[];
  questionSets: readonly Source<QuestionSet>[];
  practices: readonly Source<Practice>[];
  componentKeys: readonly string[];
};

export function reviewHref(set: QuestionSet, phase: string) {
  return set.status === "demo"
    ? `/review/${set.slug}/`
    : `/review/${phase}/${set.slug}/`;
}

export function practiceHref(practice: Practice) {
  return practice.status === "demo"
    ? `/practice/${practice.slug}/`
    : `/practice/${practice.phaseId}/${practice.slug}/`;
}

export function validateRelationships(input: ContentInput) {
  const issues: string[] = [];
  const identifiers = new Map<string, string>();
  const routes = new Map<string, string>();
  const levels = new Set(input.levels.map(({ id }) => id));
  const phases = new Set(input.phases.map(({ id }) => id));
  const lessons = new Map(
    input.lessons.map(({ data }) => [data.lessonId, data]),
  );
  const components = new Set(input.componentKeys);

  function unique(
    index: Map<string, string>,
    field: string,
    value: string,
    source: string,
  ) {
    const previous = index.get(value);
    if (previous)
      issues.push(
        `${source} · ${field}: duplicate "${value}" (first: ${previous}).`,
      );
    else index.set(value, source);
  }

  function checkPhase(id: string, source: string) {
    if (!phases.has(id))
      issues.push(`${source} · phaseId: unknown phase "${id}".`);
  }

  function checkLesson(
    id: string,
    field: string,
    status: QuestionSet["status"],
    source: string,
  ) {
    const entry = lessons.get(id);
    if (!entry) issues.push(`${source} · ${field}: unknown lesson "${id}".`);
    else if (status !== "planned" && (entry.status !== status || entry.draft)) {
      issues.push(
        `${source} · ${field}: lesson "${id}" is not available for "${status}" content.`,
      );
    }
    return entry;
  }

  for (const level of input.levels) {
    unique(identifiers, "id", level.id, `curriculum.ts · ${level.id}`);
    unique(
      identifiers,
      "order",
      `level-order:${level.order}`,
      `curriculum.ts · ${level.id}`,
    );
  }
  for (const phase of input.phases) {
    const source = `curriculum.ts · ${phase.id}`;
    unique(identifiers, "id", phase.id, source);
    unique(identifiers, "order", `phase-order:${phase.order}`, source);
    if (!levels.has(phase.levelId))
      issues.push(`${source} · levelId: unknown level "${phase.levelId}".`);
  }

  for (const { source, data, href } of input.lessons) {
    unique(identifiers, "lessonId", data.lessonId, source);
    unique(routes, "slug", href, source);
    unique(
      identifiers,
      "order",
      `lesson-order:${data.phaseId}:${data.status === "demo" ? "demo" : "official"}:${data.order}`,
      source,
    );
    checkPhase(data.phaseId, source);
    if ((data.status === "demo") !== data.lessonId.startsWith("demo-"))
      issues.push(
        `${source} · lessonId: Demo IDs are reserved for demo content.`,
      );
    if (data.status === "planned" && !data.draft)
      issues.push(`${source} · draft: set draft: true for planned lessons.`);
    if (
      data.status !== "demo" &&
      (!data.lessonId.startsWith(data.phaseId.slice(-2) + "-") ||
        !href.startsWith(`/learn/${data.phaseId}/${data.lessonId}-`))
    ) {
      issues.push(
        `${source} · slug: expected /learn/${data.phaseId}/${data.lessonId}-<slug>/ and a phase-matching lessonId.`,
      );
    }
    if (data.status === "published" && data.references.length === 0)
      issues.push(
        `${source} · references: published lessons need at least one reference.`,
      );
  }

  for (const { source, data } of input.questionSets) {
    unique(identifiers, "id", data.id, source);
    const lesson = data.lessonId
      ? checkLesson(data.lessonId, "lessonId", data.status, source)
      : undefined;
    const phase = data.phaseId ?? lesson?.phaseId;
    if (phase) {
      checkPhase(phase, source);
      unique(routes, "slug", reviewHref(data, phase), source);
    }
    for (const [i, question] of data.questions.entries()) {
      unique(identifiers, `questions[${i}].id`, question.id, source);
      const expectedPrefix =
        data.status === "demo"
          ? "demo-"
          : `${data.lessonId ?? phase?.slice(-2)}-Q`;
      if ((data.lessonId || phase) && !question.id.startsWith(expectedPrefix)) {
        issues.push(
          `${source} · questions[${i}].id: expected prefix "${expectedPrefix}".`,
        );
      }
    }
  }

  for (const { source, data } of input.practices) {
    unique(identifiers, "id", data.id, source);
    unique(routes, "slug", practiceHref(data), source);
    checkPhase(data.phaseId, source);
    if ((data.status === "demo") !== data.id.startsWith("demo-"))
      issues.push(`${source} · id: Demo IDs are reserved for demo content.`);
    if (new Set(data.lessonIds).size !== data.lessonIds.length)
      issues.push(`${source} · lessonIds: duplicate lesson relationship.`);
    data.lessonIds.forEach((id, i) => {
      const lesson = checkLesson(id, `lessonIds[${i}]`, data.status, source);
      if (lesson && lesson.phaseId !== data.phaseId)
        issues.push(
          `${source} · lessonIds[${i}]: lesson "${id}" does not belong to ${data.phaseId}.`,
        );
    });
    if (!components.has(data.componentKey))
      issues.push(
        `${source} · componentKey: unregistered key "${data.componentKey}".`,
      );
  }

  return issues;
}
