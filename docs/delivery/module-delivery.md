# Module delivery workflow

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
    "EXECUTION-GRAPH",
    "VERIFICATION-LOOP",
    "MODULE-PREVIEW"
  ]
}
```
<!-- /docs-graph -->

One admitted module is one delivery unit by default. No automatic admission of future modules.

## 1. Module admission and Practice autonomy

PO/Architect approve the module skeleton: goal, ordered lessons, core knowledge and intended outcomes, depth/boundaries, actual prerequisites and any explicit special requirements. Tester-first for Newbie: no full-stack or infrastructure curriculum. No need for PO to predesign detailed instruction, assessment blueprint or Practice. Architect records one <MODULE>-DEVELOPMENT parent in Implementation Status, pinned approved blueprint and policy, and the existing separate DEV publication operational checkpoint when authorized. CP/QP/PP are internal workstreams, not separate parent claims. No mandatory separate user approval for ordinary internal handoffs.

PP-01 is required as an analysis within an admitted module even if no Practice is suggested. Based on verified CP knowledge and learner needs, PP independently proposes and selects none, one or several practices, inline interaction, external activity or standalone exercise; identify target skill and observable outcome, rationale, related lessons, feasibility and assessment approach. Assigned independent QA reviews the blueprint and Mít checks the evidence; PP designs and implements appropriate activities within current admitted module and existing architecture. No per-exercise PO approval for ordinary in-scope decisions. Explicit PO requirements bind; illustrative ideas are nonbinding starting points, not count quotas or mandatory formats. Explain the decision even if no standalone exercise; do not create artificial practice. Required CP embedded learner action/feedback is distinct from optional tracked or standalone Practice. Material scope/knowledge/business/architecture changes, new dependency, engine or shared component requiring separate approval remain subject to current gap protocol. No new backend/schema/hosted authority. Final content remains subject to PO review and merge.

## 2. One delivery unit

One module development task, one deterministic branch (e.g. content/n02), one PR to dev by default. Mít sole parent owner/remote writer. Draft PR may be opened early; maintain compact CP/QP/PP checkpoints and coherent commits, pinned verified shared knowledge, stable identities and one writer per resource. Current governance permits independent internal assignments/worktrees; no separate child PRs or parent claims, no overlapping writes. CP provides verified knowledge and actual stable lesson candidate; QP and PP may prepare independently from that handoff without waiting for Lesson merge, and neither depends on the other unless actual contract requires it. Return knowledge gaps to CP and assess downstream impact on semantic changes using [GE-02](../governance/harness/execution-graph.md) and [LE-01](../governance/harness/verification-loop.md). Preserve valid checkpoints; no new workflow admission, required artifact or forced serial start order. No fabricated fixtures to conceal missing contracts. Review each stream independently on actual candidate, then integrated QA and final non-author review on exact combined candidate. No need to wait for per-stream PO acceptance before other in-scope work. Record actual limits, tests and model/delegation in the mandatory Module Execution Report under the [Execution Report gate](../governance/harness/execution-audit.md#execution-report-gate); no mandatory per-agent files.

Only split out separately approved shared engine/architecture/database/component change with broad impact or a genuine independently reviewable blocking dependency; explain why, preserve existing parent, no routine split by workflow. Ordinary new module-specific Practice implementation remains in module PR when within current contracts. Separate PR exception is not permission to add new scope. If already claimed under prior delivery, reconcile actual branches/PRs/checkpoints at safe handoff, preserve validated work, avoid duplicate claims and do not close/delete/force-push existing work merely to adopt policy.

## Stage quality loop

New module admissions and expressly authorized refinements use [QL-01–06](../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict). Each substantive CP/QP/PP node is independently checked against the PO/Architect blueprint and verified prerequisites before a dependent node starts, with evidence-based 90+ and mandatory gates, up to three corrective refinements after R0, escalation if exhausted. Independent QA prepares the baseline before seeing producer output. Preserve valid checkpoints and disjoint work; QP/PP may independently proceed after stable reviewed CP handoff, not repeat CP research as competing curricula. Draft PR is a collaboration/checkpoint surface, not evidence that roles have finished or gates have passed. Keep Draft until applicable node gates, integrated review, exact checks and preview/handoff are evidenced; absence of a required gate (including independent audit PASS on the Module Execution Report) is not ready for PO acceptance. Only actual PO approval and verified integration establish INTEGRATED. Preserve accepted work and apply current model policy.

The [CP-QG01–10 gates](../content-production/lesson/workflow.md#binding-gates-cp-qg0110) applies at existing QL milestones on newly admitted or expressly refined substantive lessons. Hard gates and exact render evidence take precedence over aggregate score. Keep dependent work gated, PR Draft and integration/publication pending on an applicable failed or unverified mandatory gate. Apply existing QL correction/escalation, without reopening unrelated accepted modules or changing Quiz/Practice scope.

## 3. Acceptance and publication

Module PR includes overview, lessons, summaries, bank and assessments, selected practice deliverables or reason for none, compact evidence for CP/QP/PP, exact candidate checks, integrated learner journey and link to the Module Execution Report with independent audit receipt in the existing task evidence. Preserve independent educational/technical QA, final non-author review, actual applicable Website/Database CI, regression/security/coverage and branch protections; targeted visual/functional acceptance for new/changed behavior. PO reviews and explicitly approves merge; no self-merge for module authoring. Internal stream complete does not mean source INTEGRATED. Mark module INTEGRATED only after verified merge and applicable checks.

DEV publication is a separate operational gate, automatically authorized for the supported ordinary delta by PO merge of a reviewed Published module into dev. Apply the [automatic DEV publication standard](publication/automatic-dev-publication.md). Mít verifies actual hosted learner outcomes and reconciles operational evidence; no additional routine manual transport approval, no implicit PROD or migration authority. If a separately authorized source activation change is needed use a scoped reviewed PR; never create an empty PR.

Apply the [Module Preview & Handoff](module-preview-handoff.md) gate before IN_REVIEW-ready; source integration does not establish hosted acceptance. Feature First and QA/CD authority remain distinct.
