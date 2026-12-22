# Learning Content Framework — v0.5

Date: 2026-12-12. PO-agreed product/content principles. Applies to Newbie and Foundation first, and to subsequent domains when designed. CONTENT-ARCH remains DRAFT for implementation. This is a logical content framework, not a finalized data schema, engine contract or publication authorization.

## 1. Required and optional learning content

| Content | Requirement |
|---|---|
| Learn / Lesson | Required. Every module contains lessons, with explicit learning objectives and coherent teaching content. |
| Review / Quiz | Required. Every official lesson ends with a quiz randomly sampled from the eligible questions in the centralized Question Bank for that domain, module and lesson. No duplicated question banks for Learn and Review. |
| Practice | Optional according to learning objectives. Use internal practice when useful; when no internal practice is provided, include relevant external practice or reference link(s) to support further learning. |
| References | Add relevant reference/further-reading links to lessons and quiz questions when available. Provide references in the question explanation/feedback, not as a substitute for the explanation. Include external practice links where appropriate. |

A missing internal practice is not a missing required lesson or quiz. External links are resources, not tracked or verified practice completion. Do not fabricate a link, force an unsuitable lab, or pretend that opening a link demonstrates competence. Verify external links, credibility, relevance, access/language and authorized use before publication; if no suitable reference/practice resource can be located, flag the gap for review rather than invent one. Existing authoring rules on original content, safe demo data and paid resources continue to apply.

## 2. Module consolidation and assessment

PO decision 2026-12-12 supersedes the separate end-of-module Summary in v0.2. Each module begins with a combined Module Overview/knowledge summary and references/links to its lessons, followed by ordered lessons, and ends with a cumulative Module Quiz (Module Review); no separate trailing Module Summary. Every lesson ends with a small random completion quiz from the centralized Question Bank filtered by domain/module/lesson (default 5, configurable per CA-03). Module Quiz samples the same bank by domain/module across its lessons and evaluates module completion. Overview and module quiz are not ordinary lessons. Optional internal practice and references/external practice remain unchanged.

Lesson completion requires answering the entire assigned random lesson quiz and scoring >=50%. Module completion requires all published lessons in that module completed AND a passed designated cumulative Module Quiz (>=50% on the complete assigned set). The module quiz is accessible without completing all lessons first. Passing it does not mark individual lessons complete. Optional practice is not a completion gate. The PO accepted the preceding completion proposal on 2026-12-12. [CA-03 Question Bank & Assessment](../engineering/modules/quiz/question-bank-assessment.md) agrees configurable defaults 5 lesson/10 module, every published lesson covered in Module Quiz, fixed random assigned set, server authorization/grading for Account and durable Module Quiz pass. Exact physical persistence, history/version applicability and recalculation after curriculum changes remain OPEN. Explicit revision of BE-02 LESSON+ALL exact-set contract and MODULE scope/state is required; no implementation authorized.

F07 (Practical Testing Workflow & Tools) is a Foundation module with a cross-module applied workflow; retain its agreed scope. It is not a replacement for the consolidation of F01–F06 or its own module review. A domain-level capstone may be considered separately; no additional module, mandatory domain exam or domain completion rule approved.

## 3. Question ownership and reuse

Logical relationship: Domain -> Module -> Lesson; one centralized Question Bank logically classified by domain, module and lesson -> lesson quizzes and cumulative reviews. A question has a stable identity and is not copied for Learn, Review or a module-level quiz. The PO's target is database-backed question storage maintained through an admin CMS, not separate permanent JSON banks per domain or lesson. This is the agreed target source of truth; exact DB schema, admin authorization, editing/publishing flow, first-release authoring mechanism, CMS implementation timing and public/guest delivery remain OPEN. Git may be used for approved seed/import content if necessary; no second independent editable question bank.

Each end-of-lesson quiz randomly selects a question set filtered to the current domain, module and lesson. CA-03 agrees random sampling without duplicates, default configurable counts 5/10, no publication with insufficient eligible bank/coverage, fixed assignment per attempt, and at least one question from each published lesson for Module Quiz. New attempts may resample; refresh must not silently change the set. Exact assignment lifecycle, versioning and physical contracts remain OPEN.

BE-02 currently allows only LESSON + ALL for completion of the exact full assessment. Random subset selection is a new product decision and requires an explicit assessment/API/DB and Guest/Account contract revision before implementation. Preserve the existing >=50% threshold unless explicitly changed; the score denominator is the complete assigned quiz set, not the entire bank. Do not implement by accepting arbitrary client-chosen subsets or treating standalone review as a completion event. The designated Module Quiz is required for module completion in addition to all published lessons completed; module/domain reviews must not silently mark lessons complete. Scope, aggregation and API changes are pending design. Applied migrations remain immutable; no implementation authorized here.

## 4. Publication

Each incremental module slice includes required Learn content, lesson quizzes, combined module overview/summary and cumulative completion quiz, and appropriate practice or linked resources, with accurate references and actual content/technical acceptance. A module with no internal Practice must not block release merely because of that absence if its agreed learning objectives and resource coverage are satisfied. Existing release authority and environment/data gates remain binding. Do not equate lesson/module completion or quiz results with professional certification.

## 5. Open decisions

CA-02: lesson/combined module overview rendering, metadata/identity, reference representation, hierarchy/navigation.
CA-03 logical design AGREED; physical question/assignment/Module Quiz pass schema, RPC/DTOs, CMS timing/workflow, version applicability/history and publication details remain OPEN. See CA-03 and CA-05.
CA-04: internal vs external practice representation, engine and tracking boundaries.
CA-05: reference metadata, verification, media and PDF summary rules.
CA-06–08: versioning/i18n, publication/manifest and acceptance.
