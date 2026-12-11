import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { validateOutput } from "../scripts/validate-output.mjs";

test("accepts built routes, local images and anchors; rejects dangling targets", async () => {
  const directory = await mkdtemp(join(tmpdir(), "roadmap-links-"));
  const url = pathToFileURL(directory + sep);
  try {
    await mkdir(new URL("learn/", url));
    await writeFile(
      new URL("learn/index.html", url),
      '<h1 id="phase-01">Phase 01</h1>',
    );
    await writeFile(new URL("figure.svg", url), "<svg></svg>");
    await writeFile(
      new URL("index.html", url),
      '<a href="/learn/#phase-01">Học</a><img src="/figure.svg"><a href="https://example.org/docs">Reference</a>',
    );
    assert.deepEqual(await validateOutput(url), { pages: 2, links: 2 });
    await writeFile(
      new URL("index.html", url),
      '<a href="/learn/#bad">Học</a><img src="/missing.svg"><a href="/not-a-route/">Broken</a>',
    );
    await assert.rejects(
      () => validateOutput(url),
      (error) => {
        assert.match(
          error.message,
          /index\.html · href "\/learn\/#bad": local anchor not found/,
        );
        assert.match(
          error.message,
          /index\.html · src "\/missing\.svg": local target not found/,
        );
        assert.match(
          error.message,
          /index\.html · href "\/not-a-route\/": local target not found/,
        );
        return true;
      },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
