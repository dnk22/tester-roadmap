# Execution management

Operational data, not mandatory knowledge or execution permission.

| Data | Location |
| --- | --- |
| Sole task-state index | [task-index.md](task-index.md) |
| Active task records | `tasks/active/TASK-ID.md` (created only as needed) |
| Task record template | [tasks/templates/task-record.md](tasks/templates/task-record.md) |
| Historical phase-specific reviews and refinements (pre-cleanup) | [refinements/](https://github.com/dnk22/tester-roadmap/tree/46d9cde5504d45c35087f1bb3ca293bad1e24846/execution/refinements) |
| Historical producer handoffs, checkpoint and research evidence (pre-cleanup) | [evidence/](https://github.com/dnk22/tester-roadmap/tree/46d9cde5504d45c35087f1bb3ca293bad1e24846/execution/evidence) |
| Architect review register | [findings/review-findings.md](findings/review-findings.md) |

Completed records compact to immutable Git references, not a second queue or archive. The linked historical trees are the exact pre-cleanup snapshot for completed N01–N09/F01–F06 work; new working evidence/refinements may use the original paths only for active or specifically needed work. Historical instructions in retained evidence describe the original execution; use current rules from [Governance](../docs/governance/execution-state.md). QA Patrol keeps its existing operational registers and single writer on `qa/patrol`; never copy that branch into dev.

Read the exact selected task/dependencies and needed evidence, not this entire tree.
