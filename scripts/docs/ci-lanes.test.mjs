import { test } from "node:test";
import assert from "node:assert/strict";
import { laneExpectations, results, outcomes, verifyLanes } from "./ci-lanes.mjs";
import { scopes } from "./ci-scope.mjs";
const sha = "a".repeat(40);
const fixture = scope => ({CI_SCOPE:scope, CI_CANDIDATE:sha, EVENT_SHA:sha, ...laneExpectations(scope)});
test("accepts exact evidence for each scoped plan", () => { for (const scope of scopes) assert.doesNotThrow(() => verifyLanes(fixture(scope))); });
test("every required result and outcome fails closed", () => { for (const scope of scopes) for (const key of [...results, ...outcomes]) for (const bad of [undefined, "", "failure", "cancelled", "skipped", "success"].filter(value => value !== fixture(scope)[key])) assert.throws(() => verifyLanes({...fixture(scope), [key]: bad}), undefined, key + ":" + bad); });
test("unknown scope and missing or mismatched identity fail closed", () => { for (const bad of [{CI_SCOPE: "unknown"}, {CI_SCOPE: ""}, {CI_CANDIDATE: ""}, {EVENT_SHA: "b".repeat(40)}]) assert.throws(() => verifyLanes({...fixture("full"), ...bad})); });
test("scoped plans require the intended lanes, not merely internally consistent outcomes",()=>{
  const expected = {docs:[],editorial:["WEBSITE_REGRESSION_RESULT"],quality:["WEBSITE_REGRESSION_RESULT","LESSON_QUALITY_FIXTURE_RESULT","LESSON_QUALITY_CANDIDATE_RESULT"],full:results.slice(1)};
  for(const scope of scopes) assert.deepEqual(results.slice(1).filter(k=>laneExpectations(scope)[k]==="success"),expected[scope]);
});
