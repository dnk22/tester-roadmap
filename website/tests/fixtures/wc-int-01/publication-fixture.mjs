import {
  manifestDigest,
  sortedManifest,
} from "../../../src/features/content/manifest/canonicalManifest.ts";

export const semantic = sortedManifest({
  schemaVersion: 1,
  domains: [{ id: "test-domain", status: "published" }],
  modules: [
    { id: "test-module", domainId: "test-domain", status: "published" },
  ],
  lessons: [
    {
      id: "test-lesson",
      moduleId: "test-module",
      version: 1,
      status: "published",
    },
  ],
  assessments: [
    {
      purpose: "LESSON_QUIZ",
      lessonId: "test-lesson",
      questionCount: 1,
      version: 1,
    },
    {
      purpose: "MODULE_QUIZ",
      moduleId: "test-module",
      questionCount: 1,
      version: 1,
    },
  ],
  practices: [],
});

export function release(sourceRevision, input = semantic) {
  const normalized = sortedManifest(input);
  return {
    ...normalized,
    sourceRevision,
    contentDigest: manifestDigest(normalized),
  };
}

export function bankQuestion(fields = {}) {
  const options = [
    { id: "first", content: "Tiếng Việt — kiểm thử" },
    { id: "second", content: "Lựa chọn thứ hai" },
  ];
  return {
    id: "test-question",
    lessonId: "test-lesson",
    type: "SINGLE_CHOICE",
    version: 1,
    status: "published",
    difficulty: "beginner",
    content: "Câu hỏi kiểm thử 🚦",
    options,
    correctAnswers: ["first"],
    explanation: "Giải thích thử nghiệm",
    references: [],
    translations: {
      en: {
        translatedFromVersion: 1,
        content: "Test prompt",
        options: [
          { id: "second", content: "Second" },
          { id: "first", content: "First" },
        ],
        explanation: "Test explanation",
        references: [],
      },
    },
    ...fields,
  };
}
