# TesterLab — Documentation index

<!-- docs-graph -->
```json
{
  "id": "DOCS-INDEX",
  "kind": "router",
  "related": [
    "PRODUCT-ENGINEERING"
  ]
}
```
<!-- /docs-graph -->

PO-requested functional organization, 2026-12-17 ICT. This is the single navigation index for internal documentation, not a new specification or permission to execute. Start with [AGENTS](../AGENTS.md), the relevant approved task, and only the applicable documents below.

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
| Development and content workflows | [Development](workflows/development/development-workflow.md), [Module Delivery](workflows/module-delivery/content-module-delivery-workflow-v2.0.md), [CP](workflows/cp/README.md), [QP](workflows/qp/README.md), [PP](workflows/pp/README.md) |
| Agent roles and delegation | [Role framework](agents/role-framework.md), [MA protocol](agents/multi-agent-execution-protocol.md), [skills](../.agents/skills/README.md) |
| QA-PATROL | [QA index](qa/README.md) |
| Corrective Development | [CD index](cd/README.md) |

## Operational entrypoints

The root [AGENTS.md](../AGENTS.md) is the stable scheduler bootstrap; follow its mandatory same-SHA intake set and the progressive context gates in Scheduled Execution. All live documents are canonical in their functional folders.

- [Implementation Status](workflows/development/implementation-status.md) and [Mít scheduled execution](workflows/development/mit-scheduled-execution.md) on dev.
- [Review Findings](qa/review-findings.md) on dev; [QA-PATROL prompt](qa/qa-patrol.md).
- On qa/patrol only: `docs/qa/patrol-coverage.md` and `docs/qa/patrol-findings.md`. No patrol register is mirrored into dev or main.
- The retired compatibility entrypoints are removed. Runtime schedule configuration must resolve AGENTS.md and the mandatory same-SHA bootstrap; fail closed if verification fails. Git does not establish runtime schedule configuration.

## Canonical authority (HE-02)

PO-approved 2026-12-17 ICT. Each topic has one normative owner. Summaries/links in consumer documents are routing, not independent definitions or approvals.

