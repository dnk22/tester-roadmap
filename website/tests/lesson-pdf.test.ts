import assert from "node:assert/strict";
import {
  mkdtemp,
  mkdir,
  rm,
  symlink,
  writeFile,
  readFile,
} from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  listSummaries,
  readSummaryFile,
} from "../src/features/pdf/adapters/node/readSummaries.ts";
import { renderNodePdf } from "../src/features/pdf/adapters/node/render.ts";
import { parseMarkdown } from "../src/features/pdf/core/markdown.ts";
import { validateSummaryIdentities } from "../src/features/pdf/core/reconcile.ts";
import {
  imagePath,
  validateSvg,
} from "../src/features/pdf/core/safeResources.ts";
import {
  chooseSummary,
  summaryPath,
  summaryResource,
} from "../src/features/pdf/core/summary.ts";

import { parseSummary } from "../src/features/pdf/adapters/node/parseSummary.ts";

const fixture = fileURLToPath(
  new URL("./fixtures/lesson-pdf/summary.vi.md", import.meta.url),
);
const identity = {
  lessonId: "fixture-pdf-sample",
  domainId: "fixture",
  moduleId: "fixture-pdf",
  slug: "sample",
  title: "Mẫu PDF",
  version: 1,
  locale: "vi",
} as const;

test("Summary media and references are strictly local or clickable HTTP(S)", () => {
  for (const input of [
    "https://example.com/a.png",
    "/absolute.png",
    "../a.png",
    "%2e%2e/a.png",
    "a.webp",
    "data:image/png",
  ]) {
    assert.throws(() => imagePath(input), /local PNG/);
  }
  assert.equal(imagePath("./media/example.jpeg"), "media/example.jpeg");
  for (const input of [
    "<script>bad</script>",
    "[x](javascript:alert)",
    "[x](https://user@example.com/)",
    "![x](missing.pdf)",
    "[^unsupported]: test\n\nTest[^unsupported]",
  ])
    assert.throws(() => parseMarkdown(input, {}));
  assert.throws(() => parseMarkdown("![x](missing.png)", {}), /image missing/);
  assert.doesNotThrow(() =>
    parseMarkdown("[source][s]\n\n[s]: https://example.org/", {}),
  );
  assert.throws(
    () => validateSvg('<svg><use href="https://example.com/a.svg#b"/></svg>'),
    /same image/,
  );
  assert.throws(
    () => validateSvg('<svg><g onload="alert(1)" /></svg>'),
    /attribute/,
  );
  assert.throws(() => validateSvg("<!DOCTYPE svg><svg/>"), /markup/);
  assert.throws(
    () => validateSvg("<svg><foreignObject/></svg>"),
    /Unsupported SVG/,
  );
});

test("Summary identity, absent inputs, stale versions and VI fallback", async () => {
  assert.equal(summaryPath(identity), "fixture/pdf/sample.vi.md");
  assert.equal(
    summaryResource(identity),
    "/lesson-summary-data/fixture-pdf-sample/vi-v1.json",
  );
  assert.equal(
    summaryPath({ ...identity, moduleId: "stable-module" }),
    "fixture/stable-module/sample.vi.md",
  );
  const en = { ...identity, locale: "en" as const, version: 2 };
  assert.equal(chooseSummary([], identity.lessonId, "en", 1), undefined);
  assert.equal(
    chooseSummary([identity, en], identity.lessonId, "en", 1),
    identity,
  );
  assert.equal(chooseSummary([identity, en], identity.lessonId, "en", 2), en);
  assert.equal(chooseSummary([en], identity.lessonId, "vi", 2), undefined);
  assert.doesNotThrow(() => validateSummaryIdentities([identity], [], []));
  assert.throws(
    () =>
      validateSummaryIdentities(
        [identity],
        [
          {
            id: identity.lessonId,
            moduleId: "unrelated",
            slug: "sample",
            locale: "vi",
          },
        ],
        [],
      ),
    /identity/,
  );
  const raw = await readFile(fixture, "utf8");
  assert.equal(parseSummary(raw).locale, "vi");
  assert.throws(
    () => parseSummary(raw.replace("version: 1", "version: 2147483648")),
    /identity/,
  );
  assert.throws(
    () => parseSummary(raw.replace("locale: vi", "locale: ja")),
    /identity/,
  );
});

test("Summary file loader rejects mismatched paths and symlinked assets", async () => {
  const root = await mkdtemp(join(tmpdir(), "testerlab-pdf-"));
  try {
    const source = await readFile(fixture, "utf8");
    await mkdir(join(root, "fixture", "pdf"), { recursive: true });
    await writeFile(
      join(root, "wrong.vi.md"),
      source.split("## Minh họa")[0] ?? "",
    );
    await assert.rejects(listSummaries(root), /wrong\.vi\.md/);
    await rm(join(root, "wrong.vi.md"));
    const file = join(root, "fixture", "pdf", "sample.vi.md");
    await writeFile(
      file,
      source.split("## Minh họa")[0] + "\n![attempt](diagram.svg)",
    );
    await symlink(
      new URL("./fixtures/lesson-pdf/diagram.svg", import.meta.url),
      join(root, "fixture", "pdf", "diagram.svg"),
    );
    await assert.rejects(readSummaryFile(file), /symlinks/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("shared Node PDF generator produces an embedded-font multipage PDF", async () => {
  const document = await readSummaryFile(fixture);
  assert.deepEqual(Object.keys(document.assets).sort(), [
    "diagram.svg",
    "sample.jpg",
    "sample.png",
  ]);
  const bytes = await renderNodePdf(document);
  assert.ok(bytes.length > 30_000);
  assert.ok(bytes.subarray(0, 8).toString().startsWith("%PDF-"));
  const text = bytes.toString("latin1");
  assert.ok((text.match(/\/Type \/Page\b/gu)?.length ?? 0) >= 3);
  assert.match(text, /\/Subtype \/Link/u);
  assert.match(text, /\/FontFile2/u);
});
