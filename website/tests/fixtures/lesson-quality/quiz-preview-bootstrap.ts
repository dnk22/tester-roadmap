// Only copied into a disposable loopback build by quiz-preview.mjs.
// The answer-bearing bank lives in the Playwright Node process, never here.
import Dexie from "dexie";
import { createClient } from "@supabase/supabase-js";
import { DATA_DATABASE_NAME } from "../../../src/features/data-core/local/dataDatabaseSchema.ts";
import { registerTargetDataSchema } from "../../../src/features/data-core/local/dataDatabaseV2.ts";
import { createQuizLinks } from "../../../src/features/quiz/integration/quizLinks.ts";
import { publishTargetQuizHost } from "../../../src/features/quiz/integration/quizHost.ts";
import { createTargetQuizSession } from "../../../src/features/quiz/integration/quizSession.ts";

const routeData = document.querySelector<HTMLElement>("[data-fixture-quiz]");
if (routeData) {
  const scope = JSON.parse(routeData.dataset.fixtureQuiz!) as Record<
    string,
    { chapter: string; links: { id: string; path: string; title: string }[] }
  >;
  const current = scope[document.documentElement.lang];
  if (
    !current ||
    current.chapter !== location.pathname ||
    location.hostname !== "127.0.0.1"
  )
    throw new Error("Quiz fixture must stay on its designated loopback route.");
  void start(current.links);
}

async function start(lessons: { id: string; path: string; title: string }[]) {
  const id = "00000000-0000-4000-8000-000000000101";
  const generation = "00000000-0000-4000-8000-000000000102";
  const ownerKey = `guest:${id}` as const;
  const db = new Dexie(DATA_DATABASE_NAME);
  registerTargetDataSchema(db);
  await db.open();
  await db.table("metadata").bulkPut([
    { key: "activeOwner", value: ownerKey },
    { key: "dataGeneration", value: generation },
    { key: "guestId", value: id },
  ]);
  const client = createClient(location.origin, "fixture-only-test-public-key", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const session = createTargetQuizSession({
    client,
    db,
    fence: { ownerKey, generation, isCurrent: () => true },
    sessionOwner: () => null,
    online: () => true,
    random: () => 0,
    taxonomy: { domains: [], modules: [], lessons: [] },
  });
  publishTargetQuizHost({
    session,
    ...createQuizLinks(
      lessons,
      lessons.map(({ path }) => path),
    ),
    resolveLessonTitle: (id) =>
      lessons.find((lesson) => lesson.id === id)?.title,
  });
  document.body.dataset.fixtureReady = "1";
}
