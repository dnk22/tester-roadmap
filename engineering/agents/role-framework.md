# Agent Role & Competency Framework v1.1 — AR-01–AR-08

PO-approved 2026-12-16 ICT. Applies across admitted TesterLab work, including Lesson production, engineering and QA, at new assignment or next safe checkpoint. Complements MA-01–05 and [Agent Roles & Responsibilities](../agent-roles.md); specializes existing logical roles; each profile may be instantiated multiple times, without changing its authority. Mít remains Lead Orchestrator, sole accountable task owner and Git writer. Role names describe required competence, not proven credentials, runtime identity or capability. Verify actual ability and tools; resolve gaps or report blocker. PO/Architect approve scope and acceptance.

| Profile | Existing MA role | Default scope |
| --- | --- | --- |
| [AR-01 Research](research-agent.md) | Research | Read-only research and evidence |
| [AR-02 Instructional Designer](instructional-designer.md) | Content/Research specialization | Read-only learner/knowledge design and internal plans |
| [AR-03 Content Author](content-author.md) | Content | Explicitly assigned content files |
| [AR-04 UI/UX](ui-ux-designer.md) | UI/UX | Read-only product design/evidence |
| [AR-05 Developer](developer-agent.md) | Developer | Explicit scoped source/test writes |
| [AR-06 Educational QA](educational-qa.md) | QA specialization | Read-only knowledge review; evidence |
| [AR-07 Technical QA](technical-qa.md) | QA | Test-only, explicitly authorized fixture/test write |
| [AR-08 Independent Reviewer](independent-reviewer.md) | Reviewer | Read-only exact candidate review |

Mít sets role-specific subject/stack competency, audience, actual inputs and scope; read role profile + [Knowledge Gap Protocol](knowledge-gap-protocol.md) + [Assignment Contract](task-assignment-contract.md). Use minimum relevant context. One role may be executed directly by Mít or combined when safe and useful; no compulsory agent per role, no idle workers, no nested agents, no child remote operations, no new model/cost/permission. Current effective MA-02: no fixed numeric project-wide, per-parent or per-profile agent limit. Read [MA v1.3](../multi-agent-execution-protocol.md) (approved blob `12539b43414eee6812afcab599fdb88f10dfc13e`); actual authorized runtime capacity and safe isolation determine dispatch. No extra parent concurrency or new operational authority. Non-author verification required to call review independent. All conclusions have evidence; unknown or NOT_RUN disclosed. Internal role gates do not replace PO acceptance. Roles, Skills (how-to workflows) and Tasks (current scope) are distinct; role files are not automatically installed runtime skills. Future skill packaging only when separately admitted.

## Instance model (MA v1.3, 2026-12-17 ICT)

AR-01–08 are profiles, not individual workers or slots. Multiple instances of each may be assigned at once; identify each by parent + unique subtask/instance ID and specialization (e.g. AR-05 FE Quiz, AR-05 Data Adapter, AR-07 Mobile, AR-07 Guest/Account). A profile grants only its existing permissions and competence requirements. Mít distributes independent scopes, avoids conflicting writers/test sessions, validates handoffs and exact candidate; non-author review remains independent. No per-agent approval within admitted work or fixed number. Actual runtime/model/cost/safety limits and all existing quality gates apply. No new parent concurrency, authority or standing worker pool.

## QP specialization (2026-12-17 ICT)

For separately admitted Question Production work use [QP index](../../sources/specifications/content-architecture/question-production/README.md) and QP-01–06. Reuse current profiles, not new standing workers: AR-01 Assessment Research, AR-02 Assessment Design, AR-03 Question Authoring, AR-06 Question Educational QA, AR-07 Question Technical Validation, AR-08 Assessment & Publication Review. Shared CP knowledge source, actual taught scope, independent non-author gates and MA v1.3 instance model apply. Read linked stage-specific standards; no permission/engine/publication expansion.

## PP specialization (2026-12-17 ICT)

For separately admitted Practice work read [PP index](../../sources/specifications/content-architecture/practice-production/README.md). Reuse AR-01 skills/application research; AR-02 instructional/practice design; AR-02/03 scenario and evaluation design within assignment permissions; AR-04 UI/UX; AR-05 feasibility/implementation; AR-06 educational QA; AR-07 technical/visual QA; AR-08 independent final review. Mít remains sole accountable owner and Git writer; no new role permissions or standing workers, no mandatory one worker per stage, current MA/KG and non-author gates unchanged.

## PO-approved QA-PATROL v2.0 — 2026-12-17 ICT

Read [QA-PATROL index](../../sources/specifications/quality-patrol/README.md) and [entry prompt](../../engineering/prompts/qa-patrol.md). One team, existing QA schedule rescheduled to 00:00/06:00/12:00/18:00 ICT (verify actual runtime configuration; no duplicate schedule), target 15–20 min/max 30 min where runtime supports controls, feature/screen/user-flow and cumulative coverage. Open BUG/CR discovery by any assigned AR role, user-facing product/UX only; source diagnosis read-only for observed behavior, no code optimization/duplicate/refactor/internal architecture audit, no product/test writes or admin/PROD/fixes. Mít sole register writer on qa/patrol; engineering/patrol-coverage.md and engineering/patrol-findings.md. No overlap/catch-up; MA v1.3 dynamic delegation, existing model/cost/access and 30-minute dev intake unchanged. Prior patrol cadence, bug-only and role restrictions superseded only as specified; historical evidence retained. No CD admission or corrective schedule.
