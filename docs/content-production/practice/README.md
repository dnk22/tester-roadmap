# Practice production — PP

Use the [workflow](workflow.md) within approved scope. Resolve stage/role via Documentation Graph; read applicable [shared authoring](../shared-authoring-standards.md), applicable groups in [Learning Vocabulary](../vocabulary/README.md), [learning design](../learning-design-standards.md), [Governance](../../governance/README.md), Product Engineering and actual dependencies. Independent gate decisions follow the Verification Loop; no substantive Mít review.

## Read by assignment

<!-- docs-graph -->
```json
{
  "id": "PP-INDEX",
  "kind": "router",
  "workflow": "PP",
  "requires": [
    "PP-PRODUCTION-WORKFLOW",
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER"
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
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CODING",
        "WEBSITE-ARCHITECTURE",
        "TECHNOLOGY-STACK",
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER"
      ],
      "guidance": "Presentation, Sandbox, design/evaluation and actual component contracts Lesson design only if using an affected shared Lesson contract; authoring standards whenever producing or changing learner-facing copy including labels/feedback; verify existing approved copy otherwise. Practice design, pedagogy and technical contracts remain binding.",
      "assignment": "AR-04/05 / PP-05",
      "conditional": [
        {
          "id": "LESSON-CONTENT-DESIGN-SYSTEM",
          "when": "applicable:LESSON-CONTENT-DESIGN-SYSTEM"
        },
        {
          "id": "CONTENT-AUTHORING-GUIDE",
          "when": "applicable:CONTENT-AUTHORING-GUIDE"
        }
      ]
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
        "PRACTICE-UI-DESIGN-SYSTEM",
        "CODING",
        "WEBSITE-ARCHITECTURE",
        "TECHNOLOGY-STACK",
        "VERIFICATION-PRODUCER"
      ],
      "guidance": "Reviewed handoffs, Presentation, Sandbox, Evaluation, Technical Validation, actual source and applicable skills Lesson design only for affected shared Lesson contract. Load authoring/learning standards when implementing or changing learner-facing content, feedback or teaching intent; otherwise verify exact reviewed parity; include if uncertain. Practice UI/Sandbox/Evaluation remain binding.",
      "assignment": "AR-05 / PP-06",
      "conditional": [
        {
          "id": "LESSON-CONTENT-DESIGN-SYSTEM",
          "when": "applicable:LESSON-CONTENT-DESIGN-SYSTEM"
        },
        {
          "id": "CONTENT-AUTHORING-GUIDE",
          "when": "applicable:CONTENT-AUTHORING-GUIDE"
        },
        {
          "id": "LEARNING-DESIGN-STANDARDS",
          "when": "applicable:LEARNING-DESIGN-STANDARDS"
        }
      ]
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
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
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-PRODUCER"
      ],
      "guidance": "Verify feasibility against scenario, outcomes and actual approved contracts.",
      "assignment": "AR-05 / PP-04"
    },
    {
      "stages": [
        "PP-01"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "PP-KNOWLEDGE-SKILLS-ANALYSIS",
        "PP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Independent PP-01 review: derive expected skills and outcomes from approved objectives and taught CP before checking the selection and its rationale, including none.",
      "assignment": "AR-06 / PP-01 independent skill and selection review"
    },
    {
      "stages": [
        "PP-02"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "PP-DESIGN",
        "PP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Independent PP-02 review: verify the proposed learner work, observable outcomes, guidance and suitability of the activity or justified none.",
      "assignment": "AR-06 / PP-02 independent design review"
    },
    {
      "stages": [
        "PP-03"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "PP-SCENARIO-TEST-DATA",
        "PP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Independent PP-03 review: reason through the learner-visible scenario and synthetic data before comparing expected evidence and proposed outcomes.",
      "assignment": "AR-06 / PP-03 independent scenario and data review"
    },
    {
      "stages": [
        "PP-04"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "PP-EVALUATION",
        "PP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Independent PP-04 review: determine acceptable outcomes and alternatives before checking the proposed rubric, feedback and completion criteria.",
      "assignment": "AR-06 / PP-04 independent evaluation review"
    },
    {
      "stages": [
        "PP-04"
      ],
      "roles": [
        "AR-07"
      ],
      "requires": [
        "PP-EVALUATION",
        "PP-SANDBOX",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Independent PP-04 feasibility and safety review where applicable: check evaluation method, safe validation boundaries and actual approved assessment contracts; AR-05 feasibility input remains separate.",
      "assignment": "AR-07 / PP-04 independent feasibility review"
    },
    {
      "stages": [
        "PP-05"
      ],
      "roles": [
        "AR-06"
      ],
      "requires": [
        "PP-PRESENTATION",
        "PP-EDUCATIONAL-QA",
        "CONTENT-AUTHORING-GUIDE",
        "LEARNING-DESIGN-STANDARDS",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Independent PP-05 review: verify that presentation, learner-visible guidance and interaction choices support the reviewed work and outcomes.",
      "assignment": "AR-06 / PP-05 independent learning presentation review"
    },
    {
      "stages": [
        "PP-05"
      ],
      "roles": [
        "AR-07"
      ],
      "requires": [
        "PP-PRESENTATION",
        "PP-SANDBOX",
        "PRACTICE-UI-DESIGN-SYSTEM",
        "VERIFICATION-LOOP"
      ],
      "guidance": "Independent PP-05 feasibility and safety review where applicable: check selected component capabilities, sandbox isolation, data/reset boundaries and actual contracts; not PP-08 candidate testing.",
      "assignment": "AR-07 / PP-05 independent feasibility review"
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
  "inputs": "Workflow PP-01–08 and PP-R01–12, parent approval, current MA/AR/KG",
  "capabilities": [
    {"id": "CAP-PP-01","name": "Knowledge and skills analysis","requires": ["CAP-CP-HANDOFF"],"input": "Pinned taught CP and approved objectives","output": "Skill/outcome analysis and candidate selection including none","gate": "Independent skill selection gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "PP","stage": "PP-01"},"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"feedbackTo": ["CAP-CP-02","CAP-CP-04"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-02","name": "Practice design","requires": ["CAP-PP-01"],"input": "Reviewed skills and selection","output": "Reviewed design or justified none","gate": "Independent design/rationale gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "PP","stage": "PP-02"},"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-03","name": "Scenario and data design","requires": ["CAP-PP-02"],"input": "Selected activities only; reviewed design","output": "Synthetic scenario, data and expected evidence","gate": "Independent scenario gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "PP","stage": "PP-03"},"verifiedBy": ["CAP-EDUCATIONAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-04","name": "Evaluation design","requires": ["CAP-PP-03"],"input": "Reviewed scenario and target outcomes","output": "Evaluation contract, feedback and alternatives","gate": "Independent educational and feasibility review; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "PP","stage": "PP-04"},"verifiedBy": ["CAP-EDUCATIONAL-VERIFY","CAP-TECHNICAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-05","name": "Practice presentation and feasibility","requires": ["CAP-PP-04"],"input": "Reviewed design and real component capabilities","output": "Presentation and feasibility decisions","gate": "Independent learning-fit and feasibility gate; applicable OPT-01 checkpoint packaging per pinned QL","route": {"workflow": "PP","stage": "PP-05"},"verifiedBy": ["CAP-EDUCATIONAL-VERIFY","CAP-TECHNICAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-06","name": "Practice implementation","requires": ["CAP-PP-05"],"input": "Reviewed activity contracts and assigned source","output": "Integrated exercise and actual test evidence","gate": "Applicable implementation gate","route": {"workflow": "PP","stage": "PP-06"},"verifiedBy": ["CAP-EDUCATIONAL-VERIFY","CAP-TECHNICAL-VERIFY"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-07","name": "Educational practice QA","requires": ["CAP-PP-06"],"input": "Actual learner activity and frozen skill baseline","output": "Independent educational review evidence","gate": "PP-07","route": {"workflow": "PP","stage": "PP-07"},"feedbackTo": ["CAP-PP-01","CAP-PP-02","CAP-PP-03","CAP-PP-04","CAP-PP-05","CAP-PP-06"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-08","name": "Technical practice QA","requires": ["CAP-PP-06"],"input": "Exact activity and isolation/behavior evidence","output": "Independent technical/visual QA evidence","gate": "PP-08","route": {"workflow": "PP","stage": "PP-08"},"feedbackTo": ["CAP-PP-04","CAP-PP-05","CAP-PP-06"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-FINAL","name": "Practice final review","requires": ["CAP-PP-07","CAP-PP-08"],"input": "Reviewed actual practice","output": "Reviewed practice candidate","gate": "Independent AR-08 review","route": {"workflow": "PP","stage": "FINAL"},"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-INLINE-EVIDENCE","name": "Verify selected CP-owned inline interaction","requires": ["CAP-PP-02"],"input": "Reviewed selection and applicable exact CP lesson evidence; if the proposal affects CP, reviewed change and affected CP revalidation","output": "Applicable independent CP evidence for the selected inline learner action and feedback","gate": "Existing applicable CP and independent gates; no standalone Practice or cycle to the initial CP handoff","actors": ["AR-06","AR-07"],"standards": ["PP-DESIGN","CP-EDUCATIONAL-QA","CP-TECHNICAL-VALIDATION"],"feedbackTo": ["CAP-CP-03","CAP-CP-05","CAP-CP-06"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-EXTERNAL-EVIDENCE","name": "Verify selected external activity","requires": ["CAP-PP-02"],"input": "Reviewed selection, actual external link and intended learner outcome","output": "Independent evidence of usable link, relevance, prerequisites and limits; no tracked completion","gate": "Existing applicable independent design/feasibility checks; opening a link is not completion evidence","actors": ["AR-06","AR-07"],"standards": ["PP-DESIGN","PP-EDUCATIONAL-QA","PP-EVALUATION"],"coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PP-HANDOFF","name": "Practice delivery or justified none","requires": ["CAP-PP-02"],"input": "Reviewed selection and all applicable activity evidence, or independently reviewed none rationale","output": "Verified selected activities or independent justified none","gate": "Applicable PP/CP gates and evidence; unresolved selection blocks","actors": ["MIT"],"standards": ["MODULE-DELIVERY"],"conditional": [{"id": "CAP-PP-FINAL","when": "At least one standalone activity selected and implementation applicable"},{"id": "CAP-PP-INLINE-EVIDENCE","when": "At least one CP-owned inline interaction selected as a Practice outcome"},{"id": "CAP-PP-EXTERNAL-EVIDENCE","when": "At least one external activity selected"}],"coordinatedBy": "CAP-ORCHESTRATE"}
  ]
}
```
<!-- /docs-graph -->

[Module Delivery](../../delivery/module-delivery.md) owns admission, integrated delivery, PO acceptance and publication handoff. This workstream grants no independent task claim, merge, hosted operation or release. Use pinned verified shared CP knowledge; reuse exact applicable evidence and reverify affected changes. Accepted work is not reopened.
