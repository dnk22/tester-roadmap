# Engineering — Development Workflow v1.10

Effective after WEB-02 merge. This is the current Git/CI/delivery policy and supersedes historical WEB-01/02 branch instructions. It does not alter approved curriculum or decide the backend provider.

## 1. Roles and authority

- Product Owner (PO): approve scope, architecture/business decisions, acceptance and production release.
- ChatGPT: solution architecture, Master Specification, milestone planning and review.
- Mít: primary developer; carry out approved milestones sequentially, run checks, create PRs, and report actual results.
- Codex: support only when needed.

Mít may choose in-scope component structure, utilities, reuse, minor styling, defect fixes and test implementation without repeated prompts. Ask PO before changing approved architecture, adding dependencies or services, modifying business rules or database/API contracts outside spec, security/privacy, costs, major UX or scope. Describe the issue, options, trade-offs and recommendation; do not implement a disputed decision before approval. Continue independent approved work if possible. No new feature implementation until its applicable specification is approved. Official lesson authoring starts only after WEB-03/04/05/06 Web Core acceptance, then explicitly approved incremental slices (Newbie/N01 first). Independent approved engine checkpoints may execute while other engine specs are discussed. See CONTENT-ARCH section 4A.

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

PO decision 2026-12-12: main contains the released production revision; dev contains the next integrated product revision and is intended for end-user-equivalent acceptance. Do not fork product behavior by branch, origin or environment. The same revision uses the same architecture, UI and business rules everywhere; only operational settings and isolated backend/data/credentials may differ. Pre-release disposable legacy data need not be migrated or supported; do not add speculative backward compatibility. Real user data or externally consumed contracts require explicit review before destructive or breaking changes. Applied database migrations remain immutable. This policy does not authorize releases or hosted destructive actions.

Milestone names above are examples, not new scope approvals. Keep main and dev long-lived. No force-push or unrelated changes on shared branches. Preserve other agents' work.

## 3. Implementation loop

1. Fetch remote branches, inspect open PRs and latest spec, start from up-to-date dev. For local CLI: git fetch origin; git switch dev; git pull --ff-only origin dev; git switch -c feat/<milestone>-<scope>.
2. Implement coherent commits using Conventional Commits, shared UI and existing tests. Keep the branch scoped to its approved milestone.
3. Run the required checks and applicable browser smoke. Push and open a PR targeting dev, not main.
4. Include purpose, scope, decision log, exact test commands/results, limitations, commit SHA and Preview URL if available. No screenshot requirement. Perform developer self-review of scope, diff, architecture compliance and code quality; independent detailed review is deferred for approved Web Core work under the standing delegation below.
5. PO standing delegation (2026-12-13 ICT): Mít may create and merge its own scoped PRs into dev for explicitly APPROVED Web Core checkpoints (WEB-03/04/05/06) without waiting for separate PO merge confirmation or independent per-PR architect review, provided mandatory applicable CI/checks pass on the exact current candidate, developer self-review confirms scope/contracts and no unresolved blocking defect/conflict, dependencies are integrated and repository protections are satisfied. Reconcile merge and post-merge integration evidence, then proceed to the next eligible approved checkpoint. Detailed independent architecture/code/security/regression review is consolidated after Web Core implementation, before WEB-06.5 final acceptance. Do not bypass required GitHub checks/review protections. If required check, permission or material scope/security/data issue blocks merge, record blocker and escalate. This delegation is dev-only, not new task approval, hosted migration/cleanup/cutover authority, acceptance or main/PROD release approval.
6. Continue the next approved milestone from latest dev after dependencies are integrated. Record a short milestone report. Escalate blockers without inventing test or deployment evidence.

For ordinary feature PRs, squash or merge according to repository settings and review agreement. For dev-to-main releases and main-to-dev synchronization, prefer a merge commit to preserve ancestry; do not repeatedly squash long-lived branches.

## 4. CI and validation

