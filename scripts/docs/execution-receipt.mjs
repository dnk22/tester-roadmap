#!/usr/bin/env node
// Read-only evidence normalization. A receipt never grants acceptance or proves authorship.
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath,pathToFileURL} from "node:url";
import {parseArgs} from "node:util";
import {parseIndex} from "./harness.mjs";
import {productPaths} from "../../website/scripts/content/lesson-quality/product-paths.mjs";

const sha=/^[a-f0-9]{40}$/u;
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
const assert=(ok,message)=>{if(!ok)throw Error(message);};
const hash=s=>createHash("sha256").update(s).digest("hex");
const observation=(x)=>nonempty(x)?x:"UNKNOWN";
const statuses=new Set(["PASS","FAIL","NOT_RUN","NOT_VERIFIED","N/A"]);
const workerStatuses=new Set(["PLANNED","RUNNING","COMPLETED","BLOCKED","FAILED","NOT_RUN","UNCERTAIN"]);

// The default path is offline exported API snapshots. A configured authorized gh
// CLI can obtain the same actual data without adding any secret or service.
export function fetchCISnapshot(repo,runIds,api){
  assert(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/u.test(repo??""),"Specify repository owner/name");
  return runIds.map(id=>{
    assert(/^\d+$/u.test(id),"Invalid numeric GitHub run ID");
    const prefix="repos/"+repo+"/actions/runs/"+id;
    const run=api(prefix,false);
    const jobs=api(prefix+"/jobs?per_page=100",true).flatMap(page=>page.jobs??[]);
    const artifacts=api(prefix+"/artifacts?per_page=100",true).flatMap(page=>page.artifacts??[]);
    return {run,jobs,artifacts};
  });
}
export function normalizeCI(snapshot,candidate){
  if(snapshot===undefined)return {status:"UNKNOWN",runs:[]};
  assert(Array.isArray(snapshot),"CI snapshot must be an array of {run,jobs} API exports");
  const ids=new Set();
  const runs=snapshot.map(({run,jobs,artifacts})=>{
    assert(run?.head_sha===candidate&&Number.isInteger(run.id)&&!ids.has(run.id),"CI run must uniquely bind exact candidate");
    ids.add(run.id);
    assert(Array.isArray(jobs),"Missing actual job snapshot");
    const jobIds=new Set();
    const normalized=jobs.map(job=>{
      assert(job.run_id===run.id&&job.head_sha===candidate&&Number.isInteger(job.id)&&!jobIds.has(job.id),"CI job scope/identity mismatch");
      jobIds.add(job.id);
      return {id:job.id,name:observation(job.name),status:observation(job.status),conclusion:observation(job.conclusion),startedAt:observation(job.started_at),completedAt:observation(job.completed_at),url:observation(job.html_url)};
    });
    const artifactRows=artifacts===undefined?"UNKNOWN":artifacts.map(artifact=>{
      assert(artifact.workflow_run?.id===run.id&&artifact.workflow_run?.head_sha===candidate&&Number.isInteger(artifact.id),"CI artifact scope/identity mismatch");
      return {id:artifact.id,name:observation(artifact.name),digest:observation(artifact.digest),expired:artifact.expired===true,url:observation(artifact.url)};
    });
    return {id:run.id,name:observation(run.name),status:observation(run.status),conclusion:observation(run.conclusion),url:observation(run.html_url),jobs:normalized,artifacts:artifactRows};
  });
  return {status:runs.length?"SUPPLIED_API_SNAPSHOT":"UNKNOWN",runs};
}

