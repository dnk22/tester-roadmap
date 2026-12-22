# TesterLab — Documentation index

<!-- docs-graph -->
```json
{
  "id": "DOCS-INDEX",
  "kind": "router",
  "related": [
    "PRODUCT-ENGINEERING",
    "QUALITY"
  ]
}
```
<!-- /docs-graph -->

Functional organization. This is the single navigation index for internal documentation, not a new specification or permission to execute. Start with [AGENTS](../AGENTS.md), the relevant approved task, and only the applicable documents below.

| Function | Entry point |
| --- | --- |
| Product Engineering | [Engineering index](engineering/README.md) — technology, architecture, coding, components, UI/UX, data and product modules |
| Curriculum and module scope | [Foundational knowledge](curriculum/foundational-knowledge.md), [Newbie](curriculum/newbie), [N01](curriculum/newbie/n01), [N02](curriculum/newbie/n02-internet-networking.md), [N03](curriculum/newbie/n03-software-application-fundamentals.md), [N04](curriculum/newbie/n04-web-api-fundamentals.md), [N05](curriculum/newbie/n05-data-fundamentals.md), [N06](curriculum/newbie/n06-identity-access-fundamentals.md), [F01 blueprint (design only)](curriculum/foundation/f01-fundamentals-of-testing.md) |
| Learning and PDF | [Learning architecture](engineering/modules/learning/lesson-architecture.md), [Learning Engine](engineering/modules/learning/learning-engine.md), [PDF pipeline](engineering/modules/learning/lesson-pdf-pipeline.md) |
| Quiz and Question Bank | [Assessment](engineering/modules/quiz/question-bank-assessment.md), [Quiz Engine](engineering/modules/quiz/quiz-engine.md) |
| Practice | [Practice architecture](engineering/modules/practice/practice-architecture.md), [Practice Engine](engineering/modules/practice/practice-engine.md) |
| UI, UX and design assets | [UI standards and references](engineering/ui) |
| Data, Auth, DB and security | [User data foundation](engineering/data/data-architecture.md), [integration/data contracts](engineering/data/data-architecture.md), [technical contracts](engineering/data), [runbooks](data/runbooks) |
| Publication and synchronization | [Content publication](publication/content-publication.md), [DEV synchronization](publication/dev-content-publication-automation.md), [Question Bank import](publication/question-bank-import.md) |
| Development and content workflows | [Development](workflows/development/development-workflow.md), [Module Delivery](workflows/module-delivery/content-module-delivery-workflow-v2.0.md), [CP](content-production/lesson/README.md), [QP](content-production/question/README.md), [PP](content-production/practice/README.md) |
| Governance and agent harness | [Governance index](governance/README.md) |
| Agent roles and delegation | [Role framework](governance/roles/README.md), [MA protocol](governance/agent-orchestration.md), [skills](../.agents/skills/README.md) |
| Quality & Corrective Development | [Quality index](quality/README.md) |

## Management data (not Knowledge Graph)

- [Implementation Status](workflows/development/implementation-status.md) and [task record rules](workflows/development/tasks/README.md). Read-only docs:tasks at verified SHA lists nonterminal, non-draft rows; verify actual eligibility separately.
- [Review Findings](management/review-findings.md) on dev; QA patrol coverage/findings live only on qa/patrol.
- Execution reports, task records, PR/CI status, artifacts and checkpoints are accessed for the selected assignment or applicable dependency/acceptance. Never load all history as agent rules.
- Approval revisions remain immutable execution identity; preserve task/evidence pointers and actual verification. Historical Git evidence is not current normative context.

Each standing rule has one canonical owner; only PO-authorized decisions change it. Store documents by function. Verify graph, route, CI and impacted consumers when changing a rule.
