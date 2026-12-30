// HE-05/GE-02: pure structural checks and advisory execution graph.
import {isKnowledgePath} from "./graph.mjs";
import {contextBudgets,compareContextBudgets} from "./context-budget.mjs";
const INDEX="execution/task-index.md";
const PRE_REFACTOR_INDEX="docs/workflows/development/implementation-status.md";
const TEMPLATE="docs/governance/harness/execution-graph.md";
const HEADER="| ID | Status | Type | Owner | Priority | Depends on / gates | Record / evidence |";
const statuses=new Set(["DRAFT","APPROVED","IN_PROGRESS","BLOCKED","PREPARED","IN_REVIEW","INTEGRATED","RELEASED","CANCELLED"]);
const terminal=s=>s==="INTEGRATED"||s==="RELEASED"||s==="CANCELLED";
const immutable=/^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[a-f0-9]{40}\/.+/i;
const stable=/^[A-Z][A-Z0-9.-]*$/;
const mark=/<!-- execution-graph -->\r?\n```json\r?\n([\s\S]*?)\r?\n```\r?\n<!-- \/execution-graph -->/;
const ensure=(ok,msg)=>{if(!ok)throw Error(msg);};
const compare=(a,b)=>a<b?-1:a>b?1:0;
const strings=a=>Array.isArray(a)&&a.every(x=>typeof x==="string"&&x.trim());
const unique=a=>new Set(a).size===a.length;
export function parseIndex(content){
  ensure(typeof content==="string","Missing canonical index");
  const lines=content.split(/\r?\n/), h=lines.map((l,i)=>l===HEADER?i:-1).filter(i=>i>=0);
  ensure(h.length===1,"Expected one canonical Queue table");
  ensure(/^\|(?:\s*:?-+:?\s*\|){7}$/.test(lines[h[0]+1]),"Invalid Queue separator");
  const rows=new Map();
  for(let i=h[0]+2;i<lines.length&&lines[i].startsWith("|");i++){
    const c=lines[i].split(/(?<!\\)\|/).slice(1,-1).map(x=>x.trim());
    ensure(c.length===7&&c.every(Boolean),"Malformed Queue row at line "+(i+1));
    const [id,status,type,owner,priority,dependencies,record]=c;
    ensure(stable.test(id)&&!rows.has(id),"Duplicate/invalid Task ID: "+id);
    ensure(statuses.has(status),"Invalid lifecycle status: "+id);
    const link=record.match(/^\[[^\]]+\]\(([^)]+)\)$/)?.[1];
    ensure(link,"Invalid record link: "+id);
    rows.set(id,{id,status,type,owner,priority,dependencies,record:link});
  }
  ensure(rows.size>0,"Empty Queue");
  // Detect a second lifecycle table or stray lifecycle row outside the canonical table.
  for(let i=0;i<lines.length;i++){
    if(i>=h[0]+2&&i<h[0]+2+rows.size)continue;
    const c=lines[i].split(/(?<!\\)\|/).slice(1,-1).map(x=>x.trim());
    if(lines[i].startsWith("|")&&stable.test(c[0]||"")&&statuses.has(c[1]))throw Error("Lifecycle row outside Queue at line "+(i+1));
  }
  return rows;
}
export function projectTasks(content, id) {
  const rows=parseIndex(content);
  if(id){
    const row=rows.get(id);
    ensure(row,"Unknown Task ID: "+id);
    return {tasks:[row]};
  }
  return {tasks:[...rows.values()].filter(row=>!terminal(row.status)&&row.status!=="DRAFT")};
}
export function taskErrors(rows,files,paths,baseRows){
  const errors=[], records=new Set(), pathsSet=new Set(paths), docs=new Map(files.map(f=>[f.path,f.content]));
  for(const r of rows.values()){
    if(terminal(r.status)){
      if(!immutable.test(r.record))errors.push(r.id+": terminal evidence must pin immutable Git commit");
    }else if(r.status!=="DRAFT"){
      const expected="tasks/active/"+r.id+".md",p="execution/"+r.record;
      if(r.record!==expected||!pathsSet.has(p)||!docs.get(p)?.split(/\r?\n/)[0].startsWith("# "+r.id+" —"))errors.push(r.id+": missing or mismatched active record");
      if(records.has(p))errors.push(r.id+": duplicate active record link");
      records.add(p);
      if(r.type==="Tracking"&&r.owner!=="—")errors.push(r.id+": tracking parent must not have executable owner");
    }else if(!immutable.test(r.record)&&!pathsSet.has("execution/"+r.record))errors.push(r.id+": missing draft reference");
    const before=baseRows?.get(r.id);
    if(before&&terminal(before.status)){
      if(r.status!==before.status&&!(before.status==="INTEGRATED"&&r.status==="RELEASED"))errors.push(r.id+": terminal ID reopened or regressed");
      // A pinned target is immutable, but its pointer can still be silently replaced.
      // Preserve the full original URL (including its fragment) across revisions.
      if(r.record!==before.record)errors.push(r.id+": terminal evidence reference changed");
    }
  }
  if(baseRows)for(const id of baseRows.keys())if(!rows.has(id))errors.push(id+": removed Task ID");
  for(const p of pathsSet)if(/^execution\/tasks\/active\/[^/]+\.md$/.test(p)&&!records.has(p)){
    // DRAFT may retain a record without becoming executable.
    if(![...rows.values()].some(r=>r.status==="DRAFT"&&"execution/"+r.record===p))errors.push("Orphan active task record: "+p);
  }
  return errors.sort(compare);
}
export function readExecution(content,graph){
  ensure(typeof content==="string","Missing execution graph standard");
  const m=content.match(mark);
  ensure(m&&content.split("<!-- execution-graph -->").length===2&&content.split("<!-- /execution-graph -->").length===2,"Missing/duplicate execution graph block");
  const v=JSON.parse(m[1]);
  ensure(v?.id==="MODULE"&&Array.isArray(v.nodes)&&v.nodes.length&&Object.keys(v).every(k=>["id","nodes"].includes(k)),"Invalid execution template");
  const nodes=new Map();
  for(const n of v.nodes){
    ensure(n&&typeof n.id==="string"&&stable.test(n.id)&&!nodes.has(n.id),"Duplicate/invalid execution node");
    ensure(strings(n.requires)&&unique(n.requires)&&strings(n.context)&&n.context.length&&unique(n.context)&&typeof n.output==="string"&&n.output.trim()&&typeof n.gate==="string"&&n.gate.trim()&&Object.keys(n).every(k=>["id","requires","context","output","gate"].includes(k)),"Invalid execution node: "+n.id);
    nodes.set(n.id,n);
    if(graph)for(const id of n.context)ensure(graph.nodes.has(id),"Unknown context "+id+" for "+n.id);
  }
  for(const n of nodes.values())for(const p of n.requires)ensure(nodes.has(p),"Unknown execution dependency "+p+" for "+n.id);
  const done=new Set(),waves=[];
  while(done.size<nodes.size){
    const wave=[...nodes.values()].filter(n=>!done.has(n.id)&&n.requires.every(p=>done.has(p))).map(n=>n.id).sort(compare);
    ensure(wave.length,"Execution graph contains a cycle");
    waves.push(wave);for(const id of wave)done.add(id);
  }
  return {id:v.id,nodes:[...nodes.values()],waves};
}
export function impact(plan,changed=[]){
  ensure(strings(changed)&&unique(changed),"Invalid changed node list");
  const ids=new Set(plan.nodes.map(n=>n.id));
  for(const id of changed)ensure(ids.has(id),"Unknown changed node: "+id);
  const affected=new Set(changed);
  let previous=-1;while(previous!==affected.size){previous=affected.size;for(const n of plan.nodes)if(n.requires.some(p=>affected.has(p)))affected.add(n.id);}
  return {changed:[...changed].sort(compare),reviewCandidates:plan.waves.flat().filter(id=>affected.has(id)),outsideStaticImpact:plan.waves.flat().filter(id=>!affected.has(id)),warning:"Advisory impact only. Verify actual contracts, evidence, dependencies and exact-candidate gates; not rework, status or authorization."};
}
const bootstrapRequired=["AGENTS.md","docs/governance/harness/context-loading.md","docs/quality/corrective/operation.md"];
function bootstrapFiles(docs){
  const anchor=docs.get("AGENTS.md")?.match(/^## AG-04[^\n]*\n[\s\S]*?(?=^## AG-05)/m)?.[0];
  ensure(anchor,"Missing AG-04 bootstrap");
  const mandatory=["AGENTS.md",...new Set([...anchor.matchAll(/^\s*-\s*\[[^\]]+\]\(([^)]+)\)/gm)].map(m=>m[1]))];
  ensure(bootstrapRequired.every(p=>mandatory.includes(p)),"Missing HE-04 mandatory bootstrap entry");
  ensure(mandatory.every(p=>docs.has(p)),"Missing mandatory bootstrap path");
  return mandatory;
}
export function guard(snapshot,graph,baseSnapshot,baseGraph){
  const errors=[...graph.structuralErrors],warnings=[...graph.warnings],docs=new Map(snapshot.files.map(f=>[f.path,f.content]));
  let rows=null,baseRows=null,plan=null;
  for(const path of snapshot.paths)if(path.startsWith("docs/")&&!isKnowledgePath(path)&&!/^docs\/(?:engineering|governance|content-production|quality|delivery)\//.test(path))errors.push("Non-knowledge path under docs/: "+path);
  try{bootstrapFiles(docs);}catch(e){errors.push(e.message);}
  try{rows=parseIndex(docs.get(INDEX));}catch(e){errors.push(e.message);}
  if(baseSnapshot){
    const currentBase=baseSnapshot.files.find(f=>f.path===INDEX);
    const old=(currentBase||baseSnapshot.files.find(f=>f.path===PRE_REFACTOR_INDEX))?.content;
    if(currentBase||old?.includes(HEADER)){try{baseRows=parseIndex(old);}catch(e){errors.push("Invalid baseline index: "+e.message);}}
    else warnings.push("Base predates HE-03 canonical index; lifecycle comparison not applicable. Review migration manually.");
  }
  if(rows)errors.push(...taskErrors(rows,snapshot.files,snapshot.paths,baseRows));
  try{plan=readExecution(docs.get(TEMPLATE),graph);}catch(e){errors.push(e.message);}
  const oldLinks=new Set((baseGraph?.linkErrors||[]).map(e=>e.path+": "+e.message)),debt=[];
  for(const e of graph.linkErrors){const msg=e.path+": "+e.message;if(oldLinks.has(msg))debt.push(msg);else errors.push(msg);}
  let contextBudget=null;
  if(!graph.structuralErrors.length){
    try{
      contextBudget=contextBudgets(graph,docs);errors.push(...contextBudget.errors);warnings.push(...contextBudget.warnings);
      if(baseSnapshot&&baseGraph&&!baseGraph.structuralErrors.length){
        const baseline=contextBudgets(baseGraph,new Map(baseSnapshot.files.map(f=>[f.path,f.content])));
        contextBudget.comparison=compareContextBudgets(contextBudget,baseline);
        warnings.push(...contextBudget.comparison.warnings);
      }
    }catch(e){errors.push(e.message);}
  }
  const stats={};if(rows)for(const r of rows.values())stats[r.status]=(stats[r.status]||0)+1;
  return {errors:[...new Set(errors)].sort(compare),warnings:[...new Set(warnings)].sort(compare),existingLinkDebt:[...new Set(debt)].sort(compare),taskCount:rows?.size??null,statusCounts:stats,executionNodes:plan?.nodes.length??null,contextBudget};
}
export function evaluate(snapshot,graph,checked){
  const docs=new Map(snapshot.files.map(f=>[f.path,f.content]));
  const mandatory=bootstrapFiles(docs);
  const bytes=mandatory.map(path=>({path,bytes:new TextEncoder().encode(docs.get(path)).length}));
  return {bootstrap:bytes,managementIndexBytes:new TextEncoder().encode(docs.get(INDEX)||"").length,bootstrapBytes:bytes.reduce((n,x)=>n+x.bytes,0),graphNodes:graph.nodes.size,taskCount:checked.taskCount,statusCounts:checked.statusCounts,executionNodes:checked.executionNodes,contextBudget:checked.contextBudget,errors:checked.errors,warnings:checked.warnings,warning:"Static snapshot proxy, not actual agent reads, tokens, runtime or acceptance."};
}
