import {test} from "node:test";
import assert from "node:assert/strict";
import {buildGraph} from "./graph.mjs";
import {capabilityGraph,capabilityPlan,capabilityContext} from "./capabilities.mjs";
const c=(id,requires=[],extras={})=>({id:"CAP-"+id,name:id,requires:requires.map(x=>"CAP-"+x),input:"Approved input",output:"Verified output",gate:"Independent gate",actors:["MIT"],...extras});
const doc=(id,fields={})=>({path:"docs/governance/"+id+".md",content:"<!-- docs-graph -->\n```json\n"+JSON.stringify({id,kind:"standard",...fields})+"\n```\n<!-- /docs-graph -->"});
const fixture=()=>[
 c("CP",[],{verifiedBy:["CAP-QA"]}),c("QP",["CP"],{verifiedBy:["CAP-QA"]}),c("PP",["CP"],{verifiedBy:["CAP-QA"]}),
 c("PRACTICE",["PP"]),c("INLINE",["PP"],{feedbackTo:["CAP-CP"]}),c("EXTERNAL",["PP"]),
 c("PP-HANDOFF",["PP"],{conditional:["PRACTICE","INLINE","EXTERNAL"].map(id=>({id:"CAP-"+id,when:id+" selected"}))}),
 c("FINAL",["QP","PP-HANDOFF"]),c("QA",[],{feedbackTo:["CAP-CP"]})
];
const graph=(caps=fixture())=>buildGraph([doc("OWNER",{capabilities:caps}),doc("UNMAPPED")]);

test("target composition exposes independent QP and PP and optional practice separately",()=>{
 const g=graph();assert.deepEqual(g.structuralErrors,[]);
 const p=capabilityPlan(g,{targets:["CAP-FINAL"]});
 assert.ok(p.waves.some(w=>w.includes("CAP-QP")&&w.includes("CAP-PP")));
 assert.ok(!p.nodes.some(n=>n.id==="CAP-PRACTICE"));
 assert.equal(p.unresolved.length,3);
 assert.ok(p.conditional.every(r=>r.applicability==="unresolved"));
 assert.deepEqual(p.blockedByUnresolved,["CAP-FINAL","CAP-PP-HANDOFF"]);
 assert.ok(!p.waves.flat().includes("CAP-FINAL"));
 assert.ok(p.relations.some(r=>r.from==="CAP-QP"&&r.type==="CONSUMES"&&r.to==="OUT-CAP-CP"));
 assert.ok(p.relations.some(r=>r.from==="CAP-CP"&&r.type==="VERIFIED_BY"&&r.to==="CAP-QA"));
 assert.ok(p.entities.some(r=>r.id==="OUT-CAP-CP"&&r.kind==="output"));
 assert.ok(capabilityPlan(g,{targets:["CAP-PRACTICE"]}).nodes.some(n=>n.id==="CAP-PP"));
});
const ppKinds=["CAP-PRACTICE","CAP-INLINE","CAP-EXTERNAL"];
const ppEdge=id=>"CAP-PP-HANDOFF:"+id;
for(const [name,chosen] of [["standalone",["CAP-PRACTICE"]],["inline",["CAP-INLINE"]],["external",["CAP-EXTERNAL"]],["none",[]],["multiple",["CAP-INLINE","CAP-EXTERNAL"]]]) {
 test(name+" selection only adds applicable verified outputs before PP handoff",()=>{
  const p=capabilityPlan(graph(),{
   targets:["CAP-FINAL"],include:chosen.map(ppEdge),exclude:ppKinds.filter(id=>!chosen.includes(id)).map(ppEdge)
  });
  assert.deepEqual(p.unresolved,[]);
  assert.deepEqual(p.blockedByUnresolved,[]);
  assert.deepEqual(p.nodes.map(n=>n.id).filter(id=>ppKinds.includes(id)),[...chosen].sort());
  assert.ok(p.waves.some(w=>w.includes("CAP-QP")&&w.includes("CAP-PP")));
  const wave=id=>p.waves.findIndex(w=>w.includes(id));
  assert.ok(wave("CAP-PP")>=0&&wave("CAP-PP")<wave("CAP-PP-HANDOFF")&&wave("CAP-PP-HANDOFF")<wave("CAP-FINAL"));
  for(const id of chosen) {
   assert.ok(wave("CAP-PP")<wave(id)&&wave(id)<wave("CAP-PP-HANDOFF"));
   assert.ok(p.relations.some(e=>e.from==="CAP-PP-HANDOFF"&&e.to==="OUT-"+id&&e.type==="CONSUMES"&&e.conditional===ppEdge(id)));
   assert.ok(p.relations.some(e=>e.from===id&&e.to==="CAP-PP-HANDOFF"&&e.type==="ENABLES"&&e.conditional===ppEdge(id)));
  }
  assert.ok(p.conditional.every(e=>e.applicability===(chosen.includes(e.to)?"applicable":"not-applicable")));
  if(chosen.includes("CAP-INLINE")) {
   assert.ok(p.relations.some(e=>e.from==="CAP-INLINE"&&e.to==="CAP-CP"&&e.type==="FEEDBACK_TO"));
   assert.ok(wave("CAP-CP")<wave("CAP-PP")&&wave("CAP-PP")<wave("CAP-INLINE"));
  }
 });
}
test("one unresolved dependency withholds its consumers, not resolved siblings or unrelated goals",()=>{
 const g=graph();
 const p=capabilityPlan(g,{targets:["CAP-FINAL","CAP-QA"],include:[ppEdge("CAP-INLINE")],exclude:[ppEdge("CAP-EXTERNAL")]});
 assert.deepEqual(p.unresolved.map(e=>e.key),[ppEdge("CAP-PRACTICE")]);
 assert.ok(p.waves.flat().includes("CAP-INLINE")&&p.waves.flat().includes("CAP-QA"));
 assert.deepEqual(p.blockedByUnresolved,["CAP-FINAL","CAP-PP-HANDOFF"]);
 assert.ok(!p.waves.flat().some(id=>p.blockedByUnresolved.includes(id)));
 assert.ok(!p.nodes.some(n=>n.id==="CAP-PRACTICE"));
});

