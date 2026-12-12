# Learning Content Framework — v0.1

Date: 2026-12-12. PO-agreed product/content principles. Applies to Newbie and Foundation first, and to subsequent domains when designed. CONTENT-ARCH remains DRAFT for implementation. This is a logical content framework, not a finalized data schema, engine contract or publication authorization.

## 1. Required and optional learning content

| Content | Requirement |
|---|---|
| Learn / Lesson | Required. Every module contains lessons, with explicit learning objectives and coherent teaching content. |
| Review / Quiz | Required. Every official lesson has a quiz sourced from its domain's question bank, classified by lesson. No duplicated question banks for Learn and Review. |
| Practice | Optional according to learning objectives. Use internal practice when useful; when no internal practice is provided, include relevant external practice or reference link(s) to support further learning. |
| References | Add relevant reference/further-reading links to lessons and quiz questions when available. Provide references in the question explanation/feedback, not as a substitute for the explanation. Include external practice links where appropriate. |

A missing internal practice is not a missing required lesson or quiz. External links are resources, not tracked or verified practice completion. Do not fabricate a link, force an unsuitable lab, or pretend that opening a link demonstrates competence. Verify external links, credibility, relevance, access/language and authorized use before publication; if no suitable reference/practice resource can be located, flag the gap for review rather than invent one. Existing authoring rules on original content, safe demo data and paid resources continue to apply.

## 2. Module consolidation and assessment

Every module must provide a concluding consolidation or assessment that helps learners evaluate their understanding of the whole module, not just its individual lessons. It must cover the module's learning objectives. A module-level review quiz, a synthesis/summary with a self-check, or an appropriate integrative exercise may serve this purpose; choose the format during lesson/module design. Recommended default for discussion: concise module summary + cumulative Module Review quiz sourced from the same domain bank across the module's lessons, with optional integrated practice. Exact format, question selection/count, completion thresholds, scoring/persistence and UI placement remain OPEN. Do not silently add a new completion gate, a mandatory practice, or a separate lesson that changes the lesson-progress denominator.

F07 (Practical Testing Workflow & Tools) is a Foundation module with a cross-module applied workflow; retain its agreed scope. It is not a replacement for the consolidation of F01–F06 or its own module review. A domain-level capstone may be considered separately; no additional module, mandatory domain exam or domain completion rule approved.

## 3. Question ownership and reuse

Logical relationship: Domain -> Module -> Lesson; domain-scoped Question Bank -> questions classified by lesson -> lesson quizzes and eligible cumulative reviews. A question has a stable identity and is not copied just because it is used in Learn, Review or a module-level quiz. Question bank organization is domain-based; physical storage, exact primary/multiple lesson associations, assessment definitions, sampling, question versions and locale mapping remain to be specified in CA-03. Keep existing BE-02 full lesson quiz >=50% completion rule unchanged; module/domain assessments must not silently mark individual lessons complete. Review and Practice scopes, aggregation and API changes must be assessed in their respective detailed specs.

## 4. Publication

Each incremental module slice includes required Learn content, lesson quizzes, module consolidation/assessment, and appropriate practice or linked resources, with accurate references and actual content/technical acceptance. A module with no internal Practice must not block release merely because of that absence if its agreed learning objectives and resource coverage are satisfied. Existing release authority and environment/data gates remain binding. Do not equate lesson/module completion or quiz results with professional certification.

## 5. Open decisions

CA-02: lesson/summary rendering, metadata/identity, reference representation, hierarchy/navigation.
CA-03: lesson-classified question schema, bank partitioning, quiz and cumulative review definitions, question feedback/references, selection and completion/history.
CA-04: internal vs external practice representation, engine and tracking boundaries.
CA-05: reference metadata, verification, media and PDF summary rules.
CA-06–08: versioning/i18n, publication/manifest and acceptance.
