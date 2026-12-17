# CD v1.0 — Corrective Development

PO approved 2026-12-17 ICT. Feature First — Corrective Development When Idle. One logical corrective delivery team under Mít, not an extra Dot, scheduler or standing worker pool. Resolve evidenced BUG/CR and eligible review findings; no speculative code optimization, duplicate-code audit or unrelated refactor.

The canonical assignment routes are in the structured metadata below (read manually when the resolver is unavailable). `guidance` includes the existing non-document inputs and applicability requirements. Shared authority and actual task-specific constraints still apply.

<!-- docs-graph -->
```json
{
  "id": "CD-INDEX",
  "kind": "router",
  "workflow": "CD",
  "requires": [
    "CD-DEVELOPMENT-WORKFLOW",
    "CD-DEVELOPMENT-RULES",
    "CD-FINDING-INTAKE",
    "CD-CHANGE-AUTHORIZATION",
    "CD-OPERATION",
    "MA-PROTOCOL",
    "AR-FRAMEWORK",
    "KG",
    "AGENT-ROLES"
  ],
  "conditional": [
    {
      "id": "DEV-WORKFLOW",
      "when": "applicable:DEV-WORKFLOW"
    },
    {
      "id": "EXEC-STATE",
      "when": "applicable:EXEC-STATE"
    },
    {
      "id": "QA-INDEX",
      "when": "applicable:QA-INDEX"
    },
    {
      "id": "QA-FINDING-MANAGEMENT",
      "when": "applicable:QA-FINDING-MANAGEMENT"
    }
  ],
  "routes": [
    {
      "stages": [
        "SOLUTION"
      ],
      "roles": [
        "AR-01",
        "AR-04",
        "AR-05"
      ],
      "requires": [
        "CD-SOLUTION"
      ],
      "guidance": "Solution, applicable approved product/specification",
      "assignment": "AR-01/04/05 solution"
    },
    {
      "stages": [
        "IMPLEMENTATION"
      ],
      "roles": [
        "AR-05",
        "AR-03"
      ],
      "requires": [
        "CD-IMPLEMENTATION"
      ],
      "guidance": "Implementation, admitted batch scope",
      "assignment": "AR-05/03 implementation"
    },
    {
      "stages": [
        "QA"
      ],
      "roles": [
        "AR-07",
        "AR-04",
        "AR-06"
      ],
      "requires": [
        "CD-QA"
      ],
      "guidance": "Corrective QA, actual acceptance criteria",
      "assignment": "AR-07/04/06 QA"
    },
    {
      "stages": [
        "REVIEW"
      ],
      "roles": [
        "AR-08",
        "MIT"
      ],
      "requires": [
        "CD-REVIEW",
        "CD-CHANGE-AUTHORIZATION",
        "CD-OPERATION"
      ],
      "guidance": "Review, Authorization, Operation",
      "assignment": "AR-08/Mít review"
    },
    {
      "stages": [
        "PARENT"
      ],
      "roles": [
        "MIT"
      ],
      "requires": [],
      "guidance": "Resolve actual parent approval, scope, inputs, dependencies, applicable stages and independent review; this is not execution permission.",
      "assignment": "MIT / PARENT"
    }
  ],
  "inputs": "Workflow, Rules, Intake, Authorization, Operation"
}
```
<!-- /docs-graph -->

Shared authorities: [Development Workflow](../workflows/development/development-workflow.md), [Implementation Status](../workflows/development/implementation-status.md), [MA](../agents/multi-agent-execution-protocol.md), [AR](../agents/role-framework.md), [KG](../agents/knowledge-gap-protocol.md), [Assignment](../agents/task-assignment-contract.md), [QA-PATROL](../qa/README.md), [Findings management](../qa/finding-management-standard.md). Existing 30-minute intake is the only CD intake; QA-PATROL keeps its separate six-hour cadence and read-only discovery/retest role. Standing L1/L2 admission and L1 conditional dev merge are narrow PO delegations; no other approval or release authority expanded. No batch preclaimed by this approval. No PROD, hosted writes, new tooling/cost or AT suite.

Apply [CD-R26 — Ready-to-Merge Completion](corrective-operation-standard.md#cd-r26--ready-to-merge-completion) and the canonical Feature First operation standard; the exception does not expand admission or risk/merge authority.
