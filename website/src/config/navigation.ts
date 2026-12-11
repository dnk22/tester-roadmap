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
