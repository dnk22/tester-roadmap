import type { SiteContent } from "./siteContent.ts";

export function getProgressCatalog(content: SiteContent) {
  const lessons = content.learn.map(({ data, href }) => ({
    id: data.lessonId,
    title: data.title,
    phaseId: data.phaseId,
    href,
    demo: data.status === "demo",
  }));
  const questions = content.review.flatMap(({ data, href, phaseId }) =>
    data.questions.map((question) => ({
      id: question.id,
      title: data.title,
      phaseId,
      href,
      demo: data.status === "demo",
    })),
  );
  const practices = content.practice.map(({ data, href }) => ({
    id: data.id,
    title: data.title,
    phaseId: data.phaseId,
    href,
    demo: data.status === "demo",
  }));
  return {
    lessons,
    questions,
    practices,
    levels: content.levels,
    phases: content.phases,
  };
}

export type ProgressCatalog = ReturnType<typeof getProgressCatalog>;
