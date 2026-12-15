import { appendFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  seedBilingual,
  featured,
  fallback,
} from "../routed-locale/catalog.mjs";
import {
  firstPath,
  secondPath,
  bothPath,
} from "../practice-catalog/catalog.mjs";
import { bankQuestion } from "./publication-fixture.mjs";

export const paths = {
  viLesson: featured,
  enLesson: "/en" + featured,
  fallback: "/en" + fallback,
  chapter: "/learn/sample-topic/sample-chapter/quiz/",
  secondChapter: "/learn/sample-topic/another-chapter/quiz/",
  secondLesson: fallback,
  secondModuleLessons: [
    "/learn/sample-topic/another-chapter/unlinked/",
    "/learn/sample-topic/another-chapter/another-reading/",
  ],
  observation: firstPath,
  boundaries: secondPath,
  report: bothPath,
};
export const sentinel = "isolated-full-candidate-wc";
const lessons = [
  "stable-first",
  "stable-second",
  "stable-unlinked",
  "wc-fourth",
];

async function writeJson(file, value) {
  await writeFile(file, JSON.stringify(value) + "\n");
}
export async function seedFullCatalog(root) {
  await seedBilingual(root);
  const src = join(root, "src"),
    docs = join(src, "content/docs/learn");
  await rm(join(docs, "_no-practice-topic.md"));
  await writeFile(
    join(docs, "_second-chapter.md"),
    `---
kind: module
id: wc-second-chapter
slug: another-chapter
domainId: stable-topic-id
order: 2
status: published
title: Chương kỹ thuật thứ hai
description: Chỉ dành cho kiểm thử cô lập.
---

## Tổng quan chương
${sentinel}
`,
  );
  const unlinked = join(docs, "_unlinked.md");
  await writeFile(
    unlinked,
    (await readFile(unlinked, "utf8")).replace(
      'moduleId: "stable-chapter-id"',
      'moduleId: "wc-second-chapter"',
    ),
  );
  await writeFile(
    join(docs, "_fourth.md"),
    `---
kind: lesson
id: wc-fourth
moduleId: wc-second-chapter
slug: another-reading
version: 1
order: 6
status: published
title: Bài kỹ thuật thứ tư
description: Chỉ dành cho kiểm thử cô lập.
---

## Ví dụ đọc
${sentinel}
`,
  );
  const assessments = join(src, "content/assessments");
  for (const [i, lessonId] of lessons.entries())
    await writeJson(
      join(
        assessments,
        i < 2
          ? `fixture-${i}.json`
          : i === 2
            ? "fixture-unlinked.json"
            : "wc-fourth.json",
      ),
      {
        purpose: "LESSON_QUIZ",
        lessonId,
        version: 1,
        count: 5,
      },
    );
  await writeJson(join(assessments, "fixture-2.json"), {
    purpose: "MODULE_QUIZ",
    moduleId: "stable-chapter-id",
    version: 1,
    count: 10,
  });
  await writeJson(join(assessments, "wc-second-chapter.json"), {
    purpose: "MODULE_QUIZ",
    moduleId: "wc-second-chapter",
    version: 1,
    count: 10,
  });

  const practices = join(src, "content/practices");
  await rm(join(practices, "stable-practice-none.json"));
  async function replace(id, patch) {
    const file = join(practices, id + ".json");
    await writeJson(file, {
      ...JSON.parse(await readFile(file, "utf8")),
      ...patch,
    });
  }
  await replace("stable-practice-a", {
    engineVersion: 2,
    version: 2,
    config: { topics: ["os", "cpu", "ram", "storage"], offerNotes: true },
  });
  await replace("stable-practice-b", {
    type: "SIMULATOR",
    componentKey: "boundary-values",
    assessmentMethod: "AUTOMATIC",
    config: { minimum: 18, maximum: 60, technique: "three-value" },
  });
  await replace("stable-practice-both", {
    type: "TESTING_SANDBOX",
    componentKey: "registration-report",
    assessmentMethod: "SELF_ASSESSMENT",
    config: {
      minimumAliasLength: 3,
      maximumAliasLength: 12,
      minimumAge: 18,
      maximumAge: 60,
      defects: ["reject-upper-age"],
    },
  });

  await mkdir(join(src, "fixtures"), { recursive: true });
  await writeFile(
    join(src, "fixtures/wc-full-diagram.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32"><title>Test flow</title><rect width="120" height="32" rx="6" fill="#ea5b27"/></svg>',
  );
  const body = join(docs, "_expected.mdx");
  await appendFile(
    body,
    `
import Interactive from "../../../features/learning/interactive/InteractiveBlock.astro";
import diagram from "../../../fixtures/wc-full-diagram.svg";

<img src={diagram.src} alt="Sơ đồ kỹ thuật cô lập" />

<Interactive locale="vi" definition={{ id:"wc-steps", engineKey:"step-flow",engineVersion:1,
  config:{title:"Chuỗi bước kỹ thuật",steps:[{title:"Nhập",description:"Nhập dữ liệu"},{title:"Kiểm tra",description:"Đọc phản hồi"}]}}} />

<Interactive locale="vi" definition={{ id:"wc-range",engineKey:"range-simulator",engineVersion:1,
  config:{title:"Mô phỏng ngưỡng kỹ thuật",capacityGiB:8,maxDemandGiB:16,initialDemandGiB:4}}} />
`,
  );

  // Answers live only in this disposable publication input. The same copied
  // frontend contains no alternative runtime or embedded grading source.
  return lessons.flatMap((lessonId, index) =>
    Array.from({ length: 10 }, (_, i) => ({
      question: bankQuestion({
        id: `wc-technical-q-${index + 1}-${String(i + 1).padStart(2, "0")}`,
        lessonId,
        content: `Câu hỏi kỹ thuật cô lập ${index + 1}.${i + 1}`,
        explanation: "historical-feedback-wc-only",
      }),
    })),
  );
}
