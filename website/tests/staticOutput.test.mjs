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

test("validates a native picture's wide asset even when its compact fallback exists", async () => {
  const directory = await mkdtemp(join(tmpdir(), "roadmap-picture-"));
  const url = pathToFileURL(directory + sep);
  try {
    await writeFile(new URL("compact.svg", url), "<svg></svg>");
    await writeFile(new URL("wide.svg", url), "<svg></svg>");
    const html = [
      '<picture><source media="(min-width: 1344px)" srcset="/wide.svg"><img src="/compact.svg" alt="Diagram"></picture>',
      '<!-- <picture><source srcset="/comment.svg"></picture> -->',
      '<pre><code>&lt;picture&gt;&lt;source srcset="/example.svg"&gt;&lt;/picture&gt;</code></pre>',
      '<video><source src="/ignored-video.mp4"></video>',
    ].join("\n");
    await writeFile(new URL("index.html", url), html);
    assert.deepEqual(await validateOutput(url), { pages: 1, links: 2 });
    await rm(new URL("wide.svg", url));
    await assert.rejects(
      validateOutput(url),
      /index\.html · srcset "\/wide\.svg": local target not found/,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
