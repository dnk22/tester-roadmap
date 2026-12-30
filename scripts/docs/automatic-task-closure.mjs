import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { posix } from "node:path";
import { pathToFileURL } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import { parseIndex } from "./harness.mjs";
import { databaseImpact, websiteScope, websiteEvidence, websiteJobsOK } from "./ci-scope.mjs";

export const REPO = "dnk22/tester-roadmap";
export const INDEX = "execution/task-index.md";
const root = posix.dirname(INDEX);
const SHA = /^[0-9a-f]{40}$/;
const ID = /^[A-Z][A-Z0-9.-]*$/;
const check = (ok, message) => { if (!ok) throw Error(message); };
const expectedJobs = {
  "website-ci.yml": ["validate"],
  "database-ci.yml": ["verify (0)", "verify (11)", "verify (12)", "browser"],
};
export const recordPath = id => root + "/tasks/active/" + id + ".md";
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const pinned = (sha, path) => "https://github.com/" + REPO + "/blob/" + sha + "/" + path;

export function pushIdentity(event, env) {
  if (env.GITHUB_EVENT_NAME !== "push" || env.GITHUB_REF !== "refs/heads/dev" ||
      env.GITHUB_REPOSITORY !== REPO || event.repository?.full_name !== REPO ||
      event.ref !== "refs/heads/dev" || event.forced || event.deleted || event.created ||
      !SHA.test(event.before) || !SHA.test(event.after) ||
      /^0+$/.test(event.before) || /^0+$/.test(event.after) || event.after !== env.GITHUB_SHA ||
      event.before === event.after) return null;
  return { before: event.before, merge: event.after };
}

export function mergeCandidate(associated, merge) {
  check(Array.isArray(associated) && associated.length < 100, "Ambiguous associated PR list");
  const matches = associated.filter(p => p.merge_commit_sha === merge && p.base?.ref === "dev");
  check(matches.length <= 1, "Ambiguous merged PR");
  return matches[0]?.number ?? null;
}

export function approvedPR(pr, number, merge) {
  if (pr.number !== number || pr.merged !== true || pr.merge_commit_sha !== merge ||
      pr.base?.ref !== "dev" || pr.base?.repo?.full_name !== REPO ||
      pr.head?.repo?.full_name !== REPO ||
      pr.merged_by?.id !== 42001499 || pr.merged_by?.login !== "dnk22") return null;
  const lines = String(pr.body ?? "").split(/\r?\n/).filter(s => /^\s*Task-ID:/i.test(s));
  if (lines.length !== 1) return null;
  const id = lines[0].match(/^Task-ID: ([A-Z][A-Z0-9.-]*)$/)?.[1];
  return id && ID.test(id) ? id : null;
}

export function optIn(record, number) {
  if (!record) return null;
  const matches = [...record.matchAll(/<!-- automatic-task-closure\r?\n([^\r\n]+)\r?\n-->/g)];
  if (!matches.length) return null;
  check(matches.length === 1 && record.split("<!-- automatic-task-closure").length === 2, "Ambiguous opt-in");
  let data;
  try { data = JSON.parse(matches[0][1]); } catch { throw Error("Malformed opt-in"); }
  check(data && equal(Object.keys(data).sort(), ["mode","pr","requiredCi","version"]), "Invalid opt-in fields");
  check(data.version === 1 && data.mode === "source-only-final-pr" && data.pr === number &&
    Number.isSafeInteger(number) && number > 0, "Opt-in is not bound to this final PR");
  check(equal(data.requiredCi, ["website-ci.yml"]) ||
    equal(data.requiredCi, ["website-ci.yml", "database-ci.yml"]), "Invalid required CI policy");
  return data;
}

export function requiredCI(paths) {
  const db = databaseImpact(paths);
  return db ? ["website-ci.yml", "database-ci.yml"] : ["website-ci.yml"];
}

