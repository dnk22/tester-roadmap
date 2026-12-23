# Execution management

Operational data, not mandatory knowledge or execution permission.

| Data | Location |
| --- | --- |
| Sole task-state index | [task-index.md](task-index.md) |
| Active task records | `tasks/active/TASK-ID.md` (created only as needed) |
| Task record template | [tasks/templates/task-record.md](tasks/templates/task-record.md) |
| Phase-specific review and approved refinement records | [refinements/](refinements/) |
| Producer handoffs, checkpoint and research evidence | [evidence/](evidence/) |
| Architect review register | [findings/review-findings.md](findings/review-findings.md) |

Completed records compact to immutable Git references, not a second queue or archive. Historical instructions in retained evidence describe the original execution; use current rules from [Governance](../docs/governance/execution-state.md). QA Patrol keeps its existing operational registers and single writer on `qa/patrol`; never copy that branch into dev.

Read the exact selected task/dependencies and needed evidence, not this entire tree.
