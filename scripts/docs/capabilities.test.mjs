import {test} from "node:test";
import assert from "node:assert/strict";
import {buildGraph} from "./graph.mjs";
import {capabilityGraph,capabilityPlan,capabilityContext} from "./capabilities.mjs";
const c=(id,requires=[],extras={})=>({id:"CAP-"+id,name:id,requires:requires.map(x=>"CAP-"+x),input:"Approved input",output:"Verified output",gate:"Independent gate",actors:["MIT"],...extras});
const doc=(id,fields={})=>({path:"docs/governance/"+id+".md",content:"<!-- docs-graph -->\n```json\n"+JSON.stringify({id,kind:"standard",...fields})+"\n```\n<!-- /docs-graph -->"});
const fixture=()=>[
 c("CP",[],{verifiedBy:["CAP-QA"]}),c("QP",["CP"],{verifiedBy:["CAP-QA"]}),c("PP",["CP"],{verifiedBy:["CAP-QA"]}),
 c("PRACTICE",["PP"]),c("PP-HANDOFF",["PP"],{conditional:[{id:"CAP-PRACTICE",when:"selected"}]}),
 c("FINAL",["QP","PP-HANDOFF"]),c("QA",[],{feedbackTo:["CAP-CP"]})
];
const graph=(caps=fixture())=>buildGraph([doc("OWNER",{capabilities:caps}),doc("UNMAPPED")]);

test("target composition exposes independent QP and PP and optional practice separately",()=>{
 const g=graph();assert.deepEqual(g.structuralErrors,[]);
 const p=capabilityPlan(g,{targets:["CAP-FINAL"]});
 assert.ok(p.waves.some(w=>w.includes("CAP-QP")&&w.includes("CAP-PP")));
 assert.ok(!p.nodes.some(n=>n.id==="CAP-PRACTICE"));
 assert.ok(p.conditional.some(r=>r.to==="CAP-PRACTICE"));
 assert.ok(p.relations.some(r=>r.from==="CAP-QP"&&r.type==="CONSUMES"&&r.to==="OUT-CAP-CP"));
 assert.ok(p.relations.some(r=>r.from==="CAP-CP"&&r.type==="VERIFIED_BY"&&r.to==="CAP-QA"));
 assert.ok(p.entities.some(r=>r.id==="OUT-CAP-CP"&&r.kind==="output"));
 assert.ok(capabilityPlan(g,{targets:["CAP-PRACTICE"]}).nodes.some(n=>n.id==="CAP-PP"));
});
test("impact preserves unrelated producers sharing independent verifier",()=>{
 const g=graph();const p=capabilityPlan(g,{changed:["CAP-QP"]});
 assert.deepEqual(p.reviewCandidates,["CAP-FINAL","CAP-QA","CAP-QP"]);
 const cp=capabilityPlan(g,{changed:["CAP-CP"]});
 assert.ok(cp.reviewCandidates.includes("CAP-QP")&&cp.reviewCandidates.includes("CAP-PP"));
 assert.deepEqual(capabilityPlan(g,{changed:["UNMAPPED"]}).unmapped,["UNMAPPED"]);
 assert.ok(capabilityPlan(g,{changed:["CAP-QP","UNMAPPED"]}).unmapped.includes("UNMAPPED"));
});
test("validation blocks unknown edges, duplicate IDs, hard cycles and invalid actors",()=>{
 for(const cs of [[c("A",["MISSING"])],[c("A"),c("A")],[c("A",["B"]),c("B",["A"])],[c("A",[],{actors:["UNKNOWN"]})],[c("A",[],{conditional:[{id:"CAP-MISSING",when:"selected"}]})],[c("A",[],{supportedBy:["MISSING"]})]])assert.ok(graph(cs).structuralErrors.length);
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