export function eligible({ beforeIndex, mergeIndex, beforeRecord, mergeRecord, id, number, paths }) {
  const before = parseIndex(beforeIndex).get(id), after = parseIndex(mergeIndex).get(id);
  if (!before || before.status !== "IN_REVIEW" || !["Engineering","Feature","Content"].includes(before.type) ||
      before.record !== "tasks/active/" + id + ".md" || !beforeRecord) return null;
  const marker = optIn(beforeRecord, number);
  if (!marker) return null;
  check(equal(before, after) && beforeRecord === mergeRecord, "PR changed authoritative task state or approval");
  check(equal(marker.requiredCi, requiredCI(paths)), "Required CI differs from actual merged paths");
  return { row: before, record: beforeRecord, workflows: marker.requiredCi, scope: websiteScope(paths) };
}

// Only exact push runs of the canonical workflows are evidence; a green PR run is not enough.
export async function inspectCI(api, file, merge, { allowDocs = false, allowScope = null } = {}) {
  const workflow = await api("/actions/workflows/" + file);
  check(workflow.path === ".github/workflows/" + file && workflow.state === "active", "Required workflow unavailable: " + file);
  const result = await api("/actions/workflows/" + file + "/runs?branch=dev&event=push&head_sha=" + merge + "&per_page=100");
  check(Array.isArray(result.workflow_runs) && result.total_count === result.workflow_runs.length &&
    result.total_count < 100, "Incomplete workflow runs: " + file);
  const runs = result.workflow_runs.filter(r => r.workflow_id === workflow.id && r.head_sha === merge &&
    r.head_branch === "dev" && r.event === "push" && r.head_repository?.full_name === REPO);
  if (!runs.length) return null;
  const run = runs.sort((a,b) => b.id - a.id)[0];
  if (run.status !== "completed") return null;
  check(run.conclusion === "success", "Required CI did not succeed: " + file);
  check(Number.isSafeInteger(run.id) && Number.isSafeInteger(run.run_attempt), "Invalid run identity");
  const resultJobs = await api("/actions/runs/" + run.id + "/attempts/" + run.run_attempt + "/jobs?per_page=100");
  check(Array.isArray(resultJobs.jobs) && resultJobs.total_count === resultJobs.jobs.length &&
    resultJobs.total_count < 100, "Incomplete job evidence: " + file);
  const jobs = resultJobs.jobs;
  check((file === "website-ci.yml" ? websiteJobsOK(jobs, websiteEvidence(jobs)) : jobs.every(j => j.status === "completed" && j.conclusion === "success")) &&
    expectedJobs[file].every(name => jobs.filter(j => j.name === name).length === 1),
    "Required job missing or not successful: " + file);
  const latest = await api("/actions/runs/" + run.id);
  if (latest.run_attempt !== run.run_attempt || latest.status !== "completed") return null;
  check(latest.conclusion === "success" && latest.head_sha === merge && latest.workflow_id === workflow.id &&
    latest.event === "push" && latest.head_branch === "dev" &&
    latest.head_repository?.full_name === REPO, "CI evidence changed");
  let validationScope;
  if (file === "website-ci.yml") {
    const scope = websiteEvidence(jobs);
    check(scope === "full" || scope === allowScope || (allowDocs && scope === "docs"), "Applicable Website CI evidence missing or ambiguous");
    validationScope = scope;
  }
  return { file, id: run.id, attempt: run.run_attempt, jobs: jobs.map(j => j.name), ...(validationScope ? {validationScope} : {}) };
}

export async function waitForCI(api, workflows, merge, { interval = 30_000, timeout = 28 * 60_000, allowDocs = false, allowScope = null } = {}) {
  const deadline = Date.now() + timeout;
  do {
    const evidence = await Promise.all(workflows.map(f => inspectCI(api, f, merge, {allowDocs,allowScope})));
    if (evidence.every(Boolean)) return evidence;
    if (Date.now() >= deadline) break;
    await sleep(interval);
  } while (Date.now() <= deadline);
  throw Error("Exact post-merge CI missing or pending; reconcile manually");
}

