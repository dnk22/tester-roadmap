import { pathToFileURL } from "node:url";

// Keep this fail-closed contract paired with Website CI / validate. Full and
// docs-only have distinct evidence; missing, failed, cancelled or skipped
// required jobs can never produce a success marker.
export const results = ["SCOPE_RESULT","WEBSITE_REGRESSION_RESULT","NORMAL_SITE_RESULT","CONTENT_PDF_FIXTURES_RESULT","LESSON_QUALITY_FIXTURE_RESULT","LESSON_QUALITY_CANDIDATE_RESULT"];
export const outcomes = ["WEBSITE_REGRESSION_IDENTITY","NORMAL_SITE_IDENTITY","CONTENT_PDF_FIXTURES_IDENTITY","LESSON_QUALITY_FIXTURE_IDENTITY","LESSON_QUALITY_CANDIDATE_IDENTITY","STATIC_GATE","NORMAL_SMOKE","NORMAL_GATE","CONTENT_GATE","PDF_GATE","FIXTURE_GATE","FIXTURE_ARTIFACT","QUALITY_GATE","QUALITY_ARTIFACT"];
export function verifyLanes(env) {
  if (!["full", "docs"].includes(env.CI_SCOPE)) throw Error("Unknown CI scope");
  if (!/^[a-f0-9]{40}$/u.test(env.CI_CANDIDATE ?? "") || env.CI_CANDIDATE !== env.EVENT_SHA) throw Error("CI candidate identity mismatch");
  for (const key of results) if (env[key] !== "success") throw Error("Required CI job not successful: " + key);
  const expected = env.CI_SCOPE === "full" ? "success" : "skipped";
  for (const key of outcomes) if (env[key] !== expected) throw Error("Required CI step evidence not " + expected + ": " + key);
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) verifyLanes(process.env);
