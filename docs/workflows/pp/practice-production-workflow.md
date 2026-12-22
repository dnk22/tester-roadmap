# Practice Production Workflow v1.1 — PP-01–08 / PP-R01–12

<!-- docs-graph -->
```json
{
  "id": "PP-PRODUCTION-WORKFLOW",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-17 ICT — PP v1.0 standing standard for Practice work within admitted scope. Read [PP index](README.md) and the actual approved scope. No new task, dependency, schema, engine, hosted mutation or release authority.

## PO amendment — Stage Quality Loop (2026-12-20 ICT)

Apply [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) for new admissions/expressly authorized future refinements. AR-06 reviews PP-01 skill/selection, PP-02 design, PP-03 scenario/data, PP-04 evaluation, PP-05 learning presentation and PP-06 actual activity through PP-07, before dependent handoffs. Derive expected learner skills/evidence and acceptable alternatives from approved blueprint and actual taught CP before producer outputs. Reason through scenario or perform actual task from learner-visible information before viewing solution/evaluation rubric, then compare data, feedback and outcomes. AR-07 verifies applicable PP-04/05 feasibility/safety and PP-08 actual technical/visual checks; AR-08 final review remains. For justified none, independently review PP-01/02 rationale; subsequent inapplicable nodes are not fictional deliverables. Preserve synthetic isolation, existing engine, QP independence and publication limits.

## Standing rules

| ID | Rule |
| --- | --- |
| PP-R01 | Skill-first: start with skill, not UI. |
| PP-R02 | Shared Knowledge: reuse pinned, verified CP knowledge; return gaps to CP. |
| PP-R03 | Outcome-first: define observable outcome before workspace. |
| PP-R04 | Practice Optional: no per-lesson quota and no lesson/module completion gate. |
| PP-R05 | Realistic Scenario: meaningful applied tasks, realistic but safe synthetic scenarios. |
| PP-R06 | Appropriate Guidance: match learner readiness. |
| PP-R07 | Meaningful Assessment: feedback-first, score optional; never misrepresent quality or verified results. |
| PP-R08 | Component First: reuse existing supported features and shared components; demand-driven development. |
| PP-R09 | Safe Environment: client-first isolated synthetic sandbox; backend-minimal. |
| PP-R10 | Independent QA: separate educational, technical and final non-author review. |
| PP-R11 | No Rigid Template: no arbitrary section, step, time, artifact or component count. |
| PP-R12 | Progressive Skills: advance from foundational tasks to integrated work according to actual need. |

## Stages

### PP-01 — Knowledge & Skills Analysis (AR-01)
Inputs: admitted module scope, pinned verified CP sources/objectives and actual audience. Identify knowledge -> skill -> observable outcome; independently determine whether none, one or several standalone practices, inline interaction or external practice is appropriate; identify related lessons, candidate family, guidance and gaps; PP-01 runs within every admitted module even if no practice was suggested. Output initial Practice Blueprint; Mít verifies before design. See [analysis standard](knowledge-skills-analysis-standard.md).

### PP-02 — Practice Design (AR-02)
Use reviewed blueprint to specify concrete objectives, expected work/outcome, learner autonomy, task method, prerequisites and justified scope; do not begin with a UI template. Output reviewed Practice Design, refining blueprint. See [design standard](practice-design-standard.md).

### PP-03 — Scenario & Test Data Design (AR-02/03)
Create coherent business context, requirements, learner tasks, synthetic seeds, known behavior and relevant intentional defects, expected evidence and reset conditions. Preserve CP alignment, reproducibility, appropriate difficulty and safe isolation. Output scenario/data contract and proposed validation fixtures as applicable. See [scenario standard](scenario-test-data-standard.md).

### PP-04 — Evaluation Design (AR-02/03, AR-05 feasibility)
Define observable completion rule, feedback, hints/solution or rubric, expected outcomes, acceptable alternatives and selected existing assessment method. Separate learning feedback, persisted assessment, completion and saved artifacts. Decide safe validation feasibility before UI/code; use unassessed/self-assessment if formal verification not justified. Output reviewed evaluation contract. See [evaluation standard](practice-evaluation-standard.md).

### PP-05 — UI & Component Design (AR-04/05)
Audit actual shared components/features/registry, select approved Standard or Split and guidance ownership, map learner tasks and states. Reuse supported variants, document meaningful gaps and scope proposals. Choose client sandbox only as needed; no preemptive engine/dependency. Output presentation decisions and feasibility/gap report. See [presentation](practice-presentation-standard.md) and [sandbox](practice-sandbox-standard.md).

### PP-06 — Practice Implementation (AR-05, AR-03 scoped content support)
Implement only admitted definition/config and needed approved feature code/tests with actual existing contracts, stable IDs/versions and relations. Reuse user-data services and explicit registry; no new runtime/schema/BE authority from PP. Output integrated candidate, tests and actual changes/evidence. See [technical validation](practice-technical-validation.md).

### PP-07 — Educational QA (AR-06)
Independent non-author review of actual exercise, tasks, outcomes, scenarios, feedback and alignment with pinned lesson. Perform the exercise from learner perspective; find misleading shortcuts, hidden prerequisites and false assessment. Correct and retest. See [educational QA](practice-educational-qa.md).

### PP-08 — Technical & Visual QA (AR-07, then AR-08)
Verify exact candidate, actual applicable test/CI and browser evidence, security/isolation, persistence and assessment contracts, fix and rerun. AR-08 independently reviews final integrated candidate and evidence; Mít owns handoff IN_REVIEW and applicable PO/Architect acceptance. See [technical validation](practice-technical-validation.md).

## Handoffs and admission

One compact blueprint/design/evidence set can cover the module, no mandatory separate file per stage/exercise. Each stage has verified inputs, deliverable and explicit gaps. Mít may combine stages or assign multiple instances under MA v1.3; no mandatory eight workers, nested delegation or child remote writes. Real non-author review, actual evidence, capability/model reporting and existing assignment contract apply. Return defects to responsible stage and revalidate affected outputs; missing independent capability must be disclosed and acceptance remains pending for PO decision.

QP and PP share CP inputs and do not inherently depend on each other. Use stable reviewed or authorized pinned Lesson candidate and module delivery rules for real dependencies; independent work may proceed after safe handoff without waiting for unrelated review. Do not bypass integration/acceptance. From N02, Practice is an internal workstream in the single module parent/branch/PR per Delivery v2.0, no separate child claim/PR, no self-merge or new parent concurrency. Design approval is not implementation admission. No blanket retrofit; extend PP incrementally when concrete exercises reveal gaps.

## Module delivery authority

For new module work, [Module Delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md) defines parent admission, delivery unit, shared handoffs, PO acceptance and separate publication. This workstream does not independently grant a claim, PR, merge or hosted authority. Previously approved corrections retain their exact scope.
Apply its autonomous Practice discovery rule: PP-01/02 within every admitted module with independent AR-06 review, PP-03–08 as relevant to selected activities; justify none where appropriate. No artificial exercise or hidden scope expansion.
