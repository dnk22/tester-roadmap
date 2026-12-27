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
  ],
  "capabilities": [
    {"id": "CAP-MODULE-QA", "name": "Integrated module QA", "requires": ["CAP-CP-HANDOFF", "CAP-QP-06", "CAP-PP-HANDOFF"], "input": "Exact combined candidate with applicable activity selection", "output": "Integrated learner journey, regression, security and CI evidence", "gate": "Existing module integrated QA gates", "actors": ["AR-06", "AR-07"], "standards": ["CA-08", "DELIVERY-CI"], "verifiedBy": ["CAP-EDUCATIONAL-VERIFY", "CAP-TECHNICAL-VERIFY"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-MODULE-AUDIT", "name": "Module execution evidence audit", "requires": ["CAP-MODULE-QA"], "input": "Exact candidate, actual module QA and frozen execution evidence with independent assignments recorded", "output": "Independent module Execution Report audit receipt", "gate": "Existing Execution Report gate; no acceptance without actual audit", "actors": ["AR-08"], "standards": ["EXECUTION-AUDIT"], "verifiedBy": ["CAP-EXECUTION-AUDIT"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-MODULE-REVIEW", "name": "Independent final module review", "requires": ["CAP-MODULE-QA"], "input": "Exact combined candidate and actual integrated verification evidence", "output": "Independent final product review verdict", "gate": "AR-08 exact product review; distinct audit verdict required before handoff", "actors": ["AR-08"], "supportedBy": ["SKILL-TESTERLAB-PR-REVIEW"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-MODULE-ACCEPT", "name": "Module PO acceptance", "requires": ["CAP-MODULE-REVIEW", "CAP-MODULE-AUDIT"], "input": "Exact reviewed candidate, independent product verdict and execution audit receipt, and PR evidence", "output": "Actual acceptance and explicit merge authority", "gate": "Actual PO decision; graph never supplies acceptance", "actors": ["PO"]},
    {"id": "CAP-MODULE-INTEGRATE", "name": "Module source integration", "requires": ["CAP-MODULE-ACCEPT"], "input": "Approved candidate with applicable CI/protections", "output": "Verified merged source and applicable post-merge checks", "gate": "Actual merge authority and protections", "actors": ["MIT"], "standards": ["DEV-WORKFLOW", "DELIVERY-CI"], "coordinatedBy": "CAP-ORCHESTRATE"}
  ]
}
```
<!-- /docs-graph -->

One admitted module is one delivery unit by default. No automatic admission of future modules.

## 1. Module admission and Practice autonomy

PO/Architect approve the module skeleton (goal, ordered lessons, core knowledge, boundaries, prerequisites and special requirements). At task creation, complete each lesson's existing blueprint specification:

- Intended learner and what they already know (actual prerequisite assumptions).
- 2–3 observable, checkable lesson outcomes; map required curriculum objectives without dropping coverage.
- Likely misconceptions; what the learner must be able to picture or mentally reconstruct. In the same field, identify material knowledge units where representation or interaction changes understanding. For each, record the concrete information/relationship to show, proposed visual form and meaningful learner action/feedback where useful; inspect relevant actual component contracts, mark reuse/local asset or a demonstrated gap and propose a reusable capability when justified. Explicitly distinguish PO-approved required forms (including semantic geometry when essential) from flexible suggestions. No component or visual quota.
- Explicit out-of-scope knowledge; a concrete check question or scenario mapped to each outcome, with expected evidence.

Reference shared prerequisites/audience when explicit. The approved representation intent is a floor, not a ceiling or lesson outline. CP checks the current component/source capability and designs placement, data, states, feedback and responsive form; it must actively identify additional useful visuals, actions and genuine reusable gaps, not merely execute listed ideas. In-scope improvements using current contracts need no extra PO approval; a change that weakens a required form or changes its teaching meaning returns to PO/Architect, and new/shared component or engine work follows [CP-R08 and the existing component gap protocol](../content-production/lesson/presentation.md#component-gap-decisions--cp-06) with separately approved scope as applicable. Review actual design/render against required intent through existing CP gates; do not silently substitute prose, generic reveal, or table for meaningful geometry. Do not invent components or force additions where no learning benefit exists. No prescribed outline, length, assessment or Practice design; CP/QP/PP decide. No new document. Mít blocks CP-01 on missing brief fields, returning to PO/Architect. Applies to new or authorized refinement tasks, not accepted lessons automatically. Newbie remains tester-first, not full-stack/infrastructure. Architect records one <MODULE>-DEVELOPMENT parent in Implementation Status, pinned approved blueprint and policy, and the existing separate DEV publication operational checkpoint when authorized. CP/QP/PP are internal workstreams, not separate parent claims. No mandatory separate user approval for ordinary internal handoffs.

PP-01 is required as an analysis within an admitted module even if no Practice is suggested. Based on verified CP knowledge and learner needs, PP independently proposes and selects none, one or several practices, inline interaction, external activity or standalone exercise; identify target skill and observable outcome, rationale, related lessons, feasibility and assessment approach. Assigned independent QA reviews the blueprint and Mít checks the evidence; PP designs and implements appropriate activities within current admitted module and existing architecture. No per-exercise PO approval for ordinary in-scope decisions. Explicit PO requirements bind; illustrative ideas are nonbinding starting points, not count quotas or mandatory formats. Explain the decision even if no standalone exercise; do not create artificial practice. Required CP embedded learner action/feedback is distinct from optional tracked or standalone Practice. Material scope/knowledge/business/architecture changes, new dependency, engine or shared component requiring separate approval remain subject to current gap protocol. No new backend/schema/hosted authority. Final content remains subject to PO review and merge.

## 2. One delivery unit

One module development task, one deterministic integration branch (e.g. content/f05), one final PR targeting dev; a single PR remains the default. Mít sole parent owner/remote writer. Draft PR may be opened early; maintain compact CP/QP/PP checkpoints and coherent commits, pinned verified shared knowledge, stable identities and one writer per resource. Current governance permits independent internal assignments/worktrees; no independent child PR authority or parent claims, no overlapping writes. CP provides the verified stable lesson and applicable evidence under the [CP handoff rules](../content-production/lesson/workflow.md#execution-and-handoffs). QP and PP can independently consume that handoff without a lesson merge or dependency on one another unless an actual approved contract requires it. A new downstream artifact is not a prerequisite to this first CP handoff; review it on its own scope and again where applicable in the combined QA. Return knowledge gaps to CP and assess downstream impact on semantic changes using [GE-02](../governance/harness/execution-graph.md) and [LE-01](../governance/harness/verification-loop.md). Preserve valid checkpoints; no new workflow admission, required artifact or forced serial start order. No fabricated fixtures to conceal missing contracts. Review each stream independently on actual candidate, then integrated QA and final non-author review on exact combined candidate. No need to wait for per-stream PO acceptance before other in-scope work. Record actual limits, tests and model/delegation in the mandatory Module Execution Report under the [Execution Report gate](../governance/harness/execution-audit.md#execution-report-gate); no mandatory per-agent files.

### OPT-02 — Optional internal workstream PRs

Use a single PR for ordinary work. When actual diff size, independent review scope, coordination or blocking dependency justifies separation, Mít may create scoped internal PRs from workstream branches (e.g. content/f05-cp, content/f05-qp, content/f05-pp, content/f05-ui) targeting the one module integration branch, not dev/main. Pin integration base, scope, dependencies, file ownership and candidate; record links in existing parent evidence. One parent claim, no child remote authority, no extra PO approvals or parent concurrency. Mít alone performs remote writes and may integrate independently verified scoped internal candidates after actual applicable predecessor/local gates and protections PASS; resolve conflicts without bypassing gates and revalidate affected evidence. No PR count quota or forced CP/QP/PP split. CP handoff is verified knowledge, not a requirement that an internal PR be merged; QP and PP can run independently from it. Final combined source diff targets dev only, with exact integrated QA, independent AR-08 product verdict and Execution Report audit, actual applicable CI, PO acceptance and explicit merge authority. Internal PRs are not publication triggers or task completion; never target main/dev or perform Hosted operations from them. Existing single-PR-only automatic acceptance/closure restrictions remain; do not opt a multi-PR pilot into automatic closure.

Separately approved broad shared engine/architecture/database/component changes or genuinely independently reviewable blocking dependencies retain the existing external PR exception; explain why and preserve parent scope. Ordinary module-specific implementation stays within the module delivery unit. Neither option authorizes new work. If already claimed under prior delivery, reconcile actual branches/PRs/checkpoints at safe handoff, preserve validated work, avoid duplicate claims and do not close/delete/force-push existing work merely to adopt policy.

## Stage quality loop

New module admissions and expressly authorized refinements use [QL-01–06](../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict). Each substantive CP/QP/PP unit uses OPT-01 risk-tiered checkpoints under QL, with verified prerequisites, independent checkpoint review, the OPT-06 quality target and mandatory gates, up to three corrective refinements after R0 and escalation if exhausted. Independent expert QA uses pinned approved criteria and actual artifacts; retain applicable answer-hidden checks under QL. Preserve valid checkpoints and disjoint work; QP/PP may independently proceed after stable reviewed CP handoff, not repeat CP research as competing curricula. Draft PR is a collaboration/checkpoint surface, not evidence that roles have finished or gates have passed. Keep Draft until applicable node gates, integrated review, exact checks and preview/handoff are evidenced; absence of a required gate (including independent audit PASS on the Module Execution Report) is not ready for PO acceptance. Only actual PO approval and verified integration establish INTEGRATED. Preserve accepted work and apply current model policy.

The [CP-QG01–10 gates](../content-production/lesson/workflow.md#binding-gates-cp-qg0110) applies at existing QL milestones on newly admitted or expressly refined substantive lessons. Hard gates and exact render evidence take precedence over aggregate score. Keep dependent work gated, PR Draft and integration/publication pending on an applicable failed or unverified mandatory gate. Apply existing QL correction/escalation, without reopening unrelated accepted modules or changing Quiz/Practice scope.

### Language and Vocabulary integration

For F05 and later applicable new admissions, apply [consolidated LANG and Learning Vocabulary](../content-production/shared-authoring-standards.md#learner-facing-voice-and-meaning). Scope vocabulary changes to actual reviewed CP knowledge, reuse across QP/PP, and integrate them in the same module delivery unit with independent review and PO merge. AR-08 checks cross-lesson voice/meaning consistency under existing gates. No new gate, task, report or PR requirement; preserve active F04 and publication rules.

### OPT-01–06 rollout and pilot

PO approval 2026-12-27 ICT: apply the optimized policy to F05 at admitted scope and later new admissions only after this policy is integrated; explicitly pin the policy revision at admission. F04 and other active/historical tasks keep their approved policy, gates and evidence; no retroactive threshold change, task admission or forced re-review. A later explicitly authorized refinement may adopt the new policy at a safe checkpoint. Before expanding use, compare actual F05 and F04 evidence in the existing Module Execution Report: risk mix, actual gate dispatches/assignments, observed wait and correction/rework causes, PR size and reviewability, independent evidence completeness, learner-facing material findings and PO findings. Report unavailable timing/token data as unknown, not estimates. No new report, target quota or automatic relaxation; PO reviews evidence and decides further adjustment.

## 3. Acceptance and publication

Module PR includes overview, lessons, summaries, bank and assessments, selected practice deliverables or reason for none, compact evidence for CP/QP/PP, exact candidate checks, integrated learner journey and link to the Module Execution Report with independent audit receipt in the existing task evidence. Preserve independent educational/technical QA, final non-author review, actual applicable Website/Database CI, regression/security/coverage and branch protections; targeted visual/functional acceptance for new/changed behavior. PO reviews and explicitly approves merge; no self-merge for module authoring. Internal stream complete does not mean source INTEGRATED. Mark module INTEGRATED only after verified merge and applicable checks.

DEV publication is a separate operational gate, automatically authorized for the supported ordinary delta by PO merge of a reviewed Published module into dev. Apply the [automatic DEV publication standard](publication/automatic-dev-publication.md). Mít coordinates independent learner verification and reconciles operational receipts under the [publication standard](publication/publication-standard.md); no additional routine manual transport approval, no implicit PROD or migration authority. If a separately authorized source activation change is needed use a scoped reviewed PR; never create an empty PR.

Apply the [Module Preview & Handoff](module-preview-handoff.md) gate before IN_REVIEW-ready; source integration does not establish hosted acceptance. Feature First and QA/CD authority remain distinct.
