import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { appendFileSync } from "node:fs";

const sha = /^[a-f0-9]{40}$/u;
const docsHarness = /^scripts\/docs\/(?:cli|graph|harness|capabilities|context-budget|execution-receipt)(?:\.test)?\.mjs$/u;
const docsOnly = p => /^(?:(?:docs|curriculum|execution)\/[^\n]+\.md|\.agents\/skills\/[^\n]+\.md|AGENTS\.md|README\.md|CHANGELOG\.md)$/u.test(p) || docsHarness.test(p);
// A closed list of non-runtime validation entrypoints. Unknown files (including
// new scripts) and any mixed product change retain full checks.
export const editorialPaths = [
  "website/scripts/content/lesson-quality/editorial.mjs",
  "website/scripts/content/lesson-quality/editorial-cli.mjs",
  "website/tests/lesson-editorial.test.mjs",
  "website/tests/lesson-editorial-parser.test.mjs"
];
export const qualityPaths = [
  "website/scripts/content/lesson-quality/artifact.mjs",
  "website/scripts/content/lesson-quality/browser.mjs",
  "website/scripts/content/lesson-quality/candidate.mjs",
  "website/scripts/content/lesson-quality/cli.mjs",
  "website/scripts/content/lesson-quality/coverage-proof.mjs",
  "website/scripts/content/lesson-quality/decision-proof.mjs",
  "website/scripts/content/lesson-quality/decision-table-proof.mjs",
  "website/scripts/content/lesson-quality/evaluate.mjs",
  "website/scripts/content/lesson-quality/evidence.mjs",
  "website/scripts/content/lesson-quality/explorer-proof.mjs",
  "website/scripts/content/lesson-quality/f04-family-contract.mjs",
  "website/scripts/content/lesson-quality/f04-proof-runtime.mjs",
  "website/scripts/content/lesson-quality/inspect.mjs",
  "website/scripts/content/lesson-quality/preview.mjs",
  "website/scripts/content/lesson-quality/product-paths.mjs",
  "website/scripts/content/lesson-quality/report.mjs",
  "website/scripts/content/lesson-quality/routes.mjs",
  "website/scripts/content/lesson-quality/scope.mjs",
  "website/scripts/content/lesson-quality/state-transition-proof.mjs",
  "website/scripts/content/lesson-quality/task-records.mjs",
  "website/tests/f04-lesson-quality.test.mjs",
  "website/tests/lesson-quality-task-records.test.mjs",
  "website/tests/lesson-quality.test.mjs"
];
export const validationOnlyPaths = [...editorialPaths, ...qualityPaths];
export const scopes = ["docs", "editorial", "quality", "full"];
export function websiteScope(paths) {
  if (!Array.isArray(paths) || !paths.length || paths.some(p => typeof p !== "string")) return "full";
  if (paths.every(docsOnly)) return "docs";
  if (paths.every(p => docsOnly(p) || editorialPaths.includes(p))) return "editorial";
  if (paths.every(p => docsOnly(p) || validationOnlyPaths.includes(p))) return "quality";
  return "full";
}
export const fullWebsite = paths => websiteScope(paths) === "full";

export function databaseImpact(paths) {
  return paths.some(p => !validationOnlyPaths.includes(p) && (/^(?:supabase\/|website\/|question-bank\/|scripts\/docs\/(?:ci-scope|ci-lanes|publication-ci-catchup|automatic-task-closure)(?:\.test)?\.mjs$)/u.test(p) ||
    [".github/workflows/database-ci.yml",".github/workflows/website-ci.yml",".github/workflows/content-publication.yml",".github/workflows/dev-database-migration.yml","scripts/pdf.css"].includes(p)));
}