export function checkEvidence(evidence,candidate){
  if(evidence===undefined)return {status:"UNKNOWN",issues:["No assignment/gate evidence supplied"]};
  const issues=[];
  if(evidence.candidate!==candidate)issues.push("Assignment evidence candidate mismatch");
  if(!Array.isArray(evidence.assignments)||!Array.isArray(evidence.requiredGates)||!Array.isArray(evidence.gates))return {status:"INCOMPLETE",issues:[...issues,"Missing assignments/requiredGates/gates arrays"]};
  const instances=new Map();
  for(const a of evidence.assignments){
    if(!nonempty(a.id)||instances.has(a.id)||!/^AR-0[1-8]$/u.test(a.role||"")||!workerStatuses.has(a.status)||!nonempty(a.scope)||!nonempty(a.objective)){
      issues.push("Invalid or duplicate assignment: "+(a.id??"UNKNOWN"));continue;
    }
    instances.set(a.id,{id:a.id,role:a.role,status:a.status,scope:a.scope,objective:a.objective,evidence:observation(a.evidence),model:observation(a.model),effort:observation(a.effort),launch:observation(a.launch),returned:observation(a.returned)});
    if(a.status==="COMPLETED"&&!nonempty(a.evidence))issues.push("Completed assignment lacks actual evidence: "+a.id);
  }
  const required=new Set();
  for(const id of evidence.requiredGates){
    if(!nonempty(id)||required.has(id))issues.push("Invalid/duplicate required gate: "+id);
    required.add(id);
  }
  if(!required.size)issues.push("No required gates supplied");
  const results=new Map();
  for(const g of evidence.gates){
    const reviewer=instances.get(g.reviewer);
    if(!nonempty(g.id)||results.has(g.id)||!statuses.has(g.result)){
      issues.push("Invalid or duplicate gate: "+g.id);continue;
    }
    results.set(g.id,{id:g.id,result:g.result,candidate:g.candidate,reviewer:g.reviewer,producers:g.producers,independence:g.independence,evidence:g.evidence,rationale:g.rationale});
    if(g.result==="N/A"){
      if(!nonempty(g.rationale)||g.candidate!==candidate||!nonempty(g.evidence))issues.push("Inapplicability not justified with exact evidence: "+g.id);
    }else{
      if(g.candidate!==candidate||!nonempty(g.evidence))issues.push("Missing exact gate evidence: "+g.id);
      if(g.result==="PASS"&&(!reviewer||reviewer.status!=="COMPLETED"||!["AR-06","AR-07","AR-08"].includes(reviewer.role)||!Array.isArray(g.producers)||!g.producers.length||g.producers.some(id=>!instances.has(id)||id===g.reviewer)||g.independence!=="NON_AUTHOR"))
        issues.push("PASS lacks distinct reported non-author evidence: "+g.id);
      if(g.result!=="PASS")issues.push("Gate not PASS: "+g.id+" "+g.result);
    }
  }
  for(const id of required)if(!results.has(id))issues.push("Required gate not accounted for: "+id);
  return {status:issues.length?"INCOMPLETE":"STRUCTURE_COMPLETE_NOT_VERIFIED",issues,assignments:[...instances.values()],requiredGates:[...required],gates:[...results.values()]};
}

export function collectReceipt({task,ref,ci,evidence},git){
  assert(sha.test(ref??"")&&git("rev-parse","--verify",ref+"^{commit}").trim()===ref,"Use exact immutable commit SHA");
  const rows=parseIndex(git("show",ref+":execution/task-index.md"));
  const row=rows.get(task);
  assert(row&&["IN_PROGRESS","IN_REVIEW","BLOCKED"].includes(row.status),"Task must be active and claimed in pinned queue");
  const path="execution/tasks/active/"+task+".md";
  assert("execution/"+row.record===path,"Task path mismatch");
  const text=git("show",ref+":"+path);
  assert(text.split(/\r?\n/u)[0].startsWith("# "+task+" —"),"Task record identity mismatch");
  const tree=git("rev-parse",ref+"^{tree}").trim();
  const recordBlob=git("rev-parse",ref+":"+path).trim();
  assert(sha.test(tree)&&sha.test(recordBlob),"Invalid immutable Git identity");
  const product=hash(git("ls-tree","-r","-z",ref,"--",...productPaths));
  return {
    schema:"testerlab-execution-receipt-v1",taskId:task,candidate:ref,tree,product,taskRecord:{path,blob:recordBlob,sha256:hash(text)},
    commitTimestamp:git("show","-s","--format=%cI",ref).trim(),
    ci:normalizeCI(ci,ref),evidence:checkEvidence(evidence,ref),
    runtimeModel:"UNKNOWN",workerDuration:"UNKNOWN",overhead:measureOverhead(evidence?.overhead),runtime:measureRuntime(evidence,ref),
    warning:"Read-only mechanical receipt, supplied evidence is not independently verified; no gate/acceptance authority.",
  };
}
// Telemetry is advisory. It is not evidence of independence or a prerequisite to PASS.
const actualCount=x=>Number.isSafeInteger(x)&&x>=0;
const exactTime=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/u.test(x)&&Number.isFinite(Date.parse(x));
const usageValid=x=>x&&actualCount(x.inputTokens)&&actualCount(x.outputTokens)&&
  (x.cachedInputTokens===undefined||actualCount(x.cachedInputTokens)&&x.cachedInputTokens<=x.inputTokens)&&nonempty(x.source)&&nonempty(x.evidence);
