# QA-PATROL v2.0 — Continuous Product Quality & Improvement

PO approved 2026-12-17 ICT. One patrol team, one existing QA schedule revised to every six hours, one Mít orchestrator. Under MA-01 actual qualified child testers perform all journeys, testing and substantive findings/retest; Mít only coordinates, checks evidence provenance/completeness and records authorized findings in Git. No solo fallback when a child cannot launch. Find actual Bugs and propose useful product CRs. No separate UX-PATROL, AT suite, corrective-development authority, product edits, code-quality optimization or duplicate-code audit. The scope is open-ended user-facing quality, not a mandatory checklist.

Actual patrol sessions retain the applicable [Execution Report gate](../agents/multi-agent-execution-protocol.md#execution-report-gate) report and independent AR-08 process audit receipt within existing qa/patrol evidence. Record actual child tester roles, journeys, evidence and limitations; no process-audit expansion into corrective development, real learner data or source writes. Urgent findings remain reportable immediately, even if the independent audit is pending or blocked; preserve the existing session timebox and cadence.

## Read by assignment
The canonical assignment routes are in the structured metadata below (read manually when the resolver is unavailable). `guidance` includes the existing non-document inputs and applicability requirements. Shared authority and actual task-specific constraints still apply.

<!-- docs-graph -->
```json
{
  "id": "QA-INDEX",
  "kind": "router",
  "workflow": "QA",
  "requires": [
    "QA-WORKFLOW",
    "QA-RULES",
    "QA-DAILY-OPERATION",
    "QA-FINDING-MANAGEMENT",
    "QA-COVERAGE-TRACKING",
    "MA-PROTOCOL",
    "AR-FRAMEWORK",
    "KG",
    "AGENT-ROLES"
  ],
  "conditional": [
    {
      "id": "PRACTICE-UI-DESIGN-SYSTEM",
      "when": "applicable:PRACTICE-UI-DESIGN-SYSTEM"
    }
  ],
  "routes": [
    {
      "stages": [
        "EXPLORATION"
      ],
      "roles": [
        "AR-07"
      ],
      "requires": [
        "QA-EXPLORATORY-TESTING",
        "QA-FINDING-EVIDENCE"
      ],
      "guidance": "Exploratory testing, Evidence, relevant approved product contract",
      "assignment": "AR-07 / exploration"
    },
    {
      "stages": [
        "CR"
      ],
      "roles": [
        "ANY"
      ],
      "requires": [
        "QA-QUALITY-ASSESSMENT",
        "QA-PRODUCT-IMPROVEMENT",
        "QA-FINDING-EVIDENCE"
      ],
      "guidance": "Quality assessment, Product improvement, Evidence",
      "assignment": "AR-04 / UX, any role proposing CR"
    },
    {
      "stages": [
        "VERIFICATION"
      ],
      "roles": [
        "AR-08"
      ],
      "requires": [
        "QA-FINDING-EVIDENCE",
        "QA-FINDING-MANAGEMENT"
      ],
      "guidance": "Evidence, Findings, actual observation/contract",
      "assignment": "AR-08 / verification"
    },
    {
      "stages": [
        "UX"
      ],
      "roles": [
        "AR-04"
      ],
      "requires": [
        "QA-QUALITY-ASSESSMENT",
        "QA-PRODUCT-IMPROVEMENT",
        "QA-FINDING-EVIDENCE"
      ],
      "guidance": "Quality assessment, Product improvement, Evidence",
      "assignment": "AR-04 / UX"
    },
    {
      "stages": [
        "ANY"
      ],
      "roles": [
        "CHILD"
      ],
      "requires": [
        "QA-AGENT-COMPETENCY-PROFILES"
      ],
      "guidance": "Competency profiles, applicable standards and bounded assignment",
      "assignment": "Any assigned child"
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
  "inputs": "Workflow, Rules, Daily operation, Findings, Coverage"
}
```
<!-- /docs-graph -->

Shared authority: [MA](../agents/multi-agent-execution-protocol.md), [AR](../agents/role-framework.md), [assignment](../agents/task-assignment-contract.md), [KG](../agents/knowledge-gap-protocol.md), [UI feedback](../engineering/ui/design-system.md), existing shared and feature-specific specs. Read only applicable documents. Current approved v2.0 supersedes v1.3 bug-only limits, old daily/two-hour cadence and conflicting patrol-specific role restrictions; safety/cost/one-writer rules remain; all parent/child executions follow current [MA-03 Quality First](../agents/multi-agent-execution-protocol.md#ma-03--model-selection-and-resource-budget) within the existing patrol bounds. Immutable historical prompt/evidence retain their original versions.

Operational records on qa/patrol only: docs/qa/patrol-coverage.md and docs/qa/patrol-findings.md. Do not merge QA records into dev/main. Legacy bug-register path is retired; its original evidence remains in immutable Git history. Existing architecture review-findings.md on dev is separate and unchanged. Coverage and findings are not execution authority; separate [CD v1.0](../cd/README.md) governs idle-only corrective implementation. Runtime schedule configuration is separate from Git policy; revise the existing QA schedule only, verify actual cadence, never create a duplicate.

Apply [QA-R34 — Retest First](coverage-tracking-standard.md) for eligible deployed retests before changed-area checks or new exploration. Retest does not grant CD authority.
