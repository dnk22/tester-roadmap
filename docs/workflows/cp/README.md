# Lesson Production — CP v2.2

Documentation organization revision, 2026-12-17 ICT. Carries forward PO-approved CP v2.1 and its 2026-12-17 shared-knowledge amendment without changing CP-01–09, CP-R01–12, REF/PED/VIS/SUM/EDU, role assignments, gates or task-specific exceptions. Content-first, Component-standardized. Standing method for separately admitted Lesson work, not execution authorization. The [v2.1 source at its immutable commit](https://github.com/dnk22/tester-roadmap/blob/a9935405a91fe34c6e8e4f8f51362697b699338e/sources/specifications/content-architecture/content-production-workflow.md) remains historical evidence.

## Read by assignment

| Role / stage | Required document(s) beyond this index and assigned scope |
| --- | --- |
| Mít / all | [CP workflow](content-production-workflow.md), actual parent approval and current MA/AR/KG |
| AR-01 / CP-01–02 | [Knowledge Research](knowledge-research-standard.md), actual objectives, existing component and source contracts; relevant [Instructional Design](instructional-design-standard.md) and [Presentation](lesson-presentation-standard.md) rules |
| AR-02 / CP-03 | [Instructional Design](instructional-design-standard.md), verified CP-02 handoff and objectives |
| AR-03 / CP-04 | [Knowledge Summary & References](knowledge-summary-standard.md), [Instructional Design](instructional-design-standard.md), research and reviewed plan |
| AR-04 / CP-05–06 | [Presentation](lesson-presentation-standard.md), [Instructional Design](instructional-design-standard.md), reviewed Summary and actual component contracts; AR-05 assists CP-06 as needed |
| AR-05 / CP-07 | [Presentation](lesson-presentation-standard.md), [Instructional Design](instructional-design-standard.md), [Summary & References](knowledge-summary-standard.md), [Technical Validation](lesson-technical-validation.md), actual source and reviewed handoffs; AR-03 assists as needed |
| AR-06 / CP-08 | [Educational QA](lesson-educational-qa.md), actual Summary/MDX, plan, verified sources and relevant standards |
| AR-07 / CP-09 | [Technical Validation](lesson-technical-validation.md), actual exact candidate, scoped tests and applicable design/PDF contracts |
| AR-08 / final review | Workflow, applicable standards, actual integrated candidate and QA evidence |

## Shared authority

[Lesson Architecture](../../learning/lesson-architecture.md), [Lesson Content Design System](../../ui/lesson-content-design-system.md), [Interactive Content Architecture](../../learning/interactive-content-architecture.md), [CA-05 resources](../../learning/media-references-pdf.md), [CA-06 version/i18n](../../architecture/content/versioning-i18n.md), [CA-08 acceptance](../../architecture/content/validation-acceptance.md), [PDF pipeline](../../learning/lesson-pdf-pipeline.md), [authoring guide](../content-authoring-guide.md), [module delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md), [MA](../../agents/multi-agent-execution-protocol.md), [AR](../../agents/role-framework.md), [KG](../../agents/knowledge-gap-protocol.md), [assignment contract](../../agents/task-assignment-contract.md).

Read only applicable documents by assignment and revision. Existing component, engine, publication, versioning and delivery contracts remain authoritative; use current approved amendments rather than stale path examples. This index introduces no additional mandatory artifact, worker, PR, validation or runtime schema. Preserve task-specific candidate-first exceptions and accepted lesson baselines.

## Knowledge handoff

Canonical learner sources remain the actual approved Summary under `website/src/content/summaries/` and Lesson MD/MDX under `website/src/content/docs/learn/`. Research and instructional plans are reused by revision; optional research notes remain optional. [QP](../qp/README.md) consumes verified CP knowledge; Practice uses the same pinned knowledge source and impact review rule, not an independent curriculum. See [Knowledge Research Standard](knowledge-research-standard.md).

## Practice Production handoff — 2026-12-17 ICT

[PP v1.0](../pp/README.md) consumes the same pinned CP knowledge and objectives as QP. Practice may research applied skills/scenarios and evaluation, not a competing curriculum. See [Knowledge Research Standard](knowledge-research-standard.md); no new mandatory research artifact or approval dependency between QP and PP.

## PO-approved Module Delivery v2.0 — 2026-12-17 ICT

[One module, one PR](../module-delivery/content-module-delivery-workflow-v2.0.md), approved immutable blob `1082239a8c950e6969c184d23ebbd7b70126af2c`, governs N02 and future explicitly admitted modules. It supersedes previous separate Lesson/Quiz/Practice parent/branch/PR and mandatory prior Practice specification wording for new module delivery only. One module parent, one branch, one content PR by default; CP/QP/PP internal workstreams, verified shared knowledge, independent non-author QA/review, exact candidate CI and explicit PO merge. PP-01 independently decides Practice need/count/form (none, one, several, inline, external); Mít reviews rationale internally, no routine per-exercise PO approval; explicit PO requirements and material scope/architecture/dependency/component approval gates remain. No mandatory Practice, separate workstream merge or child PR. Broad-impact shared change only via separately approved exception. DEV publication retains separate operational gates and minimal reviewed source activation PR only if actually required. No automatic hosted authority, pipeline activation, PROD, new scheduler or N01 retrofit. Historical approvals and existing active claims preserved.
