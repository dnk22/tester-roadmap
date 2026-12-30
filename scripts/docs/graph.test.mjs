import {test} from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {buildGraph,resolve,resolveTask,exportGraph,mermaid,isKnowledgePath} from "./graph.mjs";
import {capabilityContext} from "./capabilities.mjs";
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

// Query the real routing metadata, not copies of the edited routes in a fixture.
let assignmentGraph;
function currentAssignmentGraph() {
  if (!assignmentGraph) {
    const root = new URL("../../", import.meta.url);
    const paths = execFileSync("git", ["ls-files", "-z"], {cwd: root, encoding: "utf8"}).split("\0").filter(Boolean);
    const files = paths.filter(isKnowledgePath).map(path => ({path, content: readFileSync(new URL(path, root), "utf8")}));
    assignmentGraph = buildGraph(files, paths);
    assert.deepEqual(assignmentGraph.structuralErrors, []);
  }
  return assignmentGraph;
}
function assertExactAssignment(capability, role, workflow, stage, assignment, standards) {
  const g = currentAssignmentGraph();
  const opts = capabilityContext(g, capability, role);
  const p = resolve(g, opts);
  assert.equal(p.workflow, workflow);
  assert.equal(p.stage, stage);
  assert.equal(p.role, role);
  assert.deepEqual(p.matched.filter(label => label !== "Any assigned child"), [assignment]);
  assert.ok(p.required.some(node => node.id === role));
  for (const id of standards) {
    assert.ok(p.required.some(node => node.id === id && node.reasons.includes("route: " + assignment)), capability + "/" + role + " requires " + id);
  }
  assert.deepEqual(p.unresolved, p.conditional.map(node => node.when + " — assess applicable source before action"));
  return p;
}

test("QP capability routing selects the independent early review without replacing QP-04 bank QA", () => {
  for (const [stage, label] of [
    ["QP-01", "independent knowledge and coverage review"],
    ["QP-02", "independent blueprint review"],
  ]) {
    assertExactAssignment("CAP-" + stage, "AR-06", "QP", stage, "AR-06 / " + stage + " " + label,
      ["QP-ASSESSMENT-DESIGN", "QP-EDUCATIONAL-QA"]);
  }
  assert.throws(() => capabilityContext(currentAssignmentGraph(), "CAP-QP-03", "AR-06"), /Role not mapped/);
  assertExactAssignment("CAP-QP-04", "AR-06", "QP", "QP-04", "AR-06 / QP-04", ["QP-EDUCATIONAL-QA", "QP-QUALITY"]);
});

test("PP capability routing distinguishes early educational and feasibility reviewers from producers and candidate QA", () => {
  for (const [stage, label, standard] of [
    ["PP-01", "skill and selection", "PP-KNOWLEDGE-SKILLS-ANALYSIS"],
    ["PP-02", "design", "PP-DESIGN"],
    ["PP-03", "scenario and data", "PP-SCENARIO-TEST-DATA"],
    ["PP-04", "evaluation", "PP-EVALUATION"],
    ["PP-05", "learning presentation", "PP-PRESENTATION"],
  ]) {
    assertExactAssignment("CAP-" + stage, "AR-06", "PP", stage, "AR-06 / " + stage + " independent " + label + " review",
      [standard, "PP-EDUCATIONAL-QA"]);
  }
  for (const [stage, standards, producer] of [
    ["PP-04", ["PP-EVALUATION", "PP-SANDBOX"], "AR-05 / PP-04"],
    ["PP-05", ["PP-PRESENTATION", "PP-SANDBOX", "PRACTICE-UI-DESIGN-SYSTEM"], "AR-04/05 / PP-05"],
  ]) {
    const feasibility = assertExactAssignment("CAP-" + stage, "AR-07", "PP", stage, "AR-07 / " + stage + " independent feasibility review", standards);
    assert.ok(!feasibility.required.some(node => node.id === "PP-EDUCATIONAL-QA"));
    assertExactAssignment("CAP-" + stage, "AR-05", "PP", stage, producer, standards.slice(0, 1));
  }
  for (const role of ["AR-06", "AR-07"]) {
    assert.throws(() => capabilityContext(currentAssignmentGraph(), "CAP-PP-06", role), /Role not mapped/);
  }
  assertExactAssignment("CAP-PP-07", "AR-06", "PP", "PP-07", "AR-06 / PP-07", ["PP-EDUCATIONAL-QA"]);
  assertExactAssignment("CAP-PP-08", "AR-07", "PP", "PP-08", "AR-07 / PP-08", ["PP-TECHNICAL-VALIDATION"]);
});

