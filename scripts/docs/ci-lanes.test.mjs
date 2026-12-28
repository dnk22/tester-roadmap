import { test } from "node:test";
import assert from "node:assert/strict";
import { results, outcomes, verifyLanes } from "./ci-lanes.mjs";
const sha = "a".repeat(40);
const fixture = (scope) => Object.assign({ CI_SCOPE: scope, CI_CANDIDATE: sha, EVENT_SHA: sha }, Object.fromEntries(results.map(key => [key, "success"])), Object.fromEntries(outcomes.map(key => [key, scope === "full" ? "success" : "skipped"])));
test("accepts exact full and lightweight evidence", () => { for (const scope of ["full", "docs"]) assert.doesNotThrow(() => verifyLanes(fixture(scope))); });
test("every required result and outcome fails closed", () => { for (const scope of ["full", "docs"]) for (const key of [...results, ...outcomes]) for (const bad of [undefined, "", "failure", "cancelled", "skipped", "success"].filter(value => value !== fixture(scope)[key])) assert.throws(() => verifyLanes({...fixture(scope), [key]: bad}), undefined, key + ":" + bad); });
test("unknown scope and missing or mismatched identity fail closed", () => { for (const bad of [{CI_SCOPE: "unknown"}, {CI_SCOPE: ""}, {CI_CANDIDATE: ""}, {EVENT_SHA: "b".repeat(40)}]) assert.throws(() => verifyLanes({...fixture("full"), ...bad})); });
