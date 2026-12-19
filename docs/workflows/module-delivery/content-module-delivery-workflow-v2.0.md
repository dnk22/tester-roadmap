# Content Module Delivery Workflow v2.0 — One module, one PR

<!-- docs-graph -->
```json
{
  "id": "MODULE-DELIVERY",
  "kind": "workflow",
  "authority": [
    "DEV-WORKFLOW",
    "MA-PROTOCOL"
  ],
  "related": [
    "CP-INDEX",
    "QP-INDEX",
    "PP-INDEX"
  ],
  "requires": [
    "EXECUTION-GRAPH"
  ]
}
```
<!-- /docs-graph -->

PO approved 2026-12-17 ICT; effective from N02 and future explicitly admitted modules. Supersedes v1.0/v1.1 separate Lesson/Quiz/Practice tasks, branches and PRs for new module development only. Preserve N01 history, accepted content, existing technical/business/security/quality/publication rules and separately approved corrections. This is standing governance, not automatic admission of future modules.

## 1. Module admission and Practice autonomy

PO/Architect approve the module skeleton: goal, ordered lessons, core knowledge and intended outcomes, depth/boundaries, actual prerequisites and any explicit special requirements. Tester-first for Newbie: no full-stack or infrastructure curriculum. No need for PO to predesign detailed instruction, assessment blueprint or Practice. Architect records one <MODULE>-DEVELOPMENT parent in Implementation Status, pinned approved blueprint and policy, and the existing separate DEV publication operational checkpoint when authorized. CP/QP/PP are internal workstreams, not separate parent claims. No mandatory separate user approval for ordinary internal handoffs.

PP-01 is required as an analysis within an admitted module even if no Practice is suggested. Based on verified CP knowledge and learner needs, PP independently proposes and selects none, one or several practices, inline interaction, external activity or standalone exercise; identify target skill and observable outcome, rationale, related lessons, feasibility and assessment approach. Mít reviews the blueprint internally, then PP designs and implements appropriate activities within current admitted module and existing architecture. No per-exercise PO approval for ordinary in-scope decisions. Explicit PO requirements bind; illustrative ideas are nonbinding starting points, not count quotas or mandatory formats. Explain the decision even if no standalone exercise; do not create artificial practice. Material scope/knowledge/business/architecture changes, new dependency, engine or shared component requiring separate approval remain subject to current gap protocol. No new backend/schema/hosted authority. Final content remains subject to PO review and merge.

## 2. One delivery unit

One module development task, one deterministic branch (e.g. content/n02), one PR to dev by default. Mít sole parent owner/remote writer. Draft PR may be opened early; maintain compact CP/QP/PP checkpoints and coherent commits, pinned verified shared knowledge, stable identities and one writer per resource. MA v1.3 permits independent internal assignments/worktrees; no separate child PRs or parent claims, no overlapping writes. CP provides verified knowledge and actual stable lesson candidate; QP and PP may prepare independently from that handoff without waiting for Lesson merge, and neither depends on the other unless actual contract requires it. Return knowledge gaps to CP and assess downstream impact on semantic changes using [GE-02](../development/execution-graph.md) and [LE-01](../development/verification-loop.md). Preserve valid checkpoints; no new workflow admission, required artifact or forced serial start order. No fabricated fixtures to conceal missing contracts. Review each stream independently on actual candidate, then integrated QA and final non-author review on exact combined candidate. No need to wait for per-stream PO acceptance before other in-scope work. Record actual limits, tests and model/delegation; no mandatory per-agent files.

Only split out separately approved shared engine/architecture/database/component change with broad impact or a genuine independently reviewable blocking dependency; explain why, preserve existing parent, no routine split by workflow. Ordinary new module-specific Practice implementation remains in module PR when within current contracts. Separate PR exception is not permission to add new scope. If already claimed under prior delivery, reconcile actual branches/PRs/checkpoints at safe handoff, preserve validated work, avoid duplicate claims and do not close/delete/force-push existing work merely to adopt policy. For unclaimed N02 the new parent supersedes old three admissions.

## 3. Acceptance and publication

Module PR includes overview, lessons, summaries, bank and assessments, selected practice deliverables or reason for none, compact evidence for CP/QP/PP, exact candidate checks and integrated learner journey. Preserve independent educational/technical QA, final non-author review, actual applicable Website/Database CI, regression/security/coverage and branch protections; targeted visual/functional acceptance for new/changed behavior. PO reviews and explicitly approves merge; no self-merge for module authoring. Internal stream complete does not mean source INTEGRATED. Mark module INTEGRATED only after verified merge and applicable checks.

DEV publication remains separate operational gate after reviewed integrated source, with existing draft isolation and compatible registry/bank/deployment safeguards. Reuse actual approved planner, guarded dry-run/apply/verify, identity/version/coverage/lock/traffic checks. No new importer, raw writes or bypass. If source activation changes are required by current publication contracts, use the minimal separately reviewed publication PR as operational exception; if no source change needed, do not create an empty PR. One PR means one ordinary module development PR, not a waiver of necessary publication safety. No automatic publication pipeline activation or extra merge authority; existing operator and PO approval rules apply. Verify actual DEV outcomes, distinguish source merge from hosted acceptance. No main/PROD release without separate approval.

Feature First, 30-minute intake and QA-PATROL/CD policies unchanged. No new scheduler, extra role pool or compulsory per-module external tooling.

