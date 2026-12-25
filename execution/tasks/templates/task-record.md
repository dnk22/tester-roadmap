# TASK-ID — Execution record

- Index: [Implementation Status](../../task-index.md#queue) (sole lifecycle status).
- Approved revision: path, version, immutable commit/blob, PO decision/date; exact scoped exceptions.
- Scope/acceptance: canonical spec sections, required review/merge authority, actual dependencies. For CP work, pin the existing approved blueprint with complete per-lesson briefs under [Module Delivery §1](../../../docs/delivery/module-delivery.md#1-module-admission-and-practice-autonomy); missing fields block CP intake. Do not duplicate the briefs here.
- Execution context: owner as indexed, base SHA, deterministic branch or authorized evidence-only route, PR, candidate, actual claim and resource/worker evidence.

## Resume / next action

Current actionable step, pending gate/approval or blocker with evidence, parking reason where relevant. Reconcile actual Git/CI/runtime before acting.

## Checkpoints and verification

| Checkpoint | Input revision | Output revision | Actual result | Evidence | Remaining gate / next action |
| --- | --- | --- | --- | --- | --- | --- |
| Example | exact SHA | exact SHA | NOT_RUN | — | verify applicable gate |

Keep actual independent review, CI, integration/deployment and limitation references separate; no duplicated status, invented PASS, speculative tests or transcript dumps. Follow [ES rules](../../../docs/governance/execution-state.md).

For a meaningful verification attempt record actual candidate, expected/observed result, failure signature if any, corrective hypothesis/change, evidence validity and next action under [LE-01](../../../docs/governance/harness/verification-loop.md). Reuse existing evidence; no extra record per attempt. For modules use [GE-02](../../../docs/governance/harness/execution-graph.md) for affected checkpoint impact; do not store another lifecycle status or mandatory graph copy.

## Execution Report (required for newly executed work under ER-01–06)

Record inline or reference one accessible pinned existing evidence record using the [Execution Report gate](../../../docs/governance/harness/execution-audit.md#execution-report-gate). Module tasks label it Module Execution Report. Populate from actual execution, not this template's example or inferred activity.

- **Agent Registry:** actual instance/subtask ID, AR profile/specialization, actual launch/status, requested/observed model/effort and limitations.
- **Assignment Log:** chronological dispatch/return/checkpoints, responsibility, authorized scope and exact input, output/candidate, actual tools/evidence, findings/fixes/retest, actual observed times or UNKNOWN.
- **Role Compliance:** per-assignment profile and actual actions/artifacts versus responsibility/permissions; Mít orchestration/authorized mechanical operations only.
- **Workflow Compliance:** applicable process nodes, dependencies, actual gate results and evidence; justified N/A.
- **Independence Audit:** producer/QA/reviewer IDs, actual assignments/context limitations and upstream authorship, pinned criteria/candidate, decisions and evidence.
- **Deviations:** missing/failed/unknown/stale evidence, violations, impact, correction, authorized exception and remaining gates.
- **Final audit receipt:** independent AR-08 assignment, reviewed candidate and report snapshot, observed verdict/evidence and unresolved limits. Append receipt after independent audit; no recursive audit.

For an explicitly PO-approved source-only final PR under [ATC-01](../../../docs/governance/execution-state.md#atc-01--automatic-source-task-closure), add this optional machine marker (replace null with the actual positive PR number when handing off IN_REVIEW). List both canonical CI filenames, in website/database order, when the merged paths trigger Database CI. Do not use for publication, multi-PR, operational or external acceptance tasks.

```text
<!-- automatic-task-closure
{"version":1,"mode":"source-only-final-pr","pr":null,"requiredCi":["website-ci.yml"]}
-->
```
