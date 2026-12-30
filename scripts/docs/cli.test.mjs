import {test} from "node:test";
import assert from "node:assert/strict";
import {execFileSync,spawnSync} from "node:child_process";
import {mkdtempSync,mkdirSync,copyFileSync,writeFileSync,symlinkSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";

test("pinned routing reads only knowledge and selected queue, full audit checks other roots",()=>{
  const cwd=mkdtempSync(join(tmpdir(),"testerlab-context-"));
  try{
    const git=(...args)=>execFileSync("git",args,{cwd,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
    const put=(p,text)=>{const path=join(cwd,p);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,text);};
    git("init");
    for(const name of ["cli.mjs","graph.mjs","harness.mjs","capabilities.mjs","context-budget.mjs"]){
      const path=join(cwd,"scripts/docs",name);mkdirSync(dirname(path),{recursive:true});
      copyFileSync(fileURLToPath(new URL(name,import.meta.url)),path);
    }
    put("AGENTS.md","# Entry");
    for(const id of ["DEV-WORKFLOW","AGENT-ROLES","MA-PROTOCOL","ES-RULES"])
      put("docs/governance/"+id+".md","<!-- docs-graph -->\n```json\n"+JSON.stringify({id,kind:"standard"})+"\n```\n<!-- /docs-graph -->");
    const capability=(id,options={})=>({id,name:id,input:"Approved input",output:"Verified output",gate:"Independent gate",requires:[],actors:["MIT"],...options});
    const capabilityDocument=capabilities=>"<!-- docs-graph -->"+ "\n\x60\x60\x60json\n" +JSON.stringify({id:"CAP-OWNER",kind:"standard",capabilities})+"\n\x60\x60\x60\n<!-- /docs-graph -->";
    put("docs/governance/cap.md",capabilityDocument([
      capability("CAP-TEST"),
      capability("CAP-OPTION",{conditional:[{id:"CAP-CONDITIONAL",when:"use verified alternative"}]}),
      capability("CAP-CONDITIONAL",{requires:["CAP-TEST"]})
    ]));
    put("execution/task-index.md","| ID | Status | Type | Owner | Priority | Depends on / gates | Record / evidence |\n| --- | --- | --- | --- | --- | --- | --- |\n| X | APPROVED | Feature | Mít | — | — | [record](tasks/active/X.md) |\n");
    put("curriculum/foundation/f02.md","[broken](not-here.md)");
    mkdirSync(join(cwd,"execution/tasks/active"),{recursive:true});
    symlinkSync("unreadable",join(cwd,"execution/tasks/active/X.md"));
    git("add",".");git("-c","user.name=Fixture","-c","user.email=fixture@example.invalid","commit","-m","fixture");
    const ref=git("rev-parse","HEAD"), run=(cmd,...args)=>spawnSync(process.execPath,["scripts/docs/cli.mjs",cmd,"--ref",ref,...args],{cwd,encoding:"utf8"});
    const list=run("list");assert.equal(list.status,0,list.stderr);
    const tasks=run("tasks","--task","X");assert.equal(tasks.status,0,tasks.stderr);
    const resolved=run("resolve","--task","X","--node","ES-RULES");assert.equal(resolved.status,0,resolved.stderr);
    const plan=JSON.parse(resolved.stdout);assert.equal(plan.task.record,"execution/tasks/active/X.md");assert.ok(plan.required.every(n=>!n.path.startsWith("execution/")&&!n.path.startsWith("curriculum/")));
    const caps=run("capabilities","--node","CAP-TEST");assert.equal(caps.status,0,caps.stderr);
    assert.deepEqual(JSON.parse(caps.stdout).waves,[["CAP-TEST"]]);
    const key="CAP-OPTION:CAP-CONDITIONAL";
    // A divergent worktree must not silently resolve a decision in the exact SHA query.
    put("docs/governance/cap.md",capabilityDocument([capability("CAP-OPTION")]));
    const unresolved=run("capabilities","--node","CAP-OPTION");assert.equal(unresolved.status,2,unresolved.stderr);
    assert.deepEqual(JSON.parse(unresolved.stdout).unresolved.map(e=>e.key),[key]);
    assert.deepEqual(JSON.parse(unresolved.stdout).waves,[]);
    const applicable=run("capabilities","--node","CAP-OPTION","--include",key);assert.equal(applicable.status,0,applicable.stderr);
    assert.deepEqual(JSON.parse(applicable.stdout).waves,[["CAP-TEST"],["CAP-CONDITIONAL"],["CAP-OPTION"]]);
    const excluded=run("capabilities","--node","CAP-OPTION","--exclude",key);assert.equal(excluded.status,0,excluded.stderr);
    assert.deepEqual(JSON.parse(excluded.stdout).waves,[["CAP-OPTION"]]);
    assert.equal(run("capabilities","--node","CAP-OPTION","--include",key,"--exclude",key).status,1);
    assert.equal(run("capabilities","--node","CAP-OPTION","--include","CAP-TEST").status,1);
    assert.equal(run("list","--include",key).status,1);
    const capContext=run("resolve","--capability","CAP-TEST","--role","MIT");assert.equal(capContext.status,0,capContext.stderr);
    assert.ok(JSON.parse(capContext.stdout).required.some(n=>n.id==="CAP-OWNER"));
    assert.notEqual(run("resolve","--capability","CAP-TEST","--role","PO").status,0);
    const audit=run("validate");assert.notEqual(audit.status,0);assert.match(audit.stderr,/Not a regular file/);
    rmSync(join(cwd,"execution/tasks/active/X.md"));put("execution/tasks/active/X.md","# X — Execution record");
    git("add",".");git("-c","user.name=Fixture","-c","user.email=fixture@example.invalid","commit","-m","regular");
    const full=spawnSync(process.execPath,["scripts/docs/cli.mjs","validate","--ref",git("rev-parse","HEAD")],{cwd,encoding:"utf8"});
    assert.equal(full.status,1);assert.match(full.stdout,/curriculum\/foundation\/f02.md: broken relative link/);
    const current=git("rev-parse","HEAD");
    const guard=spawnSync(process.execPath,["scripts/docs/cli.mjs","guard","--ref",current,"--base",current],{cwd,encoding:"utf8"});
    const report=JSON.parse(guard.stdout);
    assert.ok(report.contextBudget.comparison,"exact baseline is a full graph, not only link debt");
    assert.ok(!report.errors.some(e=>e.includes("Cannot read properties")));
  }finally{rmSync(cwd,{recursive:true,force:true});}
});
