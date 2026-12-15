import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { seedCanonicalFixture } from "../canonical-site/catalog.mjs";

export const firstPath = "/practice/alpha-observation/";
export const secondPath = "/practice/beta-observation/";
export const bothPath = "/practice/both-observations/";
export const nonePath = "/practice/no-related-lesson/";
export const forbidden = [
  "/practice/stock-draft/",
  "/practice/historical/",
  "/practice/stable-practice-a/",
  "/practice/unknown/",
  "/practice/alpha-observation/nested/",
];
export const sentinels = [
  "archivedpracticefixture",
  "draftpracticefixture",
  "stable-practice-draft",
  "stable-practice-archived",
];

function insertDoc(root, name, fields, body = "Technical fixture.") {
  const file = join(root, "src/content/docs", name);
  const frontmatter = Object.entries(fields)
    .map(([k, v]) => k + ": " + JSON.stringify(v))
    .join("\n");
  writeFileSync(file, "---\n" + frontmatter + "\n---\n\n" + body + "\n");
}
function writePractice(root, id, slug, lessonIds, title, overrides = {}) {
  const home = join(root, "src/content/practices");
  mkdirSync(home, { recursive: true });
  writeFileSync(
    join(home, id + ".json"),
    JSON.stringify({
      id,
      slug,
      lessonIds,
      moduleId: "stable-chapter-id",
      title,
      description: "Chỉ dùng trong fixture cô lập.",
      objectives: ["Quan sát điều kiện thử nghiệm"],
      context: "Bối cảnh thực hành giả lập",
      tasks: [
        {
          id: "look",
          description: "Ghi nhận trạng thái thử nghiệm",
          hint: "Đọc tiêu chí đã cho.",
        },
      ],
      type: "DOCUMENTATION_EDITOR",
      componentKey: "system-observation",
      engineVersion: 1,
      config: { topics: ["ram"], offerNotes: true },
      assessmentMethod: "UNASSESSED",
      status: "published",
      version: 1,
      references: [
        {
          title: "Tài liệu đọc thêm",
          type: "internal",
          provider: "TesterLab",
          language: "vi",
          access: "free",
          importance: "optional",
          url: "/learn/sample-topic/sample-chapter/interactive/#fixture-anchor",
        },
      ],
      ...overrides,
    }),
  );
}
export function seedPracticeFixture(root, firstEngine = {}) {
  seedCanonicalFixture(root);
  insertDoc(root, "learn/_unlinked.md", {
    kind: "lesson",
    id: "stable-unlinked",
    slug: "unlinked",
    title: "Bài không liên kết",
    description: "Bài mẫu không có bài thực hành.",
    order: 5,
    status: "published",
    moduleId: "stable-chapter-id",
    version: 1,
  });
  writeFileSync(
    join(root, "src/content/assessments/fixture-unlinked.json"),
    JSON.stringify({
      purpose: "LESSON_QUIZ",
      lessonId: "stable-unlinked",
      version: 1,
      count: 1,
    }),
  );
  insertDoc(root, "learn/_no-practice-topic.md", {
    kind: "domain",
    id: "empty-topic",
    slug: "empty-topic",
    title: "Chủ đề không có bài thực hành",
    description: "Dữ liệu kỹ thuật.",
    order: 2,
    status: "published",
    group: "foundational-knowledge",
  });
  writePractice(
    root,
    "stable-practice-a",
    "alpha-observation",
    ["stable-first"],
    "Thực hành A",
    firstEngine,
  );
  writePractice(
    root,
    "stable-practice-b",
    "beta-observation",
    ["stable-second"],
    "Thực hành B",
  );
  writePractice(
    root,
    "stable-practice-both",
    "both-observations",
    ["stable-first", "stable-second"],
    "Thực hành C",
  );
  writePractice(
    root,
    "stable-practice-none",
    "no-related-lesson",
    [],
    "Thực hành D",
  );
  writePractice(
    root,
    "stable-practice-draft",
    "stock-draft",
    ["stable-first"],
    "draftpracticefixture",
    { status: "draft" },
  );
  writePractice(
    root,
    "stable-practice-archived",
    "historical",
    ["stable-second"],
    "archivedpracticefixture",
    { status: "archived" },
  );
}
export const seedGenericConflict = (root) =>
  insertDoc(root, "practice-generic-alias.md", {
    title: "Colliding valid generic doc",
    description: "Fixture conflict",
    slug: "practice/historical/index",
  });
export const seedLegacyConflict = (root) =>
  writePractice(root, "duplicate-v1", "demo", [], "Draft collision", {
    status: "draft",
  });
export const seedEngineConflict = (root) =>
  writePractice(
    root,
    "unsupported-engine",
    "bad-engine",
    [],
    "No matching engine",
    { status: "draft", engineVersion: 99 },
  );

export const seedOrphanNamespace = (root) =>
  insertDoc(root, "unexpected-practice.md", {
    title: "Unexpected detail path",
    description: "Not a registered exercise.",
    slug: "practice/orphan/index",
  });

export function seedPublicConflict(root) {
  const home = join(root, "public/practice/stock-draft");
  mkdirSync(home, { recursive: true });
  writeFileSync(
    join(home, "index.html"),
    "<p>This public HTML must not own a draft route.</p>",
  );
}
