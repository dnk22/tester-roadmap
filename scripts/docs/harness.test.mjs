import {test} from "node:test";
import assert from "node:assert/strict";
import {parseIndex,taskErrors,readExecution,impact,guard,evaluate,projectTasks} from "./harness.mjs";
const head="| ID | Status | Type | Owner | Priority | Depends on / gates | Record / evidence |\n| --- | --- | --- | --- | --- | --- | --- |\n";
const historic="[old](https://github.com/a/b/blob/"+"a".repeat(40)+"/docs/old.md)";
const row=(id,status="INTEGRATED",record=historic)=>"| "+id+" | "+status+" | Feature | Mít | — | — | "+record+" |\n";
const active="execution/tasks/active/X.md";
const node=(id,requires=[])=>({id,requires,context:["DOC"],output:"verified output",gate:"actual gate"});
const template=nodes=>"<!-- execution-graph -->\n```json\n"+JSON.stringify({id:"MODULE",nodes})+"\n```\n<!-- /execution-graph -->";
const graph={nodes:new Map([["DOC",{}]]),structuralErrors:[],warnings:[],linkErrors:[]};
test("execution graph parallel waves, impact and cycle rejection",()=>{const p=readExecution(template([node("CP"),node("QP",["CP"]),node("PP",["CP"]),node("QA",["QP","PP"])]),graph);assert.deepEqual(p.waves,[["CP"],["PP","QP"],["QA"]]);assert.deepEqual(impact(p,["QP"]).reviewCandidates,["QP","QA"]);assert.deepEqual(impact(p,["CP"]).reviewCandidates,["CP","PP","QP","QA"]);assert.throws(()=>readExecution(template([node("A",["B"]),node("B",["A"])]),graph));assert.throws(()=>readExecution(template([node("A",["MISSING"])]),graph));assert.throws(()=>readExecution(template([node("A"),node("A")]),graph));assert.throws(()=>impact(p,["UNKNOWN"]));});
test("index uniqueness, lifecycle and exact active evidence",()=>{const s=head+row("X","IN_REVIEW","[record](tasks/active/X.md)");const r=parseIndex(s);assert.deepEqual(taskErrors(r,[{path:active,content:"# X — Execution record"}],[active]),[]);assert.ok(taskErrors(r,[],[]).length);assert.throws(()=>parseIndex(s+row("X")));assert.throws(()=>parseIndex(head+row("X","DONE")));assert.throws(()=>parseIndex(s+"\n"+row("Y")));});
test("terminal identity preservation and no reopening",()=>{const old=parseIndex(head+row("X")+row("Y","RELEASED"));const next=parseIndex(head+row("Y","INTEGRATED"));const e=taskErrors(next,[],[],old);assert.ok(e.some(x=>x.includes("removed")));assert.ok(e.some(x=>x.includes("regressed")));assert.ok(taskErrors(parseIndex(head+row("X","INTEGRATED","[bad](gone.md)")),[],[]).length);});
test("guard distinguishes unchanged debt and new errors; static evaluation",()=>{const index="execution/task-index.md",execution="docs/governance/harness/execution-graph.md";const files=[{path:index,content:head+row("X")},{path:execution,content:template([node("CP")])},{path:"AGENTS.md",content:"## AG-04 — Bootstrap\n- [Intake](docs/governance/harness/context-loading.md)\n- [CD](docs/quality/corrective/operation.md)\n## AG-05 — Route\n"},{path:"docs/governance/harness/context-loading.md",content:"# Intake"},{path:"docs/quality/corrective/operation.md",content:"# CD"}];const s={files,paths:files.map(f=>f.path)};const g={...graph,linkErrors:[{path:"docs/old.md",message:"broken link"}]};const base=guard(s,g,s,g);assert.deepEqual(base.errors,[]);assert.equal(base.existingLinkDebt.length,1);assert.equal(guard(s,g).errors.length,1);assert.equal(evaluate(s,g,base).taskCount,1);assert.ok(evaluate(s,g,base).bootstrapBytes>0);const broken={...s,files:files.filter(f=>f.path !== "docs/quality/corrective/operation.md")};assert.ok(guard(broken,g,s,g).errors.some(x=>x.includes("bootstrap")));});