| Topic | Canonical source |
| --- | --- |
| Global guardrails / routing | [AGENTS](../AGENTS.md) |
| Git, PR, merge, CI, release | [Development Workflow](workflows/development/development-workflow.md) |
| Coding / environment parity | [Coding Conventions](engineering/standards/coding-standards.md) |
| Intake, claim, resume | [Scheduled Execution](workflows/development/mit-scheduled-execution.md) |
| Role authority | [Agent Roles](agents/agent-roles.md) |
| Delegation, concurrency, model, isolation | [MA](agents/multi-agent-execution-protocol.md); [MA-03 Quality First model/reasoning policy](agents/multi-agent-execution-protocol.md#ma-03--model-selection-and-resource-budget) applies to all work/schedules/roles |
| Competence, assignment, knowledge gaps | [AR](agents/role-framework.md), [Assignment](agents/task-assignment-contract.md), [KG](agents/knowledge-gap-protocol.md) respectively |
| Module admission/delivery | [Module Delivery](workflows/module-delivery/content-module-delivery-workflow-v2.0.md) |
| Lesson, question, practice methods | [CP](workflows/cp/README.md), [QP](workflows/qp/README.md), [PP](workflows/pp/README.md) respectively |
| QA rules and retest | [QA rules](qa/quality-patrol-rules.md), [QA-R34 coverage](qa/coverage-tracking-standard.md) |
| CD risk/authority; Feature First/CD-R26 | [CD authorization](cd/change-authorization-standard.md); [CD operation](cd/corrective-operation-standard.md) |
| Publication / migration | [Publication](publication/content-publication.md), [DEV sync](publication/dev-content-publication-automation.md), [DEV migration](data/dev-database-migration-pipeline.md) within their respective scopes |
| Task state and approval identity | [Implementation Status](workflows/development/implementation-status.md) and exact approved specs |
| Review evidence | [Review Findings](qa/review-findings.md) |

Global guardrails apply unless a PO-approved scoped exception explicitly permits otherwise. A pinned task revision remains the execution identity; current governance supersedes only the expressly amended dimension. State, evidence, routing and file recency cannot grant authority. If applicable canonical rules conflict without explicit supersession, stop the affected work and escalate. Preserve specific active-task exceptions at their pinned approval, never as global rules.

When changing a rule, update its canonical source directly, keep its stable rule ID, replace superseded wording, verify consumers and active-task impact, and retain immutable approval/evidence. Do not append full decisions across documents. The [pre-HE-02 tree](https://github.com/dnk22/tester-roadmap/tree/f4c7343ea0cddcb9de7b6eea38d7d55c1f44828e/docs) remains retrievable for exact historical decisions; no default historical read or new task admission. HE-02 does not change mandatory bootstrap, execution state, authority, model policy, acceptance or schedule.

## Execution state (HE-03)

[Implementation Status](workflows/development/implementation-status.md) is the sole compact task index; [task records and ES rules](workflows/development/tasks/README.md) govern checkpoint/evidence, atomic metadata writes and compaction. Historical terminal evidence is pinned in Git, not a second queue. HE-03 preserves all Task IDs/statuses, approvals, ownership, dependencies and scheduler cadence. Runtime eligibility and actual evidence remain mandatory.

## Progressive context loading (HE-04)

[AG-04](../AGENTS.md#ag-04--scheduled-execution-bootstrap) defines unconditional intake reads. [Scheduled Execution — HE-04](workflows/development/mit-scheduled-execution.md#he-04--progressive-context-loading) defines L0–L4, escalation to mandatory action/role/evidence context, findings gates and safe idle exit. HE-04 supersedes only the former always-read delivery/coding/MA/Agent Roles bootstrap requirement; all task authority, findings/CI/review gates, actual runtime safeguards and separate QA-PATROL requirements remain. No graph infrastructure or new state store.

## Documentation Graph (GE-01)

[Graph standard and resolver](workflows/development/documentation-graph.md) — stable document IDs, structured assignment routing and read-only revision-aware plans. Native AGENTS/skills and Execution State remain authoritative; no graph cache, no execution authority, no change to bootstrap or mandatory gates.

## Verification and execution (LE-01 / GE-02)

[Verification Loop](workflows/development/verification-loop.md) defines evidence, retries, stall, wait and exit. [Execution Graph](workflows/development/execution-graph.md) provides a coarse module checkpoint dependency template and selective impact review. Neither creates a second task lifecycle or authorizes execution.

## Guardrails and evaluation (HE-05 / HE-06)

[Executable Guardrails](workflows/development/executable-guardrails.md) defines structural CLI/Website CI checks, unchanged link-debt disclosure and manual review limits. [Harness Evaluation](workflows/development/harness-evaluation.md) defines static and observed metrics without telemetry or another schedule. Runtime acceptance requires actual evidence.

## Maintenance and revision identity

- HE-01 (PO-approved 2026-12-17 ICT): root AGENTS.md is a pointer-first context router (AG-01–08, AG-R01–10), not a milestone log. Keep it concise (target 5–8 KB); do not append milestone decisions or duplicate specialized rules. Preserve current mandatory bootstrap, authorization and acceptance. The [pre-HE-01 entrypoint](https://github.com/dnk22/tester-roadmap/blob/a7d17a8acdadfca19ca5c84cb4110c679fe325bf/AGENTS.md) retains original approval/decision evidence; consult only for a relevant historical revision or unresolved authority, never as an active queue or a default mandatory read.

- Put new internal Markdown into the relevant functional folder, under engineering/ for product engineering; do not use sources/ or retired milestone folders. Keep root AGENTS/README/CHANGELOG, native .agents/skills and public lesson/summary/fixture paths unchanged.
- Keep one canonical rule; use a link rather than duplicating its wording. Read only documents needed by the assigned workflow, role and scope.
- This relocation changes navigation only, not any approved scope, version, task status, owner, merge authority, database contract or publication gate. An approved blob SHA or immutable commit remains the execution identity. To verify a pre-relocation approval, resolve the original path at its approved commit/blob; use the new path for current navigation. Historical links already pinned to immutable revisions remain unchanged.
- Historical source tree before relocation: [bac772f](https://github.com/dnk22/tester-roadmap/tree/bac772fbfc0f423d759012e2231185785e63c7ea). Removed historical documents remain accessible via their pinned commits, not a new archive tree.
- Database CI path filters follow the relocated BE-02 contracts; no execution, security or acceptance gates are changed.
- The lightweight GE-01 graph is derived from document metadata; no graph service or parallel registry.
