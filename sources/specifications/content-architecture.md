# CONTENT-ARCH — Content Architecture v0.14

**Date:** 2026-12-12  
**Design status:** provisional baseline agreed by PO; evolving specification.  
**Execution status:** DRAFT — NO implementation authorization.  
**Product:** TesterLab — Software Testing & Quality Engineering.

## 1. Purpose

Build a skill-oriented, extensible self-study platform, not a fixed Manual Tester career ladder or a full-stack developer curriculum. Preserve Learn, Review, Practice as complementary learning experiences. Newbie and Foundation remain foundational knowledge domains; the remaining domains organize testing knowledge and practical competencies, not job ranks. Content completion is not professional certification or proof of seniority.

This milestone designs the shared content foundation needed for incremental delivery of Learn, Review and Practice, in coordination with WEB-03/04/05/06. It does not authorize official lesson authoring, a CMS, changes to user-data storage, a new runtime, production release, or implementation of any engine. BE-02, BE-02-CI and BE-02.10 are integrated baseline dependencies; do not reopen them.

## 2. Agreed provisional curriculum baseline (CA-01)

The PO agrees provisionally to the 15 Knowledge Domains in [Knowledge Domains](content-architecture/knowledge-domains.md), replacing the old five career levels/twelve fixed phases as the target curriculum direction. The list may be revised after detailed analysis; its agreement does not approve every candidate module, lesson or technical schema.

- ISTQB is the primary reference for testing terminology, knowledge and competencies. CTFL frames Foundation; advanced and specialist syllabi inform deeper domains.
- English-language general Software Testing courses on Udemy inform applied skills, project workflows and tools. Course popularity does not establish instructional quality or mandatory scope.
- PO agreed to extend reference coverage to other testing/quality certifications, competency frameworks and technical standards. See [Reference Frameworks](content-architecture/reference-frameworks.md) for source hierarchy, domain mapping and per-domain audit workflow; no additional domain or exam requirement approved.
- Developer roadmaps are supplementary inputs: map only technical knowledge that helps testers understand, inspect, diagnose or test software. Do not reproduce full developer training.
- Prefer skills and knowledge domains over career ranks. Fresher/Junior/Middle and other career-stage labels, when useful, are optional non-exclusive metadata for discovery/order, not parent categories, hard prerequisites or completion gates.
- Newbie teaches IT/software foundations; Foundation teaches testing foundations. The structure must extend to automation and specialist testing beyond manual testing.
- One canonical learning item per concept/objective, with references from other domains; avoid duplicated content. Learning Paths are a separate way to select/order existing items, not duplicated content or a new career hierarchy.

## 3. Architecture direction to elaborate (not implementation-ready)

Target conceptual hierarchy: Knowledge Domain -> Module -> Lesson. Primary hierarchy/cardinalities agreed in CA-02.1; logical metadata and semantic identity agreed in [CA-02.2 Content Identity & Metadata v0.3](content-architecture/content-metadata.md). Exact physical schemas, ID allocation and versioning remain pending. Category groupings are navigation aids, not levels. Separate content identity from slug, order, language and user progress.

Retain Astro/Starlight and Git-based Markdown/MDX/YAML/JSON for lesson content as the working direction from prior discussion; evaluate precise schemas and safe authoring before final approval. The centralized Question Bank target is DB-backed, administered through CMS; do not treat Git JSON as the permanent independent question source. Validated seed/import or minimal Question CMS may support the first slice; exact timing, delivery/build/runtime boundaries remain OPEN (CA-03). Prefer native content rendering with registered interactive components and typed configurations over arbitrary custom component imports; future CMS should use data contracts, not arbitrary executable MDX. No CMS implementation authorized yet; its question-bank administration scope and timing require approval. One centralized Question Bank for Learn and Review; distinct Assessment definition; every lesson ends with a random quiz drawn from its domain/module/lesson. Existing BE-02 >=50% threshold is unchanged, but LESSON+ALL exact-set completion contract needs explicit revision for random subsets; see Learning Content Framework. Practice Definition references reusable engine/config; inline illustrative interactions do not automatically count as practice attempts. Backend grading needs a versioned assessment/content manifest; publication and deployment coordination still open. Official content may be published incrementally after its required product capabilities, content and release scope are accepted; see section 4A.

