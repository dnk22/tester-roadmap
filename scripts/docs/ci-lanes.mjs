import { pathToFileURL } from "node:url";
import { activeLanes } from "./ci-scope.mjs";

// Exact candidate and lane outcomes are mandatory for selected checks; a
// skipped job has no outputs and cannot be promoted to product evidence.
const groups = {
  "website-regression": ["WEBSITE_REGRESSION_RESULT","WEBSITE_REGRESSION_IDENTITY","STATIC_GATE"],
  "normal-site": ["NORMAL_SITE_RESULT","NORMAL_SITE_IDENTITY","NORMAL_SMOKE","NORMAL_GATE"],
  "content-pdf-fixtures": ["CONTENT_PDF_FIXTURES_RESULT","CONTENT_PDF_FIXTURES_IDENTITY","CONTENT_GATE","PDF_GATE"],
  "lesson-quality-fixture": ["LESSON_QUALITY_FIXTURE_RESULT","LESSON_QUALITY_FIXTURE_IDENTITY","FIXTURE_GATE","FIXTURE_ARTIFACT"],
  "lesson-quality-candidate": ["LESSON_QUALITY_CANDIDATE_RESULT","LESSON_QUALITY_CANDIDATE_IDENTITY","QUALITY_GATE","QUALITY_ARTIFACT"],
};
export const results = ["SCOPE_RESULT",...Object.values(groups).map(keys=>keys[0])];
export const outcomes = Object.values(groups).flatMap(keys=>keys.slice(1));
export function laneExpectations(scope) {
  const active = activeLanes(scope);
  return {SCOPE_RESULT:"success",...Object.fromEntries(Object.entries(groups).flatMap(([lane,keys])=>keys.map((key,i)=>[key,active[lane]?"success":i===0?"skipped":""])))};
}
export function verifyLanes(env) {
  const expected = laneExpectations(env.CI_SCOPE);
  if (!/^[a-f0-9]{40}$/u.test(env.CI_CANDIDATE ?? "") || env.CI_CANDIDATE !== env.EVENT_SHA) throw Error("CI candidate identity mismatch");
  for (const [key,value] of Object.entries(expected)) if (env[key] !== value) throw Error("Required CI lane evidence mismatch: " + key);
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) verifyLanes(process.env);
