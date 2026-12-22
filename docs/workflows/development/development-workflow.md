# Engineering — Development Workflow v1.10

<!-- docs-graph -->
```json
{
  "id": "DEV-WORKFLOW",
  "kind": "workflow",
  "requires": [
    "VERIFICATION-LOOP"
  ]
}
```
<!-- /docs-graph -->

Current canonical Git, CI, review, merge and release policy. HE-02 consolidates existing PO decisions; no change to task scope, authority or mandatory gates. Resolve current state from Implementation Status, not this workflow.

## 1. Roles and authority

- Product Owner (PO): approve scope, architecture/business decisions, acceptance and production release.
- ChatGPT: solution architecture, Master Specification, milestone planning and review.
- Mít: Lead Orchestrator, accountable owner and remote writer for assigned parent work. Follow [Agent Roles](../../agents/agent-roles.md) and [MA](../../agents/multi-agent-execution-protocol.md) for permissions and delegation.
- Codex: separate bounded support only when directly authorized by PO.

Mít may coordinate and assign in-scope component structure, utilities, reuse, minor styling, defect fixes and test implementation to qualified children without repeated prompts; Mít must not perform that work or substantive review. Ask PO before changing approved architecture, adding dependencies or services, modifying business rules or database/API contracts outside spec, security/privacy, costs, major UX or scope. Describe the issue, options, trade-offs and recommendation; do not implement a disputed decision before approval. Continue independent approved work if possible. No new feature implementation until its applicable specification is approved. Official content follows [Module Delivery](../module-delivery/content-module-delivery-workflow-v2.0.md), the approved module revision and integrated dependencies; no admission inferred from design agreement.

## 2. Branch model

| Branch | Base | Target | Purpose |
| --- | --- | --- | --- |
| main | — | — | Production, accepted releases |
| dev | main after WEB-02 | main via release PR | Integration, stable preview |
| feat/be-01-foundation | dev | dev | Example backend milestone |
| feat/web-03-learning | dev | dev | Example web milestone |
| fix/<scope> | dev | dev | Scoped defects |
| content/<domain>-<module> | dev | dev | Explicitly approved incremental curriculum slice |
| hotfix/<scope> | main | main, then sync to dev | Explicitly authorized production fix |

Environment parity and pre-release compatibility are defined in [Coding Conventions](../../engineering/standards/coding-standards.md) and approved data contracts. These rules grant no release or hosted mutation authority.

Milestone names above are examples, not new scope approvals. Keep main and dev long-lived. No force-push or unrelated changes on shared branches. Preserve other agents' work.

## 3. Implementation loop

