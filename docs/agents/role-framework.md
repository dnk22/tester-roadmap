# Agent Role & Competency Framework v1.2 — AR-01–AR-08

<!-- docs-graph -->
```json
{
  "id": "AR-FRAMEWORK",
  "kind": "router"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-16 ICT. Applies across admitted TesterLab work, including Lesson production, engineering and QA, at new assignment or next safe checkpoint. Complements MA-01–05 and [Agent Roles & Responsibilities](agent-roles.md); specializes existing logical roles; each profile may be instantiated multiple times, without changing its authority. Mít remains Lead Orchestrator, sole accountable task owner and Git writer. Role names describe required competence, not proven credentials, runtime identity or capability. Verify actual ability and tools; resolve gaps or report blocker. PO/Architect approve scope and acceptance.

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

Mít sets role-specific subject/stack competency, audience, actual inputs and scope; read role profile + [Knowledge Gap Protocol](knowledge-gap-protocol.md) + [Assignment Contract](task-assignment-contract.md). Use minimum relevant context. All substantive roles must be assigned to actual sub-agents; compatible roles may be combined when safe and useful without violating independence; no compulsory agent per role, no idle workers, no nested agents, no child remote operations, no new model/cost/permission. Capacity and dispatch are governed by [MA-02](multi-agent-execution-protocol.md); [MA-03 Quality First](multi-agent-execution-protocol.md#ma-03--model-selection-and-resource-budget) applies to every profile and instance, including default and authorized child fallback execution. No extra parent concurrency or new operational authority. Non-author verification required to call review independent. All conclusions have evidence; unknown or NOT_RUN disclosed. Internal role gates do not replace PO acceptance. Roles, Skills (how-to workflows) and Tasks (current scope) are distinct; role files are not automatically installed runtime skills. Future skill packaging only when separately admitted.

## Stage Quality Loop specialization (2026-12-20 ICT)

For newly admitted CP/QP/PP and expressly authorized future refinements under [QL-01–06](../workflows/development/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict): AR-01 researches verified material knowledge; AR-02 structures the learning/assessment experience; AR-03 authors the detailed teaching narrative, concise Summary and respective scoped assessment/scenario content; AR-04 selects meaningful presentation; AR-05 implements reviewed content/contracts faithfully. AR-06 independently verifies knowledge, design, author content and implemented educational experience immediately at each applicable node; AR-07 independently verifies applicable component/technical feasibility and actual runtime/visual checks. AR-08 independently verifies final exact candidate, preferably separate from stage QA. A producer of the artifact or relevant upstream knowledge/design cannot be its gate reviewer. Mít may batch independent scopes or combine compatible production assignments, but not bypass independent baseline or gate. Review capability unavailable blocks affected work, with explicit NOT_RUN. No new AR profile, required one-agent-per-stage, nested delegation, new authority or model entitlement. Use MA-03 scoped GPT-6.2 Sol highest supported effort.

## Instance model (MA v1.3, 2026-12-17 ICT)

AR-01–08 are profiles, not individual workers or slots. Multiple instances of each may be assigned at once; identify each by parent + unique subtask/instance ID and specialization (e.g. AR-05 FE Quiz, AR-05 Data Adapter, AR-07 Mobile, AR-07 Guest/Account). A profile grants only its existing permissions and competence requirements. Under the [Execution Report gate](multi-agent-execution-protocol.md#execution-report-gate), map each actual instance's responsibility, permissions, output and gate evidence to its assigned AR profile. Mít distributes independent scopes, avoids conflicting writers/test sessions, checks handoff provenance and exact candidate identity; substantive verification and final review remain with independent children. No per-agent approval within admitted work or fixed number. Actual runtime/model/cost/safety limits and all existing quality gates apply. No new parent concurrency, authority or standing worker pool.

## QP specialization (2026-12-17 ICT)

For separately admitted Question Production work use [QP index](../workflows/qp/README.md) and QP-01–06. Reuse current profiles, not new standing workers: AR-01 Assessment Research, AR-02 Assessment Design, AR-03 Question Authoring, AR-06 Question Educational QA, AR-07 Question Technical Validation, AR-08 Assessment & Publication Review. Shared CP knowledge source, actual taught scope, independent non-author gates and MA v1.3 instance model apply. Read linked stage-specific standards; no permission/engine/publication expansion.

## PP specialization (2026-12-17 ICT)

For separately admitted Practice work read [PP index](../workflows/pp/README.md). Reuse AR-01 skills/application research; AR-02 instructional/practice design; AR-02/03 scenario and evaluation design within assignment permissions; AR-04 UI/UX; AR-05 feasibility/implementation; AR-06 educational QA; AR-07 technical/visual QA; AR-08 independent final review. Mít remains sole accountable owner and Git writer; no new role permissions or standing workers, no mandatory one worker per stage, current MA/KG and non-author gates unchanged.


## QA-PATROL and corrective work

Use [QA role specializations](../qa/agent-competency-profiles.md), [QA index](../qa/README.md) and [CD index](../cd/README.md) for their task-specific competence, scope and limits. CD authority, Feature First and CD-R26 are defined in [authorization](../cd/change-authorization-standard.md) and [operation](../cd/corrective-operation-standard.md), not by a role profile. [Historical amendments](https://github.com/dnk22/tester-roadmap/blob/f4c7343ea0cddcb9de7b6eea38d7d55c1f44828e/docs/agents/role-framework.md) are evidence only.
