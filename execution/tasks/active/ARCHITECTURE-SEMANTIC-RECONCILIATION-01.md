# ARCHITECTURE-SEMANTIC-RECONCILIATION-01 — Architecture Semantic Reconciliation

- Index: [Implementation Status](../../task-index.md#queue) (sole lifecycle status).
- Approved revision: v1.0, this Task Record as first admitted on dev; PO Châu explicit approval 2026-12-23 16:16 ICT, confirmed in the Architect admission handoff. Pinned source/contract baseline: [302fa42d2af3073118ed838067d3e8325246518e](https://github.com/dnk22/tester-roadmap/commit/302fa42d2af3073118ed838067d3e8325246518e), including merged [PR #100](https://github.com/dnk22/tester-roadmap/pull/100). Scope is M02–M10 from the post-refactor audit at [3de72cb98eff73d7b1235871c24c84e1581cddc4](https://github.com/dnk22/tester-roadmap/commit/3de72cb98eff73d7b1235871c24c84e1581cddc4).
- Authority: PO-approved bounded architecture reconciliation including M05 projection code/tests; Architect records admission and acceptance; Mít accountable orchestration-only owner. Apply [Governance](../../../docs/governance/project-governance.md), [ES](../../../docs/governance/execution-state.md) and [Development Workflow](../../../docs/delivery/development-workflow.md) at pinned baseline; current governance remains binding at intake. PO retains merge/final acceptance; no automatic merge or automatic task closure.
- Dependencies: #98, #99 and mechanical corrections A01–A05 in #100 integrated in pinned baseline. Preserve their approved contracts and independent review routes. Reconcile actual dev HEAD, claims, workers, open PRs and exclusive resource ownership before claim. M01 is a separate task/PR; no new hard dependency between the two corrections. Existing sequential parent intake applies.

## Approved scope and acceptance (v1.0)

Apply the following corrections at existing canonical owners, not a second rulebook. Source implementation changes are limited to the approved M05 Capability Graph projection and tests; record other implementation discrepancies separately.

| Finding | Approved acceptance |
| --- | --- |
| M02 | Clarify publication verification and CD reproduction actors in canonical governance/role profiles and corresponding capability metadata: mechanical receipt/orchestration distinct from substantive independent learner QA/reproduction. No added authority for Mít or other roles. |
| M03 | Clarify QA session and CD intake read-only pre-admission work with actual identity, pinned standing approval/finding; CD-04 remains hard admission gate before source write. No fake task or new admission authority. |
| M04 | CP-08/09 check exact lesson and existing/pinned applicable artifacts; do not require new QP/PP output before verified CP handoff. QP/PP complete their own independent gates and combined module QA follows. No removed gate or new merge prerequisite. |
| M05 | Correct practice conditional handoff and Capability Graph projection as specified below. |
| M06 | Clarify independent final product review and execution audit as distinct verdicts, both before handoff. A single qualified independent AR-08 may issue both for a frozen snapshot with actual gate evidence; append receipt without recursive audit or reduced independence. |
| M07 | Restore mandatory answer-hidden QP review in AR-06 role guidance; project CP-03/04 Knowledge Unit plan and semantic payload and CP-05 actual selected asset or native/interactive specification as required by existing contracts. Missing mandatory evidence remains BLOCKED/NOT_RUN. |
| M08 | Clarify lesson-level minima versus per-Knowledge-Unit Representation by Learning Intent. Every material KU evaluates how best to communicate the knowledge; text alone or multiple representations may be appropriate. Do not mandate media for every KU or reduce existing lesson minima. |
| M09 | Consolidate obsolete/duplicate navigation, lesson shell and PDF policy at existing canonical owners: navigation/UI, shell order references → knowledge check → related Practice → navigation, PDF pipeline and CP Summary/gates. Replace superseded prose with canonical pointers or preserve immutable historical references as appropriate. If live code conflicts with an approved contract, record a separate finding; do not rewrite the spec to legitimize implementation or change product code under this task. |
| M10 | Clarify Git authoring/versioning and publication synchronization versus DB runtime Question Bank authority, eligible runtime pool without global FE digest veto or CMS prerequisite. Preserve data contracts, ACL/RLS and publication safeguards. |

Canonical entrypoints: [assignment](../../../docs/governance/assignment-contract.md), [orchestration](../../../docs/governance/agent-orchestration.md), [role profiles](../../../docs/governance/roles/README.md), [Capability Graph](../../../docs/governance/harness/documentation-graph.md), [Execution Graph](../../../docs/governance/harness/execution-graph.md), [execution audit](../../../docs/governance/harness/execution-audit.md), [CP](../../../docs/content-production/lesson/README.md), [QP](../../../docs/content-production/question/README.md), [PP](../../../docs/content-production/practice/README.md), [module delivery](../../../docs/delivery/module-delivery.md), [QA](../../../docs/quality/patrol/README.md), [CD](../../../docs/quality/corrective/README.md), [publication](../../../docs/delivery/publication/publication-standard.md), [engineering](../../../docs/engineering/README.md). Resolve exact affected owners and sections at pinned/current revision before change.

### M05 — bounded executable projection acceptance

- Explicitly determine conditional applicability; unspecified/unresolved conditions remain visible as unresolved, never assumed satisfied. Applicable dependencies are reflected in verified output ordering; check cycles after selecting applicable dependencies. Non-applicable edges do not become mandatory prerequisites; feedback/related relations remain distinct.
- Exercise standalone PP, inline CP-owned integration, external relevance/link verification and none rationale review with concrete regression scenarios, including unresolved applicability, verified ordering and cycle detection. Do not create a CP↔PP dependency loop when PP proposes inline interaction; affected CP revalidation follows the existing change/handoff rules.
- Projection remains a read-only capability relationship/context aid, not a scheduler, workflow engine, automatic PASS or permission grant. Preserve existing capability identities, role/authority boundaries and applicable hard gates.

### Final acceptance boundaries

- Independent technical validation and AR-08 review/audit of exact candidate; applicable exact-candidate CI, structural/reference validation and semantic architecture re-validation, with specific dependency scenarios above rather than structural validation alone. Identify any remaining findings, stale references, conflicts, limitations and corresponding evidence. No lowering CP-QG, QL, ER, CI, publication guards or other existing quality/authority rules.
- Present the scoped PR(s), actual evidence and open findings for PO acceptance/merge under existing rules; no automatic closure. Both schedules remain PAUSED and unmodified under this source task. Simplified schedule prompt proposals and final readiness review remain separate PO handoff deliverables; no schedule update/resume or F02 claim, no Hosted DB or PROD changes.

## Execution context

Owner Mít as indexed. Admission baseline above is not an execution claim. Claim: current verified dev bfa9e27fe5aa3750375efda336136610af33d117; admission 12266f5a2123184e268a84f32081318789f7a1e3 v1.0. Branch `fix/architecture-semantic-reconciliation` reserved at claim; no existing branch/PR. #98–#100 integrated. M01 exact independent review/ER/CI passed and safely handed off IN_REVIEW on PR #101, no active worker or shared writer, no hard dependency. Mít sole parent owner. AR05 disjoint domains canonical documents M02–04/M06–10 and M05 PP/graph CLI/tests; independent AR07 and AR08 after deterministic integration. No F02 or schedule changes.

## Resume / next action

After claim, verify the remote branch and exact canonical contexts. Dispatch disjoint AR05 writers, integrate their local commits by scope; then independent AR07 scenario/architecture verification and AR08 exact-candidate review/ER audit and applicable CI. No source work beyond v1.0.

## Checkpoints and verification

| Checkpoint | Input revision | Output revision | Actual result | Evidence | Remaining gate / next action |
| --- | --- | --- | --- | --- | --- |
| M02–M04, M06–M10 semantic reconciliation | Pinned approval baseline | — | NOT_RUN | Approved scope above | Canonical owner review and corrections |
| M05 conditional projection | Pinned approval baseline | — | NOT_RUN | Approved scope above | Concrete applicability/order/cycle regressions |
| Architecture re-validation and review | Exact candidate when available | — | NOT_RUN | — | Independent technical and AR-08 review/audit, applicable exact CI, PO decision |

## Execution Report

NOT_RUN at admission. Populate actual [ER-01–06](../../../docs/governance/harness/execution-audit.md#execution-report-gate) evidence and independent audit receipt before review-ready handoff. No completion asserted.
