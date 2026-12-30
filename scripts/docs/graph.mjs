import {capabilityGraph} from "./capabilities.mjs";
// Read-only, deterministic documentation graph; no I/O in this module.
export const MARKER = /<!-- docs-graph -->\r?\n```json\r?\n([\s\S]*?)\r?\n```\r?\n<!-- \/docs-graph -->/;
const ID = /^[A-Z][A-Z0-9-]*$/;
const KINDS = new Set(["router","policy","workflow","specification","standard","contract","role","evidence","skill"]);
const HIST = /^https:\/\/github\.com\/[^/]+\/[^/]+\/(?:blob|tree)\/[0-9a-f]{40}(?:\/|$)/i;
const uniq = xs => [...new Set(xs)];
const strings = xs => Array.isArray(xs) && xs.every(x => typeof x === "string" && x.length > 0);
const ids = xs => strings(xs) && xs.every(x => ID.test(x));
const sharedReadOrder = ["DEV-WORKFLOW","AGENT-ROLES","AR-FRAMEWORK","ASSIGNMENT","KG","MA-PROTOCOL","ES-RULES","VERIFICATION-PRODUCER","VERIFICATION-LOOP","EXECUTION-AUDIT"];
const readRank = id => { const i=sharedReadOrder.indexOf(id);return i<0?sharedReadOrder.length:i; };
const sorted = xs => [...xs].sort((a,b) => a < b ? -1 : a > b ? 1 : 0);
function invariant(ok, message) { if (!ok) throw new Error(message); }
export function isKnowledgePath(path) {
  return path === "AGENTS.md" || path === "docs/README.md" ||
    /^docs\/(?:engineering|governance|content-production|quality|delivery)\/.+\.md$/.test(path) ||
    /^\.agents\/skills\/.+\.md$/.test(path);
}
function metadata(path, content) {
  if (path === "AGENTS.md") return {id:"AGENT-ENTRY",kind:"router"};
  if (/^\.agents\/skills\/[^/]+\/SKILL\.md$/.test(path)) {
    const header = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    const name = header?.[1].match(/^name:\s*([a-z0-9-]+)\s*$/m)?.[1];
    invariant(name && name === path.split("/")[2], "Invalid native skill identity: "+path);
    return {id:"SKILL-"+name.toUpperCase(),kind:"skill"};
  }
  if (!content.includes("<!-- docs-graph -->") && !content.includes("<!-- /docs-graph -->")) return null;
  invariant(content.split("<!-- docs-graph -->").length === 2 && content.split("<!-- /docs-graph -->").length === 2, "Duplicate or malformed metadata marker: "+path);
  const match = content.match(MARKER);
  invariant(match, "Invalid metadata block: "+path);
  const m = JSON.parse(match[1]);
  invariant(m && typeof m === "object" && !Array.isArray(m), "Metadata must be an object");
  const allowed = ["id","kind","requires","authority","related","conditional","historical","workflow","routes","inputs","capabilities"];
  invariant(Object.keys(m).every(k=>allowed.includes(k)), "Unknown metadata field: "+path);
  invariant(typeof m.id === "string" && ID.test(m.id) && KINDS.has(m.kind), "Invalid id/kind: "+path);
  for (const key of ["requires","authority","related"]) if (key in m) invariant(ids(m[key]) && uniq(m[key]).length===m[key].length, "Invalid "+key+": "+path);
  if ("historical" in m) invariant(strings(m.historical)&&m.historical.every(x=>HIST.test(x)), "Historical reference must pin full commit SHA: "+path);
  if ("conditional" in m) invariant(Array.isArray(m.conditional)&&m.conditional.every(x=>x && typeof x.id==="string" && ID.test(x.id) && x.when==="applicable:"+x.id && Object.keys(x).every(k=>["id","when"].includes(k)))&&uniq(m.conditional.map(x=>x.id)).length===m.conditional.length, "Invalid conditional: "+path);
  if ("workflow" in m || "routes" in m) {
    invariant(m.kind==="router" && typeof m.workflow==="string" && ID.test(m.workflow) && Array.isArray(m.routes)&&m.routes.length, "Invalid workflow routes: "+path);
    for (const r of m.routes) invariant(r && ids(r.stages)&&r.stages.length && ids(r.roles)&&r.roles.length && ids(r.requires) && typeof r.guidance==="string" && typeof r.assignment==="string" && Object.keys(r).every(k=>["stages","roles","requires","conditional","guidance","assignment"].includes(k)) && (!Object.hasOwn(r,"conditional") || Array.isArray(r.conditional) && r.conditional.every(x=>x && typeof x.id==="string" && ID.test(x.id) && x.when==="applicable:"+x.id && Object.keys(x).every(k=>["id","when"].includes(k))) && uniq(r.conditional.map(x=>x.id)).length===r.conditional.length && r.conditional.every(x=>!r.requires.includes(x.id))), "Invalid route: "+path);
  }
  if ("inputs" in m) invariant(typeof m.inputs==="string","Invalid inputs: "+path);
  return m;
}
function links(content) {
  // Scan ordinary Markdown links outside fenced/code spans; do not parse example code as links.
  const clean=content.replace(MARKER,"").replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm,"").replace(/`[^`\n]*`/g,"");
  return [...clean.matchAll(/!?\[[^\]\n]*\]\(\s*<?([^>\s)]+)>?(?:\s+"[^"]*")?\s*\)|^\s*\[[^\]\n]+\]:\s*<?([^>\s]+)>?/gm)].map(m=>m[1]||m[2]);
}
export function relativePath(from, target) {
  if (typeof target !== "string" || /^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(target)) return null;
  let p;
  try { p=decodeURIComponent(target.split("#")[0].split("?")[0]); } catch { throw new Error("Invalid encoded link: "+target); }
  if (!p) return null;
  const a=from.split("/").slice(0,-1);
  for (const x of p.split("/")) { if (x==="..") { invariant(a.length,"Link escapes repository: "+target);a.pop(); } else if (x && x!==".") a.push(x); }
  return a.join("/");
}
export function buildGraph(files, allPaths = files.map(f=>f.path)) {
  const nodes=new Map(), workflows=new Map(), errors=[], warnings=[], historical=[], linkErrors=[];
  files=files.filter(f=>isKnowledgePath(f.path));
  for (const f of [...files].sort((a,b)=>a.path.localeCompare(b.path,"en"))) {
    try {
      const m=metadata(f.path,f.content);
      const hs=uniq(links(f.content).filter(x=>HIST.test(x)));
      if(hs.length)historical.push({path:f.path,urls:hs});
      if(!m){warnings.push("Unenrolled document: "+f.path);continue;}
      invariant(!nodes.has(m.id),"Duplicate document ID "+m.id+" in "+f.path+" and "+nodes.get(m.id)?.path);
      const n={...m,path:f.path,historical:uniq([...(m.historical||[]),...hs])};nodes.set(m.id,n);
      if(m.workflow){invariant(!workflows.has(m.workflow),"Duplicate workflow: "+m.workflow);workflows.set(m.workflow,n);}
    } catch(e){errors.push(f.path+": "+e.message);}
  }
  for (const n of nodes.values()) {
    const refs=[...(n.requires||[]),...(n.authority||[]),...(n.related||[]),...(n.conditional||[]).map(c=>c.id),...(n.routes||[]).flatMap(r=>[...r.requires,...(r.conditional||[]).map(x=>x.id)])];
    for(const id of uniq(refs)) if(!nodes.has(id))errors.push(n.id+": missing document "+id);
    for(const r of n.routes||[])for(const role of r.roles) if(!["MIT","ANY","CHILD"].includes(role)&&nodes.get(role)?.kind!=="role")errors.push(n.id+": unknown role "+role);
  }
  linkErrors.push(...validateLinks(files,allPaths));
  try { capabilityGraph({nodes,workflows}); } catch(e) { errors.push(e.message); }
  const structuralErrors=sorted(uniq(errors));
  return {nodes,workflows,structuralErrors,linkErrors,errors:sorted(uniq([...structuralErrors,...linkErrors.map(e=>e.path+": "+e.message)])),warnings:sorted(uniq(warnings)),historical};
}
export function validateLinks(files, allPaths) {
  const paths=new Set(allPaths), dirs=new Set([""]), linkErrors=[];
  for(const p of paths){const a=p.split("/");while(a.length>1){a.pop();dirs.add(a.join("/"));}}
  for(const f of files)for(const target of links(f.content))try{
    const p=relativePath(f.path,target);
    if(p!==null&&!paths.has(p)&&!dirs.has(p))linkErrors.push({path:f.path,message:"broken relative link "+target+" -> "+p});
  }catch(e){linkErrors.push({path:f.path,message:e.message});}
  return linkErrors;
}
export function resolveTask(content, id) {
  const rows=content.split(/\r?\n/).filter(l=>l.startsWith("|")).map(l=>l.split(/(?<!\\)\|/).slice(1,-1).map(x=>x.trim())).filter(c=>c.length===7&&c[0]===id);
  invariant(rows.length===1,"Task ID missing or ambiguous: "+id);
  const [task,status,type,owner,priority,dependencies,record]=rows[0];
  invariant(["DRAFT","APPROVED","IN_PROGRESS","BLOCKED","PREPARED","IN_REVIEW","INTEGRATED","RELEASED","CANCELLED"].includes(status),"Invalid task status: "+task);
  const link=record.match(/\[[^\]]+\]\(([^)]+)\)/)?.[1];invariant(link,"Missing task record link: "+id);
  return {task,status,type,owner,priority,dependencies,record:relativePath("execution/task-index.md",link)||link};
}
export function resolve(graph, opts={}) {
  invariant(!graph.structuralErrors.length,"Graph metadata errors must be resolved: "+graph.structuralErrors.join("; "));
  const required=new Map(), pending=new Map(), related=new Map(), unresolved=[], guidance=[], historical=new Set(), matched=[];
  const include=new Set(opts.include||[]), exclude=new Set(opts.exclude||[]);
  for(const id of [...include,...exclude])invariant(graph.nodes.has(id)&&!(include.has(id)&&exclude.has(id)),"Invalid/conflicting applicability decision: "+id);
  const walk=(id,reason)=>{
    const n=graph.nodes.get(id);invariant(n,"Unknown document: "+id);
    if(required.has(id)){required.get(id).reasons=uniq([...required.get(id).reasons,reason]);return;}
    required.set(id,{id,path:n.path,reasons:[reason]});
    for(const x of n.requires||[])walk(x,"requires: "+id);
    for(const x of n.authority||[])walk(x,"authority: "+id);
    for(const x of n.related||[])related.set(x,{id:x,path:graph.nodes.get(x).path,reason:"related: "+id});
    for(const x of n.conditional||[]){
      if(include.has(x.id))walk(x.id,"applicable: "+id);
      else if(!exclude.has(x.id))pending.set(x.id,{id:x.id,path:graph.nodes.get(x.id).path,when:x.when,reason:"conditional: "+id});
    }
  };
  // Parent intake has its own fixed bootstrap. This plan is for L2/L3, not a replacement for L0/L1.
  const scopedContentChild=["CP","QP","PP"].includes(opts.workflow)&&/^AR-0[1-7]$/.test(opts.role||"");
  if(opts.task||opts.workflow||(opts.nodes||[]).length) {
    const l2=scopedContentChild?["AGENT-ROLES"]:["DEV-WORKFLOW","AGENT-ROLES","MA-PROTOCOL","ES-RULES"];
    for(const id of l2)walk(id,scopedContentChild?"HE-04 child authority":"HE-04 L2 action gate");
  }
  if(opts.workflow){
    const router=graph.workflows.get(opts.workflow);invariant(router,"Unknown workflow: "+opts.workflow);
    walk(router.id,"workflow index");
    if(router.inputs)guidance.push(router.inputs);
    if(!opts.stage||!opts.role)unresolved.push("Specify exact --stage and --role (MIT/PARENT for parent routing).");
    else {
      if(opts.role!=="MIT") {invariant(graph.nodes.get(opts.role)?.kind==="role","Unknown role: "+opts.role);walk(opts.role,"assigned role");walk("ASSIGNMENT","assignment contract");walk("KG","knowledge gap protocol");walk("AR-FRAMEWORK","role framework");}
      const match=router.routes.filter(r=>(r.stages.includes(opts.stage)||r.stages.includes("ANY"))&&(r.roles.includes(opts.role)||r.roles.includes("ANY")||(r.roles.includes("CHILD")&&opts.role!=="MIT")));
      if(!match.some(r=>r.stages.includes(opts.stage)))unresolved.push("No exact stage/role route; consult applicable standards and approved assignment manually.");
      for(const r of match){
        matched.push(r.assignment);guidance.push(r.guidance);
        for(const id of r.requires)walk(id,"route: "+r.assignment);
        for(const x of r.conditional||[]){
          if(include.has(x.id))walk(x.id,"applicable route: "+r.assignment);
          else if(!exclude.has(x.id))pending.set(x.id,{id:x.id,path:graph.nodes.get(x.id).path,when:x.when,reason:"conditional route: "+r.assignment});
        }
      }
    }
  } else if(opts.stage||opts.role)unresolved.push("Specify workflow for stage/role routing.");
  if(!opts.workflow&&!(opts.nodes||[]).length)unresolved.push("Specify workflow/stage/role or explicit document IDs; task name alone does not establish context.");
  for(const id of opts.nodes||[])walk(id,"explicit document");
  for(const name of opts.skills||[])walk("SKILL-"+name.toUpperCase(),"explicit applicable skill");
  if(opts.task){
    guidance.push("Management lookup is separate from required knowledge. Reconcile exact approval, dependencies, record and actual branch/PR/CI before action.");
  }
  const conditional=[...pending.values()].filter(x=>!required.has(x.id)).sort((a,b)=>a.id.localeCompare(b.id,"en"));
  for(const x of conditional)unresolved.push(x.when+" — assess applicable source before action");
  const requiredPaths=new Set([...required.values()].map(x=>x.path));
  for(const e of graph.linkErrors)if(requiredPaths.has(e.path))unresolved.push(e.path+": "+e.message);
  if(scopedContentChild)guidance.push("Mít reconciles L2 and supplies the pinned scoped assignment, permissions, applicable gates, model/tool decision and eligible handoff. Expand context for any substantive dependency or uncertainty; no gate waiver.");
  if(opts.role&&opts.role!=="MIT")guidance.push("Resolve actual applicable native skills, required task inputs and independent verification; no role competence inferred.");
  return {workflow:opts.workflow||null,stage:opts.stage||null,role:opts.role||null,task:opts.task||null,required:[...required.values()].sort((a,b)=>readRank(a.id)-readRank(b.id)||a.id.localeCompare(b.id,"en")),conditional,related:[...related.values()].filter(x=>!required.has(x.id)).sort((a,b)=>a.id.localeCompare(b.id,"en")),historical:sorted(historical),matched:uniq(matched),guidance:uniq(guidance),unresolved:uniq(unresolved),warnings:["Context routing only; verify HE-04 gates, approved revisions, actual inputs, applicable unenrolled documents, skills and evidence. Not execution authorization.",...(graph.linkErrors.some(e=>!requiredPaths.has(e.path))?["Unrelated relative-link findings exist; run docs:validate for full audit."]:[])]};
}
export function exportGraph(graph) {
  const nodes=[...graph.nodes.values()].sort((a,b)=>a.id.localeCompare(b.id,"en"));
  const edges=nodes.flatMap(n=>[
    ...["requires","authority","related"].flatMap(type=>(n[type]||[]).map(to=>({from:n.id,to,type}))),
    ...(n.conditional||[]).map(x=>({from:n.id,to:x.id,type:"conditional",when:x.when})),
    ...(n.routes||[]).flatMap(r=>[...r.requires.map(to=>({from:n.id,to,type:"route",stages:r.stages,roles:r.roles})),...(r.conditional||[]).map(x=>({from:n.id,to:x.id,type:"conditional-route",when:x.when,stages:r.stages,roles:r.roles}))]),
    ...(n.historical||[]).map(to=>({from:n.id,to,type:"historical"}))
  ]);return {nodes:nodes.map(n=>({id:n.id,path:n.path,kind:n.kind,workflow:n.workflow})),edges};
}
export function mermaid(graph){
  const g=exportGraph(graph), key=id=>"N"+g.nodes.findIndex(n=>n.id===id);
  return ["flowchart LR",...g.nodes.map(n=>key(n.id)+'["'+n.id+'"]'),...g.edges.filter(e=>e.type!=="historical").map(e=>key(e.from)+(e.type==="related"||e.type==="conditional"||e.type==="conditional-route"?" -.-> ":" --> ")+key(e.to))].join("\n");
}