test("QA finding verification routes deployed retest separately from classification and audit", () => {
  assertExactAssignment("CAP-QA-FINDING-VERIFY", "AR-07", "QA", "VERIFICATION", "AR-07 / deployed retest",
    ["QA-COVERAGE-TRACKING", "QA-FINDING-MANAGEMENT"]);
  const review = assertExactAssignment("CAP-QA-FINDING-VERIFY", "AR-08", "QA", "VERIFICATION", "AR-08 / verification",
    ["QA-FINDING-MANAGEMENT"]);
  assert.ok(review.required.some(node => node.id === "EXECUTION-AUDIT" && node.reasons.includes("requires: AR-08")));
});


test("content child routes scope L2 and assign producer vs reviewer loop without changing parent or audit authority",()=>{
  const g=currentAssignmentGraph();
  for(const [workflow,stage,role] of [["CP","CP-04","AR-03"],["QP","QP-03","AR-03"],["PP","PP-04","AR-03"]]){
    const p=resolve(g,{workflow,stage,role});
    const ids=p.required.map(x=>x.id);
    for(const id of ["AGENT-ROLES","ASSIGNMENT","KG","AR-FRAMEWORK","VERIFICATION-PRODUCER"])assert.ok(ids.includes(id),id);
    for(const id of ["DEV-WORKFLOW","ES-RULES","MA-PROTOCOL","VERIFICATION-LOOP"])assert.ok(!ids.includes(id),id);
  }
  for(const [workflow,stage,role] of [["CP","CP-04","AR-06"],["CP","CP-09","AR-07"],["QP","QP-04","AR-06"],["PP","PP-07","AR-06"]]){
    const ids=resolve(g,{workflow,stage,role}).required.map(x=>x.id);
    assert.ok(ids.includes("VERIFICATION-LOOP"));
    assert.ok(!ids.includes("VERIFICATION-PRODUCER"));
  }
  for(const [workflow,stage,role] of [["CP","FINAL","AR-08"],["QP","QP-06","AR-08"],["PP","FINAL","AR-08"],["CP","PARENT","MIT"]]){
    const ids=resolve(g,{workflow,stage,role}).required.map(x=>x.id);
    for(const id of ["DEV-WORKFLOW","ES-RULES","MA-PROTOCOL","VERIFICATION-LOOP"])assert.ok(ids.includes(id),id);
    if(role==="AR-08")assert.ok(ids.includes("EXECUTION-AUDIT"));
  }
  const explicit=resolve(g,{workflow:"CP",stage:"CP-04",role:"AR-03",nodes:["MA-PROTOCOL"]});
  assert.ok(explicit.required.some(x=>x.id==="MA-PROTOCOL"),"explicit applicable context remains loadable");
});

