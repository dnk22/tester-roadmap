import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  buildContentManifest,
  manifestSourcesSchema,
} from "../../src/features/content/manifest/contentManifest.ts";
import { serializeContentManifest } from "../../src/features/content/manifest/canonicalManifest.ts";
import { createPracticeEngineRegistry } from "../../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../../src/features/practice/registry/representativePracticeEngines.ts";

const { values } = parseArgs({
  options: { input: { type: "string" }, "source-revision": { type: "string" } },
});
const input = values.input;
const sourceRevision = values["source-revision"];
if (!input || !sourceRevision) {
  throw new Error(
    "Usage: node scripts/content/generate-manifest.mjs --input <bundle.json> --source-revision <git-commit>",
  );
}
const checkout = fileURLToPath(new URL("../../", import.meta.url));
const head = execFileSync("git", ["rev-parse", "HEAD"], {
  cwd: checkout,
  encoding: "utf8",
}).trim();
if (head !== sourceRevision)
  throw new Error("Source revision must match the checked-out Git commit.");
const sources = manifestSourcesSchema.parse(
  JSON.parse(await readFile(input, "utf8")),
);
const engines = createPracticeEngineRegistry(representativePracticeEngines);
const manifest = buildContentManifest(sources, sourceRevision, engines.resolve);
const output = new URL("../../test-results/content-manifest/", import.meta.url);
await mkdir(output, { recursive: true });
const artifact = new URL("manifest.json", output);
await writeFile(artifact, serializeContentManifest(manifest) + "\n", "utf8");
console.log(fileURLToPath(artifact));
