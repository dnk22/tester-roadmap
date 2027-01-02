const PROJECT_C_DEMO_PATH = /^\/_astro\/project-c-demo\.[A-Za-z0-9_-]+\.html$/u;
const PROJECT_C_FIXTURE_PATH =
  /^\/_astro\/project-c-teaching-fixture\.[A-Za-z0-9_-]+\.json$/u;

export function projectCTeachingHref(
  demo: string,
  fixture: string,
): string | null {
  if (
    !PROJECT_C_DEMO_PATH.test(demo) ||
    !PROJECT_C_FIXTURE_PATH.test(fixture)
  ) {
    return null;
  }

  return `${demo}?${new URLSearchParams({ fixture })}`;
}
