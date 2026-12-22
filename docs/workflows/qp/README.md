# Question Production — QP v1.1

PO-approved 2026-12-17 ICT. Standing workflow for Question Production within admitted module or correction scope. QP means **Question Production** here; QA-PATROL/QP-01–07 are separate exploratory test profiles. This folder is the normative authoring entry point, not a second runtime bank or independent execution authorization.

**PO-approved Quality Loop (2026-12-20 ICT):** For new admissions and expressly authorized future refinements, enforce [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) at each substantive node, including independent baseline, evidence score, mandatory gates and up to three corrections. No dependent progression before PASS. Existing Newbie and publication work unchanged.

## Read by assignment

The canonical assignment routes are in the structured metadata below (read manually when the resolver is unavailable). `guidance` includes the existing non-document inputs and applicability requirements. Shared authority and actual task-specific constraints still apply.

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
    "AGENT-ROLES",
    "CP-KNOWLEDGE"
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
      "id": "DEV-CONTENT-PUBLICATION-AUTOMATION",
      "when": "applicable:DEV-CONTENT-PUBLICATION-AUTOMATION"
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
        "QP-ASSESSMENT-DESIGN"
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
        "QP-ASSESSMENT-DESIGN"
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
        "QP-TECHNICAL-VALIDATION"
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
        "QP-QUALITY"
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
        "QP-TECHNICAL-VALIDATION"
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
      "requires": [],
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

Shared authority: [CP v2.2 index (same v2.1 rules and shared-knowledge amendment)](../cp/README.md), [CA-03 assessment](../../engineering/modules/quiz/question-bank-assessment.md), [CA-06 version/i18n](../../engineering/modules/content/versioning-i18n.md), [CA-08 acceptance](../../engineering/modules/content/validation-acceptance.md), [SYNC-02 publication](../../publication/dev-content-publication-automation.md), [module delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md), [MA](../../governance/agent-orchestration.md), [AR](../../governance/roles/README.md), [KG](../../governance/knowledge-gap-resolution.md), [assignment contract](../../governance/assignment-contract.md). Follow current approved operational contracts and actual implementation over obsolete physical-path examples. Do not read the whole repo or duplicate normative rules. Use exact revisions.

Canonical authoring source: repository-root question-bank/<domain>/<module>/<lesson>.json. Supabase is runtime source. Optional compact module evidence: docs/curriculum/<domain>/<module>/questions/ (blueprint, educational review, technical validation, acceptance; consolidate where practical). Reuse existing reports rather than duplicate or generate one report per worker/question. No alternate JSON bank, new schema, skills installation, component, engine, scheduler, or automatic hosted write from QP.

## Module delivery authority

For new module work, [Module Delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md) defines parent admission, delivery unit, shared handoffs, PO acceptance and separate publication. This workstream does not independently grant a claim, PR, merge or hosted authority. Previously approved corrections retain their exact scope.
