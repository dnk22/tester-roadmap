import { normalizeStaticPath } from "../../../../features/content/canonicalSite.ts";
import type { loadCanonicalSite } from "../../../../features/content/loadCanonicalSite.ts";

const moduleId = "foundation-f07";
const finalLessonId = "foundation-f07-testing-handoff-reporting";
const overview = "/learn/foundation/practical-testing-workflow-tools/";
const lesson = overview + "testing-handoff-reporting/";
export const projectLabPath = overview + "project-lab/";
export const projectLabSelfCheckPath = projectLabPath + "self-check/";

export interface ProjectLabNavigation {
  overview: string;
  lesson: string;
  quiz?: string;
}

type Site = Awaited<ReturnType<typeof loadCanonicalSite>>;
type ServerExports = {
  ProjectLab: typeof import("./ProjectLab.astro").default;
  ProjectLabSelfCheck: typeof import("./ProjectLabSelfCheck.astro").default;
};

function hasLabExports(article: object): article is ServerExports {
  return (
    "ProjectLab" in article &&
    typeof article.ProjectLab === "function" &&
    "ProjectLabSelfCheck" in article &&
    typeof article.ProjectLabSelfCheck === "function"
  );
}

export async function resolveProjectLab(site: Site) {
  const moduleRoute = site.byPath.get(overview);
  const lessonRoute = site.byPath.get(lesson);
  if (
    moduleRoute?.kind !== "module" ||
    moduleRoute.id !== moduleId ||
    lessonRoute?.kind !== "lesson" ||
    lessonRoute.id !== finalLessonId ||
    site.registry.resolveLesson(finalLessonId)?.entry.moduleId !== moduleId
  )
    return undefined;

  // A dynamic Astro page isn't in staticRouteOwners. Check the reserved
  // curriculum too, which includes lesson slugs that do not currently emit.
  for (const path of [projectLabPath, projectLabSelfCheckPath]) {
    const staticOwner = site.staticRouteOwners.find(
      (entry) => normalizeStaticPath(entry.path) === path,
    );
    const curriculumOwner = [...site.curriculum.lesson.values()].find(
      (entry) =>
        entry.moduleId === moduleId && overview + entry.slug + "/" === path,
    );
    if (staticOwner || curriculumOwner || site.byPath.has(path))
      throw new Error("F07 Project Lab route already has an owner: " + path);
  }

  // Only an eligible final lesson reaches this import, so an Overview-only
  // preview cannot bundle the Lab assets.
  const article = await site.article(lessonRoute.source);
  if (!hasLabExports(article)) return undefined;
  const quiz = site.routes.find(
    (route) => route.kind === "chapter-quiz" && route.id === moduleId,
  )?.path;
  return {
    Lab: article.ProjectLab,
    SelfCheck: article.ProjectLabSelfCheck,
    navigation: { overview, lesson, quiz } satisfies ProjectLabNavigation,
  };
}
