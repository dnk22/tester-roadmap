import { sources } from "virtual:testerlab/canonical-input";
import { loadCanonicalSite } from "../../content/loadCanonicalSite.ts";
import { representativePracticeEngines } from "../registry/representativePracticeEngines.ts";
import { buildPracticeCatalog } from "./practiceCatalog.ts";

async function assemble() {
  const site = await loadCanonicalSite();
  return {
    site,
    catalog: buildPracticeCatalog({
      site,
      sources: sources.practices,
      registrations: representativePracticeEngines,
      otherRoutes: site.staticRouteOwners,
      includeDrafts: site.includeDrafts,
    }),
  };
}
let shared: ReturnType<typeof assemble> | undefined;
export function loadPracticeCatalog() {
  return import.meta.env.PROD ? (shared ??= assemble()) : assemble();
}