### 3A. Navigation and product terminology (AGREED)

See [Navigation & Routing v0.2](content-architecture/navigation-routing.md) and [Product Terminology v0.2](content-architecture/product-terminology.md). Preserve existing product shell; public VI Bài học / Ôn tập / Thực hành, EN Lessons / Quizzes / Practice; Domain/Module displayed as Chủ đề/Chương and Topic/Chapter. Canonical areas /learn/, /quizzes/, /practice/; internal IDs unchanged. No development fixtures or unfinished features in published learner UI. Future Mock Exams reuse eligible questions from the central bank but are out of current scope.

### 3B. Agreed learning content framework (PO decision 2026-12-12)

See [Learning Content Framework v0.5](content-architecture/learning-content-framework.md). Each module begins with a combined Module Overview/knowledge summary and references/links to its lessons, followed by ordered lessons, and ends with a cumulative Module Quiz (Module Review); no separate trailing Module Summary. Every lesson ends with a small random completion quiz from the centralized Question Bank filtered by domain/module/lesson (default 5, configurable per CA-03). Module Quiz samples the same bank by domain/module across its lessons and evaluates module completion. Overview and module quiz are not ordinary lessons. Optional internal practice and references/external practice remain unchanged. Centralized Question Bank remains DB-backed with CMS admin authoring target. Lesson completion requires answering the entire assigned random lesson quiz and scoring >=50%. Module completion requires all published lessons in that module completed AND a passed designated cumulative Module Quiz (>=50% on the complete assigned set). The module quiz is accessible without completing all lessons first. Passing it does not mark individual lessons complete. Optional practice is not a completion gate. The PO accepted the preceding completion proposal on 2026-12-12. CA-03 agrees default 5 questions per lesson and 10 per module (configurable), coverage of every published lesson in Module Quiz, fixed random assignment, Account server-side authorization/grading and durable Module Quiz pass. Physical persistence, API and version applicability/reassessment remain OPEN. Explicit revision of BE-02 LESSON+ALL exact-set contract and MODULE scope/state is required; no implementation authorized. F07 retains its applied scope. See [Content Hierarchy v0.4](content-architecture/content-hierarchy.md).

### 3C. Lesson architecture (AGREED)

See [Lesson Architecture v0.2](content-architecture/lesson-architecture.md). Required introduction, objectives, substantive knowledge, key takeaways, references and end Knowledge Check. Interleave examples, illustrations, diagrams and relevant interactive simulations immediately with the concepts they explain, not as a separate theory/examples split. Natural Vietnamese prose retains necessary English professional terms followed by smaller parenthetical Vietnamese explanations; normal English prose. Markdown/MDX and native Starlight/shared UI first. Inline simulations are distinct from optional tracked practice. Exact rendering/component/schema and content authoring remain pending.

### 3D. Interactive content architecture (AGREED)

See [Interactive Content Architecture v0.1](content-architecture/interactive-content-architecture.md). Read–Observe–Interact, six candidate interaction families, minimal allowlisted registry with typed config and engine version, local state and no default persistence/completion effects. Reuse existing Astro/React/shared UI, selective hydration and readable fallback; no arbitrary executable CMS/config code. Implement only interactions required by approved module slices. Exact engines/config schemas and lesson-specific inventory remain pending.

### 3E. Question Bank & Assessment (AGREED)

See [Question Bank & Assessment v0.1](content-architecture/question-bank-assessment.md). QB01–QB21 approved: centralized Supabase bank, one canonical lesson per question, single/multiple choice, safe Markdown, separate assessment definitions, fixed random assigned sets, configurable defaults 5 lesson/10 module (module covers every published lesson), five Custom Quiz modes, full-set equal-weight exact grading, designated completion only, Guest local and Account server-authorized assignment/grading, durable module pass independent of history. Validated import or minimal Question Management CMS for first slice; comprehensive CMS and Mock Exams not required. Physical schema/API, exact version applicability, assignment lifecycle, publication and CMS timing remain OPEN. This decision supersedes earlier OPEN logical quiz proposals.

### 3F. Media, References & PDF Resources (AGREED)

