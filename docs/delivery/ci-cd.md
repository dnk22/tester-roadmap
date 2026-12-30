# CI/CD and validation

<!-- docs-graph -->
```json
{
  "id": "DELIVERY-CI",
  "kind": "standard"
}
```
<!-- /docs-graph -->


Follow [CA-08 Content Validation & Acceptance](../engineering/modules/content/validation-acceptance.md): risk-based regression in addition to mandatory CI, five quality gates, record actual evidence and N/A reasons, no waiver for blocking defects. PASS WITH CONDITIONS only for explicitly accepted noncritical residual issues. Use the exact current task and applicable integrated contracts.

Website CI runs on pull requests targeting dev/main, pushes to both branches, and manual dispatch. No path filters so the validate check is produced even for documentation-only PRs. Cancel obsolete runs for the same event/ref; unrelated branches and PRs do not cancel each other. Existing pinned action revisions, Node and pnpm remain unchanged. Read-only workflow permissions; no backend credentials needed for the current static build. Under MP-02, Website CI retains exact-candidate Draft as well as Published lesson screenshots, interaction captures, PDFs and their manifest in the existing lesson-quality artifact, even when independent receipts are pending. The isolated Draft build is never uploaded or deployed; normal build visibility checks and all acceptance gates remain binding.

Baseline full Website CI commands in `website/` (see the [workflow](../../.github/workflows/website-ci.yml) for the complete sequence):

- pnpm install --frozen-lockfile
- pnpm check
- pnpm format:check
- pnpm validate:content
- pnpm test
- pnpm build

Use the existing Playwright smoke (pnpm preview plus pnpm smoke, with Chromium installed) on affected milestones and before release. Report any tests not run. Preserve all applicable approved browser/security/integration gates, including Database CI, PDF/content and artifact checks when required. The baseline command list is not an exhaustive substitute for actual CI or task acceptance. Do not weaken tests to pass CI.

Recommended branch rules: require PR and successful Website CI / validate, disallow force-push and deletion of main/dev, require PO release approval. Repository settings enforcement depends on GitHub plan/permissions; the written policy applies even when rules are unavailable. This document does not claim rulesets have been enabled.


## Performance implementation

The scope job verifies one exact event candidate and runs the unchanged docs/harness checks. Five independent product lanes execute the existing full command inventory in parallel: static validation, normal site/browser and quiz, content visibility/PDF fixtures, isolated Lesson Quality fixture, and exact candidate quality. `Website CI / validate` fails closed on missing/non-success job results, mismatched candidate or missing/unexpected product step outcomes; preserve the existing marker names and artifact names. Unselected lanes are skipped at job level, without allocating runners; validate requires success for selected jobs and an explicit skip with no outputs for unselected jobs. Historical successful no-op jobs remain readable as historical evidence. No test is removed. Preserve independent normal builds and all distinct fixture/Draft builds until a measured exact-candidate artifact transfer improves the critical path. pnpm store cache is enabled only in credential-free dependency jobs; frozen install remains mandatory. Browser binary cache and build sharing remain measurement-dependent; no protected publication cache, history reduction for historical tests or publication protocol changes. Compare equivalent full runs (cold/warm cache, critical path and aggregate runner time) before claiming speed improvement.

## Existing workflow responsibilities

Website CI: exact candidate validate; Database CI: disposable migration/contract/real-stack browser. Content Publication DEV, Guarded DEV database migration, Publication CI Catch-up and Automatic Task Closure remain separate narrow workflows. No hosted credentials in ordinary CI. [Task lifecycle](../governance/execution-state.md) owns ATC authority and evidence.

## Change-scoped CI

Determine changed-path impact from actual trusted Git base/head. Unknown, ambiguous, empty or missing history runs full applicable checks. Scope is an exact allowlist in [ci-scope.mjs](../../scripts/docs/ci-scope.mjs), not a heuristic based on PR title or agent assertions:

| Website scope | Actual jobs (including scope and validate) | Trigger |
|---|---|---|
| docs | 2 | Known governance/curriculum/execution Markdown and enumerated docs resolver/receipt scripts and tests |
| editorial | 3 | Only enumerated editorial linter entrypoints/tests, plus docs |
| quality | 5 | Only enumerated non-runtime lesson-quality tools/tests, editorial and docs; retain static, isolated regression fixture and exact candidate quality/artifacts |
| full | 7 | Product, lesson/summary, Bank, runtime, dependencies, database, shared scripts, workflows, unknown or mixed impact; manual dispatch; explicit publication catch-up |

The editorial scope installs locked dependencies, checks formatting and runs editorial lint plus both unit and real-parser integration tests, not browser builds. Quality scope retains the complete Website Regression and both Lesson Quality lanes. No new required check name: validate verifies the exact candidate and selected/unselected outcomes and emits a distinct evidence marker for each scope. Docs/editorial/quality evidence is NEVER full product or publication evidence. Existing content/quiz/practice and release/migration gates stay full because the protected publication and integration workflows consume exact full evidence; do not split these by folder alone.

Database CI retains all existing runtime, publication, migration and workflow triggers, excluding only the explicit enumerated non-runtime lesson-quality/editorial files and matching tests. The negated paths mirror the shared classifier; a test checks this invariant. Other website files or new/unknown validation paths still trigger it. Mixed changes to runtime or workflows still run full Database CI. No change to database tests, schema, protected workflow authorization, deployment rules or apply logic. A metadata-only publication catch-up can request full CI through the existing mechanism; scoped push evidence is missing for publication purposes, never a PASS. Automatic Task Closure uses the deterministic merged-path scope and accepts stronger full evidence, or exact matching scoped evidence only, with the opted-in applicable CI set. Measure equivalent runner minutes and critical path after the next representative PR; job counts are static predictions, not measured billing.

## Disposable Database CI runner


Requirements: local Docker Engine, pinned repository Node, Python 3, Perl `prove`, Bash and GNU `sha256sum`. Run from the repository root:

```bash
bash supabase/ci/run-database-ci.sh
```

The script creates a fresh unlinked project directory, a unique project/container ID and a runner-assigned database port instead of 54322. Supabase CLI 3.6.0 provisions the local Postgres 17 provider fixture without application migrations; Auth's database objects still come from the provider fixture. The script verifies the migration login and applicable managed-role restrictions, copies exact SQL files, applies them with `migration up --local` as the ordinary `postgres` login, and compares the ledger to the sorted input files. The manifest pins the eleven already-applied BE-02 files from `4248186` without excluding future approved migrations from replay.

Perl `prove` executes the original SQL files with `psql` over the named container's Unix socket as the existing disposable `supabase_admin` login. Individual tests switch to the original application/client roles as written and roll back. No elevated execution of application migrations and no extra role membership or ACL are added for tests. The job requires the original 9 files / 96 assertions at minimum, compares role/ACL/RLS checks before and after, then runs local Database Advisors at the existing ERROR failure threshold (also logs INFO/WARN). The exit handler stops and removes the named project only, including on test failures. No linked project, hosted connection string or hosted credentials are needed.

This job validates database regressions, not a new live Hosted DEV integration. It does not activate stable DEV, change migrations, or modify website runtime behavior.
