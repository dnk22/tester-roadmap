import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import { parseIndex } from "./harness.mjs";
import { websiteEvidence, websiteJobsOK } from "./ci-scope.mjs";

export const REPO = "dnk22/tester-roadmap";
export const INDEX = "execution/task-index.md";
export const WORKFLOWS = Object.freeze({
  "website-ci.yml": ["validate"],
  "database-ci.yml": ["browser", "verify (0)", "verify (11)", "verify (12)"],
});
const branch = "refs/heads/dev";
const SHA = /^[a-f0-9]{40}$/u;
const check = (ok, msg) => { if (!ok) throw Error(msg); };
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const marker = /^<!-- publication-ci-catchup (.+) -->$/gm;
const pathPattern = /^execution\/tasks\/active\/([A-Z][A-Z0-9.-]*)\.md$/u;

export function pushContext(event, env) {
  return env.GITHUB_EVENT_NAME === "push" && env.GITHUB_REPOSITORY === REPO &&
    env.GITHUB_REF === branch && env.GITHUB_RUN_ATTEMPT === "1" &&
    event.repository?.full_name === REPO && event.ref === branch &&
    !event.forced && !event.deleted && !event.created &&
    SHA.test(event.before) && SHA.test(event.after) &&
    !/^0+$/.test(event.before) && event.after === env.GITHUB_SHA &&
    event.before !== event.after
    ? { before:event.before, revision:event.after } : null;
}

export function readMarker(record) {
  const matches = [...record.matchAll(marker)];
  const occurrences = record.split("<!-- publication-ci-catchup").length - 1;
  if (!occurrences) return null;
  check(matches.length === 1 && occurrences === 1, "Ambiguous or malformed CI request");
  let request;
  try { request = JSON.parse(matches[0][1]); } catch { throw Error("Malformed CI request"); }
  check(request && equal(Object.keys(request).sort(), ["base", "version"]) &&
    request.version === 1 && SHA.test(request.base), "Invalid CI request");
  return request;
}

// No task claim/approval or other record changes may be combined with the request.
export function selectRequest({ paths, beforeIndex, afterIndex, beforeRecord, afterRecord, before, priorOtherChanges = [] }) {
  if (paths.length !== 1) return null;
  const match = pathPattern.exec(paths[0]);
  if (!match || typeof beforeRecord !== "string" || typeof afterRecord !== "string") return null;
  const current = readMarker(afterRecord);
  if (!current) return null;
  const previous = readMarker(beforeRecord);
  if (equal(current, previous)) return null;
  const id = match[1], row = parseIndex(beforeIndex).get(id);
  check(beforeIndex === afterIndex && row?.type === "Publication" && row.owner === "Mít" &&
    ["APPROVED", "IN_PROGRESS", "IN_REVIEW"].includes(row.status) &&
    row.record === "tasks/active/" + id + ".md", "Not an approved owned publication request");
  check(current.base === before, "Request not bound to immediate dev predecessor");
  const withoutMarker = s => s.replace(marker, "").trimEnd();
  check(withoutMarker(beforeRecord) === withoutMarker(afterRecord), "Request commit changed non-request evidence");
  if (previous) check(priorOtherChanges.some(p => p !== paths[0]),
    "No distinct intervening dev change; do not retry an existing request");
  return { id, base:before };
}

const allowedEvents = ["push", "workflow_dispatch"];
const pending = new Set(["queued", "in_progress", "waiting", "pending", "requested"]);
export async function inspect(api, file, revision) {
  check(Object.hasOwn(WORKFLOWS,file) && SHA.test(revision), "Invalid CI identity");
  const endpoint = "/actions/workflows/" + file;
  const workflow = await api(endpoint);
  check(workflow.path === ".github/workflows/" + file &&
    workflow.state === "active" && Number.isSafeInteger(workflow.id), "Required CI workflow identity mismatch: " + file);
  const results = await Promise.all(allowedEvents.map(async event => {
    const r = await api(endpoint + "/runs?branch=dev&event=" + event + "&head_sha=" + revision + "&per_page=100");
    check(Array.isArray(r.workflow_runs) && r.total_count === r.workflow_runs.length &&
      r.total_count < 100, "Incomplete CI evidence: " + file);
    check(r.workflow_runs.every(run => run.head_sha === revision &&
      run.head_branch === "dev" && run.event === event &&
      run.head_repository?.full_name === REPO &&
      run.workflow_id === workflow.id && Number.isSafeInteger(run.id) &&
      Number.isSafeInteger(run.run_number) && Number.isSafeInteger(run.run_attempt)),
      "Unexpected exact CI identity: " + file);
    return r.workflow_runs;
  }));
  const runs = results.flat().sort((a,b) => b.run_number - a.run_number);
  if (!runs.length) return "missing";
  const run = runs[0];
  if (pending.has(run.status)) return "pending";
  check(run.status === "completed", "Unknown CI state: " + file);
  check(run.conclusion === "success", "Latest required CI failed or was cancelled: " + file);
  const jobs = await api("/actions/runs/" + run.id + "/attempts/" + run.run_attempt + "/jobs?per_page=100");
  check(Array.isArray(jobs.jobs) && jobs.total_count === jobs.jobs.length &&
    jobs.total_count < 100 && (file === "website-ci.yml" ? websiteJobsOK(jobs.jobs, websiteEvidence(jobs.jobs)) : jobs.jobs.every(j => j.status === "completed" && j.conclusion === "success")) &&
    WORKFLOWS[file].every(name => jobs.jobs.filter(j=>j.name===name).length === 1),
    "Required CI jobs missing or unsuccessful: " + file);
  const latest = await api("/actions/runs/" + run.id);
  check(latest.id === run.id && latest.head_sha === revision &&
    latest.workflow_id === workflow.id && latest.head_branch === "dev" &&
    latest.head_repository?.full_name === REPO && latest.event === run.event &&
    latest.run_attempt === run.run_attempt && latest.status === "completed" &&
    latest.conclusion === "success", "CI attempt changed: " + file);
  if (file === "website-ci.yml") {
    const scope = websiteEvidence(jobs.jobs);
    if (["docs","editorial","quality"].includes(scope) && run.event === "push") return "missing";
    check(scope === "full", "Full Website CI evidence is missing or ambiguous");
  }
  return "success";
}

