import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { createServer } from "node:http";
import { once } from "node:events";
import { chromium } from "playwright";
import ts from "typescript";
import { smokeLearningStorage } from "./smoke-learning-storage.mjs";
import { smokeReviewStorage } from "./smoke-review-storage.mjs";
import { smokePracticeStorage } from "./smoke-practice-storage.mjs";
import { smokeIdentityTransition } from "./smoke-identity-transition.mjs";
import { smokePendingAdmission } from "./smoke-pending-admission.mjs";
import { smokeAccountSync } from "./smoke-account-sync.mjs";
import { smokeHistoryStorage } from "./smoke-history-storage.mjs";
import {
  smokeAccountLearningHost,
  smokeLearningHost,
} from "./smoke-learning-host.mjs";

const databasePath = "src/features/data-core/local/dataDatabase.ts";
const modules = await Promise.all(
  [
    databasePath,
    "src/features/data-core/local/localOwner.ts",
    "src/features/data-core/dataErrors.ts",
    "src/features/data-core/learning/lessonContract.ts",
    "src/features/data-core/learning/localLearning.ts",
    "src/features/data-core/learning/legacyMigration.ts",
    "src/features/data-core/learning/legacyPlan.ts",
    "src/utils/guestProgress.ts",
    "src/features/data-core/review/localReview.ts",
    "src/features/data-core/review/quizContract.ts",
    "src/features/data-core/practice/collectionCursor.ts",
    "src/features/data-core/practice/localCollections.ts",
    "src/features/data-core/practice/localMutation.ts",
    "src/features/data-core/practice/localPractice.ts",
    "src/features/data-core/practice/practiceContract.ts",
    "src/features/data-core/identity/dataTransitionStorage.ts",
    "src/features/data-core/identity/browserTransitionHost.ts",
    "src/features/data-core/identity/browserLearningSyncHost.ts",
    "src/features/data-core/identity/guestCutover.ts",
    "src/features/data-core/learning/remoteLearning.ts",
    "src/features/data-core/review/remoteReview.ts",
    "src/features/data-core/practice/remotePractice.ts",
    "src/features/data-core/practice/remoteCollections.ts",
    "src/features/data-core/practice/remoteAccess.ts",
    "src/features/data-core/remoteErrors.ts",
    "src/features/data-core/sync/pendingContract.ts",
    "src/features/data-core/sync/retryPolicy.ts",
    "src/features/data-core/sync/pendingStore.ts",
    "src/features/data-core/sync/pendingWorker.ts",
    "src/features/data-core/sync/syncInvalidation.ts",
    "src/features/data-core/sync/accountCache.ts",
    "src/features/data-core/sync/scopedAccountReads.ts",
    "src/features/data-core/sync/browserAccountSync.ts",
    "src/features/data-core/sync/pendingDispatch.ts",
    "src/config/curriculum.ts",
    "src/features/data-core/history/attemptCursor.ts",
    "src/features/data-core/history/historyContract.ts",
    "src/features/data-core/history/localHistory.ts",
    "src/features/data-core/identity/registrationProof.ts",
    "src/features/data-core/identity/remoteGuestImport.ts",
    "src/features/data-core/identity/transitionActions.ts",
  ].map(async (path) => {
    const source = await readFile(
      new URL("../" + path, import.meta.url),
      "utf8",
    );
    const js = ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
      },
    }).outputText;
    return ["/" + path, ["text/javascript", js]];
  }),
);
const dexieModule = await readFile(
  new URL("./dist/dexie.mjs", import.meta.resolve("dexie")),
);
const require = createRequire(import.meta.url);
const reactQuery = require.resolve("@tanstack/react-query/package.json");
const queryCore = createRequire(reactQuery).resolve(
  "@tanstack/query-core/package.json",
);
const queryCoreDir = new URL("build/modern/", pathToFileURL(queryCore));
const queryModules = await Promise.all(
  (await readdir(queryCoreDir))
    .filter((name) => name.endsWith(".js"))
    .map(async (name) => [
      "/query-core/" + name,
      [
        "text/javascript",
        (await readFile(new URL(name, queryCoreDir), "utf8")).replaceAll(
          "process.env.NODE_ENV",
          '"production"',
        ),
      ],
    ]),
);
const files = new Map([
  [
    "/",
    [
      "text/html; charset=utf-8",
      `<!doctype html><title>Isolated schema test</title><script type="importmap">{"imports":{"dexie":"/dexie.mjs"}}</script>`,
    ],
  ],
  ...modules,
  ...queryModules,
  ["/dexie.mjs", ["text/javascript", dexieModule]],
]);
const server = createServer((request, response) => {
  const file = files.get(request.url);
  if (!file) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "Content-Type": file[0] }).end(file[1]);
});
server.listen(0, "127.0.0.1");
await once(server, "listening");

