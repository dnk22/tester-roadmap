import {test} from "node:test";
import assert from "node:assert/strict";
import {buildGraph,resolve,resolveTask,exportGraph,mermaid} from "./graph.mjs";
const doc=(id,extra={})=>({path:"docs/governance/"+id+".md",content:"# "+id+"\n\n<!-- docs-graph -->\n```json\n"+JSON.stringify({id,kind:"standard",...extra})+"\n```\n<!-- /docs-graph -->\n"});
const base=["DEV-WORKFLOW","AGENT-ROLES","MA-PROTOCOL","ES-RULES","ASSIGNMENT","KG","AR-FRAMEWORK"].map(x=>doc(x));
const fixture=[...base,doc("AR-06",{kind:"role"}),doc("A",{requires:["B"],related:["Z"]}),doc("B",{authority:["A"]}),doc("C"),doc("Z"),doc("QP-INDEX",{kind:"router",workflow:"QP",requires:["A"],conditional:[{id:"C",when:"applicable:C"}],routes:[{stages:["QP-04"],roles:["AR-06"],requires:["B"],assignment:"QA",guidance:"actual candidate"}]}),{path:"AGENTS.md",content:"# Agent"},{path:"execution/task-index.md",content:"# Queue"}];
test("cycle, route, related non traversal and unresolved applicability",()=>{const g=buildGraph(fixture);assert.deepEqual(g.errors,[]);const p=resolve(g,{workflow:"QP",stage:"QP-04",role:"AR-06"});assert.equal(p.required.filter(x=>x.id==="A").length,1);assert.ok(p.required.some(x=>x.id==="B"));assert.ok(!p.required.some(x=>x.id==="Z"));assert.equal(p.conditional[0].id,"C");assert.ok(p.unresolved.length);assert.equal(p.matched[0],"QA");});
test("explicit applicability and deterministic output",()=>{const g=buildGraph(fixture),o={workflow:"QP",stage:"QP-04",role:"AR-06",include:["C"]};const p=resolve(g,o);assert.ok(p.required.some(x=>x.id==="C"));assert.deepEqual(p.unresolved,[]);assert.deepEqual(p,resolve(buildGraph([...fixture].reverse()),o));assert.throws(()=>resolve(g,{...o,exclude:["C"]}));assert.ok(mermaid(g).startsWith("flowchart LR"));assert.ok(exportGraph(g).edges.some(e=>e.type==="authority"));});
test("unknown route or task-only cannot establish readiness",()=>{const g=buildGraph(fixture);assert.ok(resolve(g,{workflow:"QP",stage:"QP-99",role:"AR-06"}).unresolved.length);assert.ok(resolve(g,{task:{record:"docs/task.md"}}).unresolved.length);});
test("duplicate IDs, malformed JSON, missing targets, bad native skill",()=>{const dup={...doc("A"),path:"docs/governance/dup.md"};const g=buildGraph([...fixture,dup,doc("BAD",{requires:["ABSENT"]}),{path:"docs/governance/bad.md",content:"<!-- docs-graph -->"},{path:".agents/skills/name/SKILL.md",content:"---\nname: wrong\n---\n"}]);assert.ok(g.errors.some(x=>x.includes("Duplicate")));assert.ok(g.errors.some(x=>x.includes("missing document ABSENT")));assert.ok(g.errors.some(x=>x.includes("metadata")));assert.ok(g.errors.some(x=>x.includes("skill identity")));assert.throws(()=>resolve(g,{nodes:["A"]}));});
test("relative link integrity, immutable historical references, examples ignored",()=>{const a=doc("X");a.content+="\n[missing](gone.md)\n[old](https://github.com/a/b/blob/0123456789012345678901234567890123456789/engineering/old.md)\n```md\n[example](missing.md)\n```\n";const g=buildGraph([a]);assert.equal(g.errors.length,1);assert.ok(g.errors[0].includes("gone.md"));assert.equal(g.nodes.get("X").historical.length,1);});
test("task index remains read-only; exact ID and link",()=>{const s="| N02-DEVELOPMENT | IN_REVIEW | Feature | Mít | — | Gate | [record](tasks/active/N02-DEVELOPMENT.md) |";assert.equal(resolveTask(s,"N02-DEVELOPMENT").record,"execution/tasks/active/N02-DEVELOPMENT.md");assert.throws(()=>resolveTask(s,"N03"));assert.throws(()=>resolveTask(s+"\n"+s,"N02-DEVELOPMENT"));});
test("unrelated broken links fail audit without blocking an otherwise valid route; required broken links unresolved",()=>{const f=doc("OTHER");f.content+="\n[bad](missing.md)";const g=buildGraph([...fixture,f]);assert.equal(g.errors.length,1);assert.deepEqual(resolve(g,{workflow:"QP",stage:"QP-04",role:"AR-06",include:["C"]}).unresolved,[]);assert.ok(resolve(g,{nodes:["OTHER"]}).unresolved.some(x=>x.includes("missing.md")));});

test("management records are not knowledge nodes or mandatory reads",()=>{
  const files=[...fixture,{...doc("FINDINGS"),path:"execution/findings/review-findings.md"},{...doc("PATROL"),path:"execution/qa/patrol-findings.md"},{...doc("COVERAGE"),path:"execution/qa/patrol-coverage.md"},{...doc("EXEC-REPORT"),path:"execution/evidence/execution-report.md"},{...doc("TASK-X"),path:"execution/tasks/active/X.md"}];
  files.push({...doc("CURRICULUM"),path:"curriculum/foundation/f02.md"},{...doc("REFINEMENT"),path:"execution/refinements/X.md"},{...doc("OUTSIDE"),path:"docs/other.md"});
  const g=buildGraph(files);
  for(const id of ["CURRICULUM","REFINEMENT","OUTSIDE"])assert.ok(!g.nodes.has(id));
  assert.ok(!g.nodes.has("EXEC-STATE"));
  assert.ok(!g.nodes.has("FINDINGS"));
  assert.ok(!g.nodes.has("TASK-X"));
  for(const id of ["PATROL","COVERAGE","EXEC-REPORT"])assert.ok(!g.nodes.has(id));
  const p=resolve(g,{workflow:"QP",stage:"QP-04",role:"AR-06",include:["C"],task:{id:"X",record:"execution/tasks/active/X.md"}});
  assert.ok(!p.required.some(x=>x.path.includes("task-index")||x.path.includes("tasks/active")));
  assert.equal(p.task.id,"X");
});

test("exact task lookup recognizes cancelled work without making it runnable",()=>{
  const row="| X | CANCELLED | Tracking | — | — | — | [draft](https://github.com/a/b/blob/"+"a".repeat(40)+"/docs/old.md) |";
  assert.equal(resolveTask(row,"X").status,"CANCELLED");
});