export async function catchUp({ api, dispatch, before, revision, pause = sleep, graceMs = 45_000 }) {
  const files = Object.keys(WORKFLOWS);
  const current = async () => {
    const ref = await api("/git/ref/heads/dev");
    check(ref.ref === branch && ref.object?.type === "commit" && ref.object.sha === revision,
      "Trusted dev advanced; stop and reconcile before any new request");
  };
  await current();
  const prior = await Promise.all(files.map(file => inspect(api,file,before)));
  check(prior.every(s => s !== "pending"), "Pre-request CI still running; wait for exact results");
  let statuses = await Promise.all(files.map(file => inspect(api,file,revision)));
  if (statuses.includes("missing")) {
    // Allow the normal push-triggered run to appear before dispatch.
    await pause(graceMs);
    await current();
    statuses = await Promise.all(files.map(file => inspect(api,file,revision)));
  }
  const dispatched = [];
  for (let i=0;i<files.length;i++) {
    if (statuses[i] !== "missing") continue;
    await current();
    // Re-read both workflows immediately before each dispatch: failures block all further writes.
    const fresh = await Promise.all(files.map(file => inspect(api,file,revision)));
    if (fresh[i] !== "missing") continue;
    await current();
    await dispatch(files[i]);
    dispatched.push(files[i]);
    await current();
  }
  return {dispatched, reason:"Missing CI requested; inspect exact runs before publication. Do not retry uncertain dispatch."};
}

function makeAPI(token) {
  check(token, "Missing workflow token");
  const url = "https://api.github.com/repos/" + REPO;
  const headers = { Authorization:"Bearer " + token, Accept:"application/vnd.github+json", "X-GitHub-Api-Version":"2022-11-28" };
  const call = async (path,options={}) => {
    const r = await fetch(url + path,{...options,headers:{...headers,...options.headers},
      redirect:"error",signal:AbortSignal.timeout(15_000)});
    check(r.ok, "GitHub API request not verified: " + r.status + "; inspect Actions, no blind retry");
    return r;
  };
  return {
    api: async path => (await call(path)).json(),
    dispatch: async file => {
      check(Object.hasOwn(WORKFLOWS,file), "Unapproved workflow dispatch");
      await call("/actions/workflows/" + file + "/dispatches",{
        method:"POST", headers:{"Content-Type":"application/json"},body:JSON.stringify({ref:"dev"})});
    },
  };
}

export async function main(env=process.env,cwd=process.cwd()) {
  const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH,"utf8"));
  const identity = pushContext(event,env);
  if (!identity) { console.log("Not an eligible first-attempt dev request push."); return; }
  const {before,revision} = identity;
  const git = (...args) => execFileSync("git",args,{cwd,encoding:"utf8",stdio:["ignore","pipe","pipe"],maxBuffer:8*1024*1024});
  check(git("rev-parse","HEAD").trim() === revision, "Unexpected checkout");
  if (git("rev-parse",revision+"^1").trim() !== before) { console.log("Not a single request commit."); return; }
  const paths = git("diff","--name-only","-z",before,revision).split("\0").filter(Boolean);
  if (paths.length !== 1 || !pathPattern.test(paths[0])) { console.log("Not an explicit publication record-only request."); return; }
  // Only modified existing regular records, never newly added or removed records.
  if (git("diff","--name-status",before,revision,"--",paths[0]).trim() !== "M\t"+paths[0]) {
    console.log("Not an existing publication record modification."); return;
  }
  const priorRecord = git("show",before+":"+paths[0]), nextRecord = git("show",revision+":"+paths[0]);
  const next = readMarker(nextRecord), previous = readMarker(priorRecord);
  if (!next || equal(next,previous)) { console.log("No new CI request."); return; }
  let priorOtherChanges = [];
  if (previous) {
    git("merge-base","--is-ancestor",previous.base,before);
    priorOtherChanges = git("diff","--name-only","-z",previous.base,before).split("\0").filter(Boolean);
  }
  const request = selectRequest({paths,beforeIndex:git("show",before+":"+INDEX),afterIndex:git("show",revision+":"+INDEX),
    beforeRecord:priorRecord,afterRecord:nextRecord,before,priorOtherChanges});
  if (!request) { console.log("No eligible publication request."); return; }
  const result = await catchUp({...makeAPI(env.GH_TOKEN),before,revision});
  console.log(JSON.stringify({task:request.id,revision,...result}));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error=>{ console.error("Publication CI catch-up stopped: "+error.message); process.exitCode=1; });
}
