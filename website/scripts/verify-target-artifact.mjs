import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const dist = join(dirname(fileURLToPath(import.meta.url)), "../dist");
const files = await readdir(dist, { recursive: true, withFileTypes: true });
const retired = new Set([
  "getting-started/index.html",
  "roadmap/index.html",
  "learn/demo/index.html",
  "learn/demo-markdown/index.html",
  "review/index.html",
  "review/demo/index.html",
  "practice/demo/index.html",
]);
const oldOrIsolated =
  /demo-request-q1|demo-range-p1|demo-request-response|compare-body|data-demo-data|BE-02 Data · Demo|Demo quiz submissions|Demo practice submissions|draftkernelfixture|archivekernelfixture|draftartfixture|isolated-full-candidate-wc|historical-feedback-wc-only|wc-technical-q-/u;
for (const prefix of ["", "en/"]) {
  const workspace = await readFile(
    join(dist, prefix + "quizzes/workspace/index.html"),
    "utf8",
  );
  assert.match(workspace, /name="robots" content="noindex"/);
  assert.ok(!workspace.includes("data-pagefind-body"));
}
let checked = 0;
for (const file of files) {
  if (!file.isFile()) continue;
  const path = join(file.parentPath ?? file.path, file.name);
  const name = path.slice(dist.length + 1);
  assert.ok(
    !name.startsWith("__fixtures/"),
    "Isolated fixture served: " + name,
  );
  assert.ok(
    !retired.has(name.replace(/^en\//u, "")),
    "Retired route served: " + name,
  );
  assert.ok(!/\.pdf$/iu.test(name), "Pre-generated PDF served: " + name);
  if (!/(?:\.(?:html|js|json)$|^pagefind\/)/u.test(name)) continue;
  let bytes = await readFile(path);
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = gunzipSync(bytes);
  const body = bytes.toString("utf8");
  assert.ok(!oldOrIsolated.test(body), "Legacy or isolated marker in " + name);
  assert.ok(
    !body.includes("Tài liệu kiểm thử PDF — Tiếng Việt"),
    "PDF fixture emitted: " + name,
  );
  assert.ok(
    !/sb_secret_[A-Za-z0-9_-]{12,}/u.test(body),
    "Private key marker in " + name,
  );
  checked++;
}
assert.ok(checked > 10, "Expected actual static HTML/JS/Pagefind output.");
console.log(
  "PASS normal output exclusion (" +
    checked +
    " artifacts, including Pagefind): no retired routes or isolated data.",
);
