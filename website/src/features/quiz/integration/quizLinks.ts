import { quizLocalUrl } from "../workspace/quizPresentation.ts";

export function createQuizLinks(
  lessons: readonly { id: string; path: string }[],
  emitted: readonly string[],
) {
  const key = (path: string) => path.replace(/\/+$/u, "") + "/";
  const paths = new Map(emitted.map((path) => [key(path), path]));
  const byId = new Map(
    lessons
      .filter(({ path }) => paths.has(key(path)))
      .map(({ id, path }) => [id, path]),
  );
  function resolveInternalHref(href: string) {
    if (!quizLocalUrl(href)) return undefined;
    const url = new URL(href, "https://testerlab.invalid");
    const matched = paths.get(key(url.pathname));
    return matched ? matched + url.search + url.hash : undefined;
  }
  return {
    resolveInternalHref,
    resolveLessonHref: (id: string) => byId.get(id),
  };
}