test("impact preserves unrelated producers sharing independent verifier",()=>{
 const g=graph();const p=capabilityPlan(g,{changed:["CAP-QP"]});
 assert.deepEqual(p.reviewCandidates,["CAP-FINAL","CAP-QA","CAP-QP"]);
 const cp=capabilityPlan(g,{changed:["CAP-CP"]});
 assert.ok(cp.reviewCandidates.includes("CAP-QP")&&cp.reviewCandidates.includes("CAP-PP"));
 assert.deepEqual(capabilityPlan(g,{changed:["UNMAPPED"]}).unmapped,["UNMAPPED"]);
 assert.ok(capabilityPlan(g,{changed:["CAP-QP","UNMAPPED"]}).unmapped.includes("UNMAPPED"));
});
test("impact considers unresolved selection but does not propagate explicitly non-applicable edges",()=>{
 const g=graph(),key=ppEdge("CAP-PRACTICE");
 const unresolved=capabilityPlan(g,{changed:["CAP-PRACTICE"]});
 assert.ok(unresolved.reviewCandidates.includes("CAP-PP-HANDOFF"));
 assert.ok(unresolved.unresolved.some(e=>e.key===key));
 assert.deepEqual(capabilityPlan(g,{changed:["CAP-PRACTICE"],exclude:[key]}).reviewCandidates,["CAP-PRACTICE"]);
});
test("explicit edge decisions reject unknown, duplicate and conflicting keys",()=>{
 const g=graph(),key=ppEdge("CAP-PRACTICE");
 for(const decisions of [
  {include:["CAP-PRACTICE"]},{exclude:["CAP-CP:CAP-PP"]},
  {include:[key,key]},{exclude:[key,key]},{include:[key],exclude:[key]}
 ]) assert.throws(()=>capabilityPlan(g,{targets:["CAP-FINAL"],...decisions}),/conditional capability (edge|decision)/);
});
test("cycles are invalid only when the dependency decisions close the effective cycle",()=>{
 const g=graph([c("A",["B"]),c("B",[],{conditional:[{id:"CAP-C",when:"B condition"}]}),c("C",[],{conditional:[{id:"CAP-A",when:"C condition"}]})]);
 assert.deepEqual(g.structuralErrors,[]);
 const first="CAP-B:CAP-C",second="CAP-C:CAP-A";
 assert.equal(capabilityPlan(g,{targets:["CAP-A"],include:[first]}).unresolved.length,1);
 assert.deepEqual(capabilityPlan(g,{targets:["CAP-A"],include:[first],exclude:[second]}).waves,[["CAP-C"],["CAP-B"],["CAP-A"]]);
 assert.throws(()=>capabilityPlan(g,{targets:["CAP-A"],include:[first,second]}),/REQUIRES cycle/);
 assert.throws(()=>capabilityPlan(g,{changed:["CAP-C"],include:[first,second]}),/REQUIRES cycle/);
});
test("validation blocks unknown edges, duplicate IDs, hard cycles and invalid actors",()=>{
 for(const cs of [[c("A",["MISSING"])],[c("A"),c("A")],[c("A",["B"]),c("B",["A"])],[c("A",[],{actors:["UNKNOWN"]})],[c("A",[],{conditional:[{id:"CAP-MISSING",when:"selected"}]})],[c("A",[],{supportedBy:["MISSING"]})],[c("A",["B"],{conditional:[{id:"CAP-B",when:"selected"}]}),c("B")]])assert.ok(graph(cs).structuralErrors.length);
 // Feedback cycles are genuine semantic relationships, not DAG edges.
 assert.deepEqual(graph([c("A",[],{feedbackTo:["CAP-B"]}),c("B",[],{feedbackTo:["CAP-A"]})]).structuralErrors,[]);
});
test("exact stage routes drive context and targeted rule-impact without loading other assignments",()=>{
 const route={stages:["CP-03"],roles:["AR-02"],requires:["DESIGN"],guidance:"design",assignment:"AR-02 design"};
 const g=buildGraph([doc("AR-02",{kind:"role"}),doc("DESIGN"),doc("OTHER"),doc("ROUTER",{kind:"router",workflow:"CP",routes:[route,{...route,stages:["CP-04"],requires:["OTHER"]}],capabilities:[{...c("DESIGN"),actors:undefined,route:{workflow:"CP",stage:"CP-03"}},{...c("OTHER"),actors:undefined,route:{workflow:"CP",stage:"CP-04"}}]})]);
 assert.deepEqual(g.structuralErrors,[]);
 assert.deepEqual(capabilityContext(g,"CAP-DESIGN","AR-02"),{workflow:"CP",stage:"CP-03",role:"AR-02",nodes:["ROUTER"]});
 assert.throws(()=>capabilityContext(g,"CAP-DESIGN","MIT"),/Role not mapped/);
 assert.deepEqual(capabilityPlan(g,{changed:["DESIGN"]}).reviewCandidates,["CAP-DESIGN"]);
 assert.ok(capabilityGraph(g).edges.some(e=>e.from==="CAP-DESIGN"&&e.to==="DESIGN"&&e.type==="GOVERNED_BY"));
});
test("unknown target, mixed query and missing stage fail explicitly",()=>{
 const g=graph();assert.throws(()=>capabilityPlan(g,{targets:["CAP-MISSING"]}),/Unknown/);
 assert.throws(()=>capabilityPlan(g,{targets:["CAP-CP"],changed:["CAP-CP"]}),/Choose/);
 const bad=buildGraph([doc("OWNER",{capabilities:[{...c("A"),actors:undefined,route:{workflow:"QP",stage:"MISSING"}}]})]);assert.ok(bad.structuralErrors.length);
});