Follow [CA-08 Content Validation & Acceptance](../sources/specifications/content-architecture/validation-acceptance.md): risk-based regression in addition to mandatory CI, five quality gates, record actual evidence and N/A reasons, no waiver for blocking defects. PASS WITH CONDITIONS only for explicitly accepted noncritical residual issues. First slice Newbie/N01 selected; implementation plan pending approval.

Website CI runs on pull requests targeting dev/main, pushes to both branches, and manual dispatch. No path filters so the validate check is produced even for documentation-only PRs. Cancel obsolete runs for the same event/ref; unrelated branches and PRs do not cancel each other. Existing pinned action revisions, Node and pnpm remain unchanged. Read-only workflow permissions; no backend credentials needed for the current static build.

Required automated steps in website/:

- pnpm install --frozen-lockfile
- pnpm check
- pnpm format:check
- pnpm validate:content
- pnpm test
- pnpm build

Use the existing Playwright smoke (pnpm preview plus pnpm smoke, with Chromium installed) on affected milestones and before release. Report any tests not run. Full automated browser/security/integration gates can be defined in the future Master Specification, not silently added now. Do not weaken tests to pass CI.

Recommended branch rules: require PR and successful Website CI / validate, disallow force-push and deletion of main/dev, require PO release approval. Repository settings enforcement depends on GitHub plan/permissions; the written policy applies even when rules are unavailable. This document does not claim rulesets have been enabled.

## 5. Vercel deployment

One existing tester-lab project: Astro, root website, Node 24.x, pinned pnpm, frozen install, pnpm build, dist. Production Branch main; automatic Git builds for dev and main, feature previews optional subject to approved settings. INT-07 target for Web Core/content releases: DEV automatic deployment, main production-target staged build and explicit controlled public-domain promotion of exact candidate. Verify provider plan/settings, staging protection, target env and traffic/cutover feasibility before implementation; this design does not claim settings changed or authorize deployment. Main production URL and dev branch alias must be verified from real deployment evidence, never guessed. A successful GitHub CI run alone does not prove Vercel deployment success. Preview must not be indexed or contain real sensitive data; verify deployment protection or noindex before public sharing. Do not rely on noindex for security. Do not promote preview to production outside release approval.

Keep Preview and Production environment variables separate when backend is approved. Never point dev or practice sandbox at production user data. Browser storage is origin-scoped; DEV and PROD account data must use separate backend projects. Normal product behavior must not depend on the deployment host or branch. Keep production credentials and release authority separate.

## 6. Release and synchronization

Follow [CA-07 Content Publication Pipeline](../sources/specifications/content-architecture/content-publication.md) for approved content releases: generated manifest, derived registry, validated Question Bank import/coverage, explicit coordinated release and compatibility verification. Ordinary build/CI must not mutate hosted DEV or PROD. ENG-04 INT-07 v0.6 (CP01–30) defines bank revision, authorized dry-run/transactional apply, coverage, locking, controlled activation and promotion; actual cutover/recovery plan reviewed per release. Vercel/Supabase cutover is not atomic; exact candidate ordering/activation and recovery plan must be reviewed before release. No user data transfer or routine destructive DB rollback.

Module-sized release cadence is the target, not automatic deployment. A slice must include all required shared capabilities, validated content/assessments/practices where relevant, persistence, publication/manifest coordination and environment readiness; only accepted scope may reach main. Do not publish unfinished modules or require completion of unrelated future engines. See [CONTENT-ARCH](../sources/specifications/content-architecture.md).