export function measureRuntime(input,candidate){
  const unknown={status:"UNKNOWN",assignments:[],tokenTotals:"UNKNOWN",workerMinutes:"UNKNOWN",claimToMergeMinutes:"UNKNOWN",earlierEditorialDetection:"UNKNOWN",warnings:[]};
  if(!input)return unknown;
  if(input.candidate!==candidate)return {...unknown,warnings:["Runtime evidence candidate mismatch"]};
  const warnings=[],rows=Array.isArray(input.assignments)?input.assignments:[];
  if(rows.some(a=>!a||typeof a!=="object"||Array.isArray(a)))return {...unknown,warnings:["Malformed runtime assignment observation"]};
  const actual=rows.filter(a=>!["PLANNED","NOT_RUN"].includes(a.status));
  const distinct=actual.every(a=>nonempty(a.id)&&workerStatuses.has(a.status)&&a.status!=="UNCERTAIN")&&new Set(actual.map(a=>a.id)).size===actual.length;
  const assignments=actual.map(a=>{
    if(a.usage!==undefined&&!usageValid(a.usage))warnings.push("Invalid runtime usage for "+(a.id??"UNKNOWN"));
    return {id:a.id,usage:usageValid(a.usage)?{...a.usage,cachedInputTokens:a.usage.cachedInputTokens??"UNKNOWN"}:"UNKNOWN"};
  });
  const complete=distinct&&actual.length>0&&input.completeUsage===true&&actual.every(a=>usageValid(a.usage));
  const tokenTotals=complete?{
    instances:actual.length,
    inputTokens:actual.reduce((n,a)=>n+a.usage.inputTokens,0),
    outputTokens:actual.reduce((n,a)=>n+a.usage.outputTokens,0),
    cachedInputTokens:actual.every(a=>actualCount(a.usage.cachedInputTokens))?actual.reduce((n,a)=>n+a.usage.cachedInputTokens,0):"UNKNOWN"
  }:"UNKNOWN";
  const workerMinutes=distinct&&actual.length&&input.completeTiming===true&&actual.every(a=>exactTime(a.launch)&&exactTime(a.returned)&&Date.parse(a.returned)>=Date.parse(a.launch)&&nonempty(a.evidence))?
    {instances:actual.length,minutes:actual.reduce((n,a)=>n+Date.parse(a.returned)-Date.parse(a.launch),0)/60000}:"UNKNOWN";
  const m=input.milestones,claimToMergeMinutes=m&&exactTime(m.claimAt)&&exactTime(m.mergedAt)&&Date.parse(m.mergedAt)>=Date.parse(m.claimAt)&&nonempty(m.evidence)?
    {minutes:(Date.parse(m.mergedAt)-Date.parse(m.claimAt))/60000,evidence:m.evidence}:"UNKNOWN";
  const findings=input.editorialFindings;
  const verifiedSample=input.completeEditorialFindings===true&&Array.isArray(findings)&&findings.every(x=>x&&typeof x==="object"&&nonempty(x.id)&&["LINTER","AR06"].includes(x.firstDetectedBy)&&nonempty(x.evidence))&&new Set(findings.map(x=>x.id)).size===findings.length;
  const caught=verifiedSample?findings.filter(x=>x.firstDetectedBy==="LINTER").length:0;
  const earlierEditorialDetection=verifiedSample?{firstCaughtByLinter:caught,total:findings.length,ratio:findings.length?caught/findings.length:null}:"UNKNOWN";
  return {status:assignments.some(a=>a.usage!=="UNKNOWN")||workerMinutes!=="UNKNOWN"||claimToMergeMinutes!=="UNKNOWN"||earlierEditorialDetection!=="UNKNOWN"?"SUPPLIED_OBSERVATIONS_NOT_VERIFIED":"UNKNOWN",
    assignments,tokenTotals,workerMinutes,claimToMergeMinutes,earlierEditorialDetection,warnings};
}

