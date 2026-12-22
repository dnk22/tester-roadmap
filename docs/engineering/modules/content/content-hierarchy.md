# Content Hierarchy v0.4

Standing content hierarchy and navigation rules.

## Agreed structure

Domain -> Module -> Lesson. Each module has one parent domain and each lesson one primary module. Category groups are navigation classifications, not additional hierarchy levels. Career stages/difficulty are metadata, not structural parents. Reuse canonical lessons by reference instead of duplication.

- Domain overview introduces domain and links modules.
- Module starts with Overview containing learning objectives, knowledge summary and references/links to corresponding lessons; no separate trailing Module Summary.
- Ordered lessons contain learning material, references and optional internal practice or appropriate external practice/reference links; end with random lesson quiz.
- Module ends with cumulative Module Quiz (Module Review), not a separate lesson. Overview and assessment pages do not count toward lesson counts.
- A single centralized DB-backed question bank authored in Git and published through the approved workflow is logically filterable by domain/module/lesson. Module quiz filters domain/module across lessons; lesson quiz filters all three. CA-03 default five lesson questions and ten module questions, configurable; Module Quiz covers every published lesson. A practice may relate to lesson or module; references attach to relevant content.
- Sidebar Learn: expandable domain and module, domain overview, module overview, ordered lesson links, final module quiz. No nested Learn/Review/Practice menu under each lesson. Current route should expand its ancestors. Lesson quiz is embedded at lesson end; links to practice and references belong in lesson. Navigation/route contract and learner-facing terms AGREED in [CA-02.3](navigation-routing.md) and [Product Terminology](product-terminology.md); 
- Stable content identity independent of slug/title/order. Logical ID conventions and metadata AGREED in [CA-02.2](content-metadata.md);  Overview/quiz not counted as lessons; track lesson completion, question coverage/quiz outcomes and practice separately, no arbitrary weighted aggregate.

## Completion

Lesson completion requires answering the entire assigned random lesson quiz and scoring >=50%. Module completion requires all published lessons in that module completed AND a passed designated cumulative Module Quiz (>=50% on the complete assigned set). The module quiz is accessible without completing all lessons first. Passing it does not mark individual lessons complete. Optional practice is not a completion gate. The PO accepted the preceding completion proposal on 2026-12-12. [CA-03](../quiz/question-bank-assessment.md) agrees fixed random assignments, sampling/coverage/defaults and durable Module Quiz pass. See [Data architecture](../../data/data-architecture.md) for persistence and version applicability.