export function compactIndex(index, id, evidenceSha) {
  check(SHA.test(evidenceSha), "Invalid evidence SHA");
  const before = parseIndex(index);
  const row = before.get(id);
  check(row?.status === "IN_REVIEW", "Not an in-review task");
  const url = pinned(evidenceSha, recordPath(id));
  const lines = index.split("\n");
  const indexes = lines.map((line,i) => line.startsWith("| " + id + " |") ? i : -1).filter(i => i >= 0);
  check(indexes.length === 1, "Ambiguous task row");
  const i = indexes[0];
  // Keep all existing task metadata, including approved dependencies and owner.
  lines[i] = lines[i].replace("| IN_REVIEW |", "| INTEGRATED |")
    .replace(/\[[^\]]+\]\([^)]+\)\s*\|\s*$/, "[verified record](" + url + ") |");
  const result = lines.join("\n"), after = parseIndex(result);
  preserveReferences(INDEX,result,recordPath(id),evidenceSha);
  check(after.size === before.size && equal(after.get(id), {...row, status:"INTEGRATED", record:url}) &&
    [...before].every(([key,value]) => key === id || equal(after.get(key),value)), "Compaction changed unrelated task metadata");
  return result;
}

// Rewrite only direct relative Markdown links in the dedicated phase refinement folder.
// Anything else naming the active record and not already pinned blocks compaction.
export function preserveReferences(path, content, target, evidenceSha) {
  const basename = posix.basename(target);
  const url = pinned(evidenceSha, target);
  let rewritten = content;
  if (path.startsWith("execution/refinements/") && path.endsWith(".md")) {
    rewritten = content.replace(/\]\(([^\s)]+)\)/g, (match, link) => {
      if (/^[a-z]+:|^#|^\//i.test(link)) return match;
      const [pathname, fragment] = link.split("#");
      if (posix.normalize(posix.join(posix.dirname(path), pathname)) !== target) return match;
      return "](" + url + (fragment ? "#" + fragment : "") + ")";
    });
  }
  for (const line of rewritten.split("\n")) {
    const remaining = line.replace(/https:\/\/github\.com\/dnk22\/tester-roadmap\/blob\/[0-9a-f]{40}\/[^\s)]+/g, "");
    check(!remaining.includes(basename), "Unresolved possible active record reference in " + path);
  }
  return rewritten;
}

export function makeGit(cwd) {
  return (...args) => execFileSync("git",args,{cwd,encoding:"utf8",maxBuffer:32*1024*1024,stdio:["ignore","pipe","pipe"]});
}
const readAt = (git, sha, path) => git("show",sha+":"+path);
const remoteHead = git => git("ls-remote","--exit-code","origin","refs/heads/dev").trim().split(/\s+/)[0];
export function assertFresh(git, merge) {
  check(remoteHead(git) === merge, "dev advanced; manual reconciliation required");
  check(git("rev-parse","HEAD").trim() === merge && !git("status","--porcelain").trim(), "Unexpected checkout or dirty worktree");
}

