# Practice production — PP

Use the [workflow](workflow.md) within approved scope. Resolve stage/role via Documentation Graph; read applicable [shared authoring](../shared-authoring-standards.md), [learning design](../learning-design-standards.md), [Governance](../../governance/README.md), Product Engineering and actual dependencies. Independent gate decisions follow the Verification Loop; no substantive Mít review.

## Read by assignment

<!-- docs-graph -->
```json
{
  "id": "PP-INDEX",
  "kind": "router",
  "workflow": "PP",
  "requires": [
    "VERIFICATION-LOOP",
    "PP-PRODUCTION-WORKFLOW",
    "MA-PROTOCOL",
    "AR-FRAMEWORK",
    "KG",
    "AGENT-ROLES"
  ],
  "conditional": [
    {
      "id": "PRACTICE-ARCHITECTURE",
      "when": "applicable:PRACTICE-ARCHITECTURE"
    },
    {
      "id": "WEB-05-PRACTICE-ENGINE",
      "when": "applicable:WEB-05-PRACTICE-ENGINE"
    },
    {
      "id": "PRACTICE-UI-DESIGN-SYSTEM",
      "when": "applicable:PRACTICE-UI-DESIGN-SYSTEM"
    },
    {
      "id": "INTERACTIVE-CONTENT-ARCHITECTURE",
      "when": "applicable:INTERACTIVE-CONTENT-ARCHITECTURE"
    },
    {
      "id": "CA-06",
      "when": "applicable:CA-06"
    },
    {
      "id": "CONTENT-PUBLICATION",
      "when": "applicable:CONTENT-PUBLICATION"
    },
    {
      "id": "CA-08",
      "when": "applicable:CA-08"
    },
    {
      "id": "QP-INDEX",
      "when": "applicable:QP-INDEX"
    },
    {
      "id": "MODULE-DELIVERY",
      "when": "applicable:MODULE-DELIVERY"
    }
  ],
  "routes": [
    {
      "stages": [
        "PP-01"
      ],
      "roles": [
        "AR-01"
      ],
      "requires": [
        "PP-KNOWLEDGE-SKILLS-ANALYSIS",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Knowledge & Skills Analysis, approved CP knowledge and actual curriculum",
      "assignment": "AR-01 / PP-01"
    },
    {
      "stages": [
        "PP-02"
      ],
      "roles": [
        "AR-02"
      ],
      "requires": [
        "PP-DESIGN",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Practice Design, verified blueprint and objectives",
      "assignment": "AR-02 / PP-02"
    },
    {
      "stages": [
        "PP-03"
      ],
      "roles": [
        "AR-02",
        "AR-03"
      ],
      "requires": [
        "PP-SCENARIO-TEST-DATA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Scenario & Test Data, reviewed design and knowledge",
      "assignment": "AR-02/03 / PP-03"
    },
    {
      "stages": [
        "PP-04"
      ],
      "roles": [
        "AR-02",
        "AR-03"
      ],
      "requires": [
        "PP-EVALUATION",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Evaluation, scenario, outcome; AR-05 verifies feasibility",
      "assignment": "AR-02/03 / PP-04"
    },
    {
      "stages": [
        "PP-05"
      ],
      "roles": [
        "AR-04",
        "AR-05"
      ],
      "requires": [
        "PP-PRESENTATION",
        "PP-SANDBOX",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CODING",
        "WEBSITE-ARCHITECTURE",
        "TECHNOLOGY-STACK",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Presentation, Sandbox, design/evaluation and actual component contracts",
      "assignment": "AR-04/05 / PP-05"
    },
    {
      "stages": [
        "PP-06"
      ],
      "roles": [
        "AR-05"
      ],
      "requires": [
        "PP-PRESENTATION",
        "PP-SANDBOX",
        "PP-EVALUATION",
        "PP-TECHNICAL-VALIDATION",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CODING",
        "WEBSITE-ARCHITECTURE",
        "TECHNOLOGY-STACK",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Reviewed handoffs, Presentation, Sandbox, Evaluation, Technical Validation, actual source and applicable skills",
      "assignment": "AR-05 / PP-06"
    },
    {
      "stages": [
        "PP-07"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "PP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Educational QA, actual candidate, all relevant educational standards",
      "assignment": "AR-06 / PP-07"
    },
    {
      "stages": [
        "PP-08"
      ],
      "roles": [
        "AR-07"
      ],
      "requires": [
        "PP-TECHNICAL-VALIDATION",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Technical Validation, actual exact candidate, applicable sandbox/assessment/UI/data contracts",
      "assignment": "AR-07 / PP-08"
    },
    {
      "stages": [
        "FINAL"
      ],
      "roles": [
        "AR-08"
      ],
      "requires": [
        "EXECUTION-AUDIT",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Workflow, applicable standards, actual integrated candidate and QA evidence",
      "assignment": "AR-08 / final review"
    },
    {
      "stages": [
        "PP-04"
      ],
      "roles": [
        "AR-05"
      ],
      "requires": [
        "PP-EVALUATION",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Verify feasibility against scenario, outcomes and actual approved contracts.",
      "assignment": "AR-05 / PP-04"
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
  "inputs": "Workflow PP-01–08 and PP-R01–12, parent approval, current MA/AR/KG"
}
```
<!-- /docs-graph -->

[Module Delivery](../../workflows/module-delivery/content-module-delivery-workflow-v2.0.md) owns admission, integrated delivery, PO acceptance and publication handoff. This workstream grants no independent task claim, merge, hosted operation or release. Use pinned verified shared CP knowledge; reuse exact applicable evidence and reverify affected changes. Accepted work is not reopened.