// Only calculate ratios over explicitly complete observed samples. Necessary
// evidence, review and real corrections must be classified productive.
export function measureOverhead(input){
  const unknown={processCommitRatio:"UNKNOWN",executionEffortRatio:"UNKNOWN"};
  if(!input)return unknown;
  const commits=input.commits;
  const effort=input.effort;
  const validCategory=x=>["NECESSARY","AVOIDABLE"].includes(x?.classification)&&nonempty(x.evidence);
  const hasCommits=input.completeCommits===true&&Array.isArray(commits)&&commits.length>0&&
    commits.every(c=>sha.test(c.sha??"")&&validCategory(c))&&new Set(commits.map(c=>c.sha)).size===commits.length;
  const hasEffort=input.completeEffort===true&&Array.isArray(effort)&&effort.length>0&&
    effort.every(e=>nonempty(e.id)&&Number.isFinite(e.minutes)&&e.minutes>=0&&validCategory(e))&&new Set(effort.map(e=>e.id)).size===effort.length;
  const total=hasEffort?effort.reduce((sum,e)=>sum+e.minutes,0):0;
  return {
    processCommitRatio:hasCommits?{avoidable:commits.filter(c=>c.classification==="AVOIDABLE").length,total:commits.length,ratio:commits.filter(c=>c.classification==="AVOIDABLE").length/commits.length}:unknown.processCommitRatio,
    executionEffortRatio:total?{avoidable:effort.filter(e=>e.classification==="AVOIDABLE").reduce((sum,e)=>sum+e.minutes,0),total,ratio:effort.filter(e=>e.classification==="AVOIDABLE").reduce((sum,e)=>sum+e.minutes,0)/total}:unknown.executionEffortRatio,
    provenance:"Supplied classified observations; completeness and classifications require independent review.",
  };
}
function main(){
  const {values}=parseArgs({options:{task:{type:"string"},ref:{type:"string"},"ci-json":{type:"string"},"evidence-json":{type:"string"},"run-id":{type:"string",multiple:true},repo:{type:"string"}},strict:true});
  const read=(path)=>path?JSON.parse(readFileSync(path,"utf8")):undefined;
  const root=fileURLToPath(new URL("../../",import.meta.url));
  const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8",maxBuffer:32*1024*1024,stdio:["ignore","pipe","pipe"]});
  assert(!(values["ci-json"]&&values["run-id"]),"Choose CI snapshot or authorized gh run IDs");
  const api=(endpoint,paginate)=>JSON.parse(execFileSync("gh",["api",...(paginate?["--paginate","--slurp"]:[]),endpoint],{cwd:root,encoding:"utf8",maxBuffer:32*1024*1024,stdio:["ignore","pipe","pipe"]}));
  const ci=values["run-id"]?fetchCISnapshot(values.repo,values["run-id"],api):read(values["ci-json"]);
  const result=collectReceipt({task:values.task,ref:values.ref,ci,evidence:read(values["evidence-json"])},git);
  console.log(JSON.stringify(result,null,2));
  if(values["evidence-json"]&&result.evidence.issues.length)process.exitCode=1;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){try{main();}catch(e){console.error("execution receipt: "+e.message);process.exitCode=1;}}
