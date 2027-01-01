// Use an absolute end assertion: JavaScript "$" also matches before a final newline.
const LAB_PATH = /^\/_astro\/project-c-lab\.[A-Za-z0-9_-]+\.html(?![\s\S])/u;
const FIXTURE_PATH =
  /^\/_astro\/project-c-lab-fixture\.[A-Za-z0-9_-]+\.json(?![\s\S])/u;
const WORKBOOK_PATH =
  /^\/_astro\/project-c-lab-workbook\.[A-Za-z0-9_-]+\.xlsx(?![\s\S])/u;
const REVIEW_PATH =
  /^\/_astro\/project-c-lab-review\.[A-Za-z0-9_-]+\.html(?![\s\S])/u;

export function projectCLabHref(lab: string, fixture: string): string | null {
  if (!LAB_PATH.test(lab) || !FIXTURE_PATH.test(fixture)) return null;

  return `${lab}?${new URLSearchParams({ fixture })}`;
}

export function projectCLabWorkbookHref(workbook: string): string | null {
  return WORKBOOK_PATH.test(workbook) ? workbook : null;
}

export function projectCLabReviewHref(review: string): string | null {
  return REVIEW_PATH.test(review) ? review : null;
}
