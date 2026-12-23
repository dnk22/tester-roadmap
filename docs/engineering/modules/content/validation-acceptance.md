# Content Validation & Acceptance v0.2

<!-- docs-graph -->
```json
{
  "id": "CA-08",
  "kind": "policy"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approved VAL01–VAL20. Logical quality policy only. PO additionally selected Newbie / N01 Computer & Operating Systems as first implementation and content slice. The applicable scope and contracts must be explicitly approved before execution; this standard grants no hosted mutation, application code, authoring or release authority.

## Five quality gates

1. Learning Content: LC01 accuracy and credible sources; LC02 approved learning objective coverage; LC03 suitable level; LC04 progressive explanation; LC05 interleaved examples/visuals/simulations where helpful; LC06 tester perspective where relevant; LC07 address misconceptions; LC08 VI/EN terminology; LC09 verified references; LC10 original/licensed content, no proprietary course/exam copying; LC11 reference canonical lessons instead of duplicating full content; LC12 combined module overview and links. Required introduction/objectives, substantive knowledge, takeaways, references and end Knowledge Check. Newbie understand/recognize/explain, no mandatory programming; Foundation basic application per approved scope. Summary and PDF completeness, fidelity and evidence follow the [Lesson PDF Pipeline](../learning/lesson-pdf-pipeline.md) and scoped [CP gates](../../../content-production/lesson/workflow.md#binding-gates-cp-qg0110).
2. Assessment: QA01 unique question ID; QA02 canonical lesson relation; QA03 supported type; QA04 unique option IDs; QA05 answer IDs valid; QA06 single choice exactly one answer; QA07 multiple choice exact-set semantics and clear instructions; QA08 explanation; QA09 semantic version/locale validity; QA10 sufficient eligible published questions; QA11 module covers every published lesson; QA12 no draft/archive assignment. Review accuracy, ambiguity, distractors, relevant references, cognitive coverage and alignment to taught objectives separately from schema. K1 remember/K2 understand/K3 apply as authoring guidance, no fixed ratios or new DB metadata. Default lesson/module 5/10 configurable; target 10–15 bank items per lesson when count 5 is guidance, not required quota. No duplicate questions within an assignment; module effective count max(configured count, published lesson count).
3. Interactive/Practice: IP01 learning objective; IP02 correct model and stated assumptions; IP03 meaningful explanation/feedback; IP04 valid/invalid input and edge cases; IP05 reset where applicable; IP06 isolated state; IP07 no unnecessary APIs; IP08 responsive; IP09 theme/locale; IP10 concrete practice task/assessment method; IP11 independent account grading for automatic assessments; IP12 preserve saved history/artifacts on reset. Keyboard access, readable fallback, synthetic safe data and no unnecessary engine. Internal practice optional, external practice/reference when relevant; N/A with reason if feature absent.
4. Technical: extend existing content validator and CI, not independent systems per rule. Validate schema, relationships, route/slug/reserved path, assets/internal links, component/config/version, assessment coverage, localization, publication ancestry, manifest consistency. Test critical pure models, grading, sampling, completion, version applicability, registry and fallback. No arbitrary 100% coverage requirement. Functional acceptance for applicable Guest/Account flows: open lesson, full-set pass/fail at exact >=50%, no downgrade, custom quiz cannot complete, module both conditions/current version, new lesson recalculation, Account fixed snapshot grading despite ordinary content updates; Guest fixed local presentation, server current-version mismatch rejects and offers restart, locale switch and reset. Verify Guest presentation excludes keys/explanations, read-only anon grading no server user writes, no offline local grading, draft preserved on failure and idempotent local commit; reload/persistence, identity isolation, idempotency, no arbitrary client score or altered assigned set, RLS/grants and draft exclusion. Existing BE-02 baseline reused, regress affected contracts; do not repeat entire auth/offline suite on unrelated text edits. Database CI/replay, pgTAP, security and relevant integration tests for DB/RPC/grants changes. UI: representative mobile 375–390, tablet 768, laptop 1280, desktop >=1440px; route/breadcrumb/sidebar/prev-next, no unintended overflow, loading/error/empty, light/dark/system, VI/EN and fallback, keyboard/focus/labels/contrast, approved product copy, no dev fixtures in official navigation. Evidence for new/changed UI or defects as useful, no mandatory screenshot of every page.
5. Publication: approved module lesson tree; all required learning materials, quizzes and relevant exercises/resources reviewed; applicable validation/tests/CI green; DEV end-to-end acceptance; exact FE/DB/manifest/bank compatibility; target environment and safe cutover/recovery plan; explicit PO release approval; verify actual PROD deployment and representative flows after separately authorized release. No full curriculum/full CMS prerequisite. Preserve CA-07 environment isolation and no ordinary build writes to hosted PROD.

## Scope-based validation

Text-only edit: content/links/build checks relevant to change. Bank edit: schema, semantic review, eligibility and affected assessment coverage. New lesson: content, quiz, navigation and progress. Simulator: model and interaction tests. Practice: task/model/workspace/assessment/persistence as applicable. Shared quiz/data/core change: regression of affected consumers. DB/RPC/grants: isolated database CI and relevant security/integration. New module: end-to-end acceptance. Preserve mandatory repository CI; manual evidence proportional to risk. Do not claim checks executed merely because documented.

For newly admitted or expressly refined substantive lessons, [CP-QG01–10](../../../content-production/lesson/workflow.md#binding-gates-cp-qg0110) govern worked examples, representations, embedded actions, exact full-page/browser/PDF evidence and independent QA. A text-only lesson change does not exempt admitted teaching; select affected units by actual inputs and keep unchanged historical units out of this rollout. Embedded feedback does not add separate Practice or progress. CI or PASS WITH CONDITIONS cannot substitute for an unresolved hard gate; record an authorized specific exception as an exception, not PASS.

## Review result and evidence

PASS: all applicable required criteria satisfied. PASS WITH CONDITIONS: only noncritical residual issue with explicit PO acceptance and recorded condition/owner; cannot waive blocking criteria. FAIL: unresolved mandatory or serious defect. Blocking defects include factual or answer errors, unavailable required quiz, wrong grades/progress, data loss/unauthorized access, secrets or unauthorized unpublished content exposure (PO-authorized isolated public review artifacts under MP-02 are not learner-site publication), unusable core journey, incompatible FE/DB. Do not publish until resolved. Record revision, scope, checks actually executed and outcomes, evidence, limitations, N/A reasons, residual risks and approval. Checklist belongs in PR/review records, not product Admin UI.

## Decision register

| ID | AGREED |
|---|---|
| VAL01 | Five quality gates |
| VAL02 | Knowledge and learning objective review |
| VAL03 | Scope-appropriate depth |
| VAL04 | Structural and educational question review |
| VAL05 | K1/K2/K3 guidance only |
| VAL06 | Correct simulator/practice models |
| VAL07 | Reuse existing validator/CI |
| VAL08 | Test important business rules |
| VAL09 | No arbitrary 100% coverage |
| VAL10 | Module functional acceptance |
| VAL11 | Responsive/theme/i18n/accessibility |
| VAL12 | Product Terminology |
| VAL13 | Guest/Account rule parity |
| VAL14 | Security/RLS regression on affected contracts |
| VAL15 | Module checklist in PR/review |
| VAL16 | Risk/scope-based regression |
| VAL17 | PASS / PASS WITH CONDITIONS / FAIL |
| VAL18 | Critical defects block publication |
| VAL19 | Explicit PO PROD approval |
| VAL20 | No separate quality management system |

CA-01–08 record the approved common design; exact module scope and boundaries still require bounded task approval. No code or DB changes are authorized by this standard.

Revision v0.2 (2026-12-13 ICT): align Quiz acceptance with WEB-04 v1.3 / INT-04; Guest online server grading and local persistence, Account authoritative snapshot grading. No execution admission.
