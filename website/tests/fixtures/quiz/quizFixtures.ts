import { createContentRegistry } from "../../../src/features/content/contentRegistry.ts";
import { createQuizSnapshot } from "../../../src/features/quiz/core/quizAssignment.ts";
import type { QuizQuestion } from "../../../src/features/quiz/core/quizSchemas.ts";
import { prepareQuizMarkdown } from "../../../src/features/quiz/workspace/prepareQuizMarkdown.ts";
import type {
  LocalizedMarkdown,
  QuestionPresentation,
  QuizDraft,
} from "../../../src/features/quiz/workspace/quizPresentation.ts";

export const fixtureNow = Date.parse("2026-12-12T00:00:00.000Z");
const attemptId = "40000000-0000-4000-8000-000000000004";
const options = [
  { id: "one", content: "Giá trị **đầu tiên**." },
  { id: "two", content: "Giá trị thứ hai." },
  {
    id: "three",
    content: "Giá trị thứ ba." + " Dữ liệu mẫu có nội dung dài.".repeat(6),
  },
];
const viPrompt = [
  "Ví dụ **minh họa** với `status`.",
  "",
  "| Mã | Trạng thái |",
  "| --- | --- |",
  "| 1 | Mẫu |",
  "",
  "```text",
  "Trạng thái: mẫu",
  "```",
  "",
  "![Biểu tượng TesterLab](/favicon.svg)",
  "",
  "Đọc [danh mục Quiz (fixture)](/quizzes/) hoặc xem <span>HTML không hỗ trợ</span>.",
].join("\n");
const enPrompt = "An **illustrative** example with `status`.";
const explanation =
  "**Giải thích mẫu** bằng Markdown, không phải đáp án chính thức.";

const source = {
  status: "published",
  slug: "fixture",
  title: "Fixture",
  description: "Demo",
  order: 1,
};
const registry = createContentRegistry([
  {
    source: "fixture-domain.md",
    data: {
      ...source,
      id: "fixture-domain",
      kind: "domain",
      group: "foundational-knowledge",
    },
  },
  {
    source: "fixture-module.md",
    data: {
      ...source,
      id: "fixture-module",
      kind: "module",
      domainId: "fixture-domain",
    },
  },
  {
    source: "fixture-lesson.md",
    data: {
      ...source,
      id: "fixture-lesson",
      kind: "lesson",
      moduleId: "fixture-module",
      version: 1,
    },
  },
]);

export const scenarios = {
  five: { count: 5, purpose: "CUSTOM_QUIZ", failFirst: false, restore: false },
  thirty: {
    count: 30,
    purpose: "CUSTOM_QUIZ",
    failFirst: false,
    restore: false,
  },
  fifty: {
    count: 50,
    purpose: "CUSTOM_QUIZ",
    failFirst: false,
    restore: false,
  },
  single: {
    count: 1,
    purpose: "LESSON_QUIZ",
    failFirst: false,
    restore: false,
  },
  ten: { count: 10, purpose: "MODULE_QUIZ", failFirst: true, restore: false },
  compact: {
    count: 11,
    purpose: "CUSTOM_QUIZ",
    failFirst: false,
    restore: true,
  },
  cap: { count: 200, purpose: "CUSTOM_QUIZ", failFirst: false, restore: false },
} as const;

type Scenario = (typeof scenarios)[keyof typeof scenarios];

export async function makeFixture({
  count,
  purpose,
  failFirst,
  restore,
}: Scenario) {
  const bank: QuizQuestion[] = Array.from({ length: count }, (_, index) => ({
    id: "fixture-question-" + (index + 1),
    lessonId: "fixture-lesson",
    type: index === 1 ? "MULTIPLE_CHOICE" : "SINGLE_CHOICE",
    content: index === 0 ? viPrompt : "Câu hỏi thử nghiệm " + (index + 1) + ".",
    options,
    correctAnswers: index === 1 ? ["one", "two"] : ["one"],
    explanation,
    difficulty: "beginner",
    references:
      index === 0
        ? [
            {
              title: "Demo ôn tập",
              url: "/quizzes/",
              provider: "TesterLab",
              type: "internal",
              language: "vi",
              access: "free",
              importance: "optional",
            },
          ]
        : [],
    status: "published",
    version: 1,
  }));
  const inputs = {
    registry,
    questions: bank,
    now: fixtureNow,
    random: () => 0,
  };
  const snapshot =
    purpose === "LESSON_QUIZ"
      ? createQuizSnapshot(
          { purpose, lessonId: "fixture-lesson", attemptId },
          {
            ...inputs,
            assessment: {
              purpose,
              lessonId: "fixture-lesson",
              version: 1,
              count,
            },
          },
        )
      : purpose === "MODULE_QUIZ"
        ? createQuizSnapshot(
            { purpose, moduleId: "fixture-module", attemptId },
            {
              ...inputs,
              assessment: {
                purpose,
                moduleId: "fixture-module",
                version: 1,
                count,
              },
            },
          )
        : createQuizSnapshot(
            {
              purpose,
              scope: { scopeType: "GLOBAL", scopeId: "global" },
              mode: "ALL",
              count: "ALL",
              attemptId,
            },
            inputs,
          );

  const optionTranslations = [
    "The **first** value.",
    "The second value.",
    "The third value.",
  ];
  const translatedOptions = Object.fromEntries(
    await Promise.all(
      options.map(
        async ({ id, content }, index) =>
          [id, await prepare(content, optionTranslations[index])] as const,
      ),
    ),
  );
  const vietnameseOptions = Object.fromEntries(
    Object.entries(translatedOptions).map(([id, entry]) => [
      id,
      { vi: entry.vi },
    ]),
  );
  const content = Object.fromEntries(
    await Promise.all(
      bank.map(async (question, index) => [
        question.id,
        {
          questionVersion: question.version,
          prompt: await prepare(
            question.content,
            index === 0 ? enPrompt : undefined,
          ),
          options: index === 0 ? translatedOptions : vietnameseOptions,
        } satisfies QuestionPresentation,
      ]),
    ),
  );
  const feedback = await prepare(
    explanation,
    "**Sample explanation**, not an official answer.",
  );
  const draft: QuizDraft = {
    attemptId,
    ...(restore
      ? {
          activeQuestionId: "fixture-question-2",
          answers: {
            "fixture-question-1": ["one"],
            "fixture-question-2": ["one", "two"],
          },
        }
      : { answers: {} }),
  };
  return { snapshot, content, draft, feedback, failFirst };
}

async function prepare(vi: string, en?: string): Promise<LocalizedMarkdown> {
  return {
    vi: await prepareQuizMarkdown(vi),
    ...(en ? { en: await prepareQuizMarkdown(en) } : {}),
  };
}

export type QuizFixture = Awaited<ReturnType<typeof makeFixture>>;
