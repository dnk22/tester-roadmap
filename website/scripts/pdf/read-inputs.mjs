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
  return summaries.map((summary) => {
    const titleFor = (id, kind) =>
      (
        canonical.find(
          (entry) =>
            entry.id === id &&
            entry.kind === kind &&
            entry.locale === summary.locale,
        ) ??
        canonical.find(
          (entry) =>
            entry.id === id && entry.kind === kind && entry.locale === "vi",
        )
      )?.title;
    const hierarchy = [
      titleFor(summary.domainId, "domain"),
      titleFor(summary.moduleId, "module"),
    ].filter(Boolean);
    return { ...summary, hierarchy };
  });
}
