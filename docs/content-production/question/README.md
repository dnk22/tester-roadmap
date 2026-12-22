# Question production — QP

Use the [workflow](workflow.md) within approved scope. Resolve stage/role via Documentation Graph; read applicable [shared authoring](../shared-authoring-standards.md), [learning design](../learning-design-standards.md), [Governance](../../governance/README.md), Product Engineering and actual dependencies. Independent gate decisions follow the Verification Loop; no substantive Mít review.

## Read by assignment

<!-- docs-graph -->
```json
{
  "id": "QP-INDEX",
  "kind": "router",
  "workflow": "QP",
  "requires": [
    "VERIFICATION-LOOP",
    "QP-PRODUCTION-WORKFLOW",
    "MA-PROTOCOL",
    "AR-FRAMEWORK",
    "KG",
    "AGENT-ROLES"
  ],
  "conditional": [
    {
      "id": "CP-INDEX",
      "when": "applicable:CP-INDEX"
    },
    {
      "id": "QUESTION-BANK-ASSESSMENT",
      "when": "applicable:QUESTION-BANK-ASSESSMENT"
    },
    {
      "id": "CA-06",
      "when": "applicable:CA-06"
    },
    {
      "id": "CA-08",
      "when": "applicable:CA-08"
    },
    {
      "id": "MODULE-DELIVERY",
      "when": "applicable:MODULE-DELIVERY"
    }
  ],
  "routes": [
    {
      "stages": [
        "QP-01"
      ],
      "roles": [
        "AR-01"
      ],
      "requires": [
        "QP-ASSESSMENT-DESIGN",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Workflow QP-01, Assessment Design input contract, approved CP knowledge/lesson sources",
      "assignment": "AR-01 / QP-01"
    },
    {
      "stages": [
        "QP-02"
      ],
      "roles": [
        "AR-02"
      ],
      "requires": [
        "QP-ASSESSMENT-DESIGN",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Assessment Design, QP-01 handoff, approved objectives and lesson",
      "assignment": "AR-02 / QP-02"
    },
    {
      "stages": [
        "QP-03"
      ],
      "roles": [
        "AR-03"
      ],
      "requires": [
        "QP-QUALITY",
        "QP-TECHNICAL-VALIDATION",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Question Quality, blueprint and actual canonical schema; Technical Validation version rules",
      "assignment": "AR-03 / QP-03"
    },
    {
      "stages": [
        "QP-04"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "QP-EDUCATIONAL-QA",
        "QP-QUALITY",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Educational QA, Question Quality, blueprint, actual lesson and candidate bank",
      "assignment": "AR-06 / QP-04"
    },
    {
      "stages": [
        "QP-05"
      ],
      "roles": [
        "AR-07"
      ],
      "requires": [
        "QP-TECHNICAL-VALIDATION",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Technical Validation, candidate/diff and actual tests/schema",
      "assignment": "AR-07 / QP-05"
    },
    {
      "stages": [
        "QP-06"
      ],
      "roles": [
        "AR-08"
      ],
      "requires": [
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS",
        "QP-EDUCATIONAL-QA",
        "QP-TECHNICAL-VALIDATION",
        "EXECUTION-AUDIT"
      ],
      "guidance": "Workflow, applicable standards, actual integrated candidate and QA evidence",
      "assignment": "AR-08 / QP-06"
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
  "inputs": "Workflow QP-01–06 and QP-R01–08; actual parent approval and current MA/AR/KG"
}
```
<!-- /docs-graph -->

[Module Delivery](../../workflows/module-delivery/content-module-delivery-workflow-v2.0.md) owns admission, integrated delivery, PO acceptance and publication handoff. This workstream grants no independent task claim, merge, hosted operation or release. Use pinned verified shared CP knowledge; reuse exact applicable evidence and reverify affected changes. Accepted work is not reopened.
