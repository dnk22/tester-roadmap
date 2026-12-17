# CD v1.0 — Corrective Development

PO approved 2026-12-17 ICT. Feature First — Corrective Development When Idle. One logical corrective delivery team under Mít, not an extra Dot, scheduler or standing worker pool. Resolve evidenced BUG/CR and eligible review findings; no speculative code optimization, duplicate-code audit or unrelated refactor.

| Assignment | Read |
| --- | --- |
| Mít / all | [Workflow](corrective-development-workflow.md), [Rules](corrective-development-rules.md), [Intake](finding-intake-standard.md), [Authorization](change-authorization-standard.md), [Operation](corrective-operation-standard.md) |
| AR-01/04/05 solution | [Solution](corrective-solution-standard.md), applicable approved product/specification |
| AR-05/03 implementation | [Implementation](corrective-implementation-standard.md), admitted batch scope |
| AR-07/04/06 QA | [Corrective QA](corrective-qa-standard.md), actual acceptance criteria |
| AR-08/Mít review | [Review](corrective-review-standard.md), [Authorization](change-authorization-standard.md), [Operation](corrective-operation-standard.md) |

Shared authorities: [Development Workflow](../../../engineering/development-workflow.md), [Implementation Status](../../../engineering/implementation-status.md), [MA](../../../engineering/multi-agent-execution-protocol.md), [AR](../../../engineering/agents/role-framework.md), [KG](../../../engineering/agents/knowledge-gap-protocol.md), [Assignment](../../../engineering/agents/task-assignment-contract.md), [QA-PATROL](../quality-patrol/README.md), [Findings management](../quality-patrol/finding-management-standard.md). Existing 30-minute intake is the only CD intake; QA-PATROL keeps its separate six-hour cadence and read-only discovery/retest role. Standing L1/L2 admission and L1 conditional dev merge are narrow PO delegations; no other approval or release authority expanded. No batch preclaimed by this approval. No PROD, hosted writes, new tooling/cost or AT suite.

## PO-approved CD-R26 amendment — 2026-12-17 ICT

CD-R26 — Ready-to-Merge Completion: only an already admitted CD-L1 whose exact current candidate has completed independent QA/review and all mandatory CI/protections, with no blocker/conflict or active feature execution, may complete the merge and metadata handoff at the current safe transition before starting an approved feature. No new CD intake, resume of parked work after feature execution starts, code edits, new testing/review wave, waiting for CI, priority override or parallel workers. If any gate is pending, stale, uncertain or requires rework, park immediately; feature proceeds. Reconcile an already merged PR and record actual status without restarting CD, including while a feature is active if metadata-only and no writer conflict. L2/L3 unchanged. Read [binding operation standard](../../../sources/specifications/corrective-development/corrective-operation-standard.md). Supersedes conflicting idle-only merge language only for this completion exception; Feature First for admission, implementation and unfinished CD remains. Historical approvals unchanged.
