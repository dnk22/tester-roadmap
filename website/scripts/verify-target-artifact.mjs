import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { readCanonicalSources } from "./content/canonical-input.mjs";
import { createContentRegistry } from "../src/features/content/contentRegistry.ts";

const dist = join(dirname(fileURLToPath(import.meta.url)), "../dist");
const files = await readdir(dist, { recursive: true, withFileTypes: true });
// The normal site guard follows the same published (and ancestor-visible)
// canonical registry as the build. F04-specific assets are forbidden only
// while the owning family has no eligible lesson. Naming pins catch detached
// chunks/artwork; literal teaching sentinels also catch accidental bundling
// into otherwise shared resources. This is a scoped regression, not a new
// routing or authoring registry.
const { content } = await readCanonicalSources(
  fileURLToPath(new URL("../src/", import.meta.url)),
);
const release = createContentRegistry(content);
const hiddenF04Families = [
  {
    lessons: [
      "foundation-f04-equivalence-partitioning",
      "foundation-f04-boundary-value-analysis",
    ],
    chunk: "PartitionBoundaryExplorer",
    artwork: [],
    marker: "B01 chỉ xét số nguyên. Chưa có quy tắc cho 1,5",
  },
  {
    lessons: ["foundation-f04-decision-table-testing"],
    chunk: "DecisionTableBuilder",
    artwork: [],
    marker: "B02: Tính phí giao hàng của một cửa hàng giả lập.",
  },
  {
    lessons: ["foundation-f04-state-transition-testing"],
    chunk: "StateTransitionSimulator",
    artwork: [
      "b03-order-compact.svg",
      "b03-order-wide.svg",
      "draft-preview-compact.svg",
      "draft-preview-wide.svg",
    ],
    marker: "Đây là mô hình đơn hàng B03, không phải ứng dụng thanh toán thật.",
  },
  {
    lessons: ["foundation-f04-white-box-test-techniques"],
    chunk: "CodeCoverageVisualizer",
    artwork: ["f04-07-cfg-compact.vi.svg", "f04-07-cfg-wide.vi.svg"],
    marker: "Mô hình đi qua S1, S2, S3 và các cạnh E1, E2, E4, E5.",
  },
].filter(({ lessons }) => !lessons.some((id) => release.resolveLesson(id)));
const hiddenAssetNames = hiddenF04Families.flatMap(({ chunk, artwork }) => [
  chunk,
  ...artwork.map((name) => name.replace(/\.svg$/u, "")),
]);
const hiddenArtwork = new Map();
for (const { artwork } of hiddenF04Families)
  for (const name of artwork) {
    // Compare exact canonical artwork bytes, not its emitted filename.
    // A future approved description edit updates this fingerprint naturally.
    const bytes = await readFile(
      new URL("../src/assets/learning/foundation/f04/" + name, import.meta.url),
    );
    const digest = createHash("sha256").update(bytes).digest("hex");
    const sameSize = hiddenArtwork.get(bytes.length) ?? new Map();
    sameSize.set(digest, name);
    hiddenArtwork.set(bytes.length, sameSize);
  }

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
    !hiddenAssetNames.some((asset) => name.startsWith("_astro/" + asset + ".")),
    "Draft learning asset emitted: " + name,
  );
  assert.ok(
    !name.startsWith("__fixtures/"),
    "Isolated fixture served: " + name,
  );
  assert.ok(
    !retired.has(name.replace(/^en\//u, "")),
    "Retired route served: " + name,
  );
  assert.ok(!/\.pdf$/iu.test(name), "Pre-generated PDF served: " + name);
  const inspectCopy = /(?:\.(?:html|js|json)$|^pagefind\/)/u.test(name);
  if (!inspectCopy && !hiddenArtwork.size) continue;
  let bytes = await readFile(path);
  const sameSize = hiddenArtwork.get(bytes.length);
  if (sameSize) {
    const canonical = sameSize.get(
      createHash("sha256").update(bytes).digest("hex"),
    );
    assert.equal(
      canonical,
      undefined,
      "Draft learning artwork bytes emitted: " + name + " (" + canonical + ")",
    );
  }
  if (!inspectCopy) continue;
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = gunzipSync(bytes);
  const body = bytes.toString("utf8");
  for (const { marker } of hiddenF04Families)
    assert.ok(!body.includes(marker), "Draft learning copy emitted: " + name);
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