## 3.1 Module Preview & Handoff (MP) — PO amendment 2026-12-18 ICT

Effective for N03-DEVELOPMENT and all subsequently admitted module-development tasks, including their pre-merge refinements. This explicitly supplements only the visual evidence handoff/acceptance dimension of previously pinned Module Delivery v2.0 approvals; do not reopen integrated N01/N02 or change curriculum, ownership, publication authority or existing QA gates. Mít is accountable for compiling the actual CP/QP/PP preview evidence before transitioning the parent to IN_REVIEW.

- **MP-01 — Capture:** From the actual reviewed candidate using an authorized local authoring/preview environment, provide full-page desktop and mobile screenshots of the Module Overview and every new/changed lesson, representative Dark Mode and relevant components, a representative quiz taking/result/review journey, and main states of selected Practice/inline interactions where applicable. Include links to the actual lesson Summary PDFs or the generated PDF files. Use synthetic, isolated data for unpublished quizzes; explain genuinely inapplicable items, unavailable states or limitations. These are preview evidence, not a substitute for existing browser, viewport, locale, accessibility, independent review, exact CI or publication checks. No compulsory screenshot of every test combination, new external service, hosted write or deployment.
- **MP-02 — Task attachment:** Attach one organized Preview Pack (e.g., ZIP or accessible artifact link) in the existing parent Task Record's verification evidence, with candidate SHA, capture routes/viewport/theme/locale/state and coverage/limitations (a compact manifest is sufficient). Ensure PO can open/download it throughout review; record actual links, not local-only paths or future promises. No duplicate PR attachment, separate preview task, or mandatory chat delivery. Do not commit screenshot binaries into the repository or public build. Preserve draft isolation and access controls; no public disclosure of unpublished question answers, secrets, real user data or access tokens. Choose an authorized review-accessible storage method; if none is available, report the blocker rather than publishing protected material.
- **MP-03 — Review gate:** A missing/inaccessible required pack or missing mandatory browser evidence leaves visual handoff pending; do not claim IN_REVIEW-ready or substitute screenshots from unrelated revisions. On refinement, recapture changed pages/states from the new candidate and document any verified unchanged evidence reuse by revision and product-tree comparison. Keep the evidence link and exact candidate references in the task record through PO review, then retain the pinned record with terminal evidence under ES-R10. No new state, CI job or automatic merge authority.

## 4. Retained DEV-first acceptance and operator policy

The current standing publication/acceptance method consolidates the applicable subsequent-module clauses of v1.1: review actual lesson MDX, bank JSON (stems/options/answers/explanations/references) and selected Practice source; independent QA/review and applicable exact CI remain mandatory. After accepted and integrated source, an explicitly approved module publication task permits Mít to coordinate DEV publication/import under its existing recorded scope without another routine transport approval or blanket repeated manual UI acceptance of unchanged engines. New/materially changed components, question types, simulators, practice engines and behavior require targeted visual/functional acceptance. No blanket waiver of automated technical tests, actual deployment compatibility, independent verification or PO acceptance.

Use [CA-07 publication](../../publication/content-publication.md), [DEV synchronization](../../publication/dev-content-publication-automation.md), [question bank import runbook](../../publication/question-bank-import.md) and the approved task's actual operator/target constraints. Verify target, role, compatible registry/FE, baseline and plan fingerprints, traffic/writer safeguards, scope/coverage, actual read-only dry-run, transactional apply, idempotency, versioning, explicit archive, post-apply snapshot and representative real runtime outcomes. Git is the authoring source; Supabase is the runtime source. Never bypass target guards, use direct inserts, infer archive from omission, reset learner data, regrade historical attempts or claim unexecuted evidence. Ambiguous outcome requires state inspection, not blind retry. No routine local Docker requirement, extra scheduler, main/PROD or automatic pipeline activation.

N01's exceptional already-approved scope, historical operator delegation, acceptance order and exact evidence remain task-specific, not a standing grant for N02+. For N01-DEV-IMPORT reconciliation only see the [preserved v1.1 decision](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/sources/specifications/content-module-delivery-workflow-v1.1.md) and [N01 operator decision](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/sources/specifications/n01-content-delivery-v1.1.md); retain the original immutable approval blobs and current queue record. No new operational permission, admission or merge grant is created by documentation consolidation. The [original v1.0](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/sources/specifications/content-module-delivery-workflow.md) is historical, not a separate current workflow.


## 4.1 Automatic DEV publication — PO amendment (2026-12-18 ICT)

The PO's merge of a reviewed **Published** module PR into dev grants the bounded routine DEV import authorization under [DEV synchronization v1.2](../../publication/dev-content-publication-automation.md#po-amendment--v12-coordinated-automatic-dev-publication-after-merge-2026-12-18-ict). The dedicated protected workflow executes exact CI/deployment verification, dry-run, scope/fingerprint-bound apply and persisted-state verification; Mít verifies actual hosted learner outcomes and reconciles the publication record. Source acceptance/closure remains distinct from verified hosted publication. No additional per-module manual import confirmation is required for a compatible ordinary approved delta; unexpected scope, drift, failure or ambiguous target state stops and is escalated. No change to CP/QP/PP, independent review, PROD or migration authority. Activate only after the separate engineering PR is reviewed and the protected DEV configuration verified.
