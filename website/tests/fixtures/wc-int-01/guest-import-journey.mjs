import assert from "node:assert/strict";
import { DATA_DATABASE_NAME } from "../../../src/features/data-core/local/dataDatabaseSchema.ts";
import { paths } from "./full-catalog.mjs";

async function writeBoundaryFixture(page, scenario) {
  return page.evaluate(
    ({ name, scenario }) =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open(name);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const table =
            scenario === "compact" ? "guestQuizAttempts" : "guestArtifacts";
          const tx = db.transaction(table, "readwrite");
          const store = tx.objectStore(table);
          let result;
          if (scenario === "compact") {
            const query = store.getAll();
            query.onsuccess = () => {
              if (query.result.length !== 1) return tx.abort();
              const item = query.result[0];
              const answer = item.answers[0];
              const snapshot = answer.questionSnapshot;
              // Exactly the client-side 16 KiB representation. JSONB separators
              // move this one stored historical snapshot over the server cap.
              const size = new TextEncoder().encode(
                JSON.stringify(snapshot),
              ).byteLength;
              if (size > 16_384) return tx.abort();
              snapshot.content += "a".repeat(16_384 - size);
              result = {
                attemptId: item.id,
                position: answer.position,
                correct: item.correctAnswers,
              };
              store.put(item);
            };
          } else {
            const now = Date.now();
            for (let i = 0; i < 20; i++) {
              store.add({
                id: crypto.randomUUID(),
                practiceId: "stable-practice-a",
                artifactType: "NOTE",
                title: "Isolated oversize import fixture " + i,
                content: { text: "b".repeat(230_000) },
                schemaVersion: 1,
                createdAt: now,
                updatedAt: now,
              });
            }
            result = { artifacts: 20 };
          }
          tx.oncomplete = () => {
            db.close();
            resolve(result);
          };
          tx.onabort = () => {
            db.close();
            reject(
              tx.error ??
                Error("Unable to prepare isolated import boundary rows."),
            );
          };
        };
      }),
    { name: DATA_DATABASE_NAME, scenario },
  );
}

export async function runGuestImportBoundaries({
  newContext,
  origin,
  browserRows,
  sql,
  emailSuffix,
  password,
}) {
  for (const scenario of ["compact", "oversize"]) {
    const context = await newContext(768);
    context.setDefaultTimeout(12_000);
    try {
      const page = await context.newPage();
      const go = (path) => page.goto(origin + path);
      const button = (name) => page.getByRole("button", { name, exact: true });
      assert.equal((await go(paths.viLesson))?.status(), 200);
      await page
        .locator("[data-runtime-lesson-status]:visible")
        .filter({ hasText: /^Đang học$/u })
        .waitFor();
      if (scenario === "compact") {
        await page
          .locator("[data-canonical-lesson-quiz]")
          .scrollIntoViewIfNeeded();
        await button("Bắt đầu kiểm tra").click();
        for (let i = 0; i < 5; i++) {
          await page.locator('.quiz-option input[value="first"]').check();
          if (i < 4) await button("Câu tiếp").click();
        }
        await button("Nộp bài").click();
        await page
          .getByRole("heading", { name: "Kết quả bài kiểm tra", exact: true })
          .waitFor();
      }
      const saved = await writeBoundaryFixture(page, scenario);
      const people = Number(sql("select count(*) from auth.users;"));
      const imported = Number(
        sql(
          "select count(*) from private.user_import_state where status='IMPORTED';",
        ),
      );
      const artifacts = Number(
        sql("select count(*) from platform.practice_artifacts;"),
      );
      const retained =
        scenario === "compact" ? "guestQuizAttempts" : "guestArtifacts";
      const initial = await browserRows(page, retained);
      await go("/en/register/?returnTo=%2Fen%2Fprogress%2F");
      await page.locator("#auth-name").fill("Isolated Import Boundary");
      await page
        .locator("#auth-email")
        .fill(`tester-${scenario}-${emailSuffix}@example.test`);
      await page.locator("#auth-password").fill(password);
      await page.locator("#auth-confirmation").fill(password);
      const requests = { signup: 0, import: 0 };
      page.on("request", (request) => {
        if (request.method() !== "POST") return;
        const { pathname } = new URL(request.url());
        if (pathname === "/auth/v1/signup") requests.signup++;
        if (pathname === "/rest/v1/rpc/import_guest_data") requests.import++;
      });
      const submit = page.locator("[data-auth-submit]");
      async function consent(accept) {
        const confirmation = page.waitForEvent("dialog");
        const click = submit.click();
        const dialog = await confirmation;
        assert.equal(dialog.type(), "confirm");
        assert.match(
          dialog.message(),
          scenario === "compact"
            ? /original text and explanations for 1 historical answers/
            : /exceeds the limit.*without importing/i,
        );
        await (accept ? dialog.accept() : dialog.dismiss());
        await click;
      }

      await consent(false);
      await page
        .getByText("You did not sign up. Your guest data is still here.", {
          exact: true,
        })
        .waitFor();
      assert.equal(Number(sql("select count(*) from auth.users;")), people);
      assert.deepEqual(requests, { signup: 0, import: 0 });
      assert.deepEqual(await browserRows(page, retained), initial);

      await consent(true);
      if (scenario === "oversize") {
        await page
          .getByText(
            "Your account was created, but complete Guest import could not be confirmed.",
            { exact: true },
          )
          .waitFor();
        await page.locator("[data-auth-proceed]").click();
      }
      await page.waitForURL(origin + "/en/progress/");
      assert.equal(Number(sql("select count(*) from auth.users;")), people + 1);
      assert.deepEqual(requests, {
        signup: 1,
        import: scenario === "compact" ? 1 : 0,
      });
      assert.deepEqual(await browserRows(page, retained), []);
      assert.equal(
        Number(sql("select count(*) from platform.practice_artifacts;")),
        artifacts,
      );
      if (scenario === "compact") {
        assert.equal(
          Number(
            sql(
              "select count(*) from private.user_import_state where status='IMPORTED';",
            ),
          ),
          imported + 1,
        );
        assert.match(saved.attemptId, /^[a-f0-9-]{36}$/u);
        assert.ok(Number.isInteger(saved.position));
        assert.equal(
          sql(`select count(*) from platform.quiz_attempt_answers
           where attempt_id='${saved.attemptId}' and position=${saved.position}
           and question_snapshot is null and is_correct;`),
          "1",
        );
        assert.equal(
          sql(
            `select correct_answers from platform.quiz_attempts where id='${saved.attemptId}';`,
          ),
          String(saved.correct),
        );
      } else {
        assert.equal(initial.length, saved.artifacts);
        assert.equal(
          Number(
            sql(
              "select count(*) from private.user_import_state where status='IMPORTED';",
            ),
          ),
          imported,
        );
      }
      console.log(
        `PASS real Auth/PostgREST fixture: ${scenario} consent cancel preserves data; explicit acceptance ${scenario === "compact" ? "imports the result without the oversized presentation" : "creates the account without transfer"}`,
      );
    } finally {
      await context.close();
    }
  }
}