- PO reviews dev preview, approves release scope, then opens/authorizes a PR from dev to main. Inspect the full diff and dependencies, not only the latest commit. All included work must be release-ready; do not merge the entire dev branch if it contains unfinished functionality.
- Future lessons use validated draft/published status. Draft data must not become a published route, navigation item or searchable content. Releasing a subset of dev requires an explicitly reviewed release branch from main with all dependencies; do not blindly cherry-pick incomplete changes.
- Merge main only with explicit PO approval after CI/review and release checks. For INT-07 target, stage exact production-target build, coordinate DB activation and explicitly promote under approved release plan; main SHA alone is not evidence of public deployment. Verify Production deployment and representative routes. Keep rollback compatible with any future database changes; migration ordering and rollback policy are defined in the BE specification.
- Sync main back into dev after production releases, approved hotfixes, or generated PDF commits on main. Merge main into dev using a scoped sync PR if there is a diff; do not overwrite integration work. Resolve conflicts with PO when a scope decision is necessary.
- Existing root PDF export workflows remain main-only and independent from Website CI. Their authorized generated-document commits are not a precedent for direct feature pushes to main. Do not regenerate or overwrite historical specifications outside their scope.

## 7. Handoff and next work

Web Core planning comes next. Future Master Specification will define approved backend, authentication, learning, review, practice, analytics, i18n and testing milestones, dependencies and acceptance criteria. Mít executes only approved scope. Latest PO decision 2026-12-12 restores Web Core First: accept three engines and integrated Web Core with fixtures, then deliver official Newbie/Foundation in accepted module slices. Earlier simultaneous platform/content gate superseded. Other domain detail deferred. Release authorization remains separate. This workflow introduces no application or dependency changes.

## 8. Scheduled execution and status management

Mít's existing 30-minute scheduled check uses [Implementation Status](implementation-status.md) as the execution queue and follows [Scheduled Execution Protocol](prompts/mit-scheduled-execution.md). The architect records explicit PO-approved task IDs, spec revisions, dependencies and acceptance criteria on dev. Mít updates only execution state/evidence for those tasks, not approval or scope. Status-only transitions may be committed directly to dev using a normal fast-forward/expected-head check; never mix code or spec changes into those commits. Update only on a real state transition or meaningful checkpoint; unchanged polls do not produce writes. Inspect active branches and PRs as durable evidence, including after interruption or squash merge. No overlapping work for one ID; if a claim conflicts, re-fetch and reconcile rather than force-push. Completed tasks stay completed even when documentation is edited. New work on completed milestones requires an independently approved follow-up ID. Standing dev merge delegation in section 3 applies only to approved Web Core work; other tasks retain existing merge authority rules. Task approval is not production-release, hosted mutation or final acceptance authority.

## Review findings and corrective checkpoints (PO 2026-12-13 ICT)
Maintain [Review Findings Register](review-findings.md) as durable audit evidence. Record exact reviewed revision and source location/test, severity/classification, reproduction or static reasoning and verification limits, disposition, owner/target checkpoint, dependency gate, and closure tests. Fix material defects or next-stage contract risks before dependent work with a separately approved bounded task; defer other issues only to a named checkpoint, never to an unspecified later review. Keep integrated original checkpoints unchanged. Review register during each bounded admission, PR verification and final acceptance. Mít may update actual evidence/status for assigned approved work only (same narrow metadata rules as execution status); no self-admission, disposition changes, invented tests or mandatory-gate waivers. Standing dev merge delegation remains in force for approved corrections within WEB-03–06. F03/F04 gate WEB-06.1 via WEB-05.4-FIX; F01/F02 belong to WEB-05.5; F05 belongs to WEB-05.8 and final WEB-06.5 verification. A merged PR alone does not close findings; verify exact integrated code and acceptance evidence. Keep the original 28-checkpoint roadmap metric separate from additional corrective work.

## WC-INT-01 — PO-approved integration group exception (2026-12-13 ICT)

