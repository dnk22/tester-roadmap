# ENG-04 — Integration & Data Contracts v0.1

Date: 2026-12-12. PO approves INT-01 and INT-02 (INT01-A–J, INT02-A–H). Partial design agreement; INT-03–08 pending. No new implementation admission, hosted DB change or release authority. Preserve WEB-03 v1.1, WEB-04 v1.2 and WEB-05 v1.0 approved scope/revisions, existing execution claims and BE-02 integrated baseline. Physical contracts below remain open until explicitly approved. CA-02.1/02.2/02.3, CA-03–08 and Web Core First bind this design.

## INT-01 — Shared Content Registry & Manifest (AGREED)

### Source ownership

Git canonical: domain/module/lesson metadata, MD/MDX bodies, assets, assessment definitions, JSON practice definitions and developer-authored components. Supabase canonical: Question Bank and account user data. IndexedDB authoritative for Guest user data; UID-scoped local Account drafts/cache/pending operations per BE-02. No second editable curriculum in DB, no future Storage/CMS migration now.

Reuse integrated WEB-03.1 shared Content Foundation (`website/src/features/content/`, createContentRegistry, metadata validation, route helpers). FE registry serves published learner navigation/links/catalog; manifest derives from the same validated canonical inputs, including archived/draft identity/status as necessary, not just published-only lookup results. Assessment/practice definitions validated against explicit parent IDs; no parsing ID prefixes. Canonical IDs stable per entity kind, independent of slug/order/title/locale; N01/F04 and other examples not final ID allocation. VI canonical, EN optional applicable whole-unit translation per CA-06. No second active registry or independent duplicate metadata.

### Manifest

Automatically generated deterministic JSON, not hand edited. Logical fields: schemaVersion; contentDigest (SHA-256 of canonical normalized semantic payload); sourceRevision (Git commit provenance); domains/modules/lessons (IDs, explicit parents, statuses, applicable versions); assessment definitions (purpose, explicit scope, count/rules and version); practices (IDs, primary module, related lessons, componentKey, engineVersion, definition version/status, assessment method and validated necessary grading/config contract). Include only fields needed for DB validation/relationships/eligibility and authorized content selection; exact physical serialization/schema, normalization, field requirements, assessment keys and sync transaction semantics to be finalized in INT-03/04/07. No full Markdown/MDX, Question Bank, React code, user data, media/PDF, credentials or arbitrary executable code. Never hash digest itself, sourceRevision or build timestamp; cosmetic/code-only edits not affecting manifest payload need not change digest. Sort/normalize deterministically; sourceRevision for provenance not semantic compatibility. No standalone version/publication service.

Use repository TypeScript tooling, reuse existing scripts. Proposed functional commands (names not binding): pnpm content:manifest, pnpm content:sync --dry-run, pnpm content:sync. Validate -> generate -> dry-run/diff -> authorized transactional sync -> verify digest/revision, assessment coverage and content readiness. Ordinary Vercel build/CI generates and validates only; no hosted DB writes. Registry sync is explicit authorized operation with correct target environment; no frontend secret or privileged key. Exact staging/activation, bank changes and rollback INT-07. DEV/PROD distinct data; same runtime behavior at same revision.

### DB representation

Relational registry preferred over generic type+JSONB registry: domains -> modules -> lessons, Question Bank references lesson; assessment definitions explicitly scoped to lesson/module; practices reference primary module and related lessons. Logical names content_domains, content_modules, content_lessons, question_bank, assessment_definitions, practices illustrative only; exact table names, namespaces, keys, indexes, constraints and privilege design INT-03/04. Derive domain/module via relationships rather than redundant parent IDs in every question. Appropriate bounded JSONB for config/translation/snapshot, not one generic table for entire curriculum. Replace private.demo_content_registry runtime responsibilities with coordinated target registry; no dual active grading or publication registry. Preserve historical meaning and applied migration immutability.

| ID | AGREED |
|---|---|
| INT01-A | Git canonical content metadata |
| INT01-B | Supabase canonical Question Bank |
| INT01-C | Reuse WEB-03.1 Content Foundation |
| INT01-D | DB Registry derived from Git |
| INT01-E | Automatically generated JSON Manifest |
| INT01-F | Repository TypeScript tooling, no standalone publication service |
| INT01-G | schemaVersion, semantic contentDigest, sourceRevision |
| INT01-H | Registry dry run before authorized sync |
| INT01-I | Ordinary Vercel build/CI no hosted DB writes |
| INT01-J | Relational DB Registry |

