// Copied only into a disposable Astro root by the browser test.
import Dexie from "dexie";
import { createClient } from "@supabase/supabase-js";
import { createContentRegistry } from "../../../src/features/content/contentRegistry.ts";
import { catalogTaxonomy } from "../../../src/features/content/catalogFilters.ts";
import { DATA_DATABASE_NAME } from "../../../src/features/data-core/local/dataDatabaseSchema.ts";
import { registerTargetDataSchema } from "../../../src/features/data-core/local/dataDatabaseV2.ts";
import { dispatchOneTargetAccountQuiz } from "../../../src/features/data-core/review/accountQuizPersistenceV2.ts";
import type { AccountQuizRpcResult } from "../../../src/features/data-core/review/quizRpcContractsV2.ts";
import { createTargetQuizRpc } from "../../../src/features/data-core/review/quizRpcV2.ts";
import { createQuizLinks } from "../../../src/features/quiz/integration/quizLinks.ts";
import { publishTargetQuizHost } from "../../../src/features/quiz/integration/quizHost.ts";
import { createTargetQuizSession } from "../../../src/features/quiz/integration/quizSession.ts";

const id = "00000000-0000-4000-8000-000000000101";
const generation = "00000000-0000-4000-8000-000000000102";
const scope = "sample-topic/sample-chapter";
const root = "/learn/" + scope + "/";
const lesson = (id: string, slug: string, order: number) => ({
  source: slug + ".md",
  data: {
    kind: "lesson",
    id,
    slug,
    title: id,
    description: "Scope fixture.",
    order,
    status: "published",
    version: 1,
    moduleId: "stable-chapter-id",
  },
});
const registry = createContentRegistry([
  {
    source: "domain.md",
    data: {
      kind: "domain",
      id: "stable-topic-id",
      slug: "sample-topic",
      title: "Chủ đề kỹ thuật",
      description: "Scope fixture.",
      order: 1,
      status: "published",
      group: "foundational-knowledge",
    },
  },
  {
    source: "chapter.md",
    data: {
      kind: "module",
      id: "stable-chapter-id",
      slug: "sample-chapter",
      title: "Chương kỹ thuật",
      description: "Scope fixture.",
      order: 1,
      status: "published",
      domainId: "stable-topic-id",
    },
  },
  lesson("stable-first", "reading", 1),
  lesson("stable-second", "interactive", 2),
]);

async function start() {
  const db = new Dexie(DATA_DATABASE_NAME);
  registerTargetDataSchema(db);
  await db.open();
  const isAccount = localStorage.getItem("fixture-account") === "1";
  const ownerKey = isAccount
    ? (`account:${id}` as const)
    : (`guest:${id}` as const);
  await db.table("metadata").bulkPut([
    { key: "activeOwner", value: ownerKey },
    { key: "dataGeneration", value: generation },
  ]);
  if (isAccount) await db.table("metadata").delete("guestId");
  else await db.table("metadata").put({ key: "guestId", value: id });
  const client = createClient(location.origin, "fixture-only-test-public-key", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const current = () => document.body.dataset.fixtureObsolete !== "1";
  const online = () => localStorage.getItem("fixture-offline") !== "1";
  const fence = { ownerKey, generation, isCurrent: current };
  const rpc = createTargetQuizRpc(client);
  const listeners = new Set<(result: AccountQuizRpcResult) => void>();
  const confirmed = () => {
    const prior = Number(document.body.dataset.fixtureConfirmed ?? "0");
    document.body.dataset.fixtureConfirmed = String(prior + 1);
  };
  async function pump() {
    if (!isAccount) return;
    const result = await dispatchOneTargetAccountQuiz({
      db,
      fence,
      isOnline: online,
      send: (body, signal) => rpc.submitAccount(body, signal),
      resolveAncestors: (lessonId) =>
        registry.resolveLesson(lessonId)
          ? [
              { scopeType: "MODULE", scopeId: "stable-chapter-id" },
              { scopeType: "DOMAIN", scopeId: "stable-topic-id" },
            ]
          : undefined,
    });
    if (current() && result.ok && result.value !== "IDLE") {
      confirmed();
      for (const notify of listeners) notify(result.value.result);
    }
  }
  document.addEventListener("fixture-online", () => void pump());

  const session = createTargetQuizSession({
    db,
    fence,
    client,
    sessionOwner: () => (isAccount ? id : null),
    taxonomy: catalogTaxonomy(registry, "vi"),
    registry,
    expectation: { schemaVersion: 1, contentDigest: "1".repeat(64) },
    online,
    random: () => 0,
    confirmed,
    accountQueued: () => {
      void pump();
    },
    subscribeConfirmedAccount: (listen) => {
      listeners.add(listen);
      return () => {
        listeners.delete(listen);
      };
    },
  });
  const emitted = [
    "/learn/",
    "/learn/sample-topic/",
    root,
    root + "quiz/",
    root + "reading/",
    root + "interactive/",
  ];
  const links = createQuizLinks(
    [
      { id: "stable-first", path: root + "reading/" },
      { id: "stable-second", path: root + "interactive/" },
    ],
    emitted,
  );
  publishTargetQuizHost({
    session,
    ...links,
    resolveLessonTitle: (id) => registry.resolveLesson(id, "vi")?.entry.title,
  });
  document.body.dataset.fixtureReady = "1";
}
void start();
