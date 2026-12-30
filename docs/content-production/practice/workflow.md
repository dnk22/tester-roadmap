# Practice production workflow — PP-01–08

<!-- docs-graph -->
```json
{
  "id": "PP-PRODUCTION-WORKFLOW",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

Use [shared standards](../shared-authoring-standards.md), [learning design](../learning-design-standards.md), actual approved scope and [PP index](README.md). No new task, engine, database or release authority.

## Stage quality loop

Apply [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) for new admissions/expressly authorized future refinements. For verified Standard units AR-06 defaults to reviewing PP-01/02 skill selection/design and PP-03/04 scenario/data/evaluation as separate grouped checkpoints; PP-05 presentation/feasibility may reuse applicable evidence under OPT-04. Pin verified outputs before dependent implementation. High-risk units retain applicable individual intermediate gates. AR-06 independently reviews PP-06 actual activity through PP-07 using OPT-03 sanitized bundle before handoff. Independently verify expected learner skills/evidence and acceptable alternatives against approved blueprint and actual taught CP. Reason through scenario or perform actual task from learner-visible information before viewing solution/evaluation rubric, then compare data, feedback and outcomes. AR-07 verifies applicable PP-04/05 feasibility/safety and PP-08 actual technical/visual checks; AR-08 final review remains. For justified none, independently review PP-01/02 rationale; subsequent inapplicable nodes are not fictional deliverables. Preserve synthetic isolation, existing engine, QP independence and publication limits.

Apply [ALIGN-R01–08](../shared-authoring-standards.md#shared-knowledge-and-assessment-alignment-align-r0108) for common taught-scope and semantic alignment, with verified CP terminology and relevant [Learning Vocabulary](../vocabulary/README.md). Apply LANG-06 during existing preparation/review; task and feedback wording must remain explicit and not reveal reserved solutions.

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
Inputs: admitted module scope, pinned verified CP sources/objectives and actual audience. Identify knowledge -> skill -> observable outcome; independently determine whether none, one or several standalone practices, inline interaction or external practice is appropriate; identify related lessons, candidate family, guidance and gaps; PP-01 runs within every admitted module even if no practice was suggested. Output initial Practice Blueprint; Mít verifies before design. See [analysis standard](skills-analysis.md).

### PP-02 — Practice Design (AR-02)
Use reviewed blueprint to specify concrete objectives, expected work/outcome, learner autonomy, task method, prerequisites and justified scope; do not begin with a UI template. Output reviewed Practice Design, refining blueprint. See [design standard](practice-design.md).

### PP-03 — Scenario & Test Data Design (AR-02/03)
Create coherent business context, requirements, learner tasks, synthetic seeds, known behavior and relevant intentional defects, expected evidence and reset conditions. Preserve CP alignment, reproducibility, appropriate difficulty and safe isolation. Output scenario/data contract and proposed validation fixtures as applicable. See [scenario standard](scenario-test-data.md).

### PP-04 — Evaluation Design (AR-02/03, AR-05 feasibility)
Define observable completion rule, feedback, hints/solution or rubric, expected outcomes, acceptable alternatives and selected existing assessment method. Separate learning feedback, persisted assessment, completion and saved artifacts. Decide safe validation feasibility before UI/code; use unassessed/self-assessment if formal verification not justified. Output reviewed evaluation contract. See [evaluation standard](evaluation.md).

### PP-05 — UI & Component Design (AR-04/05)
Audit actual shared components/features/registry, select approved Standard or Split and guidance ownership, map learner tasks and states. Reuse supported variants, document meaningful gaps and scope proposals. Choose client sandbox only as needed; no preemptive engine/dependency. When PP reuses a component already independently verified in CP-06, apply OPT-04: reference exact relevant component/contract/environment and reviewer evidence; recheck PP-specific scenario, configuration, feedback, state/reset/isolation and integration. New or changed behavior needs applicable independent feasibility/technical checks. PP-07/08 actual checks remain. Output presentation decisions and feasibility/gap report. See [presentation](presentation.md) and [sandbox](sandbox.md).

### PP-06 — Practice Implementation (AR-05, AR-03 scoped content support)
Implement only admitted definition/config and needed approved feature code/tests with actual existing contracts, stable IDs/versions and relations. Reuse user-data services and explicit registry; no new runtime/schema/BE authority from PP. Output integrated candidate, tests and actual changes/evidence. See [technical validation](technical-validation.md).

### PP-07 — Educational QA (AR-06)
Independent non-author review of actual exercise, tasks, outcomes, scenarios, feedback and alignment with pinned lesson. Perform the exercise from learner perspective; find misleading shortcuts, hidden prerequisites and false assessment. Correct and retest. See [educational QA](educational-qa.md).

### PP-08 — Technical & Visual QA (AR-07, then AR-08)
Verify exact candidate, actual applicable test/CI and browser evidence, security/isolation, persistence and assessment contracts, fix and rerun. AR-08 independently reviews final integrated candidate and evidence; Mít owns handoff IN_REVIEW and applicable PO/Architect acceptance. See [technical validation](technical-validation.md).

## Handoffs and admission

One compact blueprint/design/evidence set can cover the module, no mandatory separate file per stage/exercise. Each stage has verified inputs, deliverable and explicit gaps. Mít may combine stages or assign multiple instances under MA; no mandatory eight workers, nested delegation or child remote writes. Real non-author review, actual evidence, capability/model reporting and existing assignment contract apply. Return defects to responsible stage and revalidate affected outputs; missing independent capability must be disclosed and acceptance remains pending for PO decision.

QP and PP share CP inputs and do not inherently depend on each other. Use stable reviewed or authorized pinned Lesson candidate and module delivery rules for real dependencies; independent work may proceed after safe handoff without waiting for unrelated review. Do not bypass integration/acceptance. Practice is an internal workstream in one module parent and final integration PR per Module Delivery; optional Mít-owned internal PRs follow OPT-02, no separate child claim/remote authority, no self-merge to dev or new parent concurrency. Design approval is not implementation admission. No blanket retrofit; extend PP incrementally when concrete exercises reveal gaps.

## Module delivery boundary

For new module work, [Module Delivery](../../delivery/module-delivery.md) defines parent admission, delivery unit, shared handoffs, PO acceptance and separate publication. This workstream does not independently grant a claim, PR, merge or hosted authority. Previously approved corrections retain their exact scope.
Apply its autonomous Practice discovery rule: PP-01/02 within every admitted module with independent AR-06 review (AR-07 feasibility where applicable). Assess each selected activity independently; any combination may apply. Practice remains optional and does not gate a learner's lesson/module completion.

| Reviewed selection | Evidence for the Practice delivery handoff |
| --- | --- |
| Standalone | Applicable PP-03–08 and independent final review on the actual activity. |
| Inline | CP owns design/implementation and the affected applicable independent CP checks on the actual lesson candidate. If PP proposes an addition after the stable CP handoff, return it through the existing CP correction and affected-evidence rules; do not make the initial CP handoff depend on PP or open an unapproved component change. |
| External | Independent checks on usable link, learning relevance, prerequisites and limits; no substitute for actual learner evidence and no tracked completion from opening a link. |
| None | Independently reviewed PP-01/02 rationale; no artificial exercise or evidence for inapplicable stages. |

An unresolved selection is not none. [Capability Graph](../../governance/harness/documentation-graph.md#capability-relationships--cg-po-refinement-2026-12-23-ict) projects the applicable verified outputs, not approval or a new stage, gate or authority. Keep existing module-level integrated review and exact-candidate validation.

## Default stage scoring profiles

Use the pinned [QL scoring rules](../../governance/harness/verification-loop.md#evidence-based-scoring). Weights are percentages, total 100 per profile; tailor only before production under QL-01.

| Node | Criteria |
| --- | --- |
| PP-01/02 analysis/design | Skill/outcome/CP alignment 30; level/progression 20; realism 20; feasibility/safety 20; justified selection (including none) 10. |
| PP-03/04 scenario/evaluation | Correctness/reproducibility 25; outcome validity/alternatives 25; taught alignment 20; feedback 20; isolation 10. |
| PP-06/07 actual exercise | Observable outcome/correctness 30; alignment 25; tasks/feedback 20; scenarios/alternatives 15; usability/guidance 10. |

PP-05 uses the [CP design profile](../lesson/workflow.md#default-stage-scoring-profiles), not a duplicate rubric.
