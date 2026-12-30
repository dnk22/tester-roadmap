# Lesson production — CP

Use the [workflow](workflow.md) within approved scope. Resolve stage/role via Documentation Graph; read applicable [shared authoring](../shared-authoring-standards.md), applicable groups in [Learning Vocabulary](../vocabulary/README.md), [learning design](../learning-design-standards.md), [Governance](../../governance/README.md), Product Engineering and actual dependencies. Mít and CP AR-01–07 assignments must pin and load the [CP Quick Guide](../../../.agents/skills/testerlab-content-authoring/SKILL.md#cp-quick-guide) at the applicable pinned policy revision (active tasks retain their policy per workflow transition; resolver: `--skill testerlab-content-authoring`); Mít verifies this at intake. AR-08 uses canonical teaching and audit standards; Quick Guide is available when it helps review. AR-06 locks outcome probes and verifies actual teaching at CP-08; never delegates. If AR-06 selects an optional diagnostic, Mít separately launches the [Fresh-context Learner](educational-qa.md#blind-learner-assignment--cp-08-only), a scoped exception to ordinary context loading. Independent gates follow QL; no substantive Mít review.

## Read by assignment

<!-- docs-graph -->
```json
{
  "id": "CP-INDEX",
  "kind": "router",
  "workflow": "CP",
  "requires": [
    "CP-CONTENT-PRODUCTION-WORKFLOW",
    "AR-FRAMEWORK",
    "KG",
    "AGENT-ROLES"
  ],
  "conditional": [
    {
      "id": "SKILL-TESTERLAB-CONTENT-AUTHORING",
      "when": "applicable:SKILL-TESTERLAB-CONTENT-AUTHORING"
    },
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
      ],
      "guidance": "Knowledge Research, actual objectives, verified source/gallery capability map and limits in existing Playbook; relevant Instructional Design and Presentation rules",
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
      ],
      "guidance": "Instructional Design, CP-01 capability map and CP-02 handoff; CP-03A learning needs/gap decisions (applicable CP-R08 section only when needed), CP-03B KU storyboard, outcomes, examples/actions",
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
      ],
      "guidance": "Presentation, Instructional Design, reviewed Summary and KU plan, actual static design assets, interaction specification and confirmation of CP-03 gap decisions; AR-05 assists CP-06 as needed Read authoring standards whenever creating or changing captions, labels, prompts, feedback or other learner-facing copy; confirm existing wording parity otherwise. Practice UI only when its contract is affected. Design rules remain required.",
      "assignment": "AR-04 / CP-05–06",
      "conditional": [
        {
          "id": "PRACTICE-UI-DESIGN-SYSTEM",
          "when": "applicable:PRACTICE-UI-DESIGN-SYSTEM"
        },
        {
          "id": "CONTENT-AUTHORING-GUIDE",
          "when": "applicable:CONTENT-AUTHORING-GUIDE"
        }
      ]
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
        "CP-TECHNICAL-VALIDATION",
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "CODING",
        "WEBSITE-ARCHITECTURE",
        "TECHNOLOGY-STACK",
        "VERIFICATION-PRODUCER",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
      ],
      "guidance": "Presentation, Instructional Design, Summary & References, Technical Validation, actual source and reviewed handoffs; AR-03 assists as needed For unchanged reviewed handoff mechanics, verify exact teaching parity; load authoring and learning standards before changing or judging learner-facing words, examples, feedback, or meaning. Load the instructional/summary standards before revising or evaluating those decisions; if parity uncertain include them. Practice UI only for an affected Practice surface/contract. Record applicable decisions; no weaker gate.",
      "assignment": "AR-05 / CP-07",
      "conditional": [
        {
          "id": "PRACTICE-UI-DESIGN-SYSTEM",
          "when": "applicable:PRACTICE-UI-DESIGN-SYSTEM"
        },
        {
          "id": "CONTENT-AUTHORING-GUIDE",
          "when": "applicable:CONTENT-AUTHORING-GUIDE"
        },
        {
          "id": "LEARNING-DESIGN-STANDARDS",
          "when": "applicable:LEARNING-DESIGN-STANDARDS"
        },
        {
          "id": "CP-INSTRUCTIONAL-DESIGN",
          "when": "applicable:CP-INSTRUCTIONAL-DESIGN"
        },
        {
          "id": "CP-KNOWLEDGE-SUMMARY",
          "when": "applicable:CP-KNOWLEDGE-SUMMARY"
        }
      ]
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
      ],
      "guidance": "AR-06 pins outcome criteria, optionally requests a scoped learner diagnostic; independently traces exact render support and reviews Summary/MDX/PDF, feedback, transfer and QP/PP alignment",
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Applicable standards, actual integrated source/render/PDF and interaction evidence, QA and Execution Report audit Use the full canonical learning, technical and audit rules; include the quick-guide skill when assessing its application or when relevant to teaching review; not a substitute for required standards.",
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
        "LESSON-CONTENT-DESIGN-SYSTEM",
        "CODING",
        "WEBSITE-ARCHITECTURE",
        "TECHNOLOGY-STACK",
        "VERIFICATION-PRODUCER",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
      ],
      "guidance": "Assist AR-04 with actual reviewed Summary and component contracts when assigned. For unchanged reviewed handoff mechanics, verify exact teaching parity; load authoring and learning standards before changing or judging learner-facing words, examples, feedback, or meaning. Load the instructional/summary standards before revising or evaluating those decisions; if parity uncertain include them. Practice UI only for an affected Practice surface/contract. Record applicable decisions; no weaker gate.",
      "assignment": "AR-05 / CP-06",
      "conditional": [
        {
          "id": "PRACTICE-UI-DESIGN-SYSTEM",
          "when": "applicable:PRACTICE-UI-DESIGN-SYSTEM"
        },
        {
          "id": "CONTENT-AUTHORING-GUIDE",
          "when": "applicable:CONTENT-AUTHORING-GUIDE"
        },
        {
          "id": "LEARNING-DESIGN-STANDARDS",
          "when": "applicable:LEARNING-DESIGN-STANDARDS"
        },
        {
          "id": "CP-INSTRUCTIONAL-DESIGN",
          "when": "applicable:CP-INSTRUCTIONAL-DESIGN"
        }
      ]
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
      ],
      "guidance": "Verify actual research against pinned outcomes/source criteria and authoritative evidence.",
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
      ],
      "guidance": "Use pinned outcomes/criteria; independently check progression, examples, representation alternatives, material gap resolution and embedded action.",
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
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
      "requires": [
        "VERIFICATION-LOOP",
        "MA-PROTOCOL",
        "SKILL-TESTERLAB-CONTENT-AUTHORING"
      ],
      "guidance": "Resolve actual parent approval, scope, inputs, dependencies, applicable stages and independent review; this is not execution permission. Read the linked specialist stage contracts for actual planned packages and unresolved decisions; not every stage is a mandatory intake read.",
      "assignment": "MIT / PARENT"
    }
  ],
  "inputs": "CP workflow, actual parent approval and current MA/AR/KG",
  "capabilities": [
    {"id": "CAP-CP-01","name": "Rules and component research","requires": [],"input": "Approved scope, complete per-lesson curriculum briefs and actual shared contracts","output": "Verified authoring guidance and existing component capabilities","gate": "Applicable CP-01 readiness gate","route": {"workflow": "CP","stage": "CP-01"},"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CP-02","name": "Knowledge research","requires": ["CAP-CP-01"],"input": "Approved objectives and actual sources","output": "Verified research, knowledge and representative evidence","gate": "Independent research gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "CP","stage": "CP-02"},"supportedBy": ["SKILL-TESTERLAB-CONTENT-AUTHORING"],"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CP-03","name": "Instructional design","requires": ["CAP-CP-02"],"input": "Verified knowledge, learner baseline and CP-01 capability map","output": "Reviewed KU needs/gap decisions and storyboard with semantic payload, complement, representation and probes","gate": "Independent instructional design gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "CP","stage": "CP-03"},"supportedBy": ["SKILL-TESTERLAB-CONTENT-AUTHORING"],"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CP-04","name": "Content authoring","requires": ["CAP-CP-03"],"input": "Reviewed plan and verified knowledge","output": "Detailed Knowledge Unit teaching, reviewed semantic payload and standalone Summary","gate": "Independent educational gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "CP","stage": "CP-04"},"supportedBy": ["SKILL-TESTERLAB-CONTENT-AUTHORING"],"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CP-05","name": "Presentation design and visual representation","requires": ["CAP-CP-04"],"input": "Reviewed teaching and learning intent","output": "Reviewed selected static teaching assets and native/component/interactive specifications as applicable, with placement, states and feedback","gate": "Independent learning-fit gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "CP","stage": "CP-05"},"supportedBy": ["SKILL-TESTERLAB-FRONTEND-DESIGN"],"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CP-06","name": "Component feasibility confirmation","requires": ["CAP-CP-05"],"input": "CP-03 gap decisions, actual assets and source contracts","output": "Confirmed feasible design or scoped upstream correction","gate": "Learning-fit and technical feasibility; unresolved gap blocks; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "CP","stage": "CP-06"},"supportedBy": ["SKILL-TESTERLAB-ASTRO-REACT"],"verifiedBy": ["CAP-EDUCATIONAL-VERIFY","CAP-TECHNICAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CP-07","name": "Lesson implementation","requires": ["CAP-CP-06"],"input": "Reviewed designs and actual source contracts","output": "Candidate MDX, Summary, assets and rendered evidence","gate": "Independent applicable implementation gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "CP","stage": "CP-07"},"supportedBy": ["SKILL-TESTERLAB-ASTRO-REACT"],"verifiedBy": ["CAP-TECHNICAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CP-08","name": "Educational lesson QA","requires": ["CAP-CP-07"],"input": "Actual lesson, Summary/PDF and frozen outcome probes","output": "Independent educational findings and gate evidence","gate": "CP-08 and QL gates","route": {"workflow": "CP","stage": "CP-08"},"feedbackTo": ["CAP-CP-02","CAP-CP-03","CAP-CP-04","CAP-CP-05","CAP-CP-07"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CP-09","name": "Technical and visual lesson QA","requires": ["CAP-CP-07"],"input": "Exact candidate, browser/PDF and source evidence","output": "Independent technical/visual gate evidence","gate": "CP-09 and applicable exact-candidate gates","route": {"workflow": "CP","stage": "CP-09"},"supportedBy": ["SKILL-TESTERLAB-BROWSER-QA"],"feedbackTo": ["CAP-CP-05","CAP-CP-06","CAP-CP-07"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CP-HANDOFF","name": "Stable verified taught lesson","requires": ["CAP-CP-08","CAP-CP-09"],"input": "Exact taught lesson, Summary/PDF and applicable CP-08/09 evidence","output": "Pinned stable CP handoff for QP and PP","gate": "Applicable independent CP gates; downstream QP/PP outputs are verified after this handoff","actors": ["MIT"],"standards": ["MODULE-DELIVERY"],"coordinatedBy": "CAP-ORCHESTRATE"}
  ]
}
```
<!-- /docs-graph -->

[Module Delivery](../../delivery/module-delivery.md) owns admission, integrated delivery, PO acceptance and publication handoff. This workstream grants no independent task claim, merge, hosted operation or release. Use pinned verified shared CP knowledge; reuse exact applicable evidence and reverify affected changes. Accepted work is not reopened.
