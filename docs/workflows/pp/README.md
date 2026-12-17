# Practice Production — PP v1.0

PO-approved 2026-12-17 ICT — PP v1.0 standing standard for separately admitted Practice work. Read [PP index](README.md) and the actual approved scope. No new task, dependency, schema, engine, hosted mutation or release authority.

Skill-first, Feedback-first, Client-first, Component-standardized and Demand-driven. Practice is learning by doing, not an examination or certification. Incrementally refine standards using actual exercises; do not implement speculative engines or blanket retrofits.

## Read by assignment

| Role / stage | Required documents beyond this index and assigned scope |
| --- | --- |
| Mít / all | [Workflow PP-01–08 and PP-R01–12](practice-production-workflow.md), parent approval, current MA/AR/KG |
| AR-01 / PP-01 | [Knowledge & Skills Analysis](knowledge-skills-analysis-standard.md), approved CP knowledge and actual curriculum |
| AR-02 / PP-02 | [Practice Design](practice-design-standard.md), verified blueprint and objectives |
| AR-02/03 / PP-03 | [Scenario & Test Data](scenario-test-data-standard.md), reviewed design and knowledge |
| AR-02/03 / PP-04 | [Evaluation](practice-evaluation-standard.md), scenario, outcome; AR-05 verifies feasibility |
| AR-04/05 / PP-05 | [Presentation](practice-presentation-standard.md), [Sandbox](practice-sandbox-standard.md), design/evaluation and actual component contracts |
| AR-05 / PP-06 | Reviewed handoffs, [Presentation](practice-presentation-standard.md), [Sandbox](practice-sandbox-standard.md), [Evaluation](practice-evaluation-standard.md), [Technical Validation](practice-technical-validation.md), actual source and applicable skills |
| AR-06 / PP-07 | [Educational QA](practice-educational-qa.md), actual candidate, all relevant educational standards |
| AR-07 / PP-08 | [Technical Validation](practice-technical-validation.md), actual exact candidate, applicable sandbox/assessment/UI/data contracts |
| AR-08 / final review | Workflow, applicable standards, actual integrated candidate and QA evidence |

## Shared authority

[CA-04 Practice Architecture](../../practice/practice-architecture.md), [ENG-03 Practice Engine](../../practice/web-05-practice-engine.md), [Practice UI Design System / PL-01–10](../../ui/practice-ui-design-system.md), [Interactive Content Architecture](../../learning/interactive-content-architecture.md), [CA-06 version/i18n](../../architecture/content/versioning-i18n.md), [CA-07 publication](../../publication/content-publication.md), [CA-08 acceptance](../../architecture/content/validation-acceptance.md), [CP knowledge](../cp/knowledge-research-standard.md), [QP](../qp/README.md), [module delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md), [authoring guide](../content-authoring-guide.md), [MA](../../agents/multi-agent-execution-protocol.md), [AR](../../agents/role-framework.md), [KG](../../agents/knowledge-gap-protocol.md), [assignment contract](../../agents/task-assignment-contract.md).

Actual approved technical contracts remain binding. Read only relevant documents by assignment/revision; no duplicate policy set, runtime taxonomy or separate worker pool.

Canonical Practice definitions remain Git JSON under `website/src/content/practices/`; feature code remains under `website/src/features/practice/` with explicit registry and actual supported variants. Optional compact evidence under `engineering/content/<domain>/<module>/practice/` or the existing task reports; no mandatory per-worker files, new schema or extra PRs. From N02 use one module content PR, independent review/PO acceptance and guarded release rules per Delivery v2.0. Current System Observation is a reference, not a mandatory template or retrofit target.

## PO-approved Module Delivery v2.0 — 2026-12-17 ICT

[One module, one PR](../module-delivery/content-module-delivery-workflow-v2.0.md), approved immutable blob `1082239a8c950e6969c184d23ebbd7b70126af2c`, governs N02 and future explicitly admitted modules. It supersedes previous separate Lesson/Quiz/Practice parent/branch/PR and mandatory prior Practice specification wording for new module delivery only. One module parent, one branch, one content PR by default; CP/QP/PP internal workstreams, verified shared knowledge, independent non-author QA/review, exact candidate CI and explicit PO merge. PP-01 independently decides Practice need/count/form (none, one, several, inline, external); Mít reviews rationale internally, no routine per-exercise PO approval; explicit PO requirements and material scope/architecture/dependency/component approval gates remain. No mandatory Practice, separate workstream merge or child PR. Broad-impact shared change only via separately approved exception. DEV publication retains separate operational gates and minimal reviewed source activation PR only if actually required. No automatic hosted authority, pipeline activation, PROD, new scheduler or N01 retrofit. Historical approvals and existing active claims preserved.

Autonomous Practice Discovery: every admitted module evaluates knowledge → skill → observable outcome; choose suitable activity and justify none if not valuable. PO ideas are illustrative unless explicitly binding. PP-01/02 internal Mít review suffices for ordinary scope; PP-03–08 apply to selected activities as relevant. No hidden scope expansion or artificial exercises. Review with final module candidate; existing assessment, sandbox, security and optional-practice contracts unchanged.
