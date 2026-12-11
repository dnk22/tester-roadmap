import type { SiteContent } from "../utils/siteContent.ts";

export const SECTIONS = [
  {
    id: "learn",
    label: "Học tập",
    href: "/learn/",
    description: "Đi theo lộ trình và đọc bài học theo từng chủ đề.",
  },
  {
    id: "review",
    label: "Ôn tập",
    href: "/review/",
    description: "Kiểm tra cách hiểu với câu hỏi và lời giải thích.",
  },
  {
    id: "practice",
    label: "Luyện tập",
    href: "/practice/",
    description: "Thử tình huống kiểm thử trong workspace mô phỏng.",
  },
] as const;

export type Section = (typeof SECTIONS)[number];
export type SectionId = Section["id"];
export type RelatedLinks = Partial<Record<SectionId, string>>;

export function getSection(pathname: string) {
  return SECTIONS.find(({ id }) => pathname.split("/")[1] === id);
}

export function getRouteSlug(href: string, section: SectionId) {
  return href.slice(section.length + 2, -1);
}

export function getSectionItems(content: SiteContent, section: SectionId) {
  if (section === "learn") {
    return content.learn.map(({ data, href }) => ({
      ...data,
      href,
    }));
  }
  return content[section].map(({ data, href, phaseId }) => ({
    ...data,
    href,
    phaseId,
  }));
}

type LinkContent = Pick<
  SiteContent,
  "learn" | "review" | "practice" | "phasePages"
>;

export function getRelatedLinks(
  lessonIds: readonly string[],
  content: LinkContent,
  phaseId?: string,
): RelatedLinks {
  const candidates = {
    learn: content.learn.filter(({ data }) =>
      lessonIds.includes(data.lessonId),
    ),
    review: content.review.filter(
      ({ data }) => data.lessonId && lessonIds.includes(data.lessonId),
    ),
    practice: content.practice.filter(({ data }) =>
      data.lessonIds.some((id) => lessonIds.includes(id)),
    ),
  };

  const result: RelatedLinks = {};
  for (const { id } of SECTIONS) {
    const [entry, second] = candidates[id];
    const phase = phaseId && content.phasePages[id][phaseId];
    const phaseReview =
      id === "review"
        ? content.review.find(
            ({ data }) =>
              data.status === "published" && data.phaseId === phaseId,
          )
        : undefined;
    const href = entry && !second ? entry.href : phase || phaseReview?.href;
    if (href) result[id] = href;
  }
  return result;
}

export function getLessonNeighbors(
  path: string,
  lessons: SiteContent["learn"],
) {
  const ordered = lessons
    .filter(({ data }) => data.status === "published")
    .toSorted(
      (a, b) =>
        a.data.phaseId.localeCompare(b.data.phaseId) ||
        a.data.order - b.data.order,
    );
  const index = ordered.findIndex(({ href }) => href === path);
  return index < 0
    ? {}
    : { previous: ordered[index - 1], next: ordered[index + 1] };
}
