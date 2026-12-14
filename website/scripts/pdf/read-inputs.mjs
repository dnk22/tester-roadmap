import { join } from "node:path";
import { listSummaries } from "../../src/features/pdf/adapters/node/readSummaries.ts";
import { validateSummaryIdentities } from "../../src/features/pdf/core/reconcile.ts";
import { contentMetadataSchema } from "../../src/features/content/contentSchemas.ts";
import { readCanonicalSources } from "../content/canonical-input.mjs";

export async function readPdfInputs(root, sources) {
  const input = sources ?? (await readCanonicalSources(root));
  const summaries = await listSummaries(join(root, "content", "summaries"));
  const canonical = input.content.map(({ data }) =>
    contentMetadataSchema.parse(data),
  );
  validateSummaryIdentities(
    summaries,
    canonical.filter((entry) => entry.kind === "lesson"),
    canonical.filter((entry) => entry.kind === "module"),
  );
  return summaries;
}