1. Fetch remote branches, inspect open PRs and latest spec, start from up-to-date dev. For local CLI: git fetch origin; git switch dev; git pull --ff-only origin dev; git switch -c feat/<milestone>-<scope>.
2. Implement coherent commits using Conventional Commits, shared UI and existing tests. Keep the branch scoped to its approved milestone.
3. Run the required checks and applicable browser smoke. Push and open a PR targeting dev, not main.
4. Include purpose, scope, decision log, exact test commands/results, limitations, commit SHA and Preview URL if available. No blanket screenshot requirement; follow mandatory actual browser and screenshot gates in applicable approved UI/content standards. Assigned producer children perform developer self-review of scope, diff, architecture compliance and code quality; independent child AR-08 reviews the exact candidate under MA-01. Separate Architect review may be deferred for approved Web Core work under the standing delegation below.
5. PO standing delegation (2026-12-13 ICT): Mít may create and merge its own scoped PRs into dev for explicitly APPROVED Web Core checkpoints (WEB-03/04/05/06) without waiting for separate PO merge confirmation or independent per-PR architect review, provided mandatory applicable CI/checks pass on the exact current candidate, assigned developer child self-review and independent final child AR-08 review confirm scope/contracts and no unresolved blocking defect/conflict, dependencies are integrated and repository protections are satisfied. Reconcile merge and post-merge integration evidence, then proceed to the next eligible approved checkpoint. Detailed independent architecture/code/security/regression review is consolidated after Web Core implementation, before WEB-06.5 final acceptance. Do not bypass required GitHub checks/review protections. If required check, permission or material scope/security/data issue blocks merge, record blocker and escalate. This delegation is dev-only, not new task approval, hosted migration/cleanup/cutover authority, acceptance or main/PROD release approval.
6. Before IN_REVIEW-ready or non-PR completion, require the [Execution Report gate](../../agents/multi-agent-execution-protocol.md#execution-report-gate) and independent audit PASS; retain the report and receipt with existing task evidence. Continue the next approved milestone from latest dev after dependencies are integrated. Record a short milestone report. Escalate blockers without inventing test or deployment evidence.

For ordinary feature PRs, squash or merge according to repository settings and review agreement. For dev-to-main releases and main-to-dev synchronization, prefer a merge commit to preserve ancestry; do not repeatedly squash long-lived branches.

## 4. CI and validation

Follow [CA-08 Content Validation & Acceptance](../../engineering/modules/content/validation-acceptance.md): risk-based regression in addition to mandatory CI, five quality gates, record actual evidence and N/A reasons, no waiver for blocking defects. PASS WITH CONDITIONS only for explicitly accepted noncritical residual issues. Use the exact current task and applicable integrated contracts.

Website CI runs on pull requests targeting dev/main, pushes to both branches, and manual dispatch. No path filters so the validate check is produced even for documentation-only PRs. Cancel obsolete runs for the same event/ref; unrelated branches and PRs do not cancel each other. Existing pinned action revisions, Node and pnpm remain unchanged. Read-only workflow permissions; no backend credentials needed for the current static build.

Required automated steps in website/:

- pnpm install --frozen-lockfile
- pnpm check
- pnpm format:check
- pnpm validate:content
- pnpm test
- pnpm build

Use the existing Playwright smoke (pnpm preview plus pnpm smoke, with Chromium installed) on affected milestones and before release. Report any tests not run. Preserve all applicable approved browser/security/integration gates, including Database CI, PDF/content and artifact checks when required. The baseline command list is not an exhaustive substitute for actual CI or task acceptance. Do not weaken tests to pass CI.

Recommended branch rules: require PR and successful Website CI / validate, disallow force-push and deletion of main/dev, require PO release approval. Repository settings enforcement depends on GitHub plan/permissions; the written policy applies even when rules are unavailable. This document does not claim rulesets have been enabled.

## 5. Vercel deployment

One existing tester-lab project: Astro, root website, Node 24.x, pinned pnpm, frozen install, pnpm build, dist. Production Branch main; automatic Git builds for dev and main, feature previews optional subject to approved settings. INT-07 target for Web Core/content releases: DEV automatic deployment, main production-target staged build and explicit controlled public-domain promotion of exact candidate. Verify provider plan/settings, staging protection, target env and traffic/cutover feasibility before implementation; this design does not claim settings changed or authorize deployment. Main production URL and dev branch alias must be verified from real deployment evidence, never guessed. A successful GitHub CI run alone does not prove Vercel deployment success. Preview must not be indexed or contain real sensitive data; verify deployment protection or noindex before public sharing. Do not rely on noindex for security. Do not promote preview to production outside release approval.

Keep Preview and Production environment variables separate when backend is approved. Never point dev or practice sandbox at production user data. Browser storage is origin-scoped; DEV and PROD account data must use separate backend projects. Normal product behavior must not depend on the deployment host or branch. Keep production credentials and release authority separate.

## 6. Release and synchronization

Follow [CA-07 Content Publication Pipeline](../../publication/content-publication.md) for approved content releases: generated manifest, derived registry, validated Question Bank import/coverage, explicit coordinated release and compatibility verification. Ordinary build/CI must not mutate hosted DEV or PROD. Only the separately approved protected DEV publication/migration workflows may perform their bounded writes under [DEV sync](../../publication/dev-content-publication-automation.md) and [DEV migration](../../data/dev-database-migration-pipeline.md). ENG-04 INT-07 v0.6 (CP01–30) defines bank revision, authorized dry-run/transactional apply, coverage, locking, controlled activation and promotion; actual cutover/recovery plan reviewed per release. Vercel/Supabase cutover is not atomic; exact candidate ordering/activation and recovery plan must be reviewed before release. No user data transfer or routine destructive DB rollback.

Module-sized release cadence is the target, not automatic deployment. A slice must include all required shared capabilities, validated content/assessments/practices where relevant, persistence, publication/manifest coordination and environment readiness; only accepted scope may reach main. Do not publish unfinished modules or require completion of unrelated future engines. See [CONTENT-ARCH](../../engineering/modules/content/content-architecture.md).

- PO reviews dev preview, approves release scope, then opens/authorizes a PR from dev to main. Inspect the full diff and dependencies, not only the latest commit. All included work must be release-ready; do not merge the entire dev branch if it contains unfinished functionality.
- Future lessons use validated draft/published status. Draft data must not become a published route, navigation item or searchable content. Releasing a subset of dev requires an explicitly reviewed release branch from main with all dependencies; do not blindly cherry-pick incomplete changes.
- Merge main only with explicit PO approval after CI/review and release checks. For INT-07 target, stage exact production-target build, coordinate DB activation and explicitly promote under approved release plan; main SHA alone is not evidence of public deployment. Verify Production deployment and representative routes. Keep rollback compatible with any future database changes; migration ordering and rollback policy are defined in the BE specification.
- Sync main back into dev after production releases or approved hotfixes. Merge main into dev using a scoped sync PR if there is a diff; do not overwrite integration work. Resolve conflicts with PO when a scope decision is necessary.
- Internal architecture and implementation PDF exports are retired. Lesson Summary/PDF production follows [Lesson PDF Pipeline](../../engineering/modules/learning/lesson-pdf-pipeline.md) and the approved [Module Delivery](../module-delivery/content-module-delivery-workflow-v2.0.md)/CP handoff; no routine separate pre-approval commit when the approved delivery method permits one module PR. No internal PDF archive.

## 7. Handoff and next work

Report in Vietnamese with task/revision, exact SHA/PR, checks, limitations and next action. Continue only eligible approved work; follow [Scheduled Execution](mit-scheduled-execution.md) and [MA-05](../../agents/multi-agent-execution-protocol.md) for the execution and evidence handoff.

## 8. Scheduled execution and status management

[Scheduled Execution](mit-scheduled-execution.md) governs intake, claim, resume and state transitions in [Implementation Status](implementation-status.md). Architect records PO-approved task identity, dependencies and acceptance; Mít updates only owned execution state/evidence, except separately authorized CD admission. Metadata-only dev commits follow [ES-R01–10](tasks/README.md), including atomic related index/owned task record updates, expected-head fast-forward and no mixed product/spec changes. Task approval is not release, hosted mutation or final acceptance authority.

## Review findings and corrective checkpoints (PO 2026-12-13 ICT)
Maintain [Review Findings Register](../../qa/review-findings.md) as durable audit evidence. Record exact reviewed revision and source location/test, severity/classification, reproduction or static reasoning and verification limits, disposition, owner/target checkpoint, dependency gate, and closure tests. Fix material defects or next-stage contract risks before dependent work with a separately approved bounded task; defer other issues only to a named checkpoint, never to an unspecified later review. Keep integrated original checkpoints unchanged. Review register during each bounded admission, PR verification and final acceptance. Mít may update actual evidence/status for assigned approved work only (same narrow metadata rules as execution status); no self-admission except expressly authorized CD intake, no unauthorized disposition changes, invented tests or mandatory-gate waivers. Standing dev merge delegation remains in force for approved corrections within WEB-03–06. Task-specific historical findings and closure gates remain in their approved task records and register. A merged PR alone does not close findings; verify exact integrated code and acceptance evidence. Keep the original 28-checkpoint roadmap metric separate from additional corrective work.

## Scoped workflow authorities

- [Module Delivery](../module-delivery/content-module-delivery-workflow-v2.0.md) defines module admission, one delivery unit, independent review and PO merge; CP/QP/PP govern their specialist work. No additional merge authority is implied.
- [CD authorization](../../cd/change-authorization-standard.md) and [CD operation](../../cd/corrective-operation-standard.md) govern Feature First, CD-R26, conditional L1/L2 admission, merge and retest handoff. Apply these gates before selecting, continuing or merging CD.
- [QA-PATROL](../../qa/README.md) is separate product-quality observation, not development authority.
- [Implementation Status](implementation-status.md) and pinned task approvals govern specific exceptions, including WC-HOSTED-01 (Codex only), N01 operator/corrective authority and historic Web Core group/cutover conditions. For an applicable exception not fully reproduced in the task record, consult its exact section in the [pre-HE-02 workflow](https://github.com/dnk22/tester-roadmap/blob/f4c7343ea0cddcb9de7b6eea38d7d55c1f44828e/docs/workflows/development/development-workflow.md) and the approved revision; do not re-admit completed work, apply an old exception globally or override a later explicit scoped amendment. Unresolved authority is a blocker.

## Verification and structural checks

Apply [LE-01 Verification Loop](verification-loop.md) at meaningful implementation/review checkpoints. [HE-05 Executable Guardrails](executable-guardrails.md) adds structural tests within the existing Website CI validate job; run applicable checks and verify exact candidate. It does not replace any product, Database CI, independent review or PO acceptance gate.