[AUD-06 approved v1.1](https://github.com/dnk22/tester-roadmap/blob/0f9551783cd574d7a6cd1de7e46746ca7e3e0b81/engineering/audits/aud-06-integration-branch-execution-strategy.md) governs only WC-INT-01. After WEB-06.1/.2 and WEB-04.2 INTEGRATED and F06 CLOSED, reconcile exact implemented dependencies and wire inventory. One active group claim and one active member, branch feat/web-core-integration, one draft PR to dev. Only explicitly admitted same-group members may use PREPARED predecessor evidence instead of INTEGRATED; PREPARED means bounded source and focused tests verified on recorded SHA, not merged. Record scope/commit/tests/self-review/remaining cross-member gates; continue ordered members without separate approvals. Resume and reconcile same branch/PR on every poll, no overlapping work or force-push. Intermediate incomplete draft CI never waives final exact-candidate Website and Database CI, full replay/upgrade, security, browser integration and consumer scan. No partial breaking merge. Preserve all immutable migrations and meaningful legacy test coverage. Stop at READY_FOR_CUTOVER (IN_REVIEW or BLOCKED) for one explicit PO authorization of exact Hosted DEV migration/data disposition/protection/merge plan; no hosted mutation or breaking merge before that authorization. Then delegated self-merge only with all gates and actual repository protections satisfied. Mark group and all members INTEGRATED together only after verified merge, postmerge CI and actual compatible DEV deployment. Full fixture journeys use exact candidate local disposable Supabase/browser stack; actual normal Hosted DEV smoke and fixture exclusion mandatory. No separate hosted acceptance environment or fixture seed authorized. Record local/hosted evidence distinctly. This supersedes conflicting older group/fixture wording; ordinary independent task rules, Stage E separate admission, final architect and PO acceptance, ABUSE-01 deferral and no main/PROD authority unchanged. The authoritative queue on origin/dev determines eligibility; no new schedule.

## PO decision — Stage E local-first acceptance; hosted preflight deferred (2026-12-13 ICT)

PO explicitly accepts the completed WC-INT-01-FIX technical review at 21d665f1f90bb4c86b064807ef9a70a3c2acfc03 as PASS for local corrective scope and directs the next stage without waiting for the four proposed PF-01–04 operational checks. PF-01 direct PostgreSQL, PF-02 CLI/operator/maintenance, PF-03 Vercel capacity/deploy, PF-04 live cutover candidate/protections are DEFERRED to actual Hosted DEV cutover/release readiness (not executed or verified PASS); no separate preflight checkpoint is required to start local acceptance. F23/F25 remain open/deferred for hosted readiness, not local admission blockers. Local exact-candidate checks and source reconciliation still mandatory. No hosted mutation, breaking merge, Vercel retry, new cost, main/PROD or final hosted acceptance authorized.

Narrow exception to earlier Stage E dependency/order and FIX handoff wording: Mít resumes the existing group branch feat/web-core-integration and Draft PR #23 only; one active local acceptance member at a time, no new PR/branch or overlapping worker. All eleven source members plus WC-INT-01-FIX are PREPARED, parent remains BLOCKED for hosted cutover. Admit local portions of WEB-03.7 -> WEB-04.8 -> WEB-05.8 -> WEB-06.5 sequentially using same-group PREPARED dependencies, not INTEGRATED. Claim each on origin/dev, reconcile head, execute existing immutable AUD-07 AC01–AC17 local scope, record exact source/relevant fingerprints, actual tests and limitations. Use real disposable Supabase/Auth/PostgREST and Chromium plus normal artifact, Website/Database CI, security and F05 reproducible runner; no hosted fixture or mock-only substitute. Reuse verified exact relevant evidence, rerun missing/affected tests and final exact CI. In-scope acceptance changes only on same draft; material new defects require separately approved correction. Mark each standalone local portion PREPARED only after evidence; never INTEGRATED before actual merge/hosted gates. WEB-06.5 local evidence handoff IN_REVIEW for independent architect review and PO local technical acceptance; no self-acceptance. No duplicate work or repeated quota attempts. Stop after local handoff, preserve actual hosted checks as pending. Before actual hosted cutover, reconfirm PF-01–04 and all original compatibility/security/operator/traffic/repository/deployment gates on final candidate; obtain separate explicit PO cutover approval, actual compatible normal DEV smoke and postmerge CI. Then reconcile integration and final acceptance with actual evidence. No official content authoring or ABUSE-01 admission inferred. This limited amendment supersedes conflicting earlier scheduling text only; original approved specifications and historical evidence remain intact.