## INT-02 — Taxonomy Cutover (AGREED)

Replace Level/Phase/Lesson with Domain/Module/Lesson as sole active taxonomy, not simple rename. Existing WEB-03.1 pure foundation and isolated component checkpoints retained. Audit actual consumers of siteContent (coupled legacy taxonomy/demo questions/practice), progressCatalog (legacy Level/Phase), Astro collections and content loaders, route builders, homepage/resume, sidebars, search/Pagefind, learning layouts, quiz/practice filters/catalog, progress calculations, Data Core types/local/remote repositories, PostgreSQL/IndexedDB/RPC/validation. Implement shared contracts before coordinated WEB-03.2 cutover with affected consumers; do not switch isolated learner UI to new taxonomy while active quiz/practice/progress still use old relationships.

Target canonical routes and UI per CA-02.3 / WEB-03: /learn/, /quizzes/, /practice/ with Domain/Module/Lesson relationships; shared VI root and /en/ locale prefix; retain homepage, progress and auth. Remove /review/, /roadmap/, /getting-started/ and obsolete links/index entries; no speculative legacy aliases. Keep existing hero/resume card, three area CTAs and first Overview sidebar items, correct published availability. Verify actual public links/indexed URLs before release. No dead or fake controls.

Target QuizScopeType GLOBAL/DOMAIN/MODULE/LESSON; GLOBAL scopeId global. Explicit QuizPurpose LESSON_QUIZ/MODULE_QUIZ/CUSTOM_QUIZ; verified purpose/assignment determines completion eligibility, not legacy LESSON+ALL. CA-03 and ENG-02 rules unchanged; designated random assessment, durable applicable module pass, no practice gate, custom quiz no lesson/module completion. Physical DB/API/IndexedDB contract and progress derivation INT-03–06.

No backward compatibility for disposable development contracts/data, legacy adapter, dual writes, host/branch-dependent feature flag or Level->Domain migration mapping for confirmed disposable demo data. Preserve already applied SQL migrations; use new forward migration(s). No implicit reset/delete of DEV user/Auth data; destructive cleanup only after scope/data confirmed disposable and explicit PO approval. Actual live users/external links would require separate review. Use current shared component checkpoints, agree data contracts, implement required data dependencies in controlled test environment, coordinate cutover (including data consumers), then integrated acceptance. Exact execution dependency graph, task IDs/PR grouping and DEV/PROD release protocol still INT-03–08; do not introduce circular dependencies by requiring full engine acceptance before cutover. Independent approved checkpoints remain executable per queue; WEB-03.2 stays DRAFT until consumer/physical contracts and specific execution scope approved.

| ID | AGREED |
|---|---|
| INT02-A | Domain/Module/Lesson sole taxonomy |
| INT02-B | No speculative backward compatibility |
| INT02-C | Remove old active runtime at cutover |
| INT02-D | No dual writes or taxonomy feature flag |
| INT02-E | GLOBAL/DOMAIN/MODULE/LESSON scope |
| INT02-F | Completion from validated Purpose/Assignment |
| INT02-G | Coordinated consumer cutover |
| INT02-H | Immutable applied migrations; new forward migration |

## Remaining design groups

| Group | Status | Scope |
|---|---|---|
| INT-01 | AGREED | Shared Content Registry & Manifest |
| INT-02 | AGREED | Taxonomy Cutover |
| INT-03 | PENDING | PostgreSQL Schema & ERD; audit existing BE-02 tables, additions/alterations/constraints/indexes |
| INT-04 | PENDING | Supabase API, RPC, RLS/security; ownership/permissions/idempotency |
| INT-05 | PENDING | IndexedDB Schema & Data Core |
| INT-06 | PENDING | Progress & Completion Integration |
| INT-07 | PENDING | Content Publication Pipeline |
| INT-08 | PENDING | WEB-06 integrated acceptance and execution dependency plan |

Design only. No new checkpoint APPROVED, no official authoring, database mutation, main release or changes to previously approved execution revisions. Next INT-03.
