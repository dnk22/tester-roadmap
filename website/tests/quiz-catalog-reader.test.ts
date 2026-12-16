import assert from "node:assert/strict";
import { test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  createQuizCatalogReader,
  type ReadQuizFacts,
} from "../src/features/quiz/catalog/catalogReader.ts";
import { catalogAttemptCount } from "../src/features/quiz/catalog/catalogOptions.ts";
import { readAccountQuizCatalogFacts } from "../src/features/data-core/review/quizCatalogFactsV2.ts";
import type { QuizScope } from "../src/features/quiz/core/quizSchemas.ts";
import type { PublishedQuestion } from "../src/features/quiz/provider/questionBankContract.ts";

const taxonomy = {
  domains: [
    { id: "d-main", label: "First" },
    { id: "d-zero", label: "Empty" },
  ],
  modules: [{ id: "m-main", domainId: "d-main", label: "Main" }],
  lessons: [
    { id: "l-a", moduleId: "m-main", label: "A" },
    { id: "l-b", moduleId: "m-main", label: "B" },
  ],
};
const global = { scopeType: "GLOBAL", scopeId: "global" } as const;
const lesson = { scopeType: "LESSON", scopeId: "l-a" } as const;
const question = (id: string, lessonId = "l-a"): PublishedQuestion => ({
  id,
  lessonId,
  version: 1,
  type: "SINGLE_CHOICE",
  difficulty: "beginner",
  content: "Fixture",
  options: [
    { id: "a", content: "Yes" },
    { id: "b", content: "No" },
  ],
  translations: null,
});
const questions = [question("q-a"), question("q-b"), question("q-c")];
const facts = new Map([
  ["q-b", { lastResult: "INCORRECT" as const }],
  ["q-c", { lastResult: "CORRECT" as const, bookmarked: true }],
]);

function ports(
  overrides: Partial<Parameters<typeof createQuizCatalogReader>[0]> = {},
) {
  const queries: QuizScope[] = [];
  const factCalls: string[][] = [];
  let pageHits = 0;
  const reader = createQuizCatalogReader({
    taxonomy,
    ownerIsCurrent: () => true,
    bank: {
      async getSummary(scope) {
        queries.push(scope);
        return {
          ok: true,
          value: {
            questionBankRevision: "9",
            total: 3,
            assessment: null,
            groups:
              scope.scopeType === "GLOBAL"
                ? [{ scopeId: "d-main", count: 3 }]
                : [],
          },
        };
      },
      async getPage(scope, cursor) {
        pageHits++;
        return !cursor
          ? {
              ok: true,
              value: {
                questionBankRevision: "9",
                questions: questions.slice(0, 2),
                nextCursor: {
                  scope,
                  afterId: "q-b",
                  questionBankRevision: "9",
                },
              },
            }
          : {
              ok: true,
              value: {
                questionBankRevision: "9",
                questions: questions.slice(2),
                nextCursor: null,
              },
            };
      },
    },
    readFacts: async (ids) => {
      factCalls.push([...ids]);
      return { ok: true, value: facts };
    },
    ...overrides,
  });
  return { reader, queries, factCalls, pageHits: () => pageHits };
}

test("single grouped global summary, scoped-only request, never pages for public counts", async () => {
  const p = ports();
  const globalRead = await p.reader(global, "ALL");
  assert.ok(globalRead.ok);
  assert.deepEqual(
    [...globalRead.value.topicCounts],
    [
      ["d-main", 3],
      ["d-zero", 0],
    ],
  );
  const currentLesson = await p.reader(lesson, "RANDOM");
  assert.ok(currentLesson.ok && currentLesson.value.eligible === 3);
  assert.deepEqual(p.queries, [global, lesson]);
  assert.equal(p.pageHits(), 0);
  assert.deepEqual(p.factCalls, []);
});

test("owner-dependent counts match eligibility from complete selected IDs and latest, even older, facts", async () => {
  const p = ports();
  for (const mode of ["UNANSWERED", "INCORRECT", "BOOKMARKED"] as const) {
    const value = await p.reader(lesson, mode);
    assert.ok(value.ok && value.value.eligible === 1);
  }
  assert.deepEqual(p.queries, [lesson, lesson, lesson]);
  assert.equal(p.pageHits(), 6);
  assert.ok(p.factCalls.every((ids) => ids.join(",") === "q-a,q-b,q-c"));
  assert.equal(catalogAttemptCount(201, "ALL", "ALL"), 200);
  assert.equal(catalogAttemptCount(500, "ALL", "INCORRECT"), 200);
  assert.equal(catalogAttemptCount(9, 10, "RANDOM"), undefined);
  assert.equal(catalogAttemptCount(201, 10, "ALL"), undefined);
  assert.equal(catalogAttemptCount(0, "ALL", "ALL"), undefined);
});

test("DB scope, not FE taxonomy, controls the pool; missing scope and empty pool stay distinct", async () => {
  const foreign = { scopeType: "LESSON", scopeId: "new-db-lesson" } as const;
  const p = ports({
    bank: {
      getSummary: async (scope) =>
        scope.scopeId === lesson.scopeId
          ? { ok: false, reason: "CONTENT_NOT_FOUND" }
          : {
              ok: true,
              value: {
                total: scope.scopeType === "GLOBAL" ? 1 : 0,
                questionBankRevision: "9",
                assessment: null,
                groups:
                  scope.scopeType === "GLOBAL"
                    ? [{ scopeId: "db-only-domain", count: 1 }]
                    : [],
              },
            },
      getPage: async () => {
        throw new Error("Do not page for public counts");
      },
    },
  });
  assert.deepEqual(await p.reader(lesson, "RANDOM"), {
    ok: false,
    reason: "CONTENT_NOT_FOUND",
  });
  const empty = await p.reader(foreign, "RANDOM");
  assert.ok(empty.ok && empty.value.eligible === 0);
  const published = await p.reader(global, "ALL");
  assert.ok(published.ok && published.value.eligible === 1);
  assert.equal(published.value.topicCounts.get("db-only-domain"), 1);
  const privateFacts = ports({
    readFacts: async () => ({ ok: false, reason: "FORBIDDEN" }),
  });
  assert.deepEqual(await privateFacts.reader(lesson, "UNANSWERED"), {
    ok: false,
    reason: "FORBIDDEN",
  });
});

