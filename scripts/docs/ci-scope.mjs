import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { appendFileSync } from "node:fs";

const sha = /^[a-f0-9]{40}$/u;
const docsHarness = /^scripts\/docs\/(?:cli|graph|harness|capabilities|context-budget|execution-receipt)(?:\.test)?\.mjs$/u;
const docsOnly = p => /^(?:(?:docs|curriculum|execution)\/[^\n]+\.md|\.agents\/skills\/[^\n]+\.md|AGENTS\.md|README\.md|CHANGELOG\.md)$/u.test(p) || docsHarness.test(p);
export function fullWebsite(paths) {
  return !Array.isArray(paths) || !paths.length || paths.some(p => typeof p !== "string" || !docsOnly(p));
}

export function databaseImpact(paths) {
  return paths.some(p => /^(?:supabase\/|website\/|question-bank\/|scripts\/docs\/(?:ci-scope|ci-lanes|publication-ci-catchup|automatic-task-closure)(?:\.test)?\.mjs$)/u.test(p) ||
    [".github/workflows/database-ci.yml",".github/workflows/website-ci.yml",".github/workflows/content-publication.yml",".github/workflows/dev-database-migration.yml","scripts/pdf.css"].includes(p));
}

export function determineScope({ event, base, head }, git) {
  if (!["push", "pull_request"].includes(event) || !sha.test(base ?? "") || !sha.test(head ?? "") || /^0+$/.test(base) || base === head) return "full";
  try {
    if (git("rev-parse", "HEAD").trim() !== head) return "full";
    git("merge-base", "--is-ancestor", base, head);
    const paths = git("diff", "--no-renames", "--name-only", "-z", base, head).split("\0").filter(Boolean);
    if (fullWebsite(paths)) return "full";
    for (const p of paths.filter(p => /^execution\/tasks\/active\/[^/]+\.md$/u.test(p))) {
      const request = text => text.split("\n").filter(line => line.startsWith("<!-- publication-ci-catchup "));
      const read = ref => git("ls-tree", "--name-only", ref, "--", p).trim() === p ? git("show", ref + ":" + p) : "";
      const previous = request(read(base));
      const current = request(read(head));
      if (JSON.stringify(previous) !== JSON.stringify(current) && current.length) return "full";
    }
    return "docs";
  } catch {
    return "full";
  }
}

export const fullStep = "Full Website CI evidence";
export const docsStep = "Docs-only CI evidence";
const oldFullSteps = ["Normal built-site smoke", "Exact candidate lesson quality gates"];
export function websiteEvidence(jobs) {
  const matches = jobs.filter(j => j.name === "validate");
  if (matches.length !== 1 || !Array.isArray(matches[0].steps)) return "unknown";
  const steps = matches[0].steps;
  const result = name => {
    const hits = steps.filter(s => s.name === name);
    return hits.length === 1 && hits[0].status === "completed" ? hits[0].conclusion : null;
  };
  const full = result(fullStep), docs = result(docsStep);
  if (full === "success" && docs === "skipped" && oldFullSteps.every(name => result(name) === "success")) return "full";
  if (docs === "success" && full === "skipped" && oldFullSteps.every(name => result(name) === "skipped")) return "docs";
  if (!steps.some(s => [fullStep,docsStep].includes(s.name)) && oldFullSteps.every(name => result(name) === "success")) return "full";
  return "unknown";
}

export function main(env = process.env, cwd = process.cwd()) {
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, stdio: ["ignore","pipe","pipe"] });
  const scope = determineScope({event:env.GITHUB_EVENT_NAME,base:env.BASE_SHA,head:env.GITHUB_SHA},git);
  appendFileSync(env.GITHUB_OUTPUT, "scope="+scope+"\n");
  console.log("Website CI scope: "+scope);
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
