import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { REPO, INDEX, recordPath, pushIdentity, mergeCandidate, approvedPR, optIn, requiredCI,
  eligible, inspectCI, waitForCI, compactIndex, preserveReferences, makeGit, publishClosure } from "./automatic-task-closure.mjs";
const sha = ch => ch.repeat(40);
const before = sha("a"), merge = sha("b");
const id = "ATC-FIXTURE", number = 51, target = recordPath(id);
const pr = {number, merged:true, merge_commit_sha:merge, base:{ref:"dev",repo:{full_name:REPO}},
  head:{repo:{full_name:REPO}}, merged_by:{id:42001499,login:"dnk22"},body:"Summary\nTask-ID: "+id};
const record = "# "+id+" — Execution record\n\n<!-- automatic-task-closure\n"+JSON.stringify({
  version:1,mode:"source-only-final-pr",pr:number,requiredCi:["website-ci.yml"]})+"\n-->\n";
const header = "| ID | Status | Type | Owner | Priority | Depends on / gates | Record / evidence |\n| --- | --- | --- | --- | --- | --- | --- |\n";
const index = header+"| "+id+" | IN_REVIEW | Engineering | Mít | — | approved source gate | [record](tasks/active/"+id+".md) |\n"+
  "| OTHER-01 | INTEGRATED | Historical | — | — | prior gate | [verified](https://github.com/"+REPO+"/blob/"+before+"/docs/other.md) |\n";
const valid = {beforeIndex:index,mergeIndex:index,beforeRecord:record,mergeRecord:record,id,number,paths:["scripts/docs/example.mjs"]};

test("dev push identity and unambiguous PO final PR", () => {
  const env = {GITHUB_EVENT_NAME:"push",GITHUB_REF:"refs/heads/dev",GITHUB_REPOSITORY:REPO,GITHUB_SHA:merge};
  const e = {repository:{full_name:REPO},ref:"refs/heads/dev",before,after:merge,forced:false};
  assert.deepEqual(pushIdentity(e,env),{before,merge});
  for (const bad of [{...e,forced:true},{...e,ref:"refs/heads/main"},{...e,after:sha("0")},{...e,before:merge}]) assert.equal(pushIdentity(bad,env),null);
  assert.equal(pushIdentity(e,{...env,GITHUB_EVENT_NAME:"pull_request_target"}),null);
  assert.equal(mergeCandidate([pr],merge),number);
  assert.equal(mergeCandidate([],merge),null);
  assert.throws(()=>mergeCandidate([pr,{...pr,number:52}],merge),/Ambiguous/);
  assert.equal(approvedPR(pr,number,merge),id);
  for (const bad of [{...pr,merged:false},{...pr,merge_commit_sha:before},{...pr,merged_by:{id:1,login:"dnk22"}},
    {...pr,body:"Task-ID: "+id+"\nTask-ID: OTHER"},{...pr,head:{repo:{full_name:"fork/repo"}}},
    {...pr,body:"Task-ID: "+id+" extra"}]) assert.equal(approvedPR(bad,number,merge),null);
});

test("opt-in must exist on the pre-merge authoritative record, bound to one PR and actual CI", () => {
  assert.deepEqual(eligible(valid).workflows,["website-ci.yml"]);
  assert.equal(optIn("normal record",number),null);
  assert.throws(()=>optIn(record,52),/bound/);
  assert.throws(()=>optIn(record+record,number),/Ambiguous/);
  assert.throws(()=>optIn(record.replace("website-ci.yml","unknown.yml"),number),/policy/);
  assert.throws(()=>eligible({...valid,mergeRecord:record+"changed"}),/changed/);
  assert.throws(()=>eligible({...valid,paths:["question-bank/new.json"]}),/differs/);
  assert.deepEqual(requiredCI(["website/src/main.ts"]),["website-ci.yml","database-ci.yml"]);
  assert.equal(eligible({...valid,beforeIndex:index.replace("Engineering","Publication")}),null);
  assert.equal(eligible({...valid,beforeIndex:index.replace("IN_REVIEW","APPROVED")}),null);
  assert.equal(eligible({...valid,beforeRecord:"no opt-in"}),null);
  assert.equal(eligible({...valid,beforeIndex:index.replace("IN_REVIEW","INTEGRATED")}),null);
});

function apiFixture({status="completed", conclusion="success", jobConclusion="success", scope="full", actualJobs=["validate"], event="push", attempt=1, latestAttempt=attempt}={}) {
  const run={id:60,workflow_id:10,head_sha:merge,head_branch:"dev",event,head_repository:{full_name:REPO},status,conclusion,run_attempt:attempt};
  const jobs=actualJobs.map(name=>({name,status:"completed",conclusion:jobConclusion,steps: ciSteps(scope)}));
  return async path=>{
    if(path==="/actions/workflows/website-ci.yml") return {id:10,path:".github/workflows/website-ci.yml",state:"active"};
    if(path.startsWith("/actions/workflows/website-ci.yml/runs?")) return {total_count:1,workflow_runs:[run]};
    if(path==="/actions/runs/60/attempts/"+attempt+"/jobs?per_page=100") return {total_count:jobs.length,jobs};
    if(path==="/actions/runs/60") return {...run,run_attempt:latestAttempt};
    throw Error("unexpected API call "+path);
  };
}
test("exact post-merge success, not PR checks, pending, skipped jobs or stale reruns", async () => {
  const evidence=await inspectCI(apiFixture(),"website-ci.yml",merge);
  assert.deepEqual(evidence,{file:"website-ci.yml",id:60,attempt:1,jobs:["validate"],validationScope:"full"});
  assert.equal(await inspectCI(apiFixture({event:"pull_request"}),"website-ci.yml",merge),null);
  assert.equal(await inspectCI(apiFixture({status:"in_progress"}),"website-ci.yml",merge),null);
  assert.equal(await inspectCI(apiFixture({latestAttempt:2}),"website-ci.yml",merge),null);
  await assert.rejects(inspectCI(apiFixture({conclusion:"cancelled"}),"website-ci.yml",merge),/did not succeed/);
  await assert.rejects(inspectCI(apiFixture({jobConclusion:"skipped"}),"website-ci.yml",merge),/job missing/);
  await assert.rejects(inspectCI(apiFixture({actualJobs:["unrelated"]}),"website-ci.yml",merge),/job missing/);
  await assert.rejects(waitForCI(apiFixture({status:"queued"}),["website-ci.yml"],merge,{timeout:0}),/pending/);
});

