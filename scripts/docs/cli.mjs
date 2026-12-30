#!/usr/bin/env node
import {execFileSync} from "node:child_process";
import {existsSync,lstatSync,readFileSync,realpathSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {resolve as pathResolve,sep} from "node:path";
import {buildGraph,resolve,resolveTask,exportGraph,mermaid,isKnowledgePath,validateLinks} from "./graph.mjs";
import {capabilityPlan,capabilityContext} from "./capabilities.mjs";
import {readExecution,impact,guard,evaluate,projectTasks} from "./harness.mjs";
const root=realpathSync(fileURLToPath(new URL("../../",import.meta.url)));
const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8",maxBuffer:32*1024*1024,stdio:["ignore","pipe","pipe"]});
const fail=msg=>{throw new Error(msg);};
function options(args){
  const [cmd,...rest]=args;
  if(!["list","resolve","graph","validate","execution","guard","evaluate","tasks","capabilities"].includes(cmd))fail("Use list|resolve|graph|validate|execution|guard|evaluate|tasks|capabilities with --ref FULL_SHA or --worktree");
  const o={cmd,nodes:[],skills:[],include:[],exclude:[],changed:[]};
  const fields={ref:"ref",format:"format",task:"task",workflow:"workflow",stage:"stage",role:"role",node:"nodes",skill:"skills",include:"include",exclude:"exclude",changed:"changed",base:"base",capability:"capability"};
  for(let i=0;i<rest.length;i++){
    const a=rest[i];if(a==="--worktree"){if(o.worktree)fail("Duplicate --worktree");o.worktree=true;continue;}
    const k=fields[a.slice(2)],v=rest[++i];if(!a.startsWith("--")||!k||!v||v.startsWith("--"))fail("Invalid option: "+a);
    if(Array.isArray(o[k]))o[k].push(v);else{if(o[k])fail("Duplicate "+a);o[k]=v;}
  }
  if(Boolean(o.ref)===Boolean(o.worktree))fail("Choose exactly one --ref FULL_SHA or --worktree");
  if(o.ref&&!/^[0-9a-f]{40}$/i.test(o.ref))fail("Execution ref must be full commit SHA");
  if(o.worktree&&["resolve","execution","evaluate","tasks","capabilities"].includes(cmd))fail("Execution plans/evaluation require pinned --ref");
  if(o.base&&(cmd!=="guard"||!o.ref||! /^[0-9a-f]{40}$/i.test(o.base)))fail("--base requires guard and full pinned SHAs");
  if(o.changed.length&&!["execution","capabilities"].includes(cmd))fail("--changed requires execution or capabilities");
  if(cmd!=="resolve"&&o.capability)fail("--capability requires resolve");
  if(o.capability&&(o.workflow||o.stage||!o.role))fail("--capability requires --role, without --workflow/--stage");
  if(cmd!=="resolve"&&((o.task&&cmd!=="tasks")||o.workflow||o.stage||o.role||(o.nodes.length&&cmd!=="capabilities")||o.skills.length))fail("Resolution arguments require resolve");
  if(!["resolve","capabilities"].includes(cmd)&&(o.include.length||o.exclude.length))fail("--include/--exclude require resolve or capabilities");
  const formats=cmd==="resolve"?["json","text"]:cmd==="graph"?["json","mermaid"]:["json"];
  if(o.format&&!formats.includes(o.format))fail("Unsupported format for "+cmd);
  return o;
}
function snapshot(o){
  let ref=null,paths,read;
  if(o.ref){
    ref=git("rev-parse","--verify",o.ref+"^{commit}").trim();
    if(ref.toLowerCase()!==o.ref.toLowerCase())fail("Not an exact commit SHA");
    const entries=git("ls-tree","-r","-z","--full-tree",ref).split("\0").filter(Boolean).map(s=>{const i=s.indexOf("\t");return {path:s.slice(i+1),mode:s.slice(0,i).split(" ")[0]};});
    paths=entries.map(x=>x.path);
    const modes=new Map(entries.map(x=>[x.path,x.mode]));
    read=p=>{if(modes.get(p)!=="100644"&&modes.get(p)!=="100755")fail("Not a regular file: "+p);return git("show",ref+":"+p);};
  }else{
    paths=[...new Set(git("ls-files","-z","--cached","--others","--exclude-standard").split("\0").filter(Boolean))].filter(p=>existsSync(pathResolve(root,p)));
    read=p=>{const abs=pathResolve(root,p);if(!abs.startsWith(root+sep)||!lstatSync(abs).isFile()||!realpathSync(abs).startsWith(root+sep))fail("Not a regular repository file: "+p);return readFileSync(abs,"utf8");};
  }
  const index="execution/task-index.md";
  const fullAudit=["guard","validate","evaluate","baseline"].includes(o.cmd);
  const fullPath=p=>isKnowledgePath(p)||p==="README.md"||p==="CHANGELOG.md"||/^(?:docs|curriculum|execution)\/.+\.md$/.test(p);
  const selected=paths.filter(p=>o.cmd==="tasks"?p===index:
    fullAudit?fullPath(p):isKnowledgePath(p)||(o.cmd==="resolve"&&o.task&&p===index));
  const files=selected.map(path=>({path,content:read(path)}));
  return {ref,paths,files};
}
function main(){
  const o=options(process.argv.slice(2)),s=snapshot(o),rev=s.ref||"UNPINNED_WORKTREE";
  if(o.cmd==="tasks"){
    const index=s.files.find(f=>f.path==="execution/task-index.md");
    console.log(JSON.stringify({revision:rev,...projectTasks(index?.content,o.task),warning:"Read-only queue projection; verify approval, dependencies, findings and actual worker/PR/CI state before action."},null,2));
    return 0;
  }
  const g=buildGraph(s.files,s.paths);
  if(o.cmd==="guard"||o.cmd==="evaluate"){
    const baseline=o.base?snapshot({ref:o.base,cmd:"baseline"}):null;
    const baseGraph=baseline?buildGraph(baseline.files,baseline.paths):null;
    if(baseGraph)baseGraph.linkErrors=validateLinks(baseline.files,baseline.paths);
    g.linkErrors=validateLinks(s.files,s.paths);
    const result=guard(s,g,baseline,baseGraph);
    const report=o.cmd==="evaluate"?evaluate(s,g,result):result;
    console.log(JSON.stringify({revision:rev,base:baseline?.ref||null,...report},null,2));
    return result.errors.length?1:0;
  }
  if(o.cmd==="capabilities"){
    if(g.structuralErrors.length)fail(g.structuralErrors.join("; "));
    const plan=capabilityPlan(g,{targets:o.nodes,changed:o.changed,include:o.include,exclude:o.exclude});
    console.log(JSON.stringify({revision:rev,...plan},null,2));
    return plan.unresolved.length?2:0;
  }
  if(o.cmd==="execution"){
    if(g.structuralErrors.length)fail(g.structuralErrors.join("\\n"));
    const f=s.files.find(f=>f.path==="docs/governance/harness/execution-graph.md");
    const plan=readExecution(f?.content,g);
    console.log(JSON.stringify({revision:rev,...plan,...(o.changed.length?impact(plan,o.changed):{}),warning:"Advisory checkpoint dependencies; no status, authority or PASS inferred."},null,2));return 0;
  }
  if(o.cmd==="validate"){const errors=[...new Set([...g.structuralErrors,...validateLinks(s.files,s.paths).map(e=>e.path+": "+e.message)])].sort();console.log(JSON.stringify({revision:rev,nodes:g.nodes.size,errors,warnings:g.warnings},null,2));return errors.length?1:0;}
  if(g.structuralErrors.length)fail(g.structuralErrors.join("\n"));
  if(o.cmd==="list"){console.log(JSON.stringify({revision:rev,nodes:exportGraph(g).nodes,warnings:[...g.warnings,...g.linkErrors.map(e=>e.path+": "+e.message)]},null,2));return 0;}
  if(o.cmd==="graph"){console.log(o.format==="mermaid"?"%% revision: "+rev+"\n"+mermaid(g):JSON.stringify({revision:rev,...exportGraph(g),linkErrors:g.linkErrors},null,2));return 0;}
  if(o.task){const f=s.files.find(f=>f.path==="execution/task-index.md");projectTasks(f?.content,o.task);o.task=resolveTask(f.content,o.task);if(!/^https?:/.test(o.task.record)&&!s.paths.includes(o.task.record))fail("Missing linked task record: "+o.task.record);}
  const selectedCapability=o.capability, capabilityRole=o.capability?o.role:null;
  if(selectedCapability){
    const assignment=capabilityContext(g,selectedCapability,o.role);
    Object.assign(o,{...assignment,role:assignment.role,nodes:[...new Set([...o.nodes,...assignment.nodes])]});
  }
  const p={revision:rev,...(selectedCapability?{capability:selectedCapability,capabilityRole}:{}),...resolve(g,o)};
  if(o.format==="text"){console.log("Revision: "+rev+"\n"+p.required.map(x=>x.id+"  "+x.path+"  ("+x.reasons.join("; ")+")").join("\n"));for(const x of p.guidance)console.log("INPUT: "+x);for(const x of p.conditional)console.log("CONDITIONAL: "+x.id+" "+x.path);for(const x of p.unresolved)console.log("UNRESOLVED: "+x);for(const x of p.warnings)console.log("WARNING: "+x);}
  else console.log(JSON.stringify(p,null,2));
  return p.unresolved.length?2:0;
}
try{process.exitCode=main();}catch(e){console.error("docs: "+e.message);process.exitCode=1;}
