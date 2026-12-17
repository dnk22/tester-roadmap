# Question Production — QP v1.0

PO-approved 2026-12-17 ICT. Standing workflow for separately admitted TesterLab modules. QP means **Question Production** here; QA-PATROL/QP-01–07 are separate exploratory test profiles. This folder is the normative authoring entry point, not a second runtime bank or independent execution authorization.

## Read by assignment

| Role / stage | Required document(s) beyond this index and the assigned scope |
| --- | --- |
| Mít / all | [Workflow QP-01–06 and QP-R01–08](question-production-workflow.md); actual parent approval and current MA/AR/KG |
| AR-01 / QP-01 | Workflow QP-01, [Assessment Design](assessment-design-standard.md) input contract, approved CP knowledge/lesson sources |
| AR-02 / QP-02 | [Assessment Design](assessment-design-standard.md), QP-01 handoff, approved objectives and lesson |
| AR-03 / QP-03 | [Question Quality](question-quality-standard.md), blueprint and actual canonical schema; [Technical Validation](question-technical-validation.md) version rules |
| AR-06 / QP-04 | [Educational QA](question-educational-qa.md), Question Quality, blueprint, actual lesson and candidate bank |
| AR-07 / QP-05 | [Technical Validation](question-technical-validation.md), candidate/diff and actual tests/schema |
| AR-08 / QP-06 | Workflow, applicable standards, actual integrated candidate and QA evidence |

Shared authority: [CP v2.2 index (same v2.1 rules and shared-knowledge amendment)](../cp/README.md), [CA-03 assessment](../../quiz/question-bank-assessment.md), [CA-06 version/i18n](../../architecture/content/versioning-i18n.md), [CA-08 acceptance](../../architecture/content/validation-acceptance.md), [SYNC-02 publication](../../publication/dev-content-publication-automation.md), [module delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md), [MA](../../agents/multi-agent-execution-protocol.md), [AR](../../agents/role-framework.md), [KG](../../agents/knowledge-gap-protocol.md), [assignment contract](../../agents/task-assignment-contract.md). Follow current approved operational contracts and actual implementation over obsolete physical-path examples. Do not read the whole repo or duplicate normative rules. Use exact revisions.

Canonical authoring source: repository-root question-bank/<domain>/<module>/<lesson>.json. Supabase is runtime source. Optional compact module evidence: engineering/content/<domain>/<module>/questions/ (blueprint, educational review, technical validation, acceptance; consolidate where practical). Reuse existing reports rather than duplicate or generate one report per worker/question. No alternate JSON bank, new schema, skills installation, component, engine, scheduler, or automatic hosted write from QP.

## PO-approved Module Delivery v2.0 — 2026-12-17 ICT

[One module, one PR](../module-delivery/content-module-delivery-workflow-v2.0.md), approved immutable blob `1082239a8c950e6969c184d23ebbd7b70126af2c`, governs N02 and future explicitly admitted modules. It supersedes previous separate Lesson/Quiz/Practice parent/branch/PR and mandatory prior Practice specification wording for new module delivery only. One module parent, one branch, one content PR by default; CP/QP/PP internal workstreams, verified shared knowledge, independent non-author QA/review, exact candidate CI and explicit PO merge. PP-01 independently decides Practice need/count/form (none, one, several, inline, external); Mít reviews rationale internally, no routine per-exercise PO approval; explicit PO requirements and material scope/architecture/dependency/component approval gates remain. No mandatory Practice, separate workstream merge or child PR. Broad-impact shared change only via separately approved exception. DEV publication retains separate operational gates and minimal reviewed source activation PR only if actually required. No automatic hosted authority, pipeline activation, PROD, new scheduler or N01 retrofit. Historical approvals and existing active claims preserved.
