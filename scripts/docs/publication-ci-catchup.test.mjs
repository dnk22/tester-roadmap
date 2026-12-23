import { test } from "node:test";
import assert from "node:assert/strict";
import { REPO, INDEX, WORKFLOWS, pushContext, readMarker, selectRequest, inspect, catchUp } from "./publication-ci-catchup.mjs";
const before = "a".repeat(40), revision = "b".repeat(40), later = "c".repeat(40);
const id = "N02-DEV-PUBLICATION";
const path = "docs/workflows/development/tasks/active/"+id+".md";
const index = "| ID | Status | Type | Owner | Priority | Depends on / gates | Record / evidence |\n| --- | --- | --- | --- | --- | --- | --- |\n"+
  "| "+id+" | APPROVED | Publication | Mít | — | parent source accepted | [record](tasks/active/"+id+".md) |\n";
const record = "# "+id+" — Execution record\n\nApproval and expected gates.\n";
const request = base => '<!-- publication-ci-catchup {"version":1,"base":"'+base+'"} -->\n';
const input = {paths:[path],beforeIndex:index,afterIndex:index,beforeRecord:record,afterRecord:record+"\n"+request(before),before};
test("trusted first-attempt dev push only",()=>{
  const env={GITHUB_EVENT_NAME:"push",GITHUB_REPOSITORY:REPO,GITHUB_REF:"refs/heads/dev",GITHUB_RUN_ATTEMPT:"1",GITHUB_SHA:revision};
  const event={repository:{full_name:REPO},ref:"refs/heads/dev",before,after:revision};
  assert.deepEqual(pushContext(event,env),{before,revision});
  assert.equal(pushContext({...event,forced:true},env),null);
  assert.equal(pushContext(event,{...env,GITHUB_RUN_ATTEMPT:"2"}),null);
  assert.equal(pushContext(event,{...env,GITHUB_REF:"refs/heads/main"}),null);
  assert.equal(pushContext(event,{...env,GITHUB_EVENT_NAME:"pull_request_target"}),null);
});
test("only newly bound record-only requests for owned approved publication",()=>{
  assert.deepEqual(selectRequest(input),{id,base:before});
  assert.equal(selectRequest({...input,paths:[path,INDEX]}),null);
  assert.equal(selectRequest({...input,afterRecord:record}),null);
  assert.equal(selectRequest({...input,beforeRecord:input.afterRecord}),null);
  assert.throws(()=>selectRequest({...input,afterRecord:record+request(later)}),/predecessor/);
  assert.throws(()=>selectRequest({...input,afterRecord:record+"Changed scope.\n"+request(before)}),/non-request/);
  for(const forbidden of ["DRAFT","INTEGRATED","BLOCKED"]) {
    const i=index.replace("APPROVED",forbidden);
    assert.throws(()=>selectRequest({...input,beforeIndex:i,afterIndex:i}),/owned publication/);
  }
  for(const i of [index.replace("Publication","Engineering"),index.replace("Mít","ChatGPT")])
    assert.throws(()=>selectRequest({...input,beforeIndex:i,afterIndex:i}),/owned publication/);
  assert.throws(()=>readMarker(request(before)+request(later)),/Ambiguous/);
  assert.throws(()=>selectRequest({...input,beforeRecord:record+"\n"+request(later)}),/do not retry/);
  assert.deepEqual(selectRequest({...input,beforeRecord:record+"\n"+request(later),priorOtherChanges:["README.md"]}),{id,base:before});
});
const files=Object.keys(WORKFLOWS);
function mock({previous=["missing","missing"],current=["pending","missing"],head=revision, wrongIdentity=false,lateWebsite=false,failDispatch=false}={}) {
  let actualHead=head, waited=false;
  const sent=[], cached=new Map();
  const api=async p=>{
    if(p==="/git/ref/heads/dev") return {ref:"refs/heads/dev",object:{type:"commit",sha:actualHead}};
    for(let i=0;i<files.length;i++){
      const f=files[i],endpoint="/actions/workflows/"+f,workflowId=i+10;
      if(p===endpoint) return {id:workflowId,path:".github/workflows/"+f,state:"active"};
      if(p.startsWith(endpoint+"/runs?")){
        const u=new URL("https://api.github.com"+p),sha=u.searchParams.get("head_sha"),event=u.searchParams.get("event");
        let val=sha===before?previous[i]:current[i];
        if(lateWebsite && i===0 && sha===revision && waited) val="pending";
        if(event!=="push"||val==="missing")return {total_count:0,workflow_runs:[]};
        const run={id:(sha===before?100:200)+i,workflow_id:workflowId,run_number:1,run_attempt:1,head_sha:wrongIdentity?later:sha,head_branch:"dev",event,head_repository:{full_name:REPO},
          status:val==="pending"?"in_progress":"completed",conclusion:["success","docs"].includes(val)?"success":val==="failed"?"failure":null};
        cached.set(run.id,{run,f,val});
        return {total_count:1,workflow_runs:[run]};
      }
    }
    const m=p.match(/^\/actions\/runs\/(\d+)(?:\/attempts\/1\/jobs\?per_page=100)?$/);
    if(m){
      const {run,f,val}=cached.get(Number(m[1]));
      if(p.includes("/jobs"))return {total_count:WORKFLOWS[f].length,jobs:WORKFLOWS[f].map(name=>({name,status:"completed",conclusion:"success",steps:ciSteps(val==="docs"?"docs":"full")}))};
      return run;
    }
    throw Error("Unexpected API "+p);
  };
  return {api,dispatch:async f=>{sent.push(f);if(failDispatch)throw Error("uncertain dispatch");},before,revision,pause:async()=>{waited=true},sent,advance:()=>{actualHead=later}};
}
test("only missing workflows dispatched; pending and green preserved",async()=>{
  const c=mock();
  assert.deepEqual((await catchUp(c)).dispatched,["database-ci.yml"]);
  assert.deepEqual(c.sent,["database-ci.yml"]);
  const both=mock({current:["missing","missing"]});
  assert.deepEqual((await catchUp(both)).dispatched,files);
  const green=mock({current:["success","success"]});
  assert.deepEqual((await catchUp(green)).dispatched,[]);
  const late=mock({current:["missing","missing"],lateWebsite:true});
  assert.deepEqual((await catchUp(late)).dispatched,["database-ci.yml"]);
});
test("stop before dispatch on prior/current failure, pending predecessor, wrong run or stale head",async()=>{
  for(const c of [mock({previous:["failed","missing"]}),mock({previous:["pending","missing"]}),
    mock({current:["failed","missing"]}),mock({head:later}),mock({wrongIdentity:true})]){
    await assert.rejects(catchUp(c));assert.deepEqual(c.sent,[]);
  }
  const c=mock({current:["missing","missing"]});
  await assert.rejects(catchUp({...c,pause:async()=>c.advance()}),/advanced/);
  assert.deepEqual(c.sent,[]);
});
test("exact dispatched attempt is not retried after uncertain response or head race",async()=>{
  const c=mock({current:["missing","missing"],failDispatch:true});
  await assert.rejects(catchUp(c),/uncertain/);assert.deepEqual(c.sent,["website-ci.yml"]);
  const race=mock({current:["missing","missing"]});
  await assert.rejects(catchUp({...race,dispatch:async f=>{race.sent.push(f);race.advance();}}),/advanced/);
  assert.deepEqual(race.sent,["website-ci.yml"]);
});
test("a green run with missing jobs is not accepted",async()=>{
  const c=mock({current:["success","success"]});
  await assert.rejects(inspect(async p=>p.includes("/jobs?")?{total_count:0,jobs:[]}:c.api(p),"website-ci.yml",revision),/jobs missing/);
});

function ciSteps(scope = "full") {
  const full = scope === "full" ? "success" : "skipped";
  const docs = scope === "docs" ? "success" : "skipped";
  return [["Full Website CI evidence",full],["Docs-only CI evidence",docs],["Normal built-site smoke",full],["Exact candidate lesson quality gates",full]].map(([name,conclusion])=>({name,status:"completed",conclusion}));
}

test("explicit publication catch-up requests full CI when latest push only tested docs",async()=>{
 const c=mock({current:["docs","success"]});
 assert.equal(await inspect(c.api,"website-ci.yml",revision),"missing");
 assert.deepEqual((await catchUp(c)).dispatched,["website-ci.yml"]);
});
