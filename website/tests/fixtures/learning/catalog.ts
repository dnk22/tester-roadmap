import { createContentRegistry } from "../../../src/features/content/contentRegistry.ts";
import type { ContentSource } from "../../../src/features/content/validateContent.ts";
import type { PracticeLink } from "../../../src/features/learning/learningResources.ts";
import type { Locale } from "../../../src/i18n/locales.ts";

const fixture = (file: string, metadata: unknown): ContentSource => ({
  source: "learning-fixtures/" + file,
  data: metadata,
});

const domain = {
  kind: "domain",
  id: "fixture-topic",
  slug: "fixture-topic",
  title: "Chủ đề thử nghiệm",
  description: "Danh mục dùng để kiểm tra cách hiển thị bố cục.",
  order: 1,
  status: "published",
  group: "foundational-knowledge",
};

const chapter = {
  kind: "module",
  id: "fixture-chapter",
  slug: "fixture-chapter",
  domainId: domain.id,
  title: "Chương thử nghiệm",
  description: "Chương có hai bài mẫu đã xuất bản.",
  order: 1,
  status: "published",
};

const guide = {
  type: "documentation",
  url: "https://starlight.astro.build/guides/pages/",
  provider: "Starlight",
  language: "en",
  access: "free",
  importance: "recommended",
};

const intro = {
  kind: "lesson",
  id: "fixture-intro",
  slug: "fixture-intro",
  moduleId: chapter.id,
  title: "Bài thử thứ nhất",
  description: "Nội dung Markdown mẫu.",
  order: 1,
  version: 2,
  estimatedMinutes: 8,
  difficulty: "beginner",
  status: "published",
  references: [{ ...guide, title: "Hướng dẫn trang Starlight" }],
};
const finish = {
  ...intro,
  id: "fixture-finish",
  slug: "fixture-finish",
  title: "Bài thử thứ hai",
  description: "Bản tiếng Việt còn hiệu lực.",
  estimatedMinutes: undefined,
  difficulty: undefined,
  references: [],
  order: 2,
};
const emptyChapter = {
  ...chapter,
  id: "fixture-empty",
  slug: "fixture-empty",
  title: "Chương chưa có bài",
  description: "Chương không có bài nào đã xuất bản.",
  order: 2,
};

const single = {
  ...domain,
  id: "fixture-single",
  slug: "fixture-single",
  title:
    "Tìm hiểu cách ghi nhận điều kiện kiểm thử trên nhiều thiết bị và phiên bản hệ điều hành khác nhau",
  subtitle: "Từ quan sát ban đầu đến một báo cáo có thể tái hiện",
  order: 2,
};
const zero = {
  ...domain,
  id: "fixture-zero",
  slug: "fixture-zero",
  title: "Chủ đề chưa có chương",
  order: 3,
};

export const registry = createContentRegistry([
  fixture("domain", domain),
  fixture("single", single),
  fixture("zero", zero),
  fixture("single-chapter", {
    ...chapter,
    id: "single-chapter",
    slug: "single-chapter",
    domainId: single.id,
    title:
      "Theo dõi hiện tượng và đối chiếu kết quả quan sát giữa hai môi trường thử nghiệm",
    description:
      "So sánh phiên bản, quyền truy cập, thiết bị và cách mở cùng một tệp để mô tả sự khác biệt mà không suy đoán nguyên nhân.",
  }),
  fixture("chapter", chapter),
  fixture("empty", emptyChapter),
  fixture("intro.vi", intro),
  fixture("intro.en", {
    ...intro,
    locale: "en",
    translatedFromVersion: 2,
    title: "First test lesson",
    description:
      "Compare what happens to the same document when it is opened in different environments, including the application version, device settings and access permissions.",
    references: [
      { ...guide, title: "Starlight page guide" },
      {
        ...guide,
        type: "internal",
        title: "Unavailable reference",
        url: "/learn/unmounted-fixture/",
      },
    ],
  }),
  fixture("finish.vi", finish),
  fixture("finish.en.stale", {
    ...finish,
    locale: "en",
    translatedFromVersion: 1,
    title: "Outdated English title",
    description: "Do not show this outdated translation.",
  }),
  fixture("draft-chapter", {
    ...chapter,
    id: "hidden-chapter",
    slug: "hidden-chapter",
    title: "Hidden chapter",
    order: 3,
    status: "draft",
  }),
  fixture("draft-lesson", {
    ...intro,
    id: "hidden-lesson",
    slug: "hidden-lesson",
    title: "Hidden draft",
    order: 3,
    status: "draft",
  }),
  fixture("archived-lesson", {
    ...intro,
    id: "archived-lesson",
    slug: "archived-lesson",
    title: "Hidden archive",
    order: 4,
    status: "archived",
  }),
]);

type Scenario = {
  kind: "domain" | "module" | "lesson";
  id: string;
  locale: Locale;
};
export const scenarios = {
  single: { kind: "domain", id: single.id, locale: "vi" },
  zero: { kind: "domain", id: zero.id, locale: "vi" },
  mixed: { kind: "module", id: chapter.id, locale: "en" },
  topic: { kind: "domain", id: domain.id, locale: "vi" },
  chapter: { kind: "module", id: chapter.id, locale: "vi" },
  empty: { kind: "module", id: emptyChapter.id, locale: "vi" },
  start: { kind: "lesson", id: intro.id, locale: "vi" },
  finish: { kind: "lesson", id: finish.id, locale: "vi" },
  english: { kind: "lesson", id: intro.id, locale: "en" },
  fallback: { kind: "lesson", id: finish.id, locale: "en" },
} satisfies Record<string, Scenario>;

const links = new Map<string, string>([["/learn/", "/learn/"]]);
for (const [name, { kind, id, locale }] of Object.entries(scenarios)) {
  const resolve = {
    domain: registry.resolveDomain,
    module: registry.resolveModule,
    lesson: registry.resolveLesson,
  }[kind];
  const entry = resolve(id, locale);
  if (entry) links.set(entry.href, "/__fixtures/learning/" + name + "/");
}

export const fixtureHref = (path: string) => links.get(path);

const practiceCatalogHref = "/practice/";

export const fixturePractice: readonly PracticeLink[] = [
  {
    kind: "internal",
    title: "Danh mục thực hành (fixture)",
    url: practiceCatalogHref,
    description: "Đích nội bộ hiện có để kiểm tra liên kết của fixture.",
  },
  {
    kind: "internal",
    title: "Unavailable practice",
    url: "/practice/unmounted-fixture/",
  },
];

export const fixtureResourceHref = (path: string) =>
  path === practiceCatalogHref ? path : fixtureHref(path);
