# CA-02.1 — Content Hierarchy v0.4

Date: 2026-12-12. PO accepted the revised hierarchy and sidebar direction. Design only; CONTENT-ARCH remains DRAFT for implementation.

## Agreed structure

Domain -> Module -> Lesson. Each module has one parent domain and each lesson one primary module. Category groups are navigation classifications, not additional hierarchy levels. Career stages/difficulty are metadata, not structural parents. Reuse canonical lessons by reference instead of duplication.

- Domain overview introduces domain and links modules.
- Module starts with Overview containing learning objectives, knowledge summary and references/links to corresponding lessons; no separate trailing Module Summary.
- Ordered lessons contain learning material, references and optional internal practice or appropriate external practice/reference links; end with random lesson quiz.
- Module ends with cumulative Module Quiz (Module Review), not a separate lesson. Overview and assessment pages do not count toward lesson counts.
- A single centralized DB-backed question bank maintained through CMS is logically filterable by domain/module/lesson. Module quiz filters domain/module across lessons; lesson quiz filters all three. CA-03 default five lesson questions and ten module questions, configurable; Module Quiz covers every published lesson. A practice may relate to lesson or module; references attach to relevant content.
- Sidebar Learn: expandable domain and module, domain overview, module overview, ordered lesson links, final module quiz. No nested Learn/Review/Practice menu under each lesson. Current route should expand its ancestors. Lesson quiz is embedded at lesson end; links to practice and references belong in lesson. Navigation/route contract and learner-facing terms AGREED in [CA-02.3](navigation-routing.md) and [Product Terminology](product-terminology.md); detailed implementation pending.
- Stable content identity independent of slug/title/order. Logical ID conventions and metadata AGREED in [CA-02.2](content-metadata.md); physical validation and allocation pending. Overview/quiz not counted as lessons; track lesson completion, question coverage/quiz outcomes and practice separately, no arbitrary weighted aggregate.

## Completion

Lesson completion requires answering the entire assigned random lesson quiz and scoring >=50%. Module completion requires all published lessons in that module completed AND a passed designated cumulative Module Quiz (>=50% on the complete assigned set). The module quiz is accessible without completing all lessons first. Passing it does not mark individual lessons complete. Optional practice is not a completion gate. The PO accepted the preceding completion proposal on 2026-12-12. [CA-03](../../quiz/question-bank-assessment.md) agrees fixed random assignments, sampling/coverage/defaults and durable Module Quiz pass. Exact physical persistence, history/version applicability and recalculation after curriculum changes remain OPEN. Explicit revision of BE-02 LESSON+ALL exact-set contract and MODULE scope/state is required; no implementation authorized.

## Open decisions

Storage split and logical metadata are agreed in CA-02.2: Git curriculum/overview/lesson and derived DB Content Registry + central Question Bank. Exact registry synchronization, physical schema/ID allocation, publication, physical quiz assignment, CMS timing, practice relations and technical implementation to be reviewed; canonical routes agreed CA-02.3. No application, database or production changes authorized. See [Learning Content Framework](../../curriculum/learning-content-framework.md).
