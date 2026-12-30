// Required-word budget is a static documentation regression guard, not a token/runtime quota.
import {resolve} from "./graph.mjs";
const DEFAULT_WORD_LIMIT=13000;
// Explicit initial ceilings for larger routes: retain all specialist and audit requirements.
// PO-approved changes to a ceiling need a stated rule/contract reason, never context truncation.
const limits={
  "CP/CP-01/AR-01":15500, "CP/CP-02/AR-01":15500,
  "CP/CP-04/AR-03":14000, "CP/CP-07/AR-03":20000,
  "CP/CP-05/AR-04":18000, "CP/CP-06/AR-04":18000,
  "CP/CP-06/AR-05":18500, "CP/CP-07/AR-05":20500,
  "CP/CP-02/AR-06":16500, "CP/CP-03/AR-06":17500,
  "CP/CP-04/AR-06":18500, "CP/CP-05/AR-06":20500, "CP/CP-06/AR-06":20500,
  "CP/CP-08/AR-06":15500,
  "CP/CP-06/AR-07":20000, "CP/CP-07/AR-07":20000, "CP/CP-09/AR-07":18500,
  "CP/FINAL/AR-08":22500, "CP/PARENT/MIT":13500,
  "QP/QP-06/AR-08":18000,
  "PP/PP-05/AR-04":15000, "PP/PP-05/AR-05":15000, "PP/PP-06/AR-05":16000,
  "PP/PP-04/AR-06":13500, "PP/PP-08/AR-07":16500, "PP/FINAL/AR-08":18500,
};
export const countWords=s=>s.trim()?s.trim().split(/\s+/u).length:0;
export function contextBudgets(graph,docs,overrides=limits){
  const routes=[],errors=[],seen=new Set();
  for(const workflow of ["CP","QP","PP"]){
    const router=graph.workflows?.get(workflow);
    if(!router)continue;
    for(const route of router.routes)for(const stage of route.stages)for(const role of route.roles){
      const key=[workflow,stage,role].join("/");
      if(seen.has(key))continue;seen.add(key);
      // A wildcard route cannot silently escape exhaustive budgeting.
      if(stage==="ANY"||!(/^(MIT|AR-0[1-8])$/.test(role))){
        errors.push("Context budget requires explicit content stage/role: "+key);continue;
      }
      const plan=resolve(graph,{workflow,stage,role});
      const sum=nodes=>nodes.reduce((n,x)=>{
        if(!docs.has(x.path))throw Error("Context budget missing source: "+x.path);
        return n+countWords(docs.get(x.path));
      },0);
      const requiredWords=sum(plan.required), conditionalDirectWords=sum(plan.conditional);
      const limit=overrides[key]??DEFAULT_WORD_LIMIT;
      routes.push({workflow,stage,role,requiredWords,conditionalDirectWords,limit});
      if(requiredWords>limit)errors.push("Required context budget exceeded: "+key+" "+requiredWords+" > "+limit+" words; remove redundant routing or obtain approved ceiling change, never omit mandatory rules.");
    }
  }
  return {routes,errors,warning:"Whitespace-delimited full-file units over deduplicated required docs; conditional direct files shown separately (not transitive); excludes L0/L1, extra applicable skills, actual task evidence and runtime/token usage. Never truncate required context."};
}
