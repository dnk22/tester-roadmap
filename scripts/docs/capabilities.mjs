// Semantic capability projection over the existing Git knowledge graph. No I/O.
const idPattern = /^[A-Z][A-Z0-9-]*$/;
const nonempty = v => typeof v === "string" && !!v.trim();
const uniqueIds = v => Array.isArray(v) && v.every(x => typeof x === "string" && idPattern.test(x)) && new Set(v).size === v.length;
const ensure = (ok,msg) => { if (!ok) throw Error(msg); };
const ordered = xs => [...xs].sort((a,b) => a.localeCompare(b,"en"));
const knownRole = (g,id) => ["MIT","PO"].includes(id) || g.nodes.get(id)?.kind === "role";

// Capabilities have one canonical owner. Role/stage routes are referenced, not copied.
// Requires edges alone are acyclic; feedback and conditional relations are not scheduling edges.
export function capabilityGraph(graph) {
  const caps = new Map();
  for (const owner of graph.nodes.values()) {
    if (!Object.hasOwn(owner,"capabilities")) continue;
    ensure(Array.isArray(owner.capabilities) && owner.capabilities.length, "Invalid capabilities: " + owner.id);
    for (const c of owner.capabilities) {
      ensure(c && typeof c === "object" && !Array.isArray(c) &&
        Object.keys(c).every(k => ["id","name","requires","input","output","gate","route","actors","standards","verifiedBy","supportedBy","feedbackTo","conditional","coordinatedBy"].includes(k)), "Unknown capability field: " + owner.id);
      ensure(typeof c.id === "string" && /^CAP-[A-Z0-9-]+$/.test(c.id) && !caps.has(c.id) && !graph.nodes.has(c.id) && !graph.nodes.has("OUT-"+c.id), "Duplicate/invalid capability ID: " + c.id);
      ensure(["name","input","output","gate"].every(k => nonempty(c[k])) && uniqueIds(c.requires), "Invalid capability contract: " + c.id);
      for (const k of ["standards","verifiedBy","supportedBy","feedbackTo"]) if (Object.hasOwn(c,k)) ensure(uniqueIds(c[k]), "Invalid "+k+": "+c.id);
      if (Object.hasOwn(c,"conditional")) {
        ensure(Array.isArray(c.conditional) && c.conditional.every(x => x && typeof x === "object" && Object.keys(x).every(k => ["id","when"].includes(k)) && typeof x.id === "string" && idPattern.test(x.id) && nonempty(x.when)) && new Set(c.conditional.map(x=>x.id)).size === c.conditional.length,"Invalid conditional capabilities: "+c.id);
      }
      ensure(Object.hasOwn(c,"route") !== Object.hasOwn(c,"actors"), "Specify exactly one route or actors: " + c.id);
      let roles, routes=[];
      if(Object.hasOwn(c,"route")) {
        const r=c.route;
        ensure(r && typeof r === "object" && !Array.isArray(r) && Object.keys(r).every(k=>["workflow","stage"].includes(k)) && nonempty(r.workflow) && nonempty(r.stage),"Invalid capability route: "+c.id);
        const router=graph.workflows.get(r.workflow);
        ensure(router,"Unknown capability workflow: "+c.id);
        routes=router.routes.filter(x=>x.stages.includes(r.stage));
        ensure(routes.length,"No exact capability stage: "+c.id);
        roles=ordered(new Set(routes.flatMap(x=>x.roles)));
      } else {
        ensure(uniqueIds(c.actors) && c.actors.length && c.actors.every(x=>x==="AUTOMATION"||knownRole(graph,x)),"Unknown/invalid capability actor: "+c.id);
        roles=ordered(c.actors);
      }
      const standards=ordered(new Set([owner.id,...(c.standards||[])]));
      for(const ref of standards) ensure(graph.nodes.has(ref),"Unknown capability standard "+ref+": "+c.id);
      for(const ref of c.supportedBy||[]) ensure(graph.nodes.has(ref),"Unknown capability support "+ref+": "+c.id);
      caps.set(c.id,{...c,owner:owner.id,path:owner.path,roles,standards,assignments:routes.map(r=>({workflow:c.route.workflow,stage:c.route.stage,roles:r.roles,assignment:r.assignment,requires:r.requires}))});
    }
  }
  const edges=[];
  for(const c of caps.values()) {
    const add=(to,type,extra={})=>edges.push({from:c.id,to,type,...extra});
    for(const ref of [...c.requires,...(c.verifiedBy||[]),...(c.feedbackTo||[]),...(c.conditional||[]).map(x=>x.id)]) ensure(ref!==c.id && caps.has(ref),"Unknown/self capability reference "+ref+": "+c.id);
    for(const ref of c.requires) {
      add(ref,"REQUIRES");
      add("OUT-"+ref,"CONSUMES");
      edges.push({from:ref,to:c.id,type:"ENABLES"});
    }
    add("OUT-"+c.id,"PRODUCES");
    for(const actor of c.roles) add(actor,"PERFORMED_BY");
    for(const ref of c.standards) add(ref,"GOVERNED_BY");
    for(const route of c.assignments)for(const ref of route.requires)add(ref,"GOVERNED_BY",{roles:route.roles,stage:route.stage});
    for(const ref of c.supportedBy||[]) add(ref,"SUPPORTED_BY");
    if(Object.hasOwn(c,"coordinatedBy")){ensure(typeof c.coordinatedBy==="string"&&c.coordinatedBy!==c.id&&caps.has(c.coordinatedBy),"Unknown coordinator: "+c.id);add(c.coordinatedBy,"COORDINATED_BY");}
    for(const ref of c.verifiedBy||[]) add(ref,"VERIFIED_BY");
    for(const ref of c.feedbackTo||[]) add(ref,"FEEDBACK_TO");
    for(const ref of c.conditional||[]) add(ref.id,"CONDITIONAL_ON",{when:ref.when});
  }
  waves(caps,new Set(caps.keys())); // validate hard dependency DAG
  return {caps,edges};
}
function waves(caps, selected) {
  const done=new Set(), result=[];
  while(done.size<selected.size) {
    const wave=ordered([...selected].filter(id=>!done.has(id)&&caps.get(id).requires.every(p=>!selected.has(p)||done.has(p))));
    ensure(wave.length,"Capability REQUIRES cycle");
    result.push(wave); for(const id of wave) done.add(id);
  }
  return result;
}
export function capabilityPlan(graph,{targets=[],changed=[]}={}) {
  const {caps,edges}=capabilityGraph(graph);
  ensure(caps.size,"No capability metadata in this revision");
  for(const id of targets) ensure(caps.has(id),"Unknown capability target: "+id);
  for(const id of changed) ensure(caps.has(id)||graph.nodes.has(id),"Unknown changed capability/document: "+id);
  ensure(!(targets.length&&changed.length),"Choose targets or changes, not both");
  const selected=new Set(), seeds=new Set(), unmapped=[];
  if(targets.length) {
    const walk=id=>{ if(selected.has(id))return; selected.add(id); for(const x of caps.get(id).requires)walk(x); };
    targets.forEach(walk);
  } else if(changed.length) {
    // Required, authority, conditional and role-route document changes may alter capability contracts.
    for(const change of changed) {
      if(caps.has(change)){seeds.add(change);continue;}
      const docs=new Set([change]);
      let progress=true;
      while(progress) {
        progress=false;
        for(const n of graph.nodes.values()) {
          const refs=[...(n.requires||[]),...(n.authority||[]),...(n.conditional||[]).map(x=>x.id)];
          if(!docs.has(n.id)&&refs.some(x=>docs.has(x))) {docs.add(n.id);progress=true;}
        }
      }
      const matches=[...caps.values()].filter(c=>[...c.standards,...c.roles,...c.assignments.flatMap(r=>r.requires),...(c.supportedBy||[]),...(c.route?[graph.workflows.get(c.route.workflow).id]:[])].some(x=>docs.has(x)));
      if(!matches.length)unmapped.push(change);
      for(const c of matches)seeds.add(c.id);
    }
    const queue=[...seeds];for(const id of queue)selected.add(id);
    for(let i=0;i<queue.length;i++) {
      const id=queue[i];
      // Downstream consumers, verification obligations and explicit conditional consumers.
      const affected=[...caps.values()].filter(c=>c.requires.includes(id)||c.coordinatedBy===id||(c.conditional||[]).some(x=>x.id===id)||(c.verifiedBy||[]).includes(id)).map(c=>c.id);
      for(const x of affected)if(!selected.has(x)){selected.add(x);queue.push(x);}
    }
    // A shared verifier needs a scoped recheck, not a changed capability contract.
    // Never fan out from a verifier added solely as a review companion.
    for(const id of [...selected])for(const verifier of caps.get(id).verifiedBy||[])selected.add(verifier);
  } else for(const id of caps.keys())selected.add(id);
  const nodes=ordered(selected).map(id=>caps.get(id));
  const relations=edges.filter(e=>selected.has(e.from)||selected.has(e.to));
  const conditional=relations.filter(e=>e.type==="CONDITIONAL_ON"&&selected.has(e.from));
  const referenced=ordered(new Set(relations.flatMap(r=>[r.from,r.to])));
  const entities=referenced.map(id=>{
    if(caps.has(id))return {id,kind:"capability",name:caps.get(id).name};
    if(id.startsWith("OUT-")&&caps.has(id.slice(4)))return {id,kind:"output",description:caps.get(id.slice(4)).output};
    if(graph.nodes.has(id)){const n=graph.nodes.get(id);return {id,kind:n.kind,path:n.path};}
    return {id,kind:"actor-selector"};
  });
  return {nodes,entities,relations,waves:waves(caps,selected),conditional, ...(changed.length?{changed,seeds:ordered(seeds),reviewCandidates:ordered(selected),unmapped}:{}),warning:"Capability relations are advisory. Conditional relations require applicability decisions; feedback is not a prerequisite. Waves order verified outputs, not worker starts, permission, readiness or PASS. Resolve actual task evidence, route context, runtime capability and existing gates."};
}

// Resolve a single capability assignment without traversing all prerequisite producers.
export function capabilityContext(graph,id,role) {
  const c=capabilityGraph(graph).caps.get(id);
  ensure(c,"Unknown capability: "+id);
  ensure(role && knownRole(graph,role),"Specify actual capability role (MIT/PO or AR profile)");
  ensure(c.roles.includes(role)||(c.route&&graph.nodes.get(role)?.kind==="role"&&c.roles.includes("ANY")),"Role not mapped for capability: "+id+"/"+role);
  const nodes=[...c.standards];
  if(c.route)return {workflow:c.route.workflow,stage:c.route.stage,role,nodes};
  if(graph.nodes.get(role)?.kind==="role")nodes.push(role,"ASSIGNMENT","KG","AR-FRAMEWORK");
  return {nodes};
}