test("route-scoped conditional standards require explicit applicability and preserve static prefix",()=>{
  const router=doc("CP-INDEX",{kind:"router",workflow:"CP",routes:[
    {stages:["CP-05"],roles:["AR-04"],requires:["A"],conditional:[{id:"B",when:"applicable:B"}],assignment:"visual",guidance:"include B if changed copy"},
    {stages:["CP-06"],roles:["AR-05"],requires:["A"],assignment:"mechanical",guidance:"exact source"}]});
  const g=buildGraph([...base,doc("AR-04",{kind:"role"}),doc("AR-05",{kind:"role"}),doc("A"),doc("B"),router]);
  assert.deepEqual(g.structuralErrors,[]);
  let p=resolve(g,{workflow:"CP",stage:"CP-05",role:"AR-04"});
  assert.equal(p.conditional[0].id,"B");assert.ok(p.unresolved.some(x=>x.startsWith("applicable:B")));
  const incl=resolve(g,{workflow:"CP",stage:"CP-05",role:"AR-04",include:["B"]});
  assert.ok(incl.required.some(x=>x.id==="B"));assert.deepEqual(incl.conditional,[]);
  assert.deepEqual(resolve(g,{workflow:"CP",stage:"CP-05",role:"AR-04",exclude:["B"]}).conditional,[]);
  const other=resolve(g,{workflow:"CP",stage:"CP-06",role:"AR-05"});
  assert.deepEqual(other.conditional,[]);assert.ok(!other.required.some(x=>x.id==="B"));
  assert.deepEqual(p.required.slice(0,4).map(x=>x.id),other.required.slice(0,4).map(x=>x.id));
  assert.ok(exportGraph(g).edges.some(x=>x.type==="conditional-route"&&x.to==="B"));
  const broken=doc("CP-INDEX",{kind:"router",workflow:"CP",routes:[{stages:["CP-05"],roles:["AR-04"],requires:[],conditional:[{id:"ABSENT",when:"applicable:ABSENT"}],assignment:"bad",guidance:"bad"}]});
  assert.ok(buildGraph([...base,doc("AR-04",{kind:"role"}),broken]).structuralErrors.some(x=>x.includes("ABSENT")));
});

test("scoped CP and PP implementation route retains required contracts and loads material dependencies",()=>{
  const g=currentAssignmentGraph();
  for(const [workflow,stage,role,required,conditional] of [
    ["CP","CP-05","AR-04",["CP-PRESENTATION","CP-INSTRUCTIONAL-DESIGN","LESSON-CONTENT-DESIGN-SYSTEM"],["CONTENT-AUTHORING-GUIDE","PRACTICE-UI-DESIGN-SYSTEM"]],
    ["CP","CP-07","AR-05",["CP-PRESENTATION","CP-TECHNICAL-VALIDATION","WEBSITE-ARCHITECTURE","CODING"],["CONTENT-AUTHORING-GUIDE","CP-INSTRUCTIONAL-DESIGN","CP-KNOWLEDGE-SUMMARY","LEARNING-DESIGN-STANDARDS"]],
    ["PP","PP-06","AR-05",["PP-SANDBOX","PP-EVALUATION","PP-TECHNICAL-VALIDATION","PRACTICE-UI-DESIGN-SYSTEM"],["CONTENT-AUTHORING-GUIDE","LEARNING-DESIGN-STANDARDS","LESSON-CONTENT-DESIGN-SYSTEM"]]
  ]){
    const p=resolve(g,{workflow,stage,role});
    required.forEach(id=>assert.ok(p.required.some(x=>x.id===id),id));
    conditional.forEach(id=>assert.ok(p.conditional.some(x=>x.id===id),id));
    const expanded=resolve(g,{workflow,stage,role,include:conditional});
    conditional.forEach(id=>assert.ok(expanded.required.some(x=>x.id===id),id));
  }
  const final=resolve(g,{workflow:"CP",stage:"FINAL",role:"AR-08"});
  for(const id of ["EXECUTION-AUDIT","MA-PROTOCOL","ES-RULES","CP-EDUCATIONAL-QA","CP-TECHNICAL-VALIDATION","CONTENT-AUTHORING-GUIDE","VERIFICATION-LOOP"])assert.ok(final.required.some(x=>x.id===id),id);
  assert.ok(final.conditional.some(x=>x.id==="SKILL-TESTERLAB-CONTENT-AUTHORING"));
});