test("terminal evidence pointer is preserved against baseline",()=>{
  const before=parseIndex(head+row("X")+row("Y","RELEASED"));
  const changed=historic.replace("a".repeat(40),"b".repeat(40));
  const anchor=historic.replace("/docs/old.md)","/docs/old.md#L9)");
  for(const replacement of [changed,anchor,historic.replace("/docs/old.md)","/docs/moved.md)")]){
    const candidate=parseIndex(head+row("X","INTEGRATED",replacement)+row("Y","RELEASED",replacement));
    const errors=taskErrors(candidate,[],[],before);
    assert.ok(errors.includes("X: terminal evidence reference changed"));
    assert.ok(errors.includes("Y: terminal evidence reference changed"));
  }
  const unchanged=parseIndex(head+row("X","RELEASED")+row("Y","RELEASED",historic.replace("[old]","[evidence]")));
  assert.deepEqual(taskErrors(unchanged,[],[],before),[]);
  const activeBefore=parseIndex(head+row("X","IN_REVIEW","[record](tasks/active/X.md)"));
  assert.deepEqual(taskErrors(parseIndex(head+row("X")),[],[],activeBefore),[]);
  const regressed=parseIndex(head+row("Y","RELEASED",changed)+row("X","RELEASED"));
  assert.ok(taskErrors(regressed,[],[],before).includes("Y: terminal evidence reference changed"));
});

test("management projection omits terminal and draft rows but supports exact lookup",()=>{
  const s=head+row("DONE")+row("WIP","IN_PROGRESS","[record](tasks/active/WIP.md)")+row("DRAFT","DRAFT","[record](tasks/active/DRAFT.md)");
  assert.deepEqual(projectTasks(s).tasks.map(x=>x.id),["WIP"]);
  assert.equal(projectTasks(s,"DONE").tasks[0].status,"INTEGRATED");
  assert.throws(()=>projectTasks(s,"MISSING"));
  assert.throws(()=>projectTasks(s+row("WIP")));
});

test("moving canonical index preserves baseline lifecycle comparison and excludes legacy docs placement",()=>{
  const index="execution/task-index.md", legacy="docs/workflows/development/implementation-status.md";
  const files=[
    {path:index,content:head+row("X")},
    {path:"docs/governance/harness/execution-graph.md",content:template([node("CP")])},
    {path:"AGENTS.md",content:"## AG-04 — Bootstrap\n- [Intake](docs/governance/harness/context-loading.md)\n- [CD](docs/quality/corrective/operation.md)\n## AG-05 — Route\n"},
    {path:"docs/governance/harness/context-loading.md",content:"# Intake"},
    {path:"docs/quality/corrective/operation.md",content:"# CD"}
  ];
  const snapshot=fs=>({files:fs,paths:fs.map(f=>f.path)});
  const before=snapshot(files.map(f=>f.path===index?{...f,path:legacy}:f));
  assert.deepEqual(guard(snapshot(files),graph,before,graph).errors,[]);
  const changed=snapshot(files.map(f=>f.path===index?{...f,content:head+row("X","DRAFT")}:f));
  assert.ok(guard(changed,graph,before,graph).errors.includes("X: terminal ID reopened or regressed"));
  const newRef=snapshot(files.map(f=>f.path===index?{...f,content:head+row("X","INTEGRATED",historic.replace("a".repeat(40),"b".repeat(40)))}:f));
  assert.ok(guard(newRef,graph,before,graph).errors.includes("X: terminal evidence reference changed"));
  assert.ok(guard(snapshot([...files,{path:legacy,content:head+row("X")}]),graph).errors.some(x=>x.includes("Non-knowledge path")));
});

test("PO-cancelled work is terminal, non-runnable, and never becomes implementation or release",()=>{
  const prior=parseIndex(head+row("X","DRAFT"));
  const cancelled=parseIndex(head+row("X","CANCELLED"));
  assert.deepEqual(taskErrors(cancelled,[],[],prior),[]);
  assert.deepEqual(projectTasks(head+row("X","CANCELLED")).tasks,[]);
  assert.equal(projectTasks(head+row("X","CANCELLED"),"X").tasks[0].status,"CANCELLED");
  for(const status of ["DRAFT","APPROVED","IN_PROGRESS","BLOCKED","PREPARED","IN_REVIEW","INTEGRATED","RELEASED"])
    assert.ok(taskErrors(parseIndex(head+row("X",status)),[],[],cancelled).includes("X: terminal ID reopened or regressed"));
  for(const status of ["INTEGRATED","RELEASED"])
    assert.ok(taskErrors(cancelled,[],[],parseIndex(head+row("X",status))).includes("X: terminal ID reopened or regressed"));
  assert.ok(taskErrors(parseIndex(head+row("X","CANCELLED","[record](missing.md)")),[],[],prior).some(x=>x.includes("immutable")));
});
