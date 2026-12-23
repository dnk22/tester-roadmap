# Corrective Development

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
    "CD-OPERATION",
    "CD-CHANGE-AUTHORIZATION",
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
        "CD-SOLUTION"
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
        "AR-08"
      ],
      "requires": [
        "CD-QA",
        "CD-CHANGE-AUTHORIZATION",
        "CD-OPERATION"
      ],
      "guidance": "Review, Authorization, Operation",
      "assignment": "AR-08 independent review"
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
  "inputs": "Workflow, operation/intake, authorization and current finding evidence",
  "related": [
    "QUALITY-IMPROVEMENT"
  ],
  "capabilities": [
    {"id": "CAP-CD-REPRODUCE", "name": "Corrective reproduction and impact", "requires": [], "input": "Reconciled CD-01 intake with pinned finding, current evidence and Feature First gate", "output": "Scoped reproducible defect or qualified hypothesis", "gate": "CD-02 and applicable idle/read-only gates", "actors": ["AR-07", "AR-05"], "standards": ["CD-DEVELOPMENT-WORKFLOW", "CD-OPERATION"], "conditional": [{"id": "CAP-QA-FINDING-VERIFY", "when": "Patrol-sourced finding; review findings may be separately eligible"}], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CD-DESIGN", "name": "Corrective solution design", "requires": ["CAP-CD-REPRODUCE"], "input": "Verified cause or qualified hypothesis", "output": "Minimal solution and acceptance/risk proposal", "gate": "CD-03, no code before admission", "route": {"workflow": "CD", "stage": "SOLUTION"}, "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CD-ADMIT", "name": "Corrective admission", "requires": ["CAP-CD-DESIGN"], "input": "Risk, scope, finding pins and feature-first gate", "output": "Actual authorized claim", "gate": "CD-04, L1/L2/L3 authority and no overlapping writer", "actors": ["MIT"], "standards": ["CD-CHANGE-AUTHORIZATION", "CD-OPERATION"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CD-IMPLEMENT", "name": "Corrective implementation", "requires": ["CAP-CD-ADMIT"], "input": "Admitted corrective scope and design", "output": "Scoped patch and checkpoint evidence", "gate": "CD-05", "route": {"workflow": "CD", "stage": "IMPLEMENTATION"}, "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CD-QA", "name": "Corrective independent QA", "requires": ["CAP-CD-IMPLEMENT"], "input": "Actual candidate and repro/regression scope", "output": "Independent findings and retest evidence", "gate": "CD-06", "route": {"workflow": "CD", "stage": "QA"}, "feedbackTo": ["CAP-CD-DESIGN", "CAP-CD-IMPLEMENT"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CD-REVIEW", "name": "Corrective independent review", "requires": ["CAP-CD-QA"], "input": "Exact candidate and evidence", "output": "Independent review and audit assessment", "gate": "CD-07 and applicable Execution Report gate", "route": {"workflow": "CD", "stage": "REVIEW"}, "coordinatedBy": "CAP-ORCHESTRATE", "verifiedBy": ["CAP-EXECUTION-AUDIT"]},
    {"id": "CAP-CD-INTEGRATE", "name": "Corrective integration", "requires": ["CAP-CD-REVIEW"], "input": "Exact candidate, CI/protections and appropriate authority", "output": "Verified source integration", "gate": "CD-08 and CD-R26/Feature First boundaries", "actors": ["MIT"], "standards": ["CD-OPERATION", "DEV-WORKFLOW"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CD-HANDOFF", "name": "Corrective deployed retest handoff", "requires": ["CAP-CD-INTEGRATE"], "input": "Verified integration and finding links", "output": "Awaiting-retest evidence and coverage", "gate": "CD-09; no deployed closure without actual retest", "actors": ["MIT"], "standards": ["CD-OPERATION", "QA-COVERAGE-TRACKING"], "coordinatedBy": "CAP-ORCHESTRATE"}
  ]
}
```
<!-- /docs-graph -->

Shared authorities: [Development Workflow](../../delivery/development-workflow.md), [Implementation Status](../../../execution/task-index.md), [MA](../../governance/agent-orchestration.md), [AR](../../governance/roles/README.md), [KG](../../governance/knowledge-gap-resolution.md), [Assignment](../../governance/assignment-contract.md), [QA-PATROL](../patrol/README.md), [Findings management](../findings-standard.md). Existing 30-minute intake is the only CD intake; QA-PATROL keeps its separate six-hour cadence and read-only discovery/retest role. Standing L1/L2 admission and L1 conditional dev merge are narrow PO delegations; no other approval or release authority expanded. No batch preclaimed by this approval. No PROD, hosted writes, new tooling/cost or AT suite.
