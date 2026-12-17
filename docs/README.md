# TesterLab — Documentation index

PO-requested functional organization, 2026-12-17 ICT. This is the single navigation index for internal documentation, not a new specification or permission to execute. Start with [AGENTS](../AGENTS.md), the relevant approved task, and only the applicable documents below.

| Function | Entry point |
| --- | --- |
| Product architecture and shared contracts | [Architecture](architecture/website-architecture.md), [Content architecture](architecture/content-architecture.md), [Integration](architecture/integration/web-06-integrated-web-core.md) |
| Curriculum and module scope | [Foundational knowledge](curriculum/foundational-knowledge.md), [Newbie](curriculum/newbie/), [N01](curriculum/newbie/n01/), [N02](curriculum/newbie/n02-internet-networking.md) |
| Learning and PDF | [Learning architecture](learning/lesson-architecture.md), [Learning Engine](learning/web-03-learning-engine.md), [PDF pipeline](learning/lesson-pdf-pipeline.md) |
| Quiz and Question Bank | [Assessment](quiz/question-bank-assessment.md), [Quiz Engine](quiz/web-04-quiz-engine.md) |
| Practice | [Practice architecture](practice/practice-architecture.md), [Practice Engine](practice/web-05-practice-engine.md) |
| UI, UX and design assets | [UI standards and references](ui/) |
| Data, Auth, DB and security | [User data foundation](data/be-02-user-data-foundation.md), [integration/data contracts](data/eng-04-integration-data-contracts.md), [technical contracts](data/contracts/), [runbooks](data/runbooks/) |
| Publication and synchronization | [Content publication](publication/content-publication.md), [DEV synchronization](publication/dev-content-publication-automation.md), [Question Bank import](publication/question-bank-import.md) |
| Development and content workflows | [Development](workflows/development/development-workflow.md), [Module Delivery](workflows/module-delivery/content-module-delivery-workflow-v2.0.md), [CP](workflows/cp/README.md), [QP](workflows/qp/README.md), [PP](workflows/pp/README.md) |
| Agent roles and delegation | [Role framework](agents/role-framework.md), [MA protocol](agents/multi-agent-execution-protocol.md), [skills](../.agents/skills/README.md) |
| QA-PATROL | [QA index](qa/README.md) |
| Corrective Development | [CD index](cd/README.md) |

## Stable operational entrypoints

The following are not a second documentation tree. They are the live queue, register and scheduler prompt locations, retained because existing external scheduled workers may consume exact paths. Do not create another copy or relocate them until actual scheduler configuration and active worker compatibility are verified.

- [Implementation Status](../engineering/implementation-status.md) and [Review Findings](../engineering/review-findings.md) on dev.
- [Mít scheduled execution](../engineering/prompts/mit-scheduled-execution.md) and [QA-PATROL prompt](../engineering/prompts/qa-patrol.md).
- On qa/patrol only, the existing engineering/patrol-coverage.md, engineering/patrol-findings.md and legacy sources/specifications/qa-patrol-bugs.md pointer remain at their established paths. No operational register is mirrored into dev or main.

### Temporary scheduler compatibility

The existing 30-minute scheduler still requires `engineering/development-workflow.md` and `engineering/coding-conventions.md`. Its prompt-only update was rejected by the scheduling service because the existing interval is below one hour. Retain the two thin entrypoints until the actual scheduler can be updated without changing the approved cadence. They contain no duplicate policy; resolve the canonical documents from the same verified dev SHA before work. Do not edit policy in these entrypoints.

## Maintenance and revision identity

- Put new internal Markdown into the relevant functional folder, not sources/ or engineering/. Keep root AGENTS/README/CHANGELOG, native .agents/skills and public lesson/summary/fixture paths unchanged.
- Keep one canonical rule; use a link rather than duplicating its wording. Read only documents needed by the assigned workflow, role and scope.
- This relocation changes navigation only, not any approved scope, version, task status, owner, merge authority, database contract or publication gate. An approved blob SHA or immutable commit remains the execution identity. To verify a pre-relocation approval, resolve the original path at its approved commit/blob; use the new path for current navigation. Historical links already pinned to immutable revisions remain unchanged.
- Historical source tree before relocation: [bac772f](https://github.com/dnk22/tester-roadmap/tree/bac772fbfc0f423d759012e2231185785e63c7ea). Removed historical documents remain accessible via their pinned commits, not a new archive tree.
- Database CI path filters follow the relocated BE-02 contracts; no execution, security or acceptance gates are changed.
- This directory structure is the foundation for a later document graph/resolver. No graph service or extra metadata framework is introduced in this change.
