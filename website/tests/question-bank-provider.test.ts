import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  localizePublishedQuestion,
  questionBankPageSchema,
} from "../src/features/quiz/provider/questionBankContract.ts";
import { createQuestionBankProvider } from "../src/features/quiz/provider/questionBankProvider.ts";
import { prepareQuizMarkdown } from "../src/features/quiz/workspace/prepareQuizMarkdown.ts";

const scope = { scopeType: "GLOBAL", scopeId: "global" } as const;
const lesson = { scopeType: "LESSON", scopeId: "fixture-lesson" } as const;
const questionBankRevision = "9007199254740993";
const question = {
  id: "fixture-question-a",
  lessonId: lesson.scopeId,
  version: 2,
  type: "SINGLE_CHOICE",
  difficulty: "beginner",
  content: "  **Câu hỏi**\n",
  options: [
    { id: "yes", content: "Có" },
    { id: "no", content: "Không" },
  ],
  translations: {
    en: {
      translatedFromVersion: 2,
      content: "Current English stem",
      options: [
        { id: "yes", content: "Yes" },
        { id: "no", content: "No" },
      ],
    },
  },
};
const cursor = { scope, afterId: question.id, questionBankRevision };
const page = { questionBankRevision, questions: [question], nextCursor: null };

const buildExpectation = { schemaVersion: 1, contentDigest: "d".repeat(64) };
const wireExpectation = {
  p_expected_schema_version: 1,
  p_expected_content_digest: buildExpectation.contentDigest,
};

function providerFor(response: unknown, status = 200) {
  const requests: { url: URL; schema: string | null; body: unknown }[] = [];
  const client = createClient("https://fixture.invalid", "inert-fixture", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: async (url, init) => {
        requests.push({
          url: new URL(String(url)),
          schema: new Headers(init?.headers).get("Content-Profile"),
          body: JSON.parse(String(init?.body)),
        });
        return Response.json(response, { status });
      },
    },
  });
  return {
    provider: createQuestionBankProvider(client, buildExpectation),
    requests,
  };
}

test("uses the two approved RPCs with exact schema, scope, cursor and bounds", async () => {
  const first = providerFor({ ...page, nextCursor: cursor });
  assert.deepEqual(await first.provider.getPage(scope, null, 1), {
    ok: true,
    value: { ...page, nextCursor: cursor },
  });
  assert.equal(
    first.requests[0]?.url.pathname,
    "/rest/v1/rpc/get_published_questions",
  );
  assert.equal(first.requests[0]?.schema, "api");
  assert.deepEqual(first.requests[0]?.body, {
    p_scope: scope,
    ...wireExpectation,
    p_cursor: null,
    p_limit: 1,
  });

  const nextPage = {
    ...page,
    questions: [{ ...question, id: "fixture-question-b" }],
  };
  const next = providerFor(nextPage);
  assert.deepEqual(await next.provider.getPage(scope, cursor), {
    ok: true,
    value: nextPage,
  });
  assert.deepEqual(next.requests[0]?.body, {
    p_scope: scope,
    ...wireExpectation,
    p_cursor: cursor,
    p_limit: 20,
  });

  const summary = {
    questionBankRevision,
    total: 2,
    groups: [{ scopeId: "fixture-domain", count: 2 }],
  };
  const grouped = providerFor(summary);
  assert.deepEqual(await grouped.provider.getSummary(scope), {
    ok: true,
    value: summary,
  });
  assert.equal(
    grouped.requests[0]?.url.pathname,
    "/rest/v1/rpc/get_question_bank_summary",
  );
  assert.deepEqual(grouped.requests[0]?.body, {
    p_scope: scope,
    ...wireExpectation,
  });
});

test("invalid or cross-scope inputs fail without sending an RPC", async () => {
  const { provider, requests } = providerFor(page);
  for (const result of [
    await provider.getPage(lesson, cursor),
    await provider.getPage(scope, cursor, 0),
    await provider.getPage(scope, cursor, 101),
    await provider.getPage(scope, cursor, 1.5),
    await provider.getPage({ scopeType: "LESSON", scopeId: "Not-valid" }),
    await provider.getPage(scope, {
      ...cursor,
      questionBankRevision: "9223372036854775808",
    }),
    await provider.getPage(scope, { ...cursor, questionBankRevision: "01" }),
    await provider.getPage(scope, { ...cursor, afterId: " " }),
  ])
    assert.deepEqual(result, { ok: false, reason: "VALIDATION_ERROR" });
  assert.equal(requests.length, 0);
});

