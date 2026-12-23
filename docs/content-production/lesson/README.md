# Lesson production — CP

Use the [workflow](workflow.md) within approved scope. Resolve stage/role via Documentation Graph; read applicable [shared authoring](../shared-authoring-standards.md), [learning design](../learning-design-standards.md), [Governance](../../governance/README.md), Product Engineering and actual dependencies. Independent gate decisions follow the Verification Loop; no substantive Mít review.

## Read by assignment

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
        "CP-PRESENTATION",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "CP-INSTRUCTIONAL-DESIGN",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Instructional Design, verified CP-02 handoff, Knowledge Unit teaching choices, material outcome probes, worked example, representation and embedded action plans",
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
        "CP-INSTRUCTIONAL-DESIGN",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Presentation, Instructional Design, reviewed Summary and KU plan, actual static design assets, interaction specification and component gap decisions; AR-05 assists CP-06 as needed",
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
        "TECHNOLOGY-STACK",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "CP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "EXECUTION-AUDIT",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "TECHNOLOGY-STACK",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "CP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "CP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "CP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
      ],
      "guidance": "Independently review KU learning fit and actual selected visual assets, separate from technical feasibility.",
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
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS"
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

[Module Delivery](../../delivery/module-delivery.md) owns admission, integrated delivery, PO acceptance and publication handoff. This workstream grants no independent task claim, merge, hosted operation or release. Use pinned verified shared CP knowledge; reuse exact applicable evidence and reverify affected changes. Accepted work is not reopened.
