# Governance and Agent Harness

<!-- docs-graph -->
```json
{
  "id": "GOVERNANCE",
  "kind": "router",
  "related": [
    "AGENT-ROLES",
    "MA-PROTOCOL",
    "ASSIGNMENT",
    "KG",
    "AR-FRAMEWORK",
    "DEV-INTAKE",
    "DOC-GRAPH",
    "EXECUTION-GRAPH",
    "VERIFICATION-LOOP",
    "EXECUTABLE-GUARDRAILS",
    "EXECUTION-AUDIT",
    "HARNESS-EVALUATION",
    "ES-RULES"
  ]
}
```
<!-- /docs-graph -->

Standing rules; only PO-authorized governance revisions change them. Load only applicable context, not entire folders.

| Function | Canonical source |
| --- | --- |
| Authority | [Project governance](project-governance.md) |
| Orchestration and model | [Agent orchestration](agent-orchestration.md) |
| Assignment and knowledge gaps | [Assignment contract](assignment-contract.md), [Knowledge gap resolution](knowledge-gap-resolution.md) |
| Role-specific competency | [Role profiles](roles/README.md) |
| Execution state | [Task lifecycle and records](execution-state.md) |
| Context and intake | [Context loading](harness/context-loading.md) |
| Knowledge/Execution Graph | [Documentation graph](harness/documentation-graph.md), [Execution graph](harness/execution-graph.md) |
| Verification | [Verification loop](harness/verification-loop.md) · [Producer checkpoint guide](harness/verification-producer.md) |
| Enforcement and audit | [Executable guardrails](harness/executable-guardrails.md), [Execution audit](harness/execution-audit.md), [Harness evaluation](harness/harness-evaluation.md) |

Management data (queue, task records, findings, execution reports, PR/CI evidence) are queried separately. They are not knowledge nodes. [Development Workflow](../delivery/development-workflow.md) owns Git/CI/release; [Product Engineering](../engineering/README.md) owns implementation contracts. Graph routes context, never admission or PASS.
