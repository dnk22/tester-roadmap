import {test} from "node:test";
import assert from "node:assert/strict";
import {collectReceipt,normalizeCI,checkEvidence,fetchCISnapshot,measureOverhead,measureRuntime} from "./execution-receipt.mjs";
const candidate="a".repeat(40), tree="b".repeat(40), blob="c".repeat(40);
const index="| ID | Status | Type | Owner | Priority | Depends on / gates | Record / evidence |\n| --- | --- | --- | --- | --- | --- | --- |\n| F05 | IN_PROGRESS | Content | Mít | P1 | — | [record](tasks/active/F05.md) |\n";
const git=(...args)=>{
 if(args[0]==="rev-parse")return (args.at(-1).endsWith("^{commit}")?candidate:args.at(-1).endsWith("^{tree}")?tree:blob)+"\n";
 if(args[1].endsWith("task-index.md"))return index;
 if(args[1].endsWith("F05.md"))return "# F05 — Task\n";
 return "2026-12-30T00:00:00+00:00\n";
};
test("collect exact candidate tree and task evidence with explicit unknown runtime",()=>{
 const r=collectReceipt({task:"F05",ref:candidate},git);
 assert.equal(r.tree,tree);assert.equal(r.taskRecord.blob,blob);assert.equal(r.runtimeModel,"UNKNOWN");assert.equal(r.ci.status,"UNKNOWN");
 assert.throws(()=>collectReceipt({task:"OTHER",ref:candidate},git));assert.throws(()=>collectReceipt({task:"F05",ref:"dev"},git));
});
test("CI normalization requires candidate/run/job binding and preserves actual status",()=>{
 const run={id:1,head_sha:candidate,status:"completed",conclusion:"failure"},job={id:2,run_id:1,head_sha:candidate,status:"completed",conclusion:"failure"};
 assert.equal(normalizeCI([{run,jobs:[job]}],candidate).runs[0].jobs[0].conclusion,"failure");
 assert.throws(()=>normalizeCI([{run,jobs:[{...job,run_id:3}]}],candidate));
 assert.throws(()=>normalizeCI([{run:{...run,head_sha:tree},jobs:[]}],candidate));
});
test("coverage check rejects missing, stale, author-only and nonpass gate evidence",()=>{
 const base={candidate,requiredGates:["CP-08"],assignments:[{id:"a",role:"AR-03",status:"COMPLETED",scope:"content",objective:"draft",evidence:"commit"},{id:"q",role:"AR-06",status:"COMPLETED",scope:"read-only",objective:"review",evidence:"receipt"}],gates:[{id:"CP-08",candidate,result:"PASS",reviewer:"q",producers:["a"],independence:"NON_AUTHOR",evidence:"actual receipt"}]};
 assert.equal(checkEvidence(base,candidate).status,"STRUCTURE_COMPLETE_NOT_VERIFIED");
 assert.equal(checkEvidence(base,candidate).assignments[0].model,"UNKNOWN");
 for(const bad of [{...base,gates:[]},{...base,gates:[{...base.gates[0],reviewer:"a"}]},{...base,gates:[{...base.gates[0],candidate:tree}]},{...base,gates:[{...base.gates[0],result:"NOT_RUN"}]}])assert.equal(checkEvidence(bad,candidate).status,"INCOMPLETE");
});

test("authorized gh API pagination is collected and incomplete measurements stay UNKNOWN",()=>{
 const endpoints=[];
 const data=fetchCISnapshot("dnk22/tester-roadmap",["1"],(url,pages)=>{
  endpoints.push(url);if(!pages)return {id:1};return url.includes("/jobs")?[{jobs:[{id:1}]},{jobs:[{id:2}]}]:[{artifacts:[{id:3}]}];
 });
 assert.equal(data[0].jobs.length,2);assert.equal(data[0].artifacts.length,1);assert.equal(endpoints.length,3);
 assert.equal(measureOverhead({completeCommits:false,commits:[]}).processCommitRatio,"UNKNOWN");
 const sample={completeCommits:true,commits:[{sha:candidate,classification:"AVOIDABLE",evidence:"diff"},{sha:tree,classification:"NECESSARY",evidence:"diff"}],completeEffort:true,effort:[{id:"A",minutes:2,classification:"AVOIDABLE",evidence:"return"},{id:"B",minutes:8,classification:"NECESSARY",evidence:"return"}]};
 const overhead=measureOverhead(sample);
 assert.deepEqual(overhead.processCommitRatio,{avoidable:1,total:2,ratio:0.5});assert.deepEqual(overhead.executionEffortRatio,{avoidable:2,total:10,ratio:0.2});
});


test("optional observed runtime metrics never estimate missing or partial samples",()=>{
  const candidate="a".repeat(40), usage={inputTokens:100,outputTokens:20,cachedInputTokens:50,source:"runtime API",evidence:"artifact#usage"};
  const input={candidate,completeUsage:true,completeTiming:true,completeEditorialFindings:true,
    assignments:[{id:"ar1",status:"COMPLETED",usage,launch:"2026-12-30T09:00:00Z",returned:"2026-12-30T09:02:00Z",evidence:"return"},{id:"ar2",status:"FAILED",usage:{inputTokens:50,outputTokens:3,source:"runtime API",evidence:"failure"} ,launch:"2026-12-30T09:01:00Z",returned:"2026-12-30T09:02:00Z",evidence:"failed return"},{id:"planned",status:"PLANNED"}],
    milestones:{claimAt:"2026-12-30T09:00:00Z",mergedAt:"2026-12-30T09:05:00Z",evidence:"claim/merge events"},
    editorialFindings:[{id:"f1",firstDetectedBy:"LINTER",evidence:"lint+confirmed issue"},{id:"f2",firstDetectedBy:"AR06",evidence:"review"}]};
  const measured=measureRuntime(input,candidate);
  assert.deepEqual(measured.tokenTotals,{instances:2,inputTokens:150,outputTokens:23,cachedInputTokens:"UNKNOWN"});
  assert.deepEqual(measured.workerMinutes,{instances:2,minutes:3});
  assert.equal(measured.claimToMergeMinutes.minutes,5);
  assert.deepEqual(measured.earlierEditorialDetection,{firstCaughtByLinter:1,total:2,ratio:0.5});
  assert.equal(measureRuntime({...input,completeUsage:false},candidate).tokenTotals,"UNKNOWN");
  assert.equal(measureRuntime({...input,assignments:[...input.assignments,{id:"uncertain",status:"UNCERTAIN"}]},candidate).tokenTotals,"UNKNOWN");
  assert.equal(measureRuntime({...input,candidate:"b".repeat(40)},candidate).status,"UNKNOWN");
  const malformed=measureRuntime({...input,assignments:[{id:"a",status:"COMPLETED",usage:{...usage,cachedInputTokens:200}}]},candidate);
  assert.equal(malformed.tokenTotals,"UNKNOWN");assert.equal(malformed.warnings.length,1);
  assert.equal(measureRuntime(undefined,candidate).status,"UNKNOWN");
  assert.equal(measureRuntime({...input,assignments:[null]},candidate).status,"UNKNOWN");
  assert.equal(measureRuntime({...input,editorialFindings:[null]},candidate).earlierEditorialDetection,"UNKNOWN");
});
