import { fileURLToPath } from "node:url";
import { readCanonicalSources } from "../../scripts/content/canonical-input.mjs";

// Scope the historical N01 business assertions without narrowing authoring
// validation or the real publication smoke, both of which read every module.
export async function readN01Sources() {
  const sources = await readCanonicalSources(
    fileURLToPath(new URL("../../src/", import.meta.url)),
  );
  const moduleId = "newbie-n01";
  const module = sources.content.find(
    ({ data }) => data.kind === "module" && data.id === moduleId,
  );
  const lessons = sources.content.filter(
    ({ data }) => data.kind === "lesson" && data.moduleId === moduleId,
  );
  const lessonIds = new Set(lessons.map(({ data }) => data.id));
  return {
    content: sources.content.filter(
      ({ data }) =>
        (data.kind === "domain" && data.id === module.data.domainId) ||
        (data.kind === "module" && data.id === moduleId) ||
        (data.kind === "lesson" && lessonIds.has(data.id)),
    ),
    assessments: sources.assessments.filter(({ data }) =>
      data.purpose === "LESSON_QUIZ"
        ? lessonIds.has(data.lessonId)
        : data.moduleId === moduleId,
    ),
    practices: sources.practices.filter(
      ({ data }) => data.moduleId === moduleId,
    ),
  };
}
