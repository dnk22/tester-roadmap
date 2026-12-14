import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { readPdfInputs } from "./read-inputs.mjs";

const root = new URL("../../src/", import.meta.url);
const [action, ...args] = process.argv.slice(2);
const { values } = parseArgs({
  args,
  options: {
    lesson: { type: "string" },
    module: { type: "string" },
    all: { type: "boolean" },
    locale: { type: "string" },
  },
});
const all = await readPdfInputs(fileURLToPath(root));
if (action === "validate") {
  if (args.length) throw new Error("Usage: pnpm pdf:validate");
  console.log(
    `Validated ${all.length} lesson summaries. Missing summaries are allowed.`,
  );
} else if (action === "generate") {
  if (
    [values.lesson, values.module, values.all].filter(Boolean).length !== 1 ||
    (values.locale && !["vi", "en"].includes(values.locale))
  ) {
    throw new Error(
      "Usage: pnpm pdf:generate --lesson <id> | --module <id> | --all [--locale vi|en]",
    );
  }
  const selected = all.filter(
    (s) =>
      (!values.locale || values.locale === s.locale) &&
      (values.all ||
        values.lesson === s.lessonId ||
        values.module === s.moduleId),
  );
  if (!selected.length)
    throw new Error("No matching Lesson Summary Markdown input");
  const { renderNodePdf } =
    await import("../../src/features/pdf/adapters/node/render.ts");
  const output = new URL("../../test-results/lesson-pdf/", import.meta.url);
  await mkdir(output, { recursive: true });
  for (const summary of selected) {
    const file = new URL(
      `${summary.lessonId}.${summary.locale}.v${summary.version}.pdf`,
      output,
    );
    await writeFile(file, await renderNodePdf(summary));
    console.log(fileURLToPath(file));
  }
} else {
  throw new Error("Expected validate or generate");
}
