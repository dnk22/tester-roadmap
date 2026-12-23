# Quality Patrol

PO approved 2026-12-17 ICT. One patrol team, one existing QA schedule with six-hour policy, one Mít orchestrator. Under MA-01 actual qualified child testers perform all journeys, testing and substantive findings/retest; Mít only coordinates, checks evidence provenance/completeness and records authorized findings in Git. No solo fallback when a child cannot launch. Find actual Bugs and propose useful product CRs. No separate UX-PATROL, AT suite, corrective-development authority, product edits, code-quality optimization or duplicate-code audit. The scope is open-ended user-facing quality, not a mandatory checklist.

Actual patrol sessions retain the applicable [Execution Report gate](../../governance/harness/execution-audit.md#execution-report-gate) report and independent AR-08 process audit receipt within existing qa/patrol evidence. Record actual child tester roles, journeys, evidence and limitations; no process-audit expansion into corrective development, real learner data or source writes. Urgent findings remain reportable immediately, even if the independent audit is pending or blocked; preserve the existing session timebox and cadence.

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
        "QA-FINDING-MANAGEMENT"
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
        "QA-FINDING-MANAGEMENT"
      ],
      "guidance": "Quality assessment, Product improvement, Evidence",
      "assignment": "AR-04 / UX, any role proposing CR"
    },
    {
      "stages": [
        "VERIFICATION"
      ],
      "roles": [
        "AR-07"
      ],
      "requires": [
        "QA-COVERAGE-TRACKING",
        "QA-FINDING-MANAGEMENT"
      ],
      "guidance": "QA-R34 Retest First: independently retest the linked acceptance criteria on an authorized compatible READY DEV deployment containing the fix; report observed evidence or why retest remains pending.",
      "assignment": "AR-07 / deployed retest"
    },
    {
      "stages": [
        "VERIFICATION"
      ],
      "roles": [
        "AR-08"
      ],
      "requires": [
        "QA-FINDING-MANAGEMENT"
      ],
      "guidance": "Verify actual observation and contract evidence for classification and review the applicable patrol execution report; do not substitute this for AR-07 deployed retest.",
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
        "QA-FINDING-MANAGEMENT"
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
      "requires": [],
      "guidance": "Canonical role profile, applicable patrol specialization and bounded assignment",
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
  "inputs": "Workflow, operation, findings/evidence, coverage and current deployment",
  "capabilities": [
    {"id": "CAP-QA-EXPLORE", "name": "Read-only deployed exploratory testing", "requires": [], "input": "Actual authorized DEV deployment, user journey and coverage", "output": "Observed findings and evidence", "gate": "QA scope, isolation and actual observation", "route": {"workflow": "QA", "stage": "EXPLORATION"}, "supportedBy": ["SKILL-TESTERLAB-BROWSER-QA"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-QA-UX", "name": "Read-only UX evaluation", "requires": [], "input": "Actual authorized DEV journey and learner context", "output": "Observed UX findings or evidence-backed CR proposal", "gate": "Actual user-facing observation, no product edits", "route": {"workflow": "QA", "stage": "UX"}, "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-QA-FINDING-VERIFY", "name": "Verify observation or deployed retest", "requires": [], "input": "Actual finding and compatible deployment evidence", "output": "Independent classification/retest decision", "gate": "QA Retest First and non-author evidence", "route": {"workflow": "QA", "stage": "VERIFICATION"}, "feedbackTo": ["CAP-CD-REPRODUCE"], "conditional": [{"id": "CAP-QA-EXPLORE", "when": "New exploratory observation requires verification"}, {"id": "CAP-QA-UX", "when": "New UX observation requires verification"}, {"id": "CAP-CD-HANDOFF", "when": "Existing awaiting-retest finding; actual compatible deployment required"}], "coordinatedBy": "CAP-ORCHESTRATE"}
  ]
}
```
<!-- /docs-graph -->

Shared authority: [MA](../../governance/agent-orchestration.md), [AR](../../governance/roles/README.md), [assignment](../../governance/assignment-contract.md), [KG](../../governance/knowledge-gap-resolution.md), [UI feedback](../../engineering/ui/design-system.md), existing shared and feature-specific specs. Read only applicable documents. All safety/cost/one-writer rules apply; all parent/child executions follow current [MA-03 Quality First](../../governance/agent-orchestration.md#ma-03--model-selection-and-resource-budget) within the existing patrol bounds. Immutable historical prompt/evidence retain their original versions.

Operational records on qa/patrol only: docs/qa/patrol-coverage.md and docs/qa/patrol-findings.md. Do not merge QA records into dev/main. Engineering review findings on dev remain separate management evidence. Coverage and findings are not execution authority; separate [CD v1.0](../corrective/README.md) governs idle-only corrective implementation. Runtime schedule configuration is separate from Git policy; revise the existing QA schedule only, verify actual cadence, never create a duplicate.


## Assignment specialization

Reuse canonical AR-01–08; no separate teams, new role registry, fixed agent count, new Dot or nested delegation. Mít selects and coordinates actual qualified roles/instances; mandatory unavailable children block affected work, with no solo fallback. Actual delegation is mandatory for substantive work.

| Role | Patrol specialization |
| --- | --- |
| AR-01 Research | Proportionate UX/accessibility/learning research for actual observations |
| AR-02 Instructional Designer | Learner journey, clarity and progression |
| AR-03 Content Author | Read-only wording, localization, content presentation |
| AR-04 UI/UX | Product experience, visual hierarchy, interaction, responsive, accessibility, consistency |
| AR-05 Developer | Read-only technical diagnosis of observed user-visible loading, stability, performance/recovery; no code-quality audit/optimization |
| AR-06 Educational QA | Learner comprehension, educational quality and evidence |
| AR-07 Technical QA | Actual exploratory browser journeys, functional/async/recovery, Bug and CR |
| AR-08 Reviewer | Evidence verification, classification, benefit/trade-off and challenge unsupported conclusions |

Every child is product/test-source read-only regardless of normal role write entitlement. Ordinary authorized learner activity only on DEV. Primary assignment is emphasis, not a ceiling on reporting: any role may propose BUG/CR outside its specialty, preserve evidence and escalate uncertain expertise via KG; no expansion of testing permissions, assigned identities, admin access, time budget or execution authority. No fixes, Git pushes, task approvals, nested workers or speculative source audits. Mít checks evidence provenance/completeness, coordinates deduplication and owns record writing/reporting; qualified children make substantive verification/review judgments. Use actual approved model policy; report observed model/instances/peak concurrency or unknown and actual limits.
