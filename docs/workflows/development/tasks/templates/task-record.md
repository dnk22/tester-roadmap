# TASK-ID — Execution record

- Index: [Implementation Status](../../implementation-status.md#queue) (sole lifecycle status).
- Approved revision: path, version, immutable commit/blob, PO decision/date; exact scoped exceptions.
- Scope/acceptance: canonical spec sections, required review/merge authority, actual dependencies.
- Execution context: owner as indexed, base SHA, deterministic branch or authorized evidence-only route, PR, candidate, actual claim and resource/worker evidence.

## Resume / next action

Current actionable step, pending gate/approval or blocker with evidence, parking reason where relevant. Reconcile actual Git/CI/runtime before acting.

## Checkpoints and verification

| Checkpoint | Input revision | Output revision | Actual result | Evidence | Remaining gate / next action |
| --- | --- | --- | --- | --- | --- | --- |
| Example | exact SHA | exact SHA | NOT_RUN | — | verify applicable gate |

Keep actual independent review, CI, integration/deployment and limitation references separate; no duplicated status, invented PASS, speculative tests or transcript dumps. Follow [ES rules](../README.md).

For a meaningful verification attempt record actual candidate, expected/observed result, failure signature if any, corrective hypothesis/change, evidence validity and next action under [LE-01](../../verification-loop.md). Reuse existing evidence; no extra record per attempt. For modules use [GE-02](../../execution-graph.md) for affected checkpoint impact; do not store another lifecycle status or mandatory graph copy.

For an explicitly PO-approved source-only final PR under [ATC-01](../README.md#atc-01--automatic-source-task-closure), add this optional machine marker (replace null with the actual positive PR number when handing off IN_REVIEW). List both canonical CI filenames, in website/database order, when the merged paths trigger Database CI. Do not use for publication, multi-PR, operational or external acceptance tasks.

```text
<!-- automatic-task-closure
{"version":1,"mode":"source-only-final-pr","pr":null,"requiredCi":["website-ci.yml"]}
-->
```
