export const SECTIONS = [
  {
    id: "learn",
    label: "Học tập",
    href: "/learn/",
    description: "Xem lộ trình và bản thử nghiệm bài học.",
  },
  {
    id: "review",
    label: "Ôn tập",
    href: "/review/",
    description: "Thử một câu hỏi từ ngân hàng câu hỏi.",
  },
  {
    id: "practice",
    label: "Luyện tập",
    href: "/practice/",
    description: "Chạy bài mô phỏng với dữ liệu mẫu.",
  },
] as const;

export type Section = (typeof SECTIONS)[number];

export function getSection(pathname: string) {
  const firstSegment = pathname.split("/")[1];
  return SECTIONS.find(({ id }) => id === firstSegment);
}

export function getRouteSlug(href: string, section: Section["id"]) {
  return href.slice(section.length + 2, -1);
}

export function getRelatedLinks(
  lessonIds: readonly string[],
  data: Pick<
    import("../utils/siteContent.ts").SiteContent,
    "learn" | "review" | "practice"
  >,
) {
  return {
    learn: data.learn.find(({ data }) => lessonIds.includes(data.lessonId))
      ?.href,
    review: data.review.find(
      ({ data }) =>
        data.lessonId !== undefined && lessonIds.includes(data.lessonId),
    )?.href,
    practice: data.practice.find(({ data }) =>
      data.lessonIds.some((id) => lessonIds.includes(id)),
    )?.href,
  };
}
