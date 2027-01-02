# Question production — QP

Use the [workflow](workflow.md) within approved scope. Resolve stage/role via Documentation Graph; read applicable [shared authoring](../shared-authoring-standards.md), applicable groups in [Learning Vocabulary](../vocabulary/README.md), [learning design](../learning-design-standards.md), [Governance](../../governance/README.md), Product Engineering and actual dependencies. Independent gate decisions follow the Verification Loop; no substantive Mít review.

## Read by assignment

<!-- docs-graph -->
```json
{
  "id": "QP-INDEX",
  "kind": "router",
  "workflow": "QP",
  "requires": [
    "QP-PRODUCTION-WORKFLOW",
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER"
      ],
      "guidance": "Assessment Design, QP-01 handoff, approved objectives and lesson",
      "assignment": "AR-02 / QP-02"
    },
    {
      "stages": [
        "QP-01"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "QP-ASSESSMENT-DESIGN",
        "QP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Independent QP-01 review: derive expected knowledge and scope coverage from pinned objectives and taught CP, then review the brief and domain assessment profile; combine with QP-02 only for verified Standard risk under OPT-01.",
      "assignment": "AR-06 / QP-01 independent knowledge and coverage review"
    },
    {
      "stages": [
        "QP-02"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "QP-ASSESSMENT-DESIGN",
        "QP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Independent QP-02 review: baseline from approved objectives and taught CP; verify profile, coverage, presentation intent, cognitive demand and overlap before authoring; retain separate gate for high risk.",
      "assignment": "AR-06 / QP-02 independent blueprint review"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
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
        "EXECUTION-AUDIT",
        "VERIFICATION-LOOP"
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
      "requires": [
        "VERIFICATION-LOOP",
        "MA-PROTOCOL"
      ],
      "guidance": "Resolve actual parent approval, scope, inputs, dependencies, applicable stages and independent review; this is not execution permission.",
      "assignment": "MIT / PARENT"
    }
  ],
  "inputs": "Workflow QP-01–06 and ALIGN-R01–08; actual parent approval and current MA/AR/KG",
  "capabilities": [
    {"id": "CAP-QP-01","name": "Assessment knowledge inheritance","requires": ["CAP-CP-HANDOFF"],"input": "Pinned verified CP and approved objectives","output": "Assessment coverage and knowledge handoff","gate": "Independent scope/knowledge gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "QP","stage": "QP-01"},"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"feedbackTo": ["CAP-CP-02","CAP-CP-04"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-QP-02","name": "Assessment design","requires": ["CAP-QP-01"],"input": "Verified taught scope and coverage","output": "Reviewed assessment blueprint","gate": "Independent design gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "QP","stage": "QP-02"},"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-QP-03","name": "Question authoring","requires": ["CAP-QP-02"],"input": "Reviewed blueprint and canonical schema","output": "Candidate bank with correct answers and feedback","gate": "Independent bank gate","route": {"workflow": "QP","stage": "QP-03"},"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-QP-04","name": "Educational question QA","requires": ["CAP-QP-03"],"input": "Actual bank and frozen probes","output": "Independent educational findings and evidence","gate": "QP-04","route": {"workflow": "QP","stage": "QP-04"},"feedbackTo": ["CAP-QP-01","CAP-QP-02","CAP-QP-03"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-QP-05","name": "Question technical validation","requires": ["CAP-QP-03"],"input": "Exact bank and actual schema/version contracts","output": "Independent technical validation evidence","gate": "QP-05","route": {"workflow": "QP","stage": "QP-05"},"feedbackTo": ["CAP-QP-03"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-QP-06","name": "Question final review","requires": ["CAP-QP-04","CAP-QP-05"],"input": "Reviewed bank and QA evidence","output": "Reviewed question bank handoff","gate": "QP-06 independent review","route": {"workflow": "QP","stage": "QP-06"},"coordinatedBy": "CAP-ORCHESTRATE"}
  ]
}
```
<!-- /docs-graph -->

[Module Delivery](../../delivery/module-delivery.md) owns admission, integrated delivery, PO acceptance and publication handoff. This workstream grants no independent task claim, merge, hosted operation or release. Use pinned verified shared CP knowledge; reuse exact applicable evidence and reverify affected changes. Accepted work is not reopened.