test("never accepts grading fields, stale EN units, malformed options or unsafe revision encodings", () => {
  const en = question.translations.en;
  for (const entry of [
    { ...question, correctAnswerIds: ["yes"] },
    { ...question, explanation: "not presentation data" },
    {
      ...question,
      options: [
        { ...question.options[0], isCorrect: true },
        question.options[1],
      ],
    },
    { ...question, options: [question.options[0], question.options[0]] },
    {
      ...question,
      translations: { en: { ...en, explanation: "not presentation data" } },
    },
    { ...question, translations: { en: { ...en, translatedFromVersion: 1 } } },
    {
      ...question,
      translations: {
        en: {
          ...en,
          options: [{ id: "different", content: "Different" }, en.options[1]],
        },
      },
    },
    { ...question, version: 2_147_483_648 },
  ])
    assert.equal(
      questionBankPageSchema.safeParse({ ...page, questions: [entry] }).success,
      false,
    );
  assert.equal(
    questionBankPageSchema.safeParse({
      ...page,
      questionBankRevision: Number(questionBankRevision),
    }).success,
    false,
  );
  assert.equal(
    questionBankPageSchema.safeParse({
      ...page,
      questionBankRevision: "9223372036854775807",
    }).success,
    true,
  );
});

test("projects a whole current EN unit or explicit VI fallback without trimming Markdown", () => {
  const parsed = questionBankPageSchema.parse(page);
  const current = parsed.questions[0];
  assert.ok(current);
  assert.deepEqual(localizePublishedQuestion(current, "en"), {
    locale: "en",
    isFallback: false,
    content: "Current English stem",
    options: question.translations.en.options,
  });
  assert.deepEqual(
    localizePublishedQuestion({ ...current, translations: null }, "en"),
    {
      locale: "vi",
      isFallback: true,
      content: question.content,
      options: question.options,
    },
  );
  assert.equal(localizePublishedQuestion(current, "vi").isFallback, false);
});

test("provider text uses the existing safe Markdown path, not raw HTML", async () => {
  const input =
    "**Việt**\n\n<kbd>not a raw node</kbd>\n\n[Reference](https://example.invalid/)";
  const nodes = await prepareQuizMarkdown(input);
  const serialized = JSON.stringify(nodes);
  assert.match(serialized, /"tag":"strong"/);
  assert.match(serialized, /https:\/\/example.invalid/);
  assert.doesNotMatch(serialized, /<kbd>|"tag":"kbd"/);
});

test("page validation rejects duplicate or decreasing IDs, malformed cursor and wrong lesson", async () => {
  const id = "fixture-question-0";
  for (const response of [
    { ...page, questions: [question, question] },
    { ...page, questions: [question, { ...question, id }] },
    { ...page, nextCursor: { ...cursor, afterId: id } },
    { ...page, nextCursor: { ...cursor, scope: lesson } },
    { ...page, nextCursor: { ...cursor, questionBankRevision: "10" } },
  ]) {
    const { provider } = providerFor(response);
    assert.deepEqual(await provider.getPage(scope, null, 1), {
      ok: false,
      reason: "INTERNAL_ERROR",
    });
  }
  const { provider } = providerFor({
    ...page,
    questions: [{ ...question, lessonId: "different-lesson" }],
  });
  assert.deepEqual(await provider.getPage(lesson), {
    ok: false,
    reason: "INTERNAL_ERROR",
  });
});

test("revision mismatches ask the caller to restart; errors never expose raw messages", async () => {
  const { provider } = providerFor({
    ...page,
    questionBankRevision: "9007199254740994",
    questions: [],
  });
  assert.deepEqual(await provider.getPage(scope, cursor), {
    ok: false,
    reason: "CONTENT_VERSION_MISMATCH",
  });
  for (const [code, message, status, reason] of [
    ["P0001", "CONTENT_NOT_READY", 400, "CONTENT_NOT_READY"],
    ["P0001", "CONTENT_VERSION_MISMATCH", 400, "CONTENT_VERSION_MISMATCH"],
    ["22023", "VALIDATION_ERROR", 400, "VALIDATION_ERROR"],
    ["42501", "private SQL details", 403, "FORBIDDEN"],
  ] as const) {
    const { provider: errorProvider } = providerFor({ code, message }, status);
    assert.deepEqual(await errorProvider.getPage(scope), { ok: false, reason });
  }
});

test("summary rejects mismatched, duplicate or unordered groups and child data for a lesson", async () => {
  const group = { scopeId: "fixture-domain", count: 1 };
  for (const summary of [
    { questionBankRevision, total: 2, groups: [group] },
    { questionBankRevision, total: 2, groups: [group, group] },
    {
      questionBankRevision,
      total: 2,
      groups: [group, { scopeId: "a", count: 1 }],
    },
  ]) {
    const { provider } = providerFor(summary);
    assert.deepEqual(await provider.getSummary(scope), {
      ok: false,
      reason: "INTERNAL_ERROR",
    });
  }
  const { provider } = providerFor({
    questionBankRevision,
    total: 1,
    groups: [group],
  });
  assert.deepEqual(await provider.getSummary(lesson), {
    ok: false,
    reason: "INTERNAL_ERROR",
  });
});
