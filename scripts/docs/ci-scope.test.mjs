import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fullWebsite,databaseImpact,determineScope,websiteEvidence,fullStep,docsStep,websiteScope,editorialPaths,qualityPaths,scopes,activeLanes,markerByScope,websiteJobsOK,editorialStep} from "./ci-scope.mjs";

export const step = (name, conclusion="success") => ({name,status:"completed",conclusion});
export function fixtureSteps(scope="full") {
  const full=scope==="full"?"success":"skipped", docs=scope==="docs"?"success":"skipped";
  return [step(fullStep,full),step(docsStep,docs),step("Normal built-site smoke",full),step("Exact candidate lesson quality gates",full)];
}

test("only known docs and harness paths qualify; mixed and unknown paths run full",()=>{
  assert.equal(fullWebsite(["AGENTS.md","docs/delivery/README.md","scripts/docs/graph.mjs",".agents/skills/x/SKILL.md"]),false);
  for(const paths of [[],["docs/a.md","website/src/foo.ts"],["question-bank/a.json"],["supabase/migrations/a.sql"],["scripts/pdf.css"],["scripts/docs/ci-scope.mjs"],["scripts/docs/ci-lanes.mjs"],["scripts/docs/ci-lanes.test.mjs"],["scripts/docs/publication-ci-catchup.mjs"],[".github/workflows/website-ci.yml"],["new-unknown/path"]])assert.equal(fullWebsite(paths),true);
  assert.equal(fullWebsite(["curriculum/foundation/f02.md","execution/task-index.md","execution/evidence/f01.md"]),false);
  assert.equal(databaseImpact(["docs/engineering/data/data-architecture.md","curriculum/foundation/f02.md","execution/task-index.md"]),false);
  for(const path of ["website/a","supabase/a","question-bank/a","scripts/docs/ci-scope.mjs","scripts/docs/ci-lanes.mjs","scripts/docs/ci-lanes.test.mjs",".github/workflows/dev-database-migration.yml",".github/workflows/content-publication.yml"])assert.equal(databaseImpact([path]),true);
});
test("exact diff route, unknown history and manual dispatch",()=>{
  const base="a".repeat(40),head="b".repeat(40),env={event:"push",base,head};
  const git=(...args)=>args[0]==="rev-parse"?head:args[0]==="diff"?"docs/a.md\0":"";
  assert.equal(determineScope(env,git),"docs");
  for(const edit of [{event:"workflow_dispatch"},{base:""},{base:head},{base:"0".repeat(40)},{head:"x"}])assert.equal(determineScope({...env,...edit},git),"full");
  assert.equal(determineScope(env,()=>{throw Error("missing ref")}),"full");
  assert.equal(determineScope(env,(...args)=>args[0]==="rev-parse"?head:args[0]==="diff"?"docs/a.md\0website/a\0":""),"full");
});
test("explicit newly bound publication marker forces full; unchanged marker does not",()=>{
 const base="a".repeat(40),head="b".repeat(40),path="execution/tasks/active/X.md",env={event:"push",base,head};
 const marker="<!-- publication-ci-catchup {} -->";
 const run=(old,newText)=>(...args)=>args[0]==="rev-parse"?head:args[0]==="diff"?path+"\0":args[0]==="ls-tree"?path:args[0]==="show"?(args[1].startsWith(base)?old:newText):"";
 assert.equal(determineScope(env,run("old",marker)),"full");
 assert.equal(determineScope(env,run(marker,marker+"\nevidence")),"docs");
 assert.equal(determineScope(env,run("old","new")),"docs");
});
test("full and docs evidence are distinct and fail closed",()=>{
 const job=steps=>[{name:"validate",steps}];
 assert.equal(websiteEvidence(job(fixtureSteps())),"full");
 assert.equal(websiteEvidence(job(fixtureSteps("docs"))),"docs");
 assert.equal(websiteEvidence(job([step(fullStep)])),"unknown");
 assert.equal(websiteEvidence(job(fixtureSteps().filter(s=>s.name!==docsStep))),"unknown");
 assert.equal(websiteEvidence(job([step("Normal built-site smoke"),step("Exact candidate lesson quality gates")])),"full");
 assert.equal(websiteEvidence(job([])),"unknown");
 assert.equal(websiteEvidence([]),"unknown");
});

test("exact scoped validation paths, mixed changes and unknown tools",()=>{
  for(const path of editorialPaths) {
    assert.equal(websiteScope([path,"docs/a.md"]),"editorial");
    assert.equal(databaseImpact([path]),false);
  }
  for(const path of qualityPaths) {
    assert.equal(websiteScope([path,editorialPaths[0]]),"quality");
    assert.equal(databaseImpact([path]),false);
  }
  for(const path of ["website/src/content/docs/learn/_lesson.mdx","website/src/ui.ts","website/package.json","website/scripts/content/lesson-quality/new-unknown.mjs","question-bank/bank.json","supabase/migrations/x.sql",".github/workflows/website-ci.yml"]) {
    assert.equal(websiteScope([editorialPaths[0],path]),"full");
    assert.equal(databaseImpact([editorialPaths[0],path]),true);
  }
  assert.equal(websiteScope([]),"full");
});
test("Database CI exact negations match the shared impact classifier",()=>{
  const workflow = readFileSync(new URL("../../.github/workflows/database-ci.yml", import.meta.url),"utf8");
  assert.deepEqual([...workflow.matchAll(/^\s+- "!([^"]+)"$/gmu)].map(m=>m[1]).sort(), [...editorialPaths,...qualityPaths].sort());
});
test("scoped markers and actual skipped lanes cannot masquerade as full evidence",()=>{
  for(const scope of scopes) {
    const steps = [...Object.entries(markerByScope).map(([k,name])=>step(name,k===scope?"success":"skipped")),step("Normal built-site smoke",scope==="full"?"success":"skipped"),step("Exact candidate lesson quality gates",["full","quality"].includes(scope)?"success":"skipped")];
    const jobs = [{name:"scope",status:"completed",conclusion:"success"},{name:"validate",status:"completed",conclusion:"success",steps},...Object.entries(activeLanes(scope)).map(([name,on])=>({name,status:"completed",conclusion:on?"success":"skipped"}))];
    assert.equal(websiteEvidence(jobs),scope);
    assert.equal(websiteJobsOK(jobs,scope),true);
    assert.equal(websiteJobsOK(jobs.slice(0,-1),scope),false);
    const wrong=jobs.map(j=>j.name==="normal-site"?{...j,conclusion:j.conclusion==="success"?"skipped":"success"}:j);
    assert.equal(websiteJobsOK(wrong,scope),false);
    assert.equal(websiteEvidence([{name:"validate",steps:steps.filter(s=>s.name!==editorialStep)}]),"unknown");
  }
});
