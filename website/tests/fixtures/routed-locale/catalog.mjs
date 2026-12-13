import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { seedPracticeFixture } from "../practice-catalog/catalog.mjs";

const prefix = "/learn/sample-topic/sample-chapter/";
export const featured = prefix + "reading/";
export const fallback = prefix + "interactive/";
export const staleMarker = "staleenglishtranscripthidden";
export const englishMarker = "waverlycertificate";
export const vietnameseMarker = "readablekernelfixture";

export async function seedBilingual(root) {
  seedPracticeFixture(root);
  const directory = join(root, "src/content/docs/learn");
  const second = join(directory, "_expected.mdx");
  await writeFile(
    second,
    (await readFile(second, "utf8")).replace(/^version: 1$/m, "version: 2"),
  );
  function metadata(values) {
    return Object.entries(values)
      .map(([key, val]) => key + ": " + JSON.stringify(val))
      .join("\n");
  }
  const base = {
    kind: "lesson",
    moduleId: "stable-chapter-id",
    locale: "en",
    status: "published",
    translatedFromVersion: 1,
  };
  for (const [filename, v, body] of [
    [
      "_native-fresh.md",
      {
        id: "stable-first",
        slug: "reading",
        title: "Translated evidence",
        description: "An English test document.",
        version: 1,
        order: 1,
      },
      "## English counterpart\n\n" +
        englishMarker +
        "\n\n### Shared spot\n\nExample.",
    ],
    [
      "_native-stale.md",
      {
        id: "stable-second",
        slug: "interactive",
        title: "Stale English",
        description: "Do not emit this answer.",
        version: 2,
        order: 2,
      },
      "## Stale body\n\n" + staleMarker,
    ],
  ])
    await writeFile(
      join(directory, filename),
      "---\n" + metadata({ ...base, ...v }) + "\n---\n\n" + body + "\n",
    );
}