export function determineScope({ event, base, head }, git) {
  if (!["push", "pull_request"].includes(event) || !sha.test(base ?? "") || !sha.test(head ?? "") || /^0+$/.test(base) || base === head) return "full";
  try {
    if (git("rev-parse", "HEAD").trim() !== head) return "full";
    git("merge-base", "--is-ancestor", base, head);
    const paths = git("diff", "--no-renames", "--name-only", "-z", base, head).split("\0").filter(Boolean);
    const scope = websiteScope(paths);
    if (scope === "full") return "full";
    for (const p of paths.filter(p => /^execution\/tasks\/active\/[^/]+\.md$/u.test(p))) {
      const request = text => text.split("\n").filter(line => line.startsWith("<!-- publication-ci-catchup "));
      const read = ref => git("ls-tree", "--name-only", ref, "--", p).trim() === p ? git("show", ref + ":" + p) : "";
      const previous = request(read(base));
      const current = request(read(head));
      if (JSON.stringify(previous) !== JSON.stringify(current) && current.length) return "full";
    }
    return scope;
  } catch {
    return "full";
  }
}

export const fullStep = "Full Website CI evidence";
export const docsStep = "Docs-only CI evidence";
export const editorialStep = "Editorial-only CI evidence";
export const qualityStep = "Quality-tool CI evidence";
export const markerByScope = {full:fullStep,docs:docsStep,editorial:editorialStep,quality:qualityStep};
const oldFullSteps = ["Normal built-site smoke", "Exact candidate lesson quality gates"];
export const activeLanes = scope => {
  if (!scopes.includes(scope)) throw Error("Unknown CI scope");
  return {
    "website-regression": scope !== "docs",
    "normal-site": scope === "full",
    "content-pdf-fixtures": scope === "full",
    "lesson-quality-fixture": ["quality","full"].includes(scope),
    "lesson-quality-candidate": ["quality","full"].includes(scope),
  };
};
export function websiteEvidence(jobs) {
  const matches = jobs.filter(j => j.name === "validate");
  if (matches.length !== 1 || !Array.isArray(matches[0].steps)) return "unknown";
  const steps = matches[0].steps;
  const result = name => {
    const hits = steps.filter(s => s.name === name);
    return hits.length === 1 && hits[0].status === "completed" ? hits[0].conclusion : null;
  };
  const markers = Object.entries(markerByScope);
  const modern = steps.some(s => [editorialStep,qualityStep].includes(s.name));
  for (const [scope, marker] of markers) {
    if (result(marker) !== "success") continue;
    if (!markers.every(([other,name]) => other === scope || result(name) === "skipped" || (!modern && ["editorial","quality"].includes(other) && !steps.some(s => s.name === name)))) return "unknown";
    if (["editorial","quality"].includes(scope) && !modern) return "unknown";
    const expected = [scope === "full" ? "success" : "skipped", ["full","quality"].includes(scope) ? "success" : "skipped"];
    return oldFullSteps.every((name,i) => result(name) === expected[i]) ? scope : "unknown";
  }
  if (!steps.some(s => markers.some(([,name]) => name === s.name)) && oldFullSteps.every(name => result(name) === "success")) return "full";
  return "unknown";
}

// New lightweight runs have explicitly skipped jobs, never treat these as full
// evidence. Older completed runs used successful no-op jobs, which remain valid.
export function websiteJobsOK(jobs, scope) {
  if (!scopes.includes(scope)) return false;
  const modern = jobs.find(j=>j.name==="validate")?.steps?.some(s => [editorialStep,qualityStep].includes(s.name));
  if (!modern) return jobs.every(j => j.status === "completed" && j.conclusion === "success");
  const expected = {scope:true,validate:true,...activeLanes(scope)};
  return jobs.length === Object.keys(expected).length && Object.entries(expected).every(([name,active]) => {
    const hits = jobs.filter(j => j.name === name);
    return hits.length === 1 && hits[0].status === "completed" && hits[0].conclusion === (active ? "success" : "skipped");
  });
}

export function main(env = process.env, cwd = process.cwd()) {
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, stdio: ["ignore","pipe","pipe"] });
  const scope = determineScope({event:env.GITHUB_EVENT_NAME,base:env.BASE_SHA,head:env.GITHUB_SHA},git);
  appendFileSync(env.GITHUB_OUTPUT, "scope="+scope+"\n");
  console.log("Website CI scope: "+scope);
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
