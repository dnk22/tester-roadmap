import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  AssignedQuestion,
  QuizAssignment,
} from "../src/features/quiz/core/quizContracts.ts";
import { prepareQuizMarkdown } from "../src/features/quiz/workspace/prepareQuizMarkdown.ts";
import {
  quizSelection,
  quizSubmission,
  readQuizDraft,
} from "../src/features/quiz/workspace/quizDraft.ts";
import {
  localizedMarkdown,
  quizLinkUrl,
  quizLocalUrl,
  selectQuestionPresentation,
} from "../src/features/quiz/workspace/quizPresentation.ts";

const single: AssignedQuestion = {
  questionId: "one",
  questionVersion: 1,
  lessonId: "fixture-lesson",
  type: "SINGLE_CHOICE",
  content: "Fixture",
  options: [
    { id: "a", content: "First" },
    { id: "b", content: "Second" },
  ],
};
const multi: AssignedQuestion = {
  ...single,
  questionId: "two",
  type: "MULTIPLE_CHOICE",
};
const assignment: QuizAssignment = {
  attemptId: "40000000-0000-4000-8000-000000000004",
  purpose: "CUSTOM_QUIZ",
  scope: { scopeType: "GLOBAL", scopeId: "global" },
  mode: "ALL",
  assessmentVersion: null,
  questions: [single, multi],
  createdAt: "2026-12-12T00:00:00.000Z",
  expiresAt: "2026-12-19T00:00:00.000Z",
};

test("restores active and selected stable IDs for the exact assignment only", () => {
  const draft = {
    attemptId: assignment.attemptId,
    activeQuestionId: "two",
    answers: { two: ["b", "b", "missing", "a"], one: ["a"], foreign: ["a"] },
  };
  assert.deepEqual(readQuizDraft(assignment, draft), {
    activeIndex: 1,
    answers: new Map([
      ["one", ["a"]],
      ["two", ["a", "b"]],
    ]),
  });
  assert.deepEqual(
    readQuizDraft(assignment, { ...draft, attemptId: "foreign" }),
    {
      activeIndex: 0,
      answers: new Map(),
    },
  );
  assert.equal(
    readQuizDraft(assignment, { ...draft, activeQuestionId: "foreign" })
      .activeIndex,
    0,
  );
  assert.deepEqual(quizSelection(single, ["a", "b"]), []);
  assert.deepEqual(quizSelection(multi, ["b", "missing"]), ["b"]);
});

test("builds a complete submission in pinned question and option order only", () => {
  assert.equal(
    quizSubmission(assignment, new Map([["one", ["a"]]])),
    undefined,
  );
  assert.equal(
    quizSubmission(
      assignment,
      new Map([
        ["one", ["a", "b"]],
        ["two", ["a"]],
      ]),
    ),
    undefined,
  );
  assert.equal(
    quizSubmission({ ...assignment, questions: [] }, new Map()),
    undefined,
  );
  assert.deepEqual(
    quizSubmission(
      assignment,
      new Map([
        ["two", ["b", "a"]],
        ["one", ["a"]],
      ]),
    ),
    {
      attemptId: assignment.attemptId,
      answers: [
        { questionId: "one", selectedAnswerIds: ["a"] },
        { questionId: "two", selectedAnswerIds: ["a", "b"] },
      ],
    },
  );
});

test("uses only supplied EN text and explicitly falls back to Vietnamese", () => {
  assert.deepEqual(localizedMarkdown({ vi: ["VI"] }, "en"), {
    nodes: ["VI"],
    locale: "vi",
    fallback: true,
  });
  assert.deepEqual(localizedMarkdown({ vi: ["VI"], en: ["EN"] }, "en"), {
    nodes: ["EN"],
    locale: "en",
    fallback: false,
  });
  assert.deepEqual(localizedMarkdown({ vi: ["VI"], en: ["EN"] }, "vi"), {
    nodes: ["VI"],
    locale: "vi",
    fallback: false,
  });
});

