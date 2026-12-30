# Context loading and scheduled intake

<!-- docs-graph -->
```json
{
  "id": "DEV-INTAKE",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

## HE-04 — Progressive context loading

Mít's existing 30-minute intake; QA-PATROL is separate. Start with freshly verified origin/dev HEAD. All current rules and operational state for an intake are pinned to the same SHA; approved scope and candidate evidence retain their own immutable revisions.

| Level | Required context |
| --- | --- |
| L0 | Root AGENTS.md, this standard and verified current revision |
| L1 | Read-only task projection, applicable CD operation/Feature First rules, actual worker/PR/CI state and PO priorities |
| L2 | Mít / parent and AR-08 execution audit: exact selected task and dependencies/approval/record, governance, orchestration, Development Workflow and applicable execution-state rules |
| L3 | Assigned profile, assignment contract, knowledge-gap rules, role/stage graph route and actual relevant skills |
| L4 | Actual source, research, tests, runtime, finding or historical evidence required for the decision |

For newly admitted CP/QP/PP AR-01–07 assignments, Mít resolves L2 once and supplies the pinned scope, verified prerequisites, applicable gates/model/tool/permission decision and relevant L4 evidence through the Assignment Contract. Child mandatory context is L3/L4, including governance and role boundaries, not intake/claim, branch/merge, CI administration or lifecycle policy. Load the full applicable policy whenever it is necessary for the actual decision; AR-08 retains L2 and Execution Audit. Other workflow routes and explicit-node lookups retain existing conservative L2 behavior. This is routing, not a change to permissions or gates. Do not apply to tasks pinned to earlier policy without PO authorization. For an actual audit-only AR-08 assignment (including the audit half of separately assigned existing ER-05 review), use explicit nodes AR-08, EXECUTION-AUDIT, ASSIGNMENT, KG and applicable audit skill/standards; retain L2 and all applicable underlying gate/assignment evidence. If AR-08 also reviews the product, load the full workflow final route and relevant product standards. This is a context choice for an existing assignment, not a new gate or reason to split one combined review into extra workers. Both verdicts are mandatory when applicable. Preserve stable static required-plan ordering; exact task inputs/evidence last when the runtime can use prefix caching. Actual token/caching benefit requires runtime observations.

Management records are not Knowledge Graph nodes. Use `pnpm --dir website docs:tasks --ref FULL_SHA` to parse the canonical queue into nonterminal, non-draft rows; use `--task ID` for an exact dependency or selected record/status, including terminal dependencies. It is read-only, not selection authority. If unavailable, parse the same pinned queue safely and read the minimum applicable records. Never infer no dependencies or findings from missing context. Do not supply the full queue/history to children.

## Intake and safe resume

- Fetch safely, do not reset dirty work or abandon a branch. Check actual active/uncertain workers, claim, branch, existing merged/closed/open PR, automation and CI. Reconcile integrated source rather than reimplement; squash merge requires actual merge result/diff. Use actual [task lifecycle rules](../execution-state.md). Do not duplicate a claim or writer.
- Apply [CD operation](../../quality/corrective/operation.md) including Feature First and CD-R26 before selecting, continuing or merging CD; read actual applicable review/patrol findings and gate evidence. Resume eligible owned in-progress work/PR first; blocked waits for changed prerequisites. Select at most one new APPROVED owned executable parent with integrated/released dependencies unless explicit scoped approval says otherwise. DRAFT/terminal/tracking-only/exclusive other-owner tasks cannot be claimed. No overlapping parent without PO authorization.
- Before mutation load L2, exact approval and linked record, reconcile dependency and findings gates. Use atomic expected-head metadata claim and record branch/base SHA. On conflict re-fetch and reconcile, never force or partial claim. If claim interrupted before branch creation, verify ownership and resume same claim.
- Before delegation, use the [capability projection](documentation-graph.md#capability-relationships--cg-po-refinement-2026-12-23-ict) for mapped work: query the admitted objective, verify actual predecessor/conditional gates and shared contracts, then resolve the selected capability and exact role. Use existing `docs:resolve` and actual applicable skills/evidence; leave independent baseline preparation and disjoint work available. Unmapped work follows existing routing; no inferred readiness or authority. Load L3/L4; use [orchestration](../agent-orchestration.md), [assignment](../assignment-contract.md), [verification loop](verification-loop.md) and [execution graph](execution-graph.md). Mít dispatches actual qualified children, records checkpoints and integrates authorized changes. No substantive Mít execution. Require independent [execution audit](execution-audit.md) before review-ready/non-PR completion.
- Before integration/merge/hosted mutation load applicable exact candidate, actual CI, independent evidence and current scoped authority. Verify merge/integration separately from publication; use authorized DEV publication/migration workflows only. ATC-01 handles explicitly opted-in closures via existing task rules; reconcile actual outcome. Do not claim production acceptance from source integration.
- If no eligible action and no unresolved applicable CD/worker/finding state, exit silently; no code, tests, commits, idle notices or repeated checks. For WAIT/BLOCKED record changed condition, evidence, next action and notify once per distinct blocker. For meaningful milestones report exact SHA, PR, actual model, evidence, limits and next step. Continue eligible work from freshly verified HEAD. No repeated unchanged retries.
- Resolve actual applicable skills/inputs using graph; mandatory scope/authority/evidence is never truncated. Reuse verified reads within pinned intake; refresh on affected change/claim/merge/next intake. Missing capability or conflicting authority blocks affected action. Runtime settings, model capability or actual schedule are not established by Git.

[Governance](../project-governance.md) owns permission, [Development Workflow](../../delivery/development-workflow.md) owns Git/CI/merge, [task rules](../execution-state.md) own lifecycle, [CD](../../quality/corrective/README.md) and [QA](../../quality/patrol/README.md) own their distinct scope. Do not repeat their policy here.
