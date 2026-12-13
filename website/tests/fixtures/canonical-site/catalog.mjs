import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const topic = "/learn/sample-topic/";
export const chapter = topic + "sample-chapter/";
export const reading = chapter + "reading/";
export const interactive = chapter + "interactive/";
export const absent = [
  chapter + "unreleased/",
  chapter + "historical/",
  chapter + "renamed/",
];
export const sentinels = [
  "draftkernelfixture",
  "archivekernelfixture",
  "draftislandfixture",
  "draftartfixture",
  "stable-draft",
  "stable-archived",
];

function item(kind, id, slug, title, fields = {}) {
  return {
    kind,
    id,
    slug,
    title,
    description: "Isolated technical fixture, not curriculum.",
    order: 1,
    status: "published",
    ...fields,
  };
}
function author(root, path, data, body = "") {
  const filename = join(root, "src/content/docs", path);
  mkdirSync(dirname(filename), { recursive: true });
  const header = Object.entries(data)
    .map(([key, value]) => key + ": " + JSON.stringify(value))
    .join("\n");
  writeFileSync(filename, "---\n" + header + "\n---\n\n" + body + "\n");
}
const lesson = (id, slug, title, rest) =>
  item("lesson", id, slug, title, {
    moduleId: "stable-chapter-id",
    version: 1,
    ...rest,
  });

export function seedCanonicalFixture(root) {
  author(
    root,
    "learn/_odd-topic-file.md",
    item("domain", "stable-topic-id", "sample-topic", "Chủ đề kỹ thuật", {
      group: "foundational-knowledge",
    }),
    "## Tài liệu chủ đề\n\nĐọc tài liệu kiểm tra kỹ thuật.",
  );
  author(
    root,
    "learn/_chapter-source.mdx",
    item("module", "stable-chapter-id", "sample-chapter", "Chương kỹ thuật", {
      domainId: "stable-topic-id",
    }),
    "## Tổng quan kỹ thuật",
  );
  author(
    root,
    "learn/_renamed.md",
    lesson("stable-first", "reading", "Ví dụ đọc tài liệu", {
      references: [
        {
          title: "Xem mốc MDX",
          url: interactive + "#fixture-anchor",
          type: "internal",
          provider: "TesterLab",
          language: "vi",
          access: "free",
          importance: "optional",
        },
        {
          title: "Không xuất bản",
          url: chapter + "historical/#old",
          type: "internal",
          provider: "TesterLab",
          language: "vi",
          access: "free",
          importance: "optional",
        },
      ],
    }),
    "## Điều kiện thử nghiệm\n\nreadablekernelfixture\n\n```text\nfixture code\n```",
  );
  author(
    root,
    "learn/_expected.mdx",
    lesson("stable-second", "interactive", "Ví dụ Markdown mở rộng", {
      order: 2,
    }),
    'import Term from "../../../features/learning/Term.astro";\n\n## Đọc MDX\n\nNative MDX works without scripts.\n\n### Fixture anchor\n\n<Term term="Automated check" gloss="kiểm tra tự động" locale="vi" />',
  );
  author(
    root,
    "learn/_unreleased.mdx",
    lesson("stable-draft", "unreleased", "Bản nháp", {
      order: 3,
      status: "draft",
    }),
    'import Hidden from "../../../fixtures/CatalogDraft.tsx";\nimport draft from "../../../fixtures/draftartfixture.svg";\n\ndraftkernelfixture\n\n<Hidden client:load />\n\n<img src={draft.src} alt="Unpublished artifact" />',
  );
  author(
    root,
    "learn/_historical.md",
    lesson("stable-archived", "historical", "Bản lưu", {
      order: 4,
      status: "archived",
    }),
    "archivekernelfixture",
  );
  author(
    root,
    "generic-only.md",
    {
      title: "Generic fixture document",
      description: "Generic docs own their route.",
    },
    "Native generic Starlight document.",
  );
  mkdirSync(join(root, "src/fixtures"), { recursive: true });
  writeFileSync(
    join(root, "src/fixtures/CatalogDraft.tsx"),
    "export default function CatalogDraft(){return <p>draftislandfixture</p>;}",
  );
  writeFileSync(
    join(root, "src/fixtures/draftartfixture.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><title>draftartfixture</title><rect width="24" height="24"/></svg>',
  );
  const assessments = [
    { purpose: "LESSON_QUIZ", lessonId: "stable-first", version: 1, count: 1 },
    { purpose: "LESSON_QUIZ", lessonId: "stable-second", version: 1, count: 1 },
    {
      purpose: "MODULE_QUIZ",
      moduleId: "stable-chapter-id",
      version: 1,
      count: 1,
    },
  ];
  mkdirSync(join(root, "src/content/assessments"), { recursive: true });
  for (const [i, entry] of assessments.entries())
    writeFileSync(
      join(root, "src/content/assessments/fixture-" + i + ".json"),
      JSON.stringify(entry),
    );
}
export function seedReservedCollision(root) {
  author(
    root,
    "generic-route-alias.md",
    {
      title: "Unintended generic route",
      description: "This generic route overlaps a draft.",
      slug: "learn/sample-topic/sample-chapter/unreleased/index",
    },
    "Not publishable.",
  );
}
export function seedExplicitCollision(root) {
  const file = join(
    root,
    "src/pages/learn/sample-topic/sample-chapter/historical.mdx",
  );
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, "## Astro MDX route intersecting archived content");
}
export function seedMisplacedCanonical(root) {
  author(
    root,
    "learn/unprefixed.md",
    lesson("misplaced", "misplaced", "Cannot auto-route", { order: 8 }),
    "Not publishable.",
  );
}