See [Media, References & PDF Resources v0.1](content-architecture/media-references-pdf.md). Git/Astro static assets, SVG diagrams, external video references, shared logical reference model for lessons/questions/practice, website-first detailed learning and optional concise PDF resources. Lesson PDF not required; Module Summary PDF encouraged, linked from Overview when approved. Domain summary after completion; full curriculum PDF deferred. Exact asset delivery paths and physical schemas remain OPEN. No separate media service or full CMS prerequisite.

### 3G. Practice architecture (AGREED)

See [Practice Architecture v0.1](content-architecture/practice-architecture.md). PRA01–35: component-driven developer-authored FE features, feature-first organization by simulator/sandbox/editor/project, Git definitions, minimal typed registry, metadata-derived catalog, optional practice and existing BE-02 persistence with independent server assessment. No universal engine, Practice CMS Builder, real server sandbox or AI grading. Future BE/Storage lesson delivery is a direction only; current Git Markdown/MDX unchanged, no arbitrary remote executable MDX. Exact physical contracts and exercise inventory pending.

## 4. Discussion sequence and decision status

| ID | Topic | Design state |
|---|---|---|
| CA-01 | Curriculum, Knowledge Domains, boundaries, Detailed Module Tree and Learning Paths | Provisional domains/reference register agreed; Newbie (9) and Foundation (7) module trees agreed; learning content framework agreed; first-slice lesson design pending; other domains deferred |
| CA-02 | Lesson Content Model, Markdown/MDX, interactive block registry and navigation | CA-02.1–05 hierarchy, metadata, navigation, terminology, lesson and interactive architecture agreed; physical implementation pending |
| CA-03 | Question Bank and Assessment Definition | QB01–QB21 logical design AGREED; sampling, quiz modes, grading/feedback, completion and security direction agreed; physical schemas/API, revision applicability, publication and CMS timing OPEN |
| CA-04 | Practice Definition and Engine Registry | PRA01–35 AGREED: component-driven FE, Git definitions, four feature families, minimal registry, assessment/persistence; physical contracts pending |
| CA-05 | Media, References and PDF Resources | Logical media/reference/PDF policy AGREED; physical schema/asset delivery and publication validation OPEN |
| CA-06 | Content Versioning and Internationalization | Pending |
| CA-07 | Publication Pipeline and Assessment Manifest | Pending |
| CA-08 | Content Validation, future CMS compatibility and final acceptance | Pending |

Sequence is discussion order, not eight executable task IDs. CA-02.1–05 and CA-03/04/05 logical decisions are recorded. PO resumed discussion; next CA-06 versioning/i18n, then CA-07 publication and CA-08 validation. No implementation authorization implied. Other domain module trees deferred. See [Foundational Knowledge](content-architecture/module-tree/foundational-knowledge.md). Do not prematurely finalize hundreds of lessons or choose engine implementation.

## 4A. Incremental product delivery — PO decision 2026-12-12

Supersedes the previous requirement to finish all curriculum design / full WEB-03–06 Web Core before official content. First product scope is Newbie (9 modules) and Foundation (7 modules); remaining 13 domains retain provisional names but their detailed design is deferred. Focus discussions on these two domains end-to-end. Deliver module-sized vertical slices when ready, rather than one big-bang curriculum/engine project.

- Establish only the shared content contract, taxonomy/navigation and Learn/Review/Practice capabilities necessary for the first releaseable slice; design for extensibility, not speculative future features.
- For each slice, agree the lesson tree, learning outcomes, content/refs, question bank/assessment and relevant practices; record decisions in Git immediately. Require lesson content, domain/module/lesson-filtered bank quizzes, combined module overview/summary and cumulative completion quiz, relevant references and internal practice where appropriate or external practice/reference links where absent. Preserve approved lesson quiz completion. See section 3A.
- Separately authorize bounded implementation/content tasks with exact revision and dependencies; Mít implements on feature/content branches, tests and submits PR into dev. Parallel design of next slice is allowed only within agreed current domain scope.
- Accept the relevant product capabilities and actual module content together: navigation, rendering, review, practice where applicable, Guest/Account persistence, manifest/version consistency, security, responsive/accessibility, build/CI and preview evidence. Draft/unavailable content must not appear as published or count toward progress. Exact checklist to finalize in CA-08 for first slice; no need to finish unrelated engines.
- Release a coherent accepted module (or minimal dependency bundle) to main only after explicit PO release authorization and environment/database/manifest readiness, green relevant checks and production verification. No automatic release, no assumption PROD backend already configured. Review full dev-to-main diff; no unready scope. Once real end-user data/contracts exist, breaking or destructive changes require explicit review per existing parity policy.
- Repeat for remaining Newbie/Foundation modules; later domains follow the same incremental cycle. First module and exact task IDs/ordering are OPEN. WEB-03/04/05/06 remain DRAFT pending revised bounded specs; no reopening integrated BE milestones. No code or hosted DB mutation authorized by this document.