export function publishClosure({ cwd, git, merge, before, id, number, candidate, evidence, guard }) {
  assertFresh(git, merge);
  const target = recordPath(id);
  const evidenceText = [
    "", "", "## Automatic source-closure evidence", "",
    "- PR: https://github.com/" + REPO + "/pull/" + number,
    "- PO merger: dnk22 (GitHub account ID 42001499).",
    "- Exact merged dev SHA: `" + merge + "`.",
    "- Pre-merge approved and bound record: " + pinned(before,target),
    ...evidence.map(e => "- " + e.file + ": https://github.com/" + REPO + "/actions/runs/" + e.id + "/attempts/" + e.attempt + " — successful jobs: " + e.jobs.join(", ") + (e.validationScope ? "; scope: " + e.validationScope : "") + "."),
    "- Source integration verified. Supersedes prior resume/merge action. No Hosted DEV, DB publication or production acceptance inferred.", "",
  ].join("\n");
  git("config","user.name","github-actions[bot]");
  git("config","user.email","41898282+github-actions[bot]@users.noreply.github.com");
  writeFileSync(cwd+"/"+target,candidate.record+evidenceText);
  git("add","--",target);
  git("commit","-m","docs(tasks): pin source closure evidence for "+id);
  const evidenceSha = git("rev-parse","HEAD").trim();
  const baselineIndex = readAt(git,merge,INDEX);
  writeFileSync(cwd+"/"+INDEX,compactIndex(baselineIndex,id,evidenceSha));
  // Scan tracked Markdown (including AGENTS and README), not just graph nodes.
  const changed = [INDEX,target];
  const paths = git("ls-files","-z").split("\0").filter(p => p.endsWith(".md") && p !== INDEX && p !== target);
  for (const path of paths) {
    const original = readAt(git,merge,path);
    const rewritten = preserveReferences(path,original,target,evidenceSha);
    if (rewritten !== original) { writeFileSync(cwd+"/"+path,rewritten); changed.push(path); }
  }
  unlinkSync(cwd+"/"+target);
  git("add","--",...changed);
  git("commit","-m","docs(tasks): integrate and compact "+id);
  const final = git("rev-parse","HEAD").trim();
  check(equal(git("diff","--name-only","-z",merge,final).split("\0").filter(Boolean).sort(),changed.sort()), "Unexpected metadata write footprint");
  check(readAt(git,evidenceSha,target) === candidate.record+evidenceText, "Pinned evidence mismatch");
  guard(final,merge);
  check(!git("status","--porcelain").trim() && remoteHead(git) === merge, "dev advanced or unexpected local changes");
  // Both commits become reachable in one normal fast-forward push. Never retry a failed/ambiguous write.
  git("push","origin","HEAD:refs/heads/dev");
  check(remoteHead(git) === final, "Push outcome uncertain; reconcile manually");
  return { final, evidenceSha };
}

function createAPI(token) {
  check(token, "Missing workflow token");
  return async path => {
    const response = await fetch("https://api.github.com/repos/" + REPO + path, {
      headers: { Authorization: "Bearer " + token, Accept:"application/vnd.github+json", "X-GitHub-Api-Version":"2022-11-28" },
      redirect:"error", signal:AbortSignal.timeout(15_000),
    });
    check(response.ok, "GitHub API request failed: " + response.status);
    return response.json();
  };
}

export async function main(env = process.env, cwd = process.cwd()) {
  const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH,"utf8"));
  const identity = pushIdentity(event,env);
  if (!identity) { console.log("Not an eligible dev push."); return; }
  const { before, merge } = identity, git = makeGit(cwd), api = createAPI(env.GH_TOKEN);
  const number = mergeCandidate(await api("/commits/"+merge+"/pulls?per_page=100"),merge);
  if (!number) { console.log("Not an exact PR merge."); return; }
  const id = approvedPR(await api("/pulls/"+number),number,merge);
  if (!id) { console.log("No authorized final-PR association."); return; }
  const beforeIndex = readAt(git,before,INDEX);
  const beforeRow = parseIndex(beforeIndex).get(id);
  if (!beforeRow || beforeRow.status !== "IN_REVIEW") { console.log("Task not in review prior to merge."); return; }
  const target = recordPath(id);
  if (beforeRow.record !== "tasks/active/"+id+".md") return;
  const beforeRecord = readAt(git,before,target);
  if (!beforeRecord.includes("<!-- automatic-task-closure")) { console.log("No automatic-closure opt-in."); return; }
  check(git("rev-parse",merge+"^1").trim() === before, "Not a single final merge/squash push; reconcile manually");
  const candidate = eligible({beforeIndex,mergeIndex:readAt(git,merge,INDEX),
    beforeRecord,mergeRecord:readAt(git,merge,target),id,number,
    paths:git("diff","--no-renames","--name-only","-z",before,merge).split("\0").filter(Boolean)});
  if (!candidate) { console.log("Task type or state not eligible."); return; }
  assertFresh(git,merge);
  const evidence = await waitForCI(api,candidate.workflows,merge,{allowScope:candidate.scope});
  const result = publishClosure({cwd,git,merge,before,id,number,candidate,evidence,
    guard:(final,base) => execFileSync(process.execPath,["scripts/docs/cli.mjs","guard","--ref",final,"--base",base],{cwd,stdio:"inherit"})});
  console.log("Integrated "+id+"; evidence "+result.evidenceSha+"; dev "+result.final);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error("Automatic closure stopped: "+error.message); process.exitCode=1; });
}
