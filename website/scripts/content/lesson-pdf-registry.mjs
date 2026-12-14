import { fileURLToPath } from "node:url";
import { readCanonicalSources } from "./canonical-input.mjs";
import { validateContent } from "../../src/features/content/validateContent.ts";

const root = fileURLToPath(new URL("../../src/", import.meta.url));
const { content } = await readCanonicalSources(root);
const { canonical, english } = validateContent(content);
const lessons = [];
for (const lesson of canonical.lesson.values()) {
  const module = canonical.module.get(lesson.moduleId);
  const domain = canonical.domain.get(module.domainId);
  const published = [lesson, module, domain].every(
    (entry) => entry.status === "published",
  );
  for (const entry of [lesson, english.lesson.get(lesson.id)]) {
    if (!entry) continue;
    lessons.push({
      lessonId: lesson.id,
      domainId: domain.id,
      moduleId: module.id,
      slug: lesson.slug,
      title: entry.title,
      locale: entry.locale,
      version: lesson.version,
      published,
      current:
        entry.locale === "vi" ||
        entry.translatedFromVersion === lesson.version,
    });
  }
}
console.log(JSON.stringify(lessons));
