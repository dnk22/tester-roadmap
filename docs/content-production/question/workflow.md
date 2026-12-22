# Question production workflow — QP-01–06

<!-- docs-graph -->
```json
{
  "id": "QP-PRODUCTION-WORKFLOW",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

Apply [shared standards](../shared-authoring-standards.md), [learning design](../learning-design-standards.md), actual assessed curriculum/contract and [QP index](README.md). No new task, engine, database or release authority.

## Stage quality loop

Apply [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) for new admissions/expressly authorized future refinements. AR-06 reviews QP-01 knowledge/assessment coverage before QP-02, reviews QP-02 blueprint before QP-03 and reviews QP-03 bank through QP-04. Derive independent expected coverage from PO blueprint and validated taught CP before opening producer briefs. Solve every new/revised item from stem/options without authored key/explanation, freeze expected answer/reasoning, then compare keys, distractors, explanations and sources. Record actual answer-hidden coverage; required checks unavailable = NOT_RUN/BLOCKED. AR-07 QP-05 actual checks and AR-08 QP-06 final review remain. No competing curriculum or repeat CP research; investigate discrepancies and return to CP, retest affected items only with existing identity/version rules. Accepted work and publication safeguards remain unchanged.

## Shared knowledge and authoring

Apply [shared knowledge and assessment alignment (QP-R01–08)](../shared-authoring-standards.md#shared-knowledge-and-assessment-alignment-qp-r0108). Use pinned reviewed CP artifacts and actual taught lesson; research gaps and scenarios only, not a competing curriculum.

## QP-01 — Knowledge Inheritance & Assessment Research (AR-01)
Read the current approved Module Blueprint/objectives, CP outputs and existing bank, rules and actual schema. Identify assessable concepts, mechanisms, relationships, misconceptions, practical tester situations, reference support and actual gaps. Reuse research; verify uncertain or materially new scenarios with KG. Output compact Knowledge & Assessment Brief (can be part of blueprint or handoff) with pinned sources, scope exclusions and gap findings. Mít verifies readiness; no question authoring on unresolved knowledge.

## QP-02 — Assessment Design (AR-02)
Use [Assessment Design](assessment-design.md). Map learning objectives to question targets, cognitive demand, difficulty guidance, meaningful scenario types, coverage and existing items to retain/refine. Review per-lesson and cross-lesson overlap; inventory guidance not a quota. Output compact Assessment Blueprint/coverage matrix, not runtime assessment rules or new fields. Mít verifies before authoring.

## QP-03 — Question Authoring (AR-03)
Use [Question Quality](question-authoring.md) and exact existing JSON schema/version contracts. Author original Single/Multiple Choice questions, plausible distractors, unequivocal key, helpful explanations and relevant verified references. Preserve good items, stable IDs and explicit archive/version rules. Use canonical Git bank only; no alternate source, engine change, lesson edit or SQL seed. Candidate bank and concise change rationale; author self-check before QP-04.

## QP-04 — Independent Educational QA (AR-06)
Use [QED-01–12](educational-qa.md). Review actual questions, options, explanations, approved lesson and blueprint. Solve every new/revised item from stem/options before viewing the authored answer/explanation, independently verify correctness and assess coverage/duplicates across bank. Non-author review mandatory; if unavailable report limits and block affected acceptance pending PO resolution, never call author self-review independent. Findings -> author corrections -> non-author retest. Mít verifies actual evidence, no score-based waiver.

## QP-05 — Technical Validation (AR-07)
Use [Technical Validation](technical-validation.md). Validate exact integrated canonical files, stable/versioned identity, translation, coverage and existing import/security/runtime contracts; reuse package commands, disposable stack and actual CI. AR-05 only for separately authorized technical corrections. Record actual pass/fail/NOT_RUN; revalidate affected changes. Do not mutate Hosted DEV as source QA.

## QP-06 — Independent final review and handoff (AR-08)
Independent non-author reviewer checks exact combined candidate, sources/objective coverage, QED resolution, meaningful distractors, version/delta, applicable technical evidence, scope and unchanged engine/assessment/learner history. Mít integrates and verifies actual candidate, applicable Website/Database CI and handoff to Architect/PO; stop IN_REVIEW for source acceptance, no self-merge. After approved merge and verified integration, publication follows [Question Bank import](../../publication/question-bank-import.md) and the existing [authorized DEV synchronization](../../publication/dev-content-publication-automation.md). Source INTEGRATED is not hosted acceptance; no database or release authority from QP.

## Orchestration, outputs and handoffs
Mít owns parent task/PR and all remote writes. Follow MA: multiple instances of any AR profile; parallelize independent lessons with unique assignment IDs, pinned inputs, isolated workspaces and one writer per canonical file/resource; do not force same-lesson stage concurrency. QP-01 and QP-02 may be combined if competent and handoffs verified; never waive real dependencies or independent QP-04/06. QP is an internal workstream of one module development PR under Module Delivery; no separate Question parent/PR or artificial merge dependency. Reconcile approved Lesson inputs before final integration; historical separately approved corrections retain their own scope. Reuse verified CP artifacts, old QED evidence where exact applicability is proven; validate final combined candidate and retest corrections. No child remote Git/queue/hosted admin, nested agents or new paid tools. Actual role/model/capacity and limitations in handoff. Compact evidence (blueprint, findings/resolutions, technical/acceptance report) may be consolidated; internal research artifacts optional. No mandatory file per question/agent, no answer-bearing client artifacts or raw sensitive logs.

Module admission and ordinary internal handoffs follow [Module Delivery](../../workflows/module-delivery/content-module-delivery-workflow-v2.0.md); preserve independent review and separate PO approval of material knowledge/business/architecture/engine changes.

## Module delivery boundary

For new module work, [Module Delivery](../../workflows/module-delivery/content-module-delivery-workflow-v2.0.md) defines parent admission, delivery unit, shared handoffs, PO acceptance and separate publication. This workstream does not independently grant a claim, PR, merge or hosted authority. Previously approved corrections retain their exact scope.