## 5. Integration impact register

Current dev uses Level -> Phase -> Lesson metadata/navigation and BE-02 Quiz Scope LESSON/PHASE/LEVEL/GLOBAL. Target Domain/Module taxonomy requires audit of curriculum registry, content collections/schema validation, Learn/Review/Practice navigation, routes, search, progress aggregation, question/practice relations, assessment manifest, RPC scope validation, generated types and cache keys. Existing lesson/question/practice progress uses stable content IDs, so conceptual identity can remain independent of taxonomy; do not promise zero DB/API changes. CA-03 agrees DOMAIN/MODULE/LESSON/GLOBAL target scopes and exact assigned random-set submission, official DB bank/registry and durable designated Module Quiz pass. Audit and revise BE-02 physical enum/column/API/DTO, IndexedDB and progress contracts only in an approved implementation slice. Learning Path persistence remains OPEN; no new physical schema/API approved yet.

Per PO 2026-12-12 architecture parity policy: no speculative legacy runtime, backward compatibility, dual writes, or migration of disposable pre-release browser data. Implement approved target directly when implementation is authorized. Keep already applied SQL migration history immutable; any schema changes require reviewed new migration. Do not reset or modify hosted DB/PROD in this documentation task. Preserve actual DEV/PROD environment isolation and identical business behavior at same revision.

## 6. Rolling specification workflow (PO decision 2026-12-12)

1. Before each discussion read latest origin/dev version of this document and its linked detailed sections; use repository as durable context rather than relying on chat memory.
2. Discuss one bounded topic; after PO agrees, record the exact decision, constraints, open issues, affected contracts and rationale immediately in the relevant Markdown document; update revision and decision history in this index.
3. Distinguish **AGREED BASELINE** (including explicitly provisional decisions), **PROPOSED**, **OPEN** and **SUPERSEDED**. Keep unresolved details visibly open; do not convert suggestions into approval.
4. Commit docs-only updates to dev on current expected HEAD, preserving agent checkpoint/status updates. No need to wait for all CA topics to finish to record design decisions. Reconcile conflicting design notes via explicit revision, not silent rewrite. Prior versions remain in Git history.
5. Implementation Status for CONTENT-ARCH remains DRAFT until an explicit implementation scope is approved. Individual bounded slices may be approved and executed before the entire architecture/curriculum is finalized. Design agreement or a commit does not authorize Mít. Only explicit PO approval of the slice implementation scope/revision, dependencies, acceptance criteria and execution queue entry permits coding. If implementation begins, use normal approved immutable revision protocol.

Canonical working docs: this index, [Knowledge Domains](content-architecture/knowledge-domains.md), [Reference Frameworks](content-architecture/reference-frameworks.md), [Foundational Knowledge](content-architecture/module-tree/foundational-knowledge.md), [Learning Content Framework](content-architecture/learning-content-framework.md), [Content Hierarchy](content-architecture/content-hierarchy.md), [Content Identity & Metadata](content-architecture/content-metadata.md), [Navigation & Routing](content-architecture/navigation-routing.md), [Product Terminology](content-architecture/product-terminology.md), [Lesson Architecture](content-architecture/lesson-architecture.md), [Interactive Content Architecture](content-architecture/interactive-content-architecture.md), [Question Bank & Assessment](content-architecture/question-bank-assessment.md), [Media, References & PDF Resources](content-architecture/media-references-pdf.md), and [Practice Architecture](content-architecture/practice-architecture.md). Add other topic documents when discussed, not empty placeholders. Keep historical approved WEB/BE specs intact; record changed direction here and explicit applicability notes in current guides.

## 7. Revision / decision log