try {
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM,
  });
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${address.port}/`);
    const result = await page.evaluate(async () => {
      const { getUserDataDatabase, UserDataDatabase } =
        await import("/src/features/data-core/local/dataDatabase.ts");
      const db = getUserDataDatabase();
      const reused = db === getUserDataDatabase();
      await db.open();
      const idb = db.backendDB();
      const tx = idb.transaction([...idb.objectStoreNames], "readonly");
      const stores = Object.fromEntries(
        [...idb.objectStoreNames].map((name) => {
          const store = tx.objectStore(name);
          return [
            name,
            {
              key: store.keyPath,
              indexes: Object.fromEntries(
                [...store.indexNames].map((index) => [
                  index,
                  store.index(index).keyPath,
                ]),
              ),
            },
          ];
        }),
      );
      await db.guestBookmarks.add({
        targetType: "LESSON",
        targetId: "demo-fixture",
        createdAt: 42,
      });
      try {
        await db.transaction(
          "rw",
          [db.metadata, db.guestBookmarks],
          async () => {
            await db.metadata.add({ key: "rollback-sentinel", value: true });
            await db.guestBookmarks.add({
              targetType: "LESSON",
              targetId: "demo-fixture",
              createdAt: 43,
            });
          },
        );
        throw new Error("duplicate compound key unexpectedly succeeded");
      } catch (error) {
        if (error.name !== "ConstraintError") throw error;
      }
      const rolledBack =
        (await db.metadata.get("rollback-sentinel")) === undefined;
      db.close();
      const reopened = new UserDataDatabase();
      const persisted = await reopened.guestBookmarks.get([
        "LESSON",
        "demo-fixture",
      ]);
      await reopened.delete();
      return {
        name: idb.name,
        version: db.verno,
        reused,
        stores,
        rolledBack,
        persisted,
      };
    });

    const layout = {
      guestLessonProgress: ["lessonId", "status", "lastAccessedAt"],
      guestQuestionProgress: ["questionId", "lastResult"],
      guestQuizAttempts: [
        "id",
        ["submittedAt", "id"],
        ["scopeType", "scopeId", "submittedAt", "id"],
      ],
      guestPracticeProgress: ["practiceId", "completionStatus"],
      guestPracticeAttempts: [
        "id",
        ["submittedAt", "id"],
        ["practiceId", "submittedAt", "id"],
      ],
      guestArtifacts: ["id", "practiceId", ["updatedAt", "id"]],
      guestBookmarks: [
        ["targetType", "targetId"],
        ["createdAt", "targetType", "targetId"],
      ],
      guestActivityDaily: ["activityDate"],
      guestOperationReceipts: ["operationId", "processedAt"],
      accountCache: [["userId", "cacheKey"], "userId", "expiresAt"],
      pendingOperations: [
        "operationId",
        ["userId", "createdAt"],
        ["userId", "status"],
        "nextRetryAt",
      ],
      quizDrafts: [["ownerKey", "draftKey"], "ownerKey", "updatedAt"],
      practiceDrafts: [["ownerKey", "practiceId"], "ownerKey", "updatedAt"],
      metadata: ["key"],
      legacyMigrationEvidence: ["eventId", "kind", "contentId"],
    };
    const stores = Object.fromEntries(
      Object.entries(layout).map(([name, [key, ...indexes]]) => [
        name,
        {
          key,
          indexes: Object.fromEntries(
            indexes.map((index) => [
              Array.isArray(index) ? "[" + index.join("+") + "]" : index,
              index,
            ]),
          ),
        },
      ]),
    );
    assert.deepEqual(result, {
      name: "testerlab-data",
      version: 1,
      reused: true,
      stores,
      rolledBack: true,
      persisted: {
        targetType: "LESSON",
        targetId: "demo-fixture",
        createdAt: 42,
      },
    });
    console.log(
      "IndexedDB v1: 15 stores, compound keys/indexes, rollback, reopen & persistence passed.",
    );
    await page.close();
    const learning = await browser.newPage();
    await learning.goto(`http://127.0.0.1:${address.port}/`);
    await smokeLearningStorage(learning);
    await learning.close();
    const review = await browser.newPage();
    await review.goto(`http://127.0.0.1:${address.port}/`);
    await smokeReviewStorage(review);
    await review.close();
    const practice = await browser.newPage();
    await practice.goto(`http://127.0.0.1:${address.port}/`);
    await smokePracticeStorage(practice);
    await practice.close();
    const identityContext = await browser.newContext();
    const identity = await identityContext.newPage();
    await identity.goto(`http://127.0.0.1:${address.port}/`);
    await smokeIdentityTransition(identity);
    await identityContext.close();
    const pending = await browser.newPage();
    await pending.goto(`http://127.0.0.1:${address.port}/`);
    await smokePendingAdmission(pending);
    await pending.close();
    const sync = await browser.newPage();
    await sync.goto(`http://127.0.0.1:${address.port}/`);
    await smokeAccountSync(sync);
    await sync.close();
    const hist = await browser.newPage();
    await hist.goto(`http://127.0.0.1:${address.port}/`);
    await smokeHistoryStorage(hist);
    await hist.close();
    const host = await browser.newPage();
    await host.goto(`http://127.0.0.1:${address.port}/`);
    await smokeLearningHost(host);
    await host.close();
    const accountHost = await browser.newPage();
    await accountHost.goto(`http://127.0.0.1:${address.port}/`);
    await smokeAccountLearningHost(accountHost);
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}