test("switches the whole question only when all translations match its pinned revision", () => {
  const vi = { vi: ["VI"] };
  const bilingual = { vi: ["VI"], en: ["EN"] };
  const presentation = {
    questionVersion: 1,
    prompt: bilingual,
    options: { a: bilingual, b: bilingual },
  };
  assert.equal(
    selectQuestionPresentation(single, presentation, "en").locale,
    "en",
  );
  assert.equal(
    selectQuestionPresentation(
      single,
      { ...presentation, options: { a: bilingual, b: vi } },
      "en",
    ).locale,
    "vi",
  );
  const stale = selectQuestionPresentation(
    single,
    { ...presentation, questionVersion: 2 },
    "en",
  );
  assert.equal(stale.fallback, true);
  assert.deepEqual(stale.prompt, { vi: ["Fixture"] });
  assert.deepEqual(stale.options.b, { vi: ["Second"] });
});
test("admits only local assets, approved-shaped links and simple anchors", () => {
  for (const invalid of [
    "//example.com",
    "/\\example.com",
    "https://u:p@example.com",
    "https://example.com/ q",
    "data:,x",
    "javascript:blocked",
    "file:///sample",
    "../sample",
  ])
    assert.equal(quizLinkUrl(invalid), undefined, invalid);
  assert.equal(quizLinkUrl("/learn/demo/"), "/learn/demo/");
  assert.equal(quizLinkUrl("https://example.com"), "https://example.com/");
  assert.equal(quizLinkUrl("#mục-1"), "#mục-1");
  assert.equal(quizLocalUrl("https://example.com/asset"), undefined);
});

test("projects supported Markdown while excluding raw HTML and unapproved attributes/links", async () => {
  const nodes = await prepareQuizMarkdown(
    [
      "**Bold** and `code`.",
      "",
      "| A | B |",
      "| - | - |",
      "| a | b |",
      "",
      "```text",
      "sample <",
      "```",
      "",
      "[local](/review/demo/) [blocked](data:,x)",
      "",
      "![local image](/favicon.svg) ![remote image](https://example.com/image)",
      "",
      '<aside data-marker="raw-block">Raw block</aside>',
      "",
      "<b>Readable text</b>",
    ].join("\n"),
  );
  const serialized = JSON.stringify(nodes);
  for (const tag of ["strong", "code", "table", "pre", "img", "a"])
    assert.ok(serialized.includes('"tag":"' + tag + '"'), tag);
  assert.match(serialized, /"href":"\/review\/demo\//u);
  assert.match(serialized, /"src":"\/favicon.svg"/u);
  assert.match(serialized, /Readable text/u);
  assert.doesNotMatch(
    serialized,
    /raw-block|Raw block|data:,x|example\.com|<b>|"tag":"aside"/u,
  );
  assert.match(serialized, /sample </u);
});

test("concurrent projection does not share content across callers", async () => {
  const inputs = ["One", "Two", "Three"];
  const projected = await Promise.all(inputs.map(prepareQuizMarkdown));
  for (const [index, nodes] of projected.entries())
    assert.deepEqual(nodes, [{ tag: "p", children: [inputs[index]] }]);
});

test("projects reference links, local reference images and first definitions", async () => {
  const nodes = await prepareQuizMarkdown(
    [
      "[Bài học][lesson] ![Hình][image] [Blocked][unsafe]",
      "",
      "[lesson]: /learn/",
      "[lesson]: /practice/",
      "[image]: /favicon.svg",
      "[unsafe]: javascript:alert(1)",
    ].join("\n"),
  );
  assert.deepEqual(nodes, [
    {
      tag: "p",
      children: [
        { tag: "a", href: "/learn/", children: ["Bài học"] },
        " ",
        { tag: "img", src: "/favicon.svg", alt: "Hình", children: [] },
        " ",
        "Blocked",
      ],
    },
  ]);
});

test("preserves nested lists, non-default numbering, GFM and code structure", async () => {
  const nodes = await prepareQuizMarkdown(
    [
      "3. **Một**",
      "   - *Hai*",
      "   - ~~Ba~~",
      "",
      "> `CPU`",
      "",
      "| A | B |",
      "| - | - |",
      "| C |",
      "",
      "```text",
      "  x < y",
      "```",
    ].join("\n"),
  );
  const serialized = JSON.stringify(nodes);
  for (const tag of [
    "ol",
    "ul",
    "li",
    "strong",
    "em",
    "del",
    "blockquote",
    "thead",
    "tbody",
    "th",
    "td",
    "pre",
    "code",
  ])
    assert.ok(serialized.includes('"tag":"' + tag + '"'), tag);
  assert.match(serialized, /"start":3/u);
  assert.match(serialized, /"tag":"td","children":\[\]/u);
  assert.match(serialized, /  x < y\\n/u);
  assert.deepEqual(await prepareQuizMarkdown(""), []);
});

test("does not project dangerous links, remote images or raw HTML attributes", async () => {
  const nodes = await prepareQuizMarkdown(
    '[one](javascript:alert(1)) [two](//example.com) ![alt](https://example.com/img) <img src="/favicon.svg" onerror="alert(1)">',
  );
  const serialized = JSON.stringify(nodes);
  assert.doesNotMatch(
    serialized,
    /javascript:|example\.com|onerror|favicon\.svg|"tag":"a"|"tag":"img"/u,
  );
  assert.match(serialized, /one.*two.*alt/u);
});
