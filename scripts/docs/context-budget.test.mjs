import {test} from "node:test";
import assert from "node:assert/strict";
import {buildGraph} from "./graph.mjs";
import {contextBudgets,countWords,compareContextBudgets} from "./context-budget.mjs";
const doc=(id,meta={})=>({path:"docs/governance/"+id+".md",content:"# "+id+"\n<!-- docs-graph -->\n```json\n"+JSON.stringify({id,kind:"standard",...meta})+"\n```\n<!-- /docs-graph -->"});
test("context budget counts deduplicated required files, reports conditional closure and warns on growth",()=>{
  const files=["AGENT-ROLES","ASSIGNMENT","KG","AR-FRAMEWORK"].map(x=>doc(x));
  files.push(doc("AR-03",{kind:"role"}),doc("A"),doc("B"),doc("CP-INDEX",{kind:"router",workflow:"CP",requires:["A"],conditional:[{id:"B",when:"applicable:B"}],routes:[{stages:["CP-04"],roles:["AR-03"],requires:["A"],assignment:"author",guidance:"actual candidate"}]}));
  const graph=buildGraph(files),docs=new Map(files.map(f=>[f.path,f.content]));
  const baseline=contextBudgets(graph,docs);
  assert.equal(baseline.routes.length,1);
  assert.equal(baseline.routes[0].requiredWords,files.filter(f=>!f.path.endsWith("/B.md")).reduce((s,f)=>s+countWords(f.content),0));
  assert.equal(baseline.routes[0].conditionalDirectWords,countWords(docs.get("docs/governance/B.md")));
  assert.deepEqual(baseline.errors,[]);
  assert.equal(baseline.routes[0].allApplicableWords,baseline.routes[0].requiredWords+baseline.routes[0].conditionalDirectWords);
  const over=contextBudgets(graph,docs,{"CP/CP-04/AR-03":1});
  assert.deepEqual(over.errors,[]);
  assert.equal(over.warnings.length,1);
  docs.set("docs/governance/A.md","redundant ".repeat(14000));
  const growth=contextBudgets(graph,docs);
  assert.deepEqual(growth.errors,[]);
  assert.equal(growth.warnings.length,1);
  const comparison=compareContextBudgets(growth,baseline);
  assert.ok(comparison.routes[0].delta>0);
  assert.equal(comparison.warnings.length,1);
  assert.match(compareContextBudgets({routes:[]},baseline).warnings[0],/Removed context route/);
  assert.throws(()=>contextBudgets(graph,new Map()),/missing source/);

});
