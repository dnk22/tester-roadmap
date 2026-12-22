# Practice Production — PP v1.1

PO-approved 2026-12-17 ICT — PP v1.0 standing standard for Practice work within admitted scope. Read [PP index](README.md) and the actual approved scope. No new task, dependency, schema, engine, hosted mutation or release authority.

Skill-first, Feedback-first, Client-first, Component-standardized and Demand-driven. Practice is learning by doing, not an examination or certification. Incrementally refine standards using actual exercises; do not implement speculative engines or blanket retrofits.

**PO-approved Quality Loop (2026-12-20 ICT):** For new admissions and expressly authorized future refinements, enforce [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) at each substantive node, including independent baseline, evidence score, mandatory gates and up to three corrections. No dependent progression before PASS. Existing Newbie and publication work unchanged.

## Read by assignment

The canonical assignment routes are in the structured metadata below (read manually when the resolver is unavailable). `guidance` includes the existing non-document inputs and applicability requirements. Shared authority and actual task-specific constraints still apply.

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
    "AGENT-ROLES",
    "CP-KNOWLEDGE"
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
    },
    {
      "id": "CONTENT-AUTHORING-GUIDE",
      "when": "applicable:CONTENT-AUTHORING-GUIDE"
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
        "PP-KNOWLEDGE-SKILLS-ANALYSIS"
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
        "PP-DESIGN"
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
        "PP-SCENARIO-TEST-DATA"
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
        "PP-EVALUATION"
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
        "TECHNOLOGY-STACK"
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
        "TECHNOLOGY-STACK"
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
        "PP-EDUCATIONAL-QA"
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
        "PRACTICE-UI-DESIGN-SYSTEM"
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
        "EXECUTION-AUDIT"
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
        "PP-EVALUATION"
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

## Shared authority

[CA-04 Practice Architecture](../../engineering/modules/practice/practice-architecture.md), [ENG-03 Practice Engine](../../engineering/modules/practice/practice-engine.md), [Practice UI Design System / PL-01–10](../../engineering/ui/design-system.md), [Interactive Content Architecture](../../engineering/modules/learning/interactive-content-architecture.md), [CA-06 version/i18n](../../engineering/modules/content/versioning-i18n.md), [CA-07 publication](../../publication/content-publication.md), [CA-08 acceptance](../../engineering/modules/content/validation-acceptance.md), [CP knowledge](../cp/knowledge-research-standard.md), [QP](../qp/README.md), [module delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md), [authoring guide](../content-authoring-guide.md), [MA](../../governance/agent-orchestration.md), [AR](../../governance/roles/README.md), [KG](../../governance/knowledge-gap-resolution.md), [assignment contract](../../governance/assignment-contract.md).

Actual approved technical contracts remain binding. Read only relevant documents by assignment/revision; no duplicate policy set, runtime taxonomy or separate worker pool.

Canonical Practice definitions remain Git JSON under `website/src/content/practices/`; feature code remains under `website/src/features/practice/` with explicit registry and actual supported variants. Optional compact evidence under `docs/curriculum/<domain>/<module>/practice/` or the existing task reports; no mandatory per-worker files, new schema or extra PRs. From N02 use one module content PR, independent review/PO acceptance and guarded release rules per Delivery v2.0. Current System Observation is a reference, not a mandatory template or retrofit target.

## Module delivery authority

For new module work, [Module Delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md) defines parent admission, delivery unit, shared handoffs, PO acceptance and separate publication. This workstream does not independently grant a claim, PR, merge or hosted authority. Previously approved corrections retain their exact scope.
Apply its autonomous Practice discovery rule: PP-01/02 within every admitted module with independent AR-06 review, PP-03–08 as relevant to selected activities; justify none where appropriate. No artificial exercise or hidden scope expansion.