| Revision | Date | Decision | State |
|---|---|---|---|
| v0.1 | 2026-12-12 | Software Testing scope; skill-oriented classification; Newbie + Foundation; 15 provisional domains; ISTQB-led and Udemy-informed; technical depth bounded by tester tasks; rolling Git documentation before further discussion | PO agreed provisional baseline; CONTENT-ARCH remains DRAFT | 
| v0.2 | 2026-12-12 | Extended reference frameworks and standards (AT*SQA, IIST, ICAgile, TMAP, ASQ, TMMi, specialist credentials, SFIA, ISO 29119, SWEBOK, OWASP, WCAG); domain mapping and incremental syllabus audit | PO agreed reference direction; 15 domains unchanged; DRAFT |
| v0.3 | 2026-12-12 | Newbie nine modules and introductory depth agreed; Foundation six-module candidate recorded, practical tools open | Partial CA-01A agreement; DRAFT |
| v0.4 | 2026-12-12 | Foundation seven modules and knowledge/tool coverage agreed; Newbie/Foundation first; incremental module-sized end-to-end delivery and production release after slice acceptance; other domains deferred | PO agreed delivery direction and module trees; implementation DRAFT |
| v0.5 | 2026-12-12 | Required Learn and lesson quizzes; domain question bank classified by lesson; optional internal Practice with external resources where absent; lesson/quiz references; concluding module consolidation or assessment | PO agreed learning content framework; details OPEN; implementation DRAFT |
| v0.6 | 2026-12-12 | Module Summary + cumulative Module Review approved; random end-of-lesson quiz filtered by domain and lesson; centralized DB-backed Question Bank with CMS admin authoring target; BE-02 random-assessment contract impact recorded | PO agreed product direction; detailed schema, sampling, grading and CMS timing OPEN; DRAFT |
| v0.7 | 2026-12-12 | Combine module overview and summary at start; remove trailing summary; lesson quiz by domain/module/lesson, illustrative 5 questions; module quiz by domain/module; respective completion purpose | PO agreed structure; exact counts, module threshold and prerequisites OPEN; DRAFT |
| v0.8 | 2026-12-12 | Revised CA-02.1 hierarchy/sidebar direction accepted; lesson quiz >=50%; module requires all published lessons completed AND module quiz >=50%; no quiz access gate or practice gate | PO agreed design; exact metadata, routing, assessment count/sampling and persistence OPEN; DRAFT |
| v0.9 | 2026-12-12 | CA-02.2 M01–M13 semantic ID, logical metadata, publication states, Git curriculum + DB question bank/derived Content Registry and no duplicate content agreed | PO agreed logical design; physical schema/sync/routing OPEN; DRAFT |
| v0.10 | 2026-12-12 | CA-02.3 NAV01–25 approved: retain shell, hierarchical routes, /quizzes/, product glossary VI/EN, published-only UI, future Mock Exams deferred | PO agreed navigation/product copy; rendering, physical contracts and implementation OPEN; DRAFT |
| v0.11 | 2026-12-12 | CA-02.4 LES01–15 approved with inline interleaved explanations/examples/visuals/simulators; natural VI with English technical terms and smaller parenthetical Vietnamese meanings; EN normal | PO agreed lesson design; interactive registry, physical implementation and lesson tree OPEN; DRAFT |
| v0.12 | 2026-12-12 | CA-02.5 INT01–16 approved: inline interaction families, minimal typed registry, local state, no completion/persistence effects, Astro-first, incremental simulator delivery | PO agreed design; CA-04 next in this thread, CA-03 separately discussed; physical schemas/engines OPEN; DRAFT |
| v0.13 | 2026-12-12 | CA-03 QB01–QB21 and CA-05 logical resource policy approved; fixed randomized assessment, configurable counts, module coverage, quiz purposes/modes/grading, Guest/Account security, durable pass; shared references, Git assets and optional PDF summaries | PO agreed design; physical contracts, CA-04/06–08 and implementation OPEN; DRAFT |
| v0.14 | 2026-12-12 | CA-04 PRA01–35 approved: optional component-driven practice, feature-first source, Git definitions, typed registry, BE-02 persistence and assessment; future backend lesson delivery direction only | PO agreed design; CA-06–08 and physical contracts OPEN; DRAFT |

Detailed lesson tree, physical identity allocation/schema, detailed rendering, assessment publishing, engine contract and acceptance not yet approved. No app code, migration or CI configuration changes in v0.1–v0.14. Further CA discussion paused by PO.
