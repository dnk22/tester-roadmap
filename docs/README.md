# TesterLab — Documentation index

<!-- docs-graph -->
```json
{
  "id": "DOCS-INDEX",
  "kind": "router",
  "related": [
    "PRODUCT-ENGINEERING",
    "GOVERNANCE",
    "CONTENT-PRODUCTION",
    "QUALITY",
    "DELIVERY"
  ]
}
```
<!-- /docs-graph -->

This index routes current knowledge; it does not grant execution authority. Start with [AGENTS](../AGENTS.md), the selected task and applicable rules.

| Knowledge system | Canonical entry point |
| --- | --- |
| Product Engineering | [Engineering](engineering/README.md) |
| Governance & Agent Harness | [Governance](governance/README.md) |
| Content Production | [CP / QP / PP](content-production/README.md) |
| Quality & Corrective Development | [Quality](quality/README.md) |
| Delivery & Operations | [Delivery](delivery/README.md) |

## Separate scoped inputs (not Knowledge Graph)

- [Curriculum](../curriculum/README.md): roadmap and approved module blueprints. Read only the selected domain/module and its relevant prerequisites.
- [Execution](../execution/README.md): task state, task-specific decisions, findings and evidence. Read only the selected task, actual dependencies and applicable evidence. Use the exact pinned approved revision; a current navigation copy is not execution authority.
- [Execution state rules](governance/execution-state.md) and [context-loading rules](governance/harness/context-loading.md) remain knowledge. QA Patrol records remain on their operational branch.

Each standing rule has one canonical owner. Only PO-authorized decisions change rules; only authorized writers change live execution state.
