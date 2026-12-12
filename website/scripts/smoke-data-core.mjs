import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const server = createServer((_request, response) => {
  response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  response.end("<!doctype html><title>Isolated Data Core test</title>");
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
    await page.addScriptTag({
      path: createRequire(import.meta.url).resolve("dexie"),
    });
    const result = await page.evaluate(async () => {
      const Dexie = globalThis.Dexie;
      const name = "testerlab-be02-test-" + crypto.randomUUID();
      const db = new Dexie(name);
      // A disposable test-only store. This is not a proposed app schema.
      db.version(1).stores({ fixture: "id" });
      try {
        await db.open();
        await db.transaction("rw", db.table("fixture"), async () => {
          await db.table("fixture").put({ id: "sentinel", value: 42 });
        });
        const persisted = await db.table("fixture").get("sentinel");
        db.close();
        await db.open();
        const reopened = await db.table("fixture").get("sentinel");
        return { persisted, reopened };
      } finally {
        await db.delete();
        if (await Dexie.exists(name))
          throw new Error("Test fixture not deleted");
      }
    });
    const expected = { id: "sentinel", value: 42 };
    assert.deepEqual(result, { persisted: expected, reopened: expected });
    console.log(
      "Dexie browser fixture: write, close/reopen, read, delete passed.",
    );
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}
