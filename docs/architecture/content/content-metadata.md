# CA-02.2 — Content Identity & Metadata v0.5

Date: 2026-12-12. PO approved M01–M13 from CA-02.2. Logical contract and direction agreed; physical TypeScript/Zod/PostgreSQL schema, file layout, publication and implementation tasks pending. CONTENT-ARCH remains DRAFT for execution.

## Identity

Use stable human-readable semantic curriculum IDs, unique within entity type, independent of slug/title/order/locale. Example domain newbie, foundation; module n01, f04; lesson n01-l001, f04-l003; question q-000125; practice p-000001. Examples illustrate format, not assigned production IDs or an approved DB ID allocator. User attempt/artifact UUID contracts remain as in BE-02. Never renumber old IDs after inserting/reordering content, derive parent relations from explicit IDs, not prefixes. Slugs serve routing/SEO, titles display, order sorts siblings. No ID reuse for different content.

## Logical metadata

| Entity | Required baseline | Optional baseline |
|---|---|---|
| Domain | id, slug, title, description, group, order, status | subtitle, icon |
| Module | id, domainId, slug, title, description, order, status | difficulty, careerStages |
| Lesson | id, moduleId, slug, title, description, order, status | difficulty, careerStages, estimatedMinutes, prerequisites, references |
| Question | stable id, lessonId, type, content, options, correctAnswers, explanation, difficulty, status, version, createdAt, updatedAt (subject to question-type contract) | references |

Domain and module have Markdown/MDX Overview bodies. Module Overview contains combined knowledge summary and links to lessons; ordered lesson lists generated from moduleId/order, not duplicate hand-maintained registries. Lesson body is Markdown/MDX. Learning objectives and explanatory text can remain in body. Questions are administered through CMS in a centralized database bank and classified through lesson -> module -> domain. Canonical parent links: Module.domainId -> Domain.id; Lesson.moduleId -> Module.id; Question.lessonId -> Lesson.id. Logical filters by domain/module/lesson do not require redundant parent IDs in every row. [CA-03](../../quiz/question-bank-assessment.md) agrees one canonical Lesson per Question, Single Choice/Multiple Choice, limited Markdown, required difficulty and audit timestamps; physical indexes/foreign keys and version allocation remain pending. Assessment logical contract agreed in CA-03; Practice logical metadata and component-driven Git definitions agreed in [CA-04](../../practice/practice-architecture.md); physical schema pending. Shared logical reference fields agreed in [CA-05](../../learning/media-references-pdf.md); exact physical schema remains pending.

Content states: draft, published, archived. Only published content with published ancestors is eligible for official navigation/search/new assessment allocation/current progress denominator. Preserve historical outcomes on archive; logical version/progress and VI/EN policy agreed in [CA-06](versioning-i18n.md); exact physical contracts pending. Existing demo fixtures are isolated technical data, not official published lessons; disposition before production pending release design. No automatic publication by saving in CMS. Difficulty beginner/intermediate/advanced; careerStages optional multiple labels fresher/junior/middle/senior/lead; independent of difficulty, not access gates or professional qualification. Do not add unused speculative metadata.

## Source of truth

Git-authored domain/module metadata, Overview and lesson Markdown/MDX, practice definitions/component feature source and assets; centralized DB Question Bank with CMS administration. DB Content Registry holds necessary identity/relationships/publication metadata for validated questions, quiz and progress; derived/synchronized from Git source, not a second independently editable curriculum or duplicate lesson body. Admin selection uses registry. User Data remains Supabase/IndexedDB as applicable per BE-02. Exact sync/version/atomic publication behavior, DB-backed authoring/import timing, assessment configuration storage and guest delivery pending CA-03/07. Future CMS expansion beyond question management not approved. Keep current Astro/Starlight architecture, no code or DB changes.

## Decision register

| ID | State | Decision |
|---|---|---|
| M01 | AGREED | Semantic curriculum identity |
| M02 | AGREED | ID independent of slug/title/order |
| M03 | AGREED | Explicit parent IDs, never parse ID prefixes |
| M04 | AGREED | Domain metadata + Overview |
| M05 | AGREED | Module metadata + combined Overview |
| M06 | AGREED | Markdown/MDX lesson |
| M07 | AGREED | Centralized DB Question Bank |
| M08 | AGREED | Question linked to Lesson |
| M09 | AGREED | Content Registry for backend/CMS |
| M10 | AGREED | Draft/published/archived |
| M11 | AGREED | Independent difficulty/career stage |
| M12 | AGREED | No unnecessary metadata |
| M13 | AGREED | No duplicated independent Git/DB curriculum |

CA-02.3 [Navigation & Routing](navigation-routing.md) and [Product Terminology](product-terminology.md) agreed. Public localized titles are descriptive; internal IDs and parent relationships unchanged. Next: CA-02.4 Lesson Architecture. See [Content Hierarchy](content-hierarchy.md) and [Learning Content Framework](../../curriculum/learning-content-framework.md).
