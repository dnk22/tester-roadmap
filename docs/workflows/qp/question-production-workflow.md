# Question Production Workflow v1.1 — QP-01–06

<!-- docs-graph -->
```json
{
  "id": "QP-PRODUCTION-WORKFLOW",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-17 ICT. Applies to all explicitly admitted Newbie, Foundation and later modules. QP is the assessment counterpart of CP; follow CA-03, CA-05, CA-06, CA-08, actual implemented contracts, current MA/AR/KG and approved parent scope. This is standing governance, not permission to author unapproved modules, change engines or publish to hosted systems. First scoped adoption: N01-QUESTION-REFINEMENT. Start with [index](README.md).

## PO amendment — Stage Quality Loop (2026-12-20 ICT)

Apply [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) for new admissions/expressly authorized future refinements. AR-06 reviews QP-01 knowledge/assessment coverage before QP-02, reviews QP-02 blueprint before QP-03 and reviews QP-03 bank through QP-04. Derive independent expected coverage from PO blueprint and validated taught CP before opening producer briefs. Solve every new/revised item from stem/options without authored key/explanation, freeze expected answer/reasoning, then compare keys, distractors, explanations and sources. Record actual answer-hidden coverage; required checks unavailable = NOT_RUN/BLOCKED. AR-07 QP-05 actual checks and AR-08 QP-06 final review remain. No competing curriculum or repeat CP research; investigate discrepancies and return to CP, retest affected items only with existing identity/version rules. Existing publication safeguards and Newbie unchanged.

## QP-R01–08 — shared knowledge source
- QP-R01 Reuse the CP knowledge research handoff and verified references where available, not an independent competing knowledge base. Module Blueprint, approved objectives, reviewed CP Instructional Plan, canonical Summary, detailed Lesson MDX and references provide the common base. Research notes are optional per CP v2.1; if absent, use those verified artifacts, not a mandatory duplicated research brief.
- QP-R02 Map every question to an approved objective and taught concept. Lesson content (not only concise Summary) establishes what the learner has actually been taught. Blueprint/objectives define scope/depth, not a license to assess an untaught fact.
- QP-R03 Pin the exact verified lesson/knowledge revision, IDs and applicable version. When working against an approved candidate before merge, record actual dependency; final review/merge/publication requires compatible reviewed Lesson input. If Summary, MDX, objective or reference conflict, stop affected items and reconcile CP.
- QP-R04 Research only gaps, uncertain facts, sources/conditions, misconceptions and assessment methods as needed using KG-01–06. Independently verify material claims; do not redo CP research merely to satisfy a stage. Reuse verified evidence by revision.
- QP-R05 New realistic scenarios and evidence are encouraged when solvable using taught knowledge and data supplied in the stem. Transfer, not verbatim recall of examples; avoid hidden prerequisite knowledge.
- QP-R06 No out-of-scope prerequisite or new factual teaching solely in a question/explanation. Explanations can clarify/reinforce taught concepts and show reasoning. Optional further reading must not become an unannounced requirement.
- QP-R07 Knowledge gaps within scope return to CP through Mít with evidence; correct verified teaching first via authorized scope, then re-review affected questions. Outside scope: omit/defer or obtain PO decision. Do not silently edit Lesson or alter learning objectives from QP. Continue independent work safely.
- QP-R08 Semantic Lesson/knowledge changes trigger impact review of Question Bank and Practice; identify affected IDs and revalidate/revise/archive where necessary. No blanket version bump or forced rewrite. Practice should consume the same knowledge source under its existing approved contracts; PP v1.0 governs Practice and its approved autonomy amendment.

Research once → teach → assess → practice. Shared knowledge means existing revisioned artifacts, not a new DB, service or mandatory new research files.

## QP-01 — Knowledge Inheritance & Assessment Research (AR-01)
Read the current approved Module Blueprint/objectives, CP outputs and existing bank, rules and actual schema. Identify assessable concepts, mechanisms, relationships, misconceptions, practical tester situations, reference support and actual gaps. Reuse research; verify uncertain or materially new scenarios with KG. Output compact Knowledge & Assessment Brief (can be part of blueprint or handoff) with pinned sources, scope exclusions and gap findings. Mít verifies readiness; no question authoring on unresolved knowledge.

## QP-02 — Assessment Design (AR-02)
Use [Assessment Design](assessment-design-standard.md). Map learning objectives to question targets, cognitive demand, difficulty guidance, meaningful scenario types, coverage and existing items to retain/refine. Review per-lesson and cross-lesson overlap; inventory guidance not a quota. Output compact Assessment Blueprint/coverage matrix, not runtime assessment rules or new fields. Mít verifies before authoring.

## QP-03 — Question Authoring (AR-03)
Use [Question Quality](question-quality-standard.md) and exact existing JSON schema/version contracts. Author original Single/Multiple Choice questions, plausible distractors, unequivocal key, helpful explanations and relevant verified references. Preserve good items, stable IDs and explicit archive/version rules. Use canonical Git bank only; no alternate source, engine change, lesson edit or SQL seed. Candidate bank and concise change rationale; author self-check before QP-04.

## QP-04 — Independent Educational QA (AR-06)
Use [QED-01–12](question-educational-qa.md). Review actual questions, options, explanations, approved lesson and blueprint. Solve without relying on supplied answer first when practical, independently verify correctness and assess coverage/duplicates across bank. Non-author review mandatory; if unavailable report limits and block affected acceptance pending PO resolution, never call author self-review independent. Findings -> author corrections -> non-author retest. Mít verifies actual evidence, no score-based waiver.

## QP-05 — Technical Validation (AR-07)
Use [Technical Validation](question-technical-validation.md). Validate exact integrated canonical files, stable/versioned identity, translation, coverage and existing import/security/runtime contracts; reuse package commands, disposable stack and actual CI. AR-05 only for separately authorized technical corrections. Record actual pass/fail/NOT_RUN; revalidate affected changes. Do not mutate Hosted DEV as source QA.

## QP-06 — Final Review & Publication (Mít + AR-08)
Independent non-author reviewer checks exact combined candidate, sources/objective coverage, QED resolution, meaningful distractors, version/delta, applicable technical evidence, scope and unchanged engine/assessment/learner history. Mít integrates and verifies actual candidate, applicable Website/Database CI and handoff to Architect/PO; stop IN_REVIEW for source acceptance, no self-merge. After PO merge and verified integration, publication is a separate operational gate through SYNC-02/existing authorized module publication; no duplicate importer. Confirm actual compatible DEV target, approved committed input, relevant CI, permissions, credentials, reviewed scope, dry-run/lock/stale checks, apply/verify or NO_CHANGE. New lesson/registry/Practice compatibility remains a separate dependency; do not infer full SYNC-01 from bank-only sync. Automatic workflow registration/activation and hosted authorization remain separate; if unavailable, record blocker, no bypass. Report persisted counts/revision and representative real API/Quiz outcomes only if executed. PROD/release separate. Source INTEGRATED is not hosted acceptance.

## Orchestration, outputs and handoffs
Mít owns parent task/PR and all remote writes. Follow MA v1.3: multiple instances of any AR profile; parallelize independent lessons with unique assignment IDs, pinned inputs, isolated workspaces and one writer per canonical file/resource; do not force same-lesson stage concurrency. QP-01 and QP-02 may be combined if competent and handoffs verified; never waive real dependencies or independent QP-04/06. For N02 and later modules, QP is an internal workstream of one module development PR under Delivery v2.0; no separate Question parent/PR or artificial merge dependency. Reconcile approved Lesson inputs before final integration; historical separately approved corrections retain their own scope. Reuse verified CP artifacts, old QED evidence where exact applicability is proven; validate final combined candidate and retest corrections. No child remote Git/queue/hosted admin, nested agents or new paid tools. Actual role/model/capacity and limitations in handoff. Compact evidence (blueprint, findings/resolutions, technical/acceptance report) may be consolidated; internal research artifacts optional. No mandatory file per question/agent, no answer-bearing client artifacts or raw sensitive logs.

Module admission and ordinary internal handoffs follow [Module Delivery](../module-delivery/content-module-delivery-workflow-v2.0.md); preserve independent review and separate PO approval of material knowledge/business/architecture/engine changes.

## Module delivery authority

For new module work, [Module Delivery v2.0](../module-delivery/content-module-delivery-workflow-v2.0.md) defines parent admission, delivery unit, shared handoffs, PO acceptance and separate publication. This workstream does not independently grant a claim, PR, merge or hosted authority. Previously approved corrections retain their exact scope.
