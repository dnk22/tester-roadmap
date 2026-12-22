# Lesson Production — CP v3.0

Documentation organization revision, 2026-12-17 ICT. Carries forward PO-approved CP v2.1 and its 2026-12-17 shared-knowledge amendment without changing CP-01–09, CP-R01–12, REF/PED/VIS/SUM/EDU, role assignments, gates or task-specific exceptions. Content-first, Component-standardized. Standing method for Lesson work within admitted scope, not execution authorization. The [v2.1 source at its immutable commit](https://github.com/dnk22/tester-roadmap/blob/a9935405a91fe34c6e8e4f8f51362697b699338e/sources/specifications/content-architecture/content-production-workflow.md) remains historical evidence.

**PO-approved Tester-first Knowledge amendment (2026-12-18 ICT):** Apply [CP-R13](instructional-design-standard.md#standing-rules) in knowledge research and instructional design, with [EDU-11](lesson-educational-qa.md#educational-qa) at independent educational review. The amendment applies to newly admitted lessons and expressly scoped refinements; it does not reopen accepted lessons, change the CP stages or displace PED-02.

**PO-approved CP v2.3 quality refinement (2026-12-19 ICT), following the N03–N09 knowledge/PDF review at `bc41bee927741a6d1282cc93289f8d3b0dc420c3`.** Strengthens actual knowledge depth, concept-first pedagogy, semantic visuals, standalone Summary and evidence-based Educational QA in the existing stages. See [workflow amendment](content-production-workflow.md#po-amendment--knowledge-depth-and-educational-quality-2026-12-19-ict). Read only applicable stage standards; no new workflow, agent, mandatory file, quota or approval stage. Applies to newly admitted lessons and expressly scoped refinements; preserve existing claims, approved revisions and publication authority. N03–N09 remedial groups remain separately admitted; N01/N02 excluded from that review, no changes to Quiz/Practice scope.

**PO-approved Quality Loop (2026-12-20 ICT):** For new admissions and expressly authorized future refinements, enforce [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) at each substantive node, including independent baseline, evidence score, mandatory gates and up to three corrections. No dependent progression before PASS. Existing Newbie and publication work unchanged.

**PO-approved hard learning-experience gates (2026-12-22 ICT):** [CP-QG01–10](content-production-workflow.md#po-amendment--hard-learning-experience-gates-2026-12-22-ict) govern newly admitted and expressly refined substantive lessons at existing CP/QL/MP checkpoints. Apply the linked stage standards for worked examples, semantic representation, embedded learner decision/feedback, resolved density diagnostics and exact-candidate browser/PDF evidence. This supersedes conflicting optionality without changing role independence, publication or unchanged historical acceptance.

## Read by assignment

The canonical assignment routes are in the structured metadata below (read manually when the resolver is unavailable). `guidance` includes the existing non-document inputs and applicability requirements. Shared authority and actual task-specific constraints still apply. Each assigned CP role/agent must read its own applicable stage standards at the approved revision before execution, not use a parent summary as a substitute. Mít resolves and verifies the role's read scope; unrelated agents and idle intake do not read CP by default. Module-specific review feedback is supplied only to the roles whose assignment it affects; it is not a standing CP rule or a new required read for other modules. Apply the existing Educational QA and review gates; when actual output falls short, correct the scoped findings on the existing PR before PO acceptance.

<!-- docs-graph -->
```json
{
  "id": "CP-INDEX",
  "kind": "router",
  "workflow": "CP",
  "requires": [
    "VERIFICATION-LOOP",
    "CP-CONTENT-PRODUCTION-WORKFLOW",
    "MA-PROTOCOL",
    "AR-FRAMEWORK",
    "KG",
    "AGENT-ROLES"
  ],
  "conditional": [
    {
      "id": "LESSON-ARCHITECTURE",
      "when": "applicable:LESSON-ARCHITECTURE"
    },
    {
      "id": "LESSON-CONTENT-DESIGN-SYSTEM",
      "when": "applicable:LESSON-CONTENT-DESIGN-SYSTEM"
    },
    {
      "id": "INTERACTIVE-CONTENT-ARCHITECTURE",
      "when": "applicable:INTERACTIVE-CONTENT-ARCHITECTURE"
    },
    {
      "id": "MEDIA-REFERENCES-PDF",
      "when": "applicable:MEDIA-REFERENCES-PDF"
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
      "id": "LESSON-PDF-PIPELINE",
      "when": "applicable:LESSON-PDF-PIPELINE"
    },
    {
      "id": "CONTENT-AUTHORING-GUIDE",
      "when": "applicable:CONTENT-AUTHORING-GUIDE"
    },
    {
      "id": "MODULE-DELIVERY",
      "when": "applicable:MODULE-DELIVERY"
    }
  ],
  "routes": [
    {
      "stages": [
        "CP-01",
        "CP-02"
      ],
      "roles": [
        "AR-01"
      ],
      "requires": [
        "CP-KNOWLEDGE",
        "CP-INSTRUCTIONAL-DESIGN",
        "CP-PRESENTATION"
      ],
      "guidance": "Knowledge Research, actual objectives, existing component and source contracts; relevant Instructional Design and Presentation rules",
      "assignment": "AR-01 / CP-01–02"
    },
    {
      "stages": [
        "CP-03"
      ],
      "roles": [
        "AR-02"
      ],
      "requires": [
        "CP-INSTRUCTIONAL-DESIGN"
      ],
      "guidance": "Instructional Design, verified CP-02 handoff, material outcome probes, worked example, representation and embedded action plans",
      "assignment": "AR-02 / CP-03"
    },
    {
      "stages": [
        "CP-04"
      ],
      "roles": [
        "AR-03"
      ],
      "requires": [
        "CP-KNOWLEDGE-SUMMARY",
        "CP-INSTRUCTIONAL-DESIGN"
      ],
      "guidance": "Knowledge Summary & References, Instructional Design, research and reviewed plan",
      "assignment": "AR-03 / CP-04"
    },
    {
      "stages": [
        "CP-05",
        "CP-06"
      ],
      "roles": [
        "AR-04"
      ],
      "requires": [
        "CP-PRESENTATION",
        "CP-INSTRUCTIONAL-DESIGN",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM"
      ],
      "guidance": "Presentation, Instructional Design, reviewed Summary and actual component contracts; AR-05 assists CP-06 as needed",
      "assignment": "AR-04 / CP-05–06"
    },
    {
      "stages": [
        "CP-07"
      ],
      "roles": [
        "AR-05"
      ],
      "requires": [
        "CP-PRESENTATION",
        "CP-INSTRUCTIONAL-DESIGN",
        "CP-KNOWLEDGE-SUMMARY",
        "CP-TECHNICAL-VALIDATION",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CODING",
        "WEBSITE-ARCHITECTURE",
        "TECHNOLOGY-STACK"
      ],
      "guidance": "Presentation, Instructional Design, Summary & References, Technical Validation, actual source and reviewed handoffs; AR-03 assists as needed",
      "assignment": "AR-05 / CP-07"
    },
    {
      "stages": [
        "CP-08"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "CP-EDUCATIONAL-QA"
      ],
      "guidance": "Frozen independent probes, actual Summary/MDX/PDF, rendered representation, feedback and transfer, applicable QP/PP alignment",
      "assignment": "AR-06 / CP-08"
    },
    {
      "stages": [
        "CP-09"
      ],
      "roles": [
        "AR-07"
      ],
      "requires": [
        "CP-TECHNICAL-VALIDATION",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM"
      ],
      "guidance": "Technical Validation, actual exact-candidate full render, interaction and fallback, scoped tests, PDF and MP evidence",
      "assignment": "AR-07 / CP-09"
    },
    {
      "stages": [
        "FINAL"
      ],
      "roles": [
        "AR-08"
      ],
      "requires": [
        "CP-EDUCATIONAL-QA",
        "CP-TECHNICAL-VALIDATION",
        "EXECUTION-AUDIT"
      ],
      "guidance": "Applicable standards, actual integrated source/render/PDF and interaction evidence, QA and Execution Report audit",
      "assignment": "AR-08 / final review"
    },
    {
      "stages": [
        "CP-06"
      ],
      "roles": [
        "AR-05"
      ],
      "requires": [
        "CP-PRESENTATION",
        "CP-INSTRUCTIONAL-DESIGN",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CODING",
        "WEBSITE-ARCHITECTURE",
        "TECHNOLOGY-STACK"
      ],
      "guidance": "Assist AR-04 with actual reviewed Summary and component contracts when assigned.",
      "assignment": "AR-05 / CP-06"
    },
    {
      "stages": [
        "CP-07"
      ],
      "roles": [
        "AR-03"
      ],
      "requires": [
        "CP-PRESENTATION",
        "CP-INSTRUCTIONAL-DESIGN",
        "CP-KNOWLEDGE-SUMMARY",
        "CP-TECHNICAL-VALIDATION",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM"
      ],
      "guidance": "Assist AR-05 when assigned; respect content-only permissions and actual handoffs.",
      "assignment": "AR-03 / CP-07"
    },
    {
      "stages": [
        "CP-02"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "CP-KNOWLEDGE",
        "CP-EDUCATIONAL-QA"
      ],
      "guidance": "Freeze expected outcomes/source criteria before the actual research handoff.",
      "assignment": "AR-06 / CP-02 independent gate"
    },
    {
      "stages": [
        "CP-03"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "CP-INSTRUCTIONAL-DESIGN",
        "CP-EDUCATIONAL-QA"
      ],
      "guidance": "Freeze learner probes before reading the plan; check progression, example, representation and embedded action.",
      "assignment": "AR-06 / CP-03 independent gate"
    },
    {
      "stages": [
        "CP-04"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "CP-INSTRUCTIONAL-DESIGN",
        "CP-KNOWLEDGE-SUMMARY",
        "CP-EDUCATIONAL-QA"
      ],
      "guidance": "Review the actual teaching draft, worked example, density and standalone Summary.",
      "assignment": "AR-06 / CP-04 independent gate"
    },
    {
      "stages": [
        "CP-05",
        "CP-06"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "CP-PRESENTATION",
        "CP-EDUCATIONAL-QA",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM"
      ],
      "guidance": "Independently review learning fit, separate from technical feasibility.",
      "assignment": "AR-06 / CP-05–06 independent learning-fit gate"
    },
    {
      "stages": [
        "CP-06",
        "CP-07"
      ],
      "roles": [
        "AR-07"
      ],
      "requires": [
        "CP-PRESENTATION",
        "CP-TECHNICAL-VALIDATION",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "PRACTICE-UI-DESIGN-SYSTEM"
      ],
      "guidance": "Verify actual component, accessibility/fallback and technical fit; compare implementation/render to pinned design.",
      "assignment": "AR-07 / CP-06–07 independent technical gate"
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
  "inputs": "CP workflow, actual parent approval and current MA/AR/KG"
}
```
<!-- /docs-graph -->

## Shared authority

[Lesson Architecture](../../engineering/modules/learning/lesson-architecture.md), [Lesson Content Design System](../../engineering/standards/component-standards.md), [Interactive Content Architecture](../../engineering/modules/learning/interactive-content-architecture.md), [CA-05 resources](../../engineering/modules/learning/media-references-pdf.md), [CA-06 version/i18n](../../engineering/modules/content/versioning-i18n.md), [CA-08 acceptance](../../engineering/modules/content/validation-acceptance.md), [PDF pipeline](../../engineering/modules/learning/lesson-pdf-pipeline.md), [authoring guide](../content-authoring-guide.md), [module delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md), [MA](../../governance/agent-orchestration.md), [AR](../../governance/roles/README.md), [KG](../../governance/knowledge-gap-resolution.md), [assignment contract](../../governance/assignment-contract.md).

Read only applicable documents by assignment and revision. Existing component, engine, publication, versioning and delivery contracts remain authoritative; use current approved amendments rather than stale path examples. This index introduces no additional mandatory artifact, worker, PR, validation or runtime schema. Preserve task-specific candidate-first exceptions and accepted lesson baselines.

## Knowledge handoff

Canonical learner sources remain the actual approved Summary under `website/src/content/summaries/` and Lesson MD/MDX under `website/src/content/docs/learn/`. Research and instructional plans are reused by revision; optional research notes remain optional. [QP](../qp/README.md) consumes verified CP knowledge; Practice uses the same pinned knowledge source and impact review rule, not an independent curriculum. See [Knowledge Research Standard](knowledge-research-standard.md).

## Practice Production handoff — 2026-12-17 ICT

[PP v1.0](../pp/README.md) consumes the same pinned CP knowledge and objectives as QP. Practice may research applied skills/scenarios and evaluation, not a competing curriculum. See [Knowledge Research Standard](knowledge-research-standard.md); no new mandatory research artifact or approval dependency between QP and PP.

## Module delivery authority

For new module work, [Module Delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md) defines parent admission, delivery unit, shared handoffs, PO acceptance and separate publication. This workstream does not independently grant a claim, PR, merge or hosted authority. Previously approved corrections retain their exact scope.