test("compaction preserves IDs, unrelated rows and pinned refinement links", () => {
  const result=compactIndex(index,id,merge);
  assert.ok(result.includes("| "+id+" | INTEGRATED | Engineering | Mít |"));
  assert.ok(result.includes(index.split("\n")[3]));
  assert.ok(result.includes("/blob/"+merge+"/"+target));
  assert.throws(()=>compactIndex(result,id,merge),/in-review/);
  const relative="../"+target.replace(/^execution\//,"")+"#evidence";
  const rewritten=preserveReferences("execution/refinements/fixture.md","[parent]("+relative+")",target,merge);
  assert.equal(rewritten,"[parent](https://github.com/"+REPO+"/blob/"+merge+"/"+target+"#evidence)");
  assert.equal(preserveReferences("docs/any.md",rewritten,target,merge),rewritten);
  assert.throws(()=>preserveReferences("docs/any.md","[parent]("+relative+")",target,merge),/Unresolved/);
});

function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),"atc-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const cwd=join(dir,"work"), bare=join(dir,"remote");
  mkdirSync(cwd); mkdirSync(bare);
  makeGit(bare)("init","--bare","--initial-branch=dev");
  const git=makeGit(cwd);
  git("init","--initial-branch=dev");git("config","user.name","Fixture");git("config","user.email","fixture@example.test");
  for(const [p,content] of [[INDEX,index],[target,record],["execution/refinements/fixture.md","[parent](../"+target.replace(/^execution\//,"")+")\n"]]){
    mkdirSync(dirname(join(cwd,p)),{recursive:true});writeFileSync(join(cwd,p),content);
  }
  git("add",".");git("commit","-m","Fixture");git("remote","add","origin",bare);git("push","origin","dev");
  const merge=git("rev-parse","HEAD").trim();
  return {cwd,git,bare,merge,before,id,number,candidate:{record},evidence:[{file:"website-ci.yml",id:60,attempt:1,jobs:["validate"]}],guard:()=>{}};
}
test("isolated Git: publish both evidence and compaction together; no duplicate or stale write", t=>{
  const f=fixture(t), remote=makeGit(f.bare);
  let guarded=false;
  const result=publishClosure({...f,guard:(final,base)=>{
    assert.equal(remote("rev-parse","dev").trim(),f.merge);
    assert.equal(base,f.merge);assert.match(f.git("show",final+":"+INDEX),/INTEGRATED/);guarded=true;
  }});
  assert.ok(guarded);
  assert.equal(remote("rev-parse","dev").trim(),result.final);
  assert.match(remote("show",result.evidenceSha+":"+target),/Automatic source-closure evidence/);
  assert.throws(()=>remote("show",result.final+":"+target));
  assert.match(readFileSync(join(f.cwd,"execution/refinements/fixture.md"),"utf8"),new RegExp(result.evidenceSha));
  assert.throws(()=>publishClosure(f),/advanced/);
});
test("isolated Git: failed guard and concurrent remote advance leave remote unmodified by closure", t=>{
  const f=fixture(t), remote=makeGit(f.bare);
  assert.throws(()=>publishClosure({...f,guard:()=>{throw Error("guard failed");}}),/guard failed/);
  assert.equal(remote("rev-parse","dev").trim(),f.merge);
  f.git("reset","--hard",f.merge);
  const peer=join(dirname(f.cwd),"peer");mkdirSync(peer);
  const peerGit=makeGit(peer);
  peerGit("clone","--branch","dev",f.bare,".");
  peerGit("config","user.name","Peer");peerGit("config","user.email","peer@example.test");
  assert.throws(()=>publishClosure({...f,guard:()=>{
    peerGit("commit","--allow-empty","-m","concurrent metadata");peerGit("push","origin","dev");
  }}),/advanced/);
  assert.equal(remote("rev-parse","dev").trim(),peerGit("rev-parse","HEAD").trim());
});

function ciSteps(scope = "full") {
  const full = scope === "full" ? "success" : "skipped";
  const docs = scope === "docs" ? "success" : "skipped";
  return [["Full Website CI evidence",full],["Docs-only CI evidence",docs],["Normal built-site smoke",full],["Exact candidate lesson quality gates",full]].map(([name,conclusion])=>({name,status:"completed",conclusion}));
}

test("docs-only green is not full source CI", async()=>{
  await assert.rejects(inspectCI(apiFixture({scope:"docs"}),"website-ci.yml",merge),/Applicable Website CI/);
  assert.equal((await inspectCI(apiFixture({scope:"docs"}),"website-ci.yml",merge,{allowDocs:true})).validationScope,"docs");
});
