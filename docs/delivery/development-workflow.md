# Development and integration workflow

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

Current canonical Git, CI, review, merge and release policy. Resolve current state from Implementation Status, not this workflow.

## 1. Authority

[Project governance](../governance/project-governance.md) owns permission and approval; [Agent orchestration](../governance/agent-orchestration.md) owns delegation. Only approved scope may enter implementation.

## 2. Branch model

| Branch | Base | Target | Purpose |
| --- | --- | --- | --- |
| main | — | — | Production, accepted releases |
| dev | main | main via release PR | Integration, stable preview |
| feat/<scope> | dev | dev | Scoped engineering work |
| fix/<scope> | dev | dev | Scoped defects |
| content/<domain>-<module> | dev | dev | Explicitly approved incremental curriculum slice |
| content/<module>-<stream> | module integration branch | module integration branch only | Optional Mít-owned internal workstream under [OPT-02](module-delivery.md#opt-02--optional-internal-workstream-prs) |
| hotfix/<scope> | main | main, then sync to dev | Explicitly authorized production fix |

Environment parity and pre-release compatibility are defined in [Coding Conventions](../engineering/standards/coding-standards.md) and approved data contracts. These rules grant no release or hosted mutation authority.

Keep main and dev long-lived. No force-push or unrelated changes on shared branches. Preserve other agents' work.

## 3. Implementation loop

1. Fetch remote branches, inspect open PRs and latest spec, start from up-to-date dev. For local CLI: git fetch origin; git switch dev; git pull --ff-only origin dev; git switch -c feat/<scope>.
2. Implement coherent commits using Conventional Commits, shared UI and existing tests. Keep the branch scoped to its approved milestone.
3. Run the required checks and applicable browser smoke. Push and open a PR targeting dev, not main; only scoped internal module PRs under Module Delivery may target their module integration branch.
4. Include purpose, scope, decision log, exact test commands/results, limitations, commit SHA and Preview URL if available. No blanket screenshot requirement; follow mandatory actual browser and screenshot gates in applicable approved UI/content standards. Assigned producer children perform developer self-review of scope, diff, architecture compliance and code quality; independent child AR-08 reviews the exact candidate under MA-01.
5. Merge to dev/main only with actual PO approval or an explicit current scoped delegation, exact-candidate CI and independent AR-08 PASS, resolved blockers, integrated dependencies and repository protections. Internal module workstream integration follows the scoped delegation and checkpoints in Module Delivery; it is not final acceptance.
6. Before IN_REVIEW-ready or non-PR completion, require the [Execution Report gate](../governance/harness/execution-audit.md#execution-report-gate) and independent audit PASS; retain the report and receipt with existing task evidence. Continue the next approved milestone from latest dev after dependencies are integrated. Record a short milestone report. Escalate blockers without inventing test or deployment evidence.

For ordinary feature PRs, squash or merge according to repository settings and review agreement. For dev-to-main releases and main-to-dev synchronization, prefer a merge commit to preserve ancestry; do not repeatedly squash long-lived branches.

## Validation and delivery

Apply the [CI/CD standard](ci-cd.md), [environment configuration](environment-configuration.md) and [release workflow](operations/release-workflow.md). Source integration is distinct from deployment, content synchronization and hosted acceptance.

## 7. Handoff and next work

Report in Vietnamese with task/revision, exact SHA/PR, checks, limitations and next action. Continue only eligible approved work; follow [Scheduled Execution](../governance/harness/context-loading.md) and [MA-05](../governance/agent-orchestration.md) for the execution and evidence handoff.

## 8. Scheduled execution and status management

[Scheduled Execution](../governance/harness/context-loading.md) governs intake, claim, resume and state transitions in [Implementation Status](../../execution/task-index.md). Architect records PO-approved task identity, dependencies and acceptance; Mít updates only owned execution state/evidence, except separately authorized CD admission. Metadata-only dev commits follow [ES-R01–10](../governance/execution-state.md), including atomic related index/owned task record updates, expected-head fast-forward and no mixed product/spec changes. Task approval is not release, hosted mutation or final acceptance authority.

## Review findings and corrective checkpoints

Apply the [finding and evidence rules](../quality/findings-standard.md#engineering-review-findings) and read applicable management evidence separately.

## Scoped workflow authorities

- [Module Delivery](module-delivery.md) defines module admission, one delivery unit, independent review and PO merge; CP/QP/PP govern their specialist work. No additional merge authority is implied.
- [CD authorization](../quality/corrective/authorization.md) and [CD operation](../quality/corrective/operation.md) govern Feature First, CD-R26, conditional L1/L2 admission, merge and retest handoff. Apply these gates before selecting, continuing or merging CD.
- [QA-PATROL](../quality/patrol/README.md) is separate product-quality observation, not development authority.
- [Implementation Status](../../execution/task-index.md) and exact current approved task scope govern explicitly authorized exceptions; block ambiguous authority.

## Verification and structural checks

Apply [LE-01 Verification Loop](../governance/harness/verification-loop.md) at meaningful implementation/review checkpoints. [HE-05 Executable Guardrails](../governance/harness/executable-guardrails.md) adds structural tests within the existing Website CI validate job; run applicable checks and verify exact candidate. It does not replace any product, Database CI, independent review or PO acceptance gate.
