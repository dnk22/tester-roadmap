import { sources } from "virtual:testerlab/canonical-input";
import { loadCanonicalSite } from "../../content/loadCanonicalSite.ts";
import { getSiteContent } from "../../../utils/siteContent.ts";
import { representativePracticeEngines } from "../registry/representativePracticeEngines.ts";
import { buildPracticeCatalog } from "./practiceCatalog.ts";

async function assemble() {
  const [site, legacy] = await Promise.all([
    loadCanonicalSite(),
    getSiteContent(),
  ]);
  return {
    site,
    catalog: buildPracticeCatalog({
      site,
      sources: sources.practices,
      registrations: representativePracticeEngines,
      otherRoutes: site.staticRouteOwners,
      legacyRoutes: legacy.practice.map(({ href, data }) => ({
        path: href,
        owner: "Legacy Practice " + data.id,
      })),
    }),
    legacy: legacy.practice,
  };
}
let shared: ReturnType<typeof assemble> | undefined;
export function loadPracticeCatalog() {
  return import.meta.env.PROD ? (shared ??= assemble()) : assemble();
}
