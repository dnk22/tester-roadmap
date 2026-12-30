// Required-word budget is a static documentation regression guard, not a token/runtime quota.
import {resolve} from "./graph.mjs";
const DEFAULT_WORD_REFERENCE=13000;
// Historical route references from PR145 are comparison points, not ceilings.
// Context completeness and structural validity remain mandatory.
const references={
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
export function contextBudgets(graph,docs,overrides=references){
  const routes=[],errors=[],warnings=[],seen=new Set();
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
      const referenceWords=overrides[key]??DEFAULT_WORD_REFERENCE;
      if(!Number.isFinite(referenceWords)||referenceWords<0){errors.push("Invalid context reference: "+key);continue;}
      // Sensitivity only: select every currently discoverable conditional, including transitive ones.
      const include=new Set(plan.conditional.map(x=>x.id));
      let all=resolve(graph,{workflow,stage,role,include:[...include]});
      while(all.conditional.length){
        const before=include.size;for(const x of all.conditional)include.add(x.id);
        if(include.size===before)throw Error("Conditional closure did not progress: "+key);
        all=resolve(graph,{workflow,stage,role,include:[...include]});
      }
      routes.push({workflow,stage,role,requiredWords,conditionalDirectWords,allApplicableWords:sum(all.required),referenceWords,
        requiredIds:plan.required.map(x=>x.id),conditionalIds:plan.conditional.map(x=>x.id),allApplicableIds:all.required.map(x=>x.id)});
      if(requiredWords>referenceWords)warnings.push("Required context above reference: "+key+" "+requiredWords+" > "+referenceWords+" words; inspect rationale, never omit applicable rules.");
    }
  }
  return {routes,errors,warnings,warning:"Whitespace-delimited full-file units over deduplicated required docs; conditional direct files and all-conditional transitive sensitivity shown separately; sensitivity is not actual applicability; excludes L0/L1, extra applicable skills, actual task evidence and runtime/token usage. Never truncate required context."};
}

// Compare the same route with its actual base graph; new routes are reported, not silently ignored.
export function compareContextBudgets(current,base){
  const key=r=>[r.workflow,r.stage,r.role].join("/");
  const previous=new Map(base.routes.map(r=>[key(r),r]));
  const routes=current.routes.map(r=>{
    const old=previous.get(key(r));previous.delete(key(r));
    if(!old)return {route:key(r),status:"NEW",after:r.requiredWords,allAfter:r.allApplicableWords};
    return {route:key(r),status:"COMPARED",before:old.requiredWords,after:r.requiredWords,delta:r.requiredWords-old.requiredWords,
      allBefore:old.allApplicableWords,allAfter:r.allApplicableWords,allDelta:r.allApplicableWords-old.allApplicableWords,
      added:r.requiredIds.filter(id=>!old.requiredIds.includes(id)),removed:r.requiredIds.filter(id=>!old.requiredIds.includes(id)),
      allAdded:r.allApplicableIds.filter(id=>!old.allApplicableIds.includes(id)),allRemoved:r.allApplicableIds.filter(id=>!r.allApplicableIds.includes(id))};
  });
  return {routes,removed:[...previous.keys()],warnings:[...Array.from(previous.keys(),r=>"Removed context route: "+r+"; verify scope and authority."),...routes.filter(r=>r.status==="NEW"||r.delta>0||r.allDelta>0).map(r=>
    r.status==="NEW"?"New context route: "+r.route:"Context growth: "+r.route+" required "+r.delta+", all-conditional "+r.allDelta+" words; examine changed docs/applicability.")]};
}
