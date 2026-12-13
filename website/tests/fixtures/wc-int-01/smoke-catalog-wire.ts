import assert from "node:assert/strict";
import { createLocalSdkClient } from "./localSdkClient.ts";
import { createQuestionBankProvider } from "../../../src/features/quiz/provider/questionBankProvider.ts";
import { createQuizCatalogReader } from "../../../src/features/quiz/catalog/catalogReader.ts";
import { createTargetContentStateRpc } from "../../../src/features/data-core/contentRegistryStateV2.ts";
import { readAccountQuizCatalogFacts } from "../../../src/features/data-core/review/quizCatalogFactsV2.ts";

const url = new URL(process.env.TESTERLAB_QUIZ_LOCAL_URL ?? "");
const tokenA = process.env.TESTERLAB_CATALOG_FIXTURE_JWT_A;
const tokenB = process.env.TESTERLAB_CATALOG_FIXTURE_JWT_B;
assert.ok(tokenA && tokenB);
const a = createLocalSdkClient(url, tokenA),
  b = createLocalSdkClient(url, tokenB);
const actorA = "00000000-0000-4000-8000-000000040461",
  actorB = "00000000-0000-4000-8000-000000040462";
const fence = (uid: string) => ({
  ownerKey: `account:${uid}` as const,
  generation: uid,
  isCurrent: () => true,
});
const expectation = { schemaVersion: 1, contentDigest: "d".repeat(64) };
const taxonomy = {
  domains: [{ id: "wire-domain", label: "Fixture topic" }],
  modules: [
    { id: "wire-module", domainId: "wire-domain", label: "Fixture chapter" },
  ],
  lessons: [
    { id: "wire-lesson-a", moduleId: "wire-module", label: "Fixture A" },
    { id: "wire-lesson-b", moduleId: "wire-module", label: "Fixture B" },
  ],
};
const bank = createQuestionBankProvider(createLocalSdkClient(url), expectation);
const inputs = {
  bank,
  expectation,
  taxonomy,
  readState: createTargetContentStateRpc(createLocalSdkClient(url)),
  ownerIsCurrent: () => true,
};
const aFacts = readAccountQuizCatalogFacts(a, fence(actorA), () => actorA),
  bFacts = readAccountQuizCatalogFacts(b, fence(actorB), () => actorB);
const catalogA = createQuizCatalogReader({ ...inputs, readFacts: aFacts });
const catalogB = createQuizCatalogReader({ ...inputs, readFacts: bFacts });
const global = { scopeType: "GLOBAL", scopeId: "global" } as const;
const moduleScope = { scopeType: "MODULE", scopeId: "wire-module" } as const;
const scoped = { scopeType: "LESSON", scopeId: "wire-lesson-b" } as const;
const discovery = await catalogA(global, "ALL");
assert.ok(discovery.ok);
assert.deepEqual([...discovery.value.topicCounts], [["wire-domain", 2]]);
const modeCounts = await Promise.all(
  (["RANDOM", "ALL", "UNANSWERED", "INCORRECT", "BOOKMARKED"] as const).map(
    (mode) => catalogA(moduleScope, mode),
  ),
);
assert.deepEqual(
  modeCounts.map((value) => (value.ok ? value.value.eligible : -1)),
  [2, 2, 1, 1, 1],
);
const ownMissing = await catalogA(scoped, "BOOKMARKED");
const otherSaved = await catalogB(scoped, "BOOKMARKED");
assert.ok(ownMissing.ok && otherSaved.ok);
assert.equal(ownMissing.value.eligible, 0);
assert.equal(otherSaved.value.eligible, 1);
const crossedClient = await b
  .schema("api")
  .from("question_progress")
  .select("question_id")
  .eq("user_id", actorA)
  .eq("question_id", "wire-q-a");
assert.equal(crossedClient.error, null);
assert.deepEqual(crossedClient.data, []);
const mismatchedSession = await readAccountQuizCatalogFacts(
  b,
  fence(actorA),
  () => actorB,
)(["wire-q-a"]);
assert.deepEqual(mismatchedSession, { ok: false, reason: "CANCELLED" });
const own = await aFacts(["wire-q-a"]);
assert.ok(own.ok);
assert.deepEqual(own.value.get("wire-q-a"), {
  lastResult: "INCORRECT",
  bookmarked: true,
});
console.log(
  "PASS real loopback Supabase SDK/PostgREST catalog grouped counts, five mode parity, old-version INCORRECT, exact scoped bookmarks and A/B RLS.",
);