test("a publication during paging retries from a new scoped summary once", async () => {
  let reads = 0;
  const p = ports({
    bank: {
      getSummary: async () => ({
        ok: true,
        value: {
          total: 1,
          questionBankRevision: String(++reads + 8),
          assessment: null,
          groups: [],
        },
      }),
      getPage: async () => ({
        ok: true,
        value: {
          questions: [question("q-new")],
          nextCursor: null,
          questionBankRevision: "10",
        },
      }),
    },
  });
  const result = await p.reader(lesson, "UNANSWERED");
  assert.ok(
    result.ok && result.value.revision === "10" && result.value.eligible === 1,
  );
  assert.equal(reads, 2);
  assert.deepEqual(p.factCalls, [["q-new"]]);
});

test("a revision break or incomplete terminal page never falls through to owner-fact counting", async () => {
  let factsReads = 0;
  const readFacts: ReadQuizFacts = async () => {
    factsReads++;
    return { ok: true, value: facts };
  };
  for (const incomplete of [false, true]) {
    const p = ports({
      readFacts,
      bank: {
        getSummary: async () => ({
          ok: true,
          value: {
            total: 3,
            questionBankRevision: "9",
            groups: [],
            assessment: null,
          },
        }),
        getPage: async (scope, cursor) =>
          cursor
            ? {
                ok: true,
                value: {
                  questions: [question("q-c")],
                  nextCursor: null,
                  questionBankRevision: "10",
                },
              }
            : {
                ok: true,
                value: {
                  questions: questions.slice(0, 2),
                  questionBankRevision: "9",
                  nextCursor: incomplete
                    ? null
                    : { scope, afterId: "q-b", questionBankRevision: "9" },
                },
              },
      },
    });
    assert.deepEqual(await p.reader(lesson, "UNANSWERED"), {
      ok: false,
      reason: incomplete ? "INTERNAL_ERROR" : "CONTENT_VERSION_MISMATCH",
    });
  }
  assert.equal(factsReads, 0);
});

test("timeout and owner change cancel late data without manufacturing facts", async () => {
  const hung = ports({
    timeout: 5,
    bank: {
      getSummary: () => new Promise(() => {}),
      getPage: () => new Promise(() => {}),
    },
  });
  assert.deepEqual(await hung.reader(global, "ALL"), {
    ok: false,
    reason: "NETWORK_ERROR",
  });
  let current = true;
  let finish = () => {};
  let started = () => {};
  const entered = new Promise<void>((r) => {
    started = r;
  });
  const late = ports({
    ownerIsCurrent: () => current,
    readFacts: (async () => {
      started();
      await new Promise<void>((r) => {
        finish = r;
      });
      return { ok: true, value: facts };
    }) satisfies ReadQuizFacts,
  });
  const active = late.reader(lesson, "BOOKMARKED");
  await entered;
  current = false;
  finish();
  assert.deepEqual(await active, { ok: false, reason: "CANCELLED" });
});

test("Account catalog reads both existing owner views in URL-bounded batches and rejects foreign rows", async () => {
  const uid = "00000000-0000-4000-8000-000000000012";
  const ids = Array.from(
    { length: 41 },
    (_, i) =>
      "question-" + i.toString().padStart(3, "0") + "-" + "a".repeat(105),
  );
  const urls: URL[] = [];
  let foreign = false;
  const client = createClient(
    "http://127.0.0.1:43210",
    "sb_publishable_fixture_only",
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: async (input) => {
          const url = new URL(String(input));
          urls.push(url);
          const progress = url.pathname.endsWith("/question_progress");
          const match = (
            url.searchParams.get(progress ? "question_id" : "target_id") ?? ""
          ).match(/^in\.\(([^,()]+)/u);
          const id = foreign ? "foreign-question" : match?.[1];
          const body = progress
            ? { question_id: id, last_result: "INCORRECT" }
            : { target_id: id };
          return new Response(JSON.stringify([body]), {
            headers: { "Content-Type": "application/json" },
          });
        },
      },
    },
  );
  let sessionOwner = uid;
  const read = readAccountQuizCatalogFacts(
    client,
    {
      ownerKey: `account:${uid}`,
      generation: uid,
      isCurrent: () => true,
    },
    () => sessionOwner,
  );
  sessionOwner = "00000000-0000-4000-8000-000000000013";
  assert.deepEqual(await read([ids[0]!]), { ok: false, reason: "CANCELLED" });
  assert.equal(urls.length, 0);
  sessionOwner = uid;
  const checked = await read(ids);
  assert.ok(checked.ok);
  assert.deepEqual(checked.value.get(ids[0]!), {
    lastResult: "INCORRECT",
    bookmarked: true,
  });
  assert.equal(urls.length, 4);
  for (const url of urls) {
    assert.equal(url.searchParams.get("user_id"), "eq." + uid);
    assert.ok(url.href.length < 4500);
    if (url.pathname.endsWith("/bookmarks"))
      assert.equal(url.searchParams.get("target_type"), "eq.QUESTION");
  }
  foreign = true;
  assert.deepEqual(await read([ids[0]!]), {
    ok: false,
    reason: "INTERNAL_ERROR",
  });
});
