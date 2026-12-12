# ENG-04 — Integration & Data Contracts v0.2

Date: 2026-12-12. PO approves INT-01, INT-02 (INT01-A–J, INT02-A–H) and INT-03 (DB01–DB24, 2026-12-13 ICT). Partial design agreement; INT-04–08 pending. No new implementation admission, hosted DB change or release authority. Preserve WEB-03 v1.1, WEB-04 v1.2 and WEB-05 v1.0 approved scope/revisions, existing execution claims and BE-02 integrated baseline. Physical contracts below remain open until explicitly approved. CA-02.1/02.2/02.3, CA-03–08 and Web Core First bind this design.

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

## INT-03 — PostgreSQL Schema & ERD (AGREED)

PO approved DB01–DB24 on 2026-12-13 ICT. Baseline audit: BE-02 schema/ERD v1.2; read-only information_schema inspection of Hosted DEV confirmed 13 platform/private base tables and listed column types match baseline, not full constraints/index/RLS audit. No migration applied. Target 22 application tables (13 - demo registry + 10), excludes provider-owned Auth tables. Preserve API/platform/private namespaces and owner UUID FK to auth.users ON DELETE CASCADE; api only exposed, views/RPC only. Use snake_case, TEXT+CHECK, positive INTEGER semantic versions, TIMESTAMPTZ, bounded structured JSONB; retain BE-02 conventions/constraints unless explicitly superseded. All columns NOT NULL unless marked nullable. Exact SQL naming, JSON byte limits, grants, constraints and migration validation to be detailed in INT-04/05/07 and bounded implementation, no unilateral destructive cleanup.

### New content registry and bank (8 tables)

| Table | Columns / keys |
|---|---|
| platform.content_domains | id TEXT PK, status TEXT |
| platform.content_modules | id TEXT PK, domain_id TEXT FK domains, status TEXT |
| platform.content_lessons | id TEXT PK, module_id TEXT FK modules, version INTEGER >=1, status TEXT |
| private.content_registry_state | registry_key TEXT PK DEFAULT singleton, schema_version INTEGER >=1, content_digest TEXT SHA-256 hex, source_revision TEXT, synced_at TIMESTAMPTZ |
| platform.question_bank | id TEXT PK, lesson_id TEXT FK lessons, question_type TEXT SINGLE_CHOICE/MULTIPLE_CHOICE, difficulty TEXT, content TEXT, options JSONB, correct_answer_ids JSONB, explanation TEXT, references JSONB nullable, translations JSONB nullable, version INTEGER >=1, status TEXT, created_at/updated_at TIMESTAMPTZ |
| platform.assessment_definitions | id BIGINT generated identity PK (internal only), purpose TEXT LESSON_QUIZ/MODULE_QUIZ, lesson_id TEXT nullable FK lessons, module_id TEXT nullable FK modules, question_count INTEGER 1..200, version INTEGER >=1 |
| platform.content_practices | id TEXT PK, module_id TEXT FK modules, component_key TEXT, engine_version INTEGER >=1, version INTEGER >=1, assessment_method TEXT AUTOMATIC/SELF_ASSESSMENT/UNASSESSED, config JSONB, status TEXT |
| platform.content_practice_lessons | practice_id TEXT FK practices, lesson_id TEXT FK lessons, composite PK(practice_id,lesson_id) |

Status draft/published/archived; explicit published ancestors for public eligibility. Stable IDs per kind; no duplicate editable title/slug/body/order in DB; CMS presentation metadata deferred. Registry state tracks active manifest only; staging/activation INT-07. Assessment exactly one appropriate nonnull FK matching purpose, unique current definition per lesson or module (partial unique indexes or equivalent); identity in manifest purpose+scope, no custom definition. Rules random sampling, effective module coverage, fixed 50% threshold, no configurable extra rules. Reject effective count above 200 or insufficient pool. Question options JSONB stable unique option IDs; correct answer IDs exact set, type/cardinality validation, safe Markdown, shared CA-05 references. VI canonical, translations.en contains applicable translatedFromVersion, stem/options/explanation, localized references as needed; same IDs and answers, whole-unit VI fallback if stale. Difficulty beginner/intermediate/advanced. Only current bank version stored; no question_options, question_versions, question_translations tables. Semantic version monotonic and archive not hard-delete; historical snapshots independent of current bank. Practice config is validated server-relevant subset; related lessons must belong to primary module. Cross-table invariants transactional. No full content body or executable components in DB.

### Assignment and durable module pass (2 tables)

| Table | Columns / keys |
|---|---|
| private.quiz_assignments | id UUID PK (=attemptId), user_id UUID FK auth.users, purpose TEXT, scope_type TEXT, scope_id TEXT, quiz_mode TEXT, assessment_version INTEGER nullable, question_snapshot JSONB ordered array, created_at TIMESTAMPTZ, expires_at TIMESTAMPTZ, revoked_at TIMESTAMPTZ nullable |
| platform.module_quiz_passes | user_id UUID FK auth.users, module_id TEXT, assessment_version INTEGER >=1, passed_at TIMESTAMPTZ, attempt_id UUID; PK(user_id,module_id,assessment_version) |

Scope GLOBAL/DOMAIN/MODULE/LESSON; GLOBAL id global; designated purpose matching scope and RANDOM, positive assessment version; custom version null. Assignment authoritative Account owner-bound ordered snapshot contains question ID/version, lesson ID, type, canonical presentation/options/correct answer IDs, explanation, applicable translation and references; bounded 1..200 unique questions. No raw authoritative snapshot in Account presentation DTO; Guest can access eligible published content including answers for self-study. Server expiry created+7 days; revoked/expired unavailable, no silent resampling. State derived, no separate status. Accepted submit transaction grades snapshot, stores history, counters, pass and receipt, then removes used assignment. Expired/revoked cleanup bounded on relevant operations or controlled maintenance; no dedicated cron service required. Same attemptId never recreated after expiry/revoke/consumption; durable create receipt prevents reuse. Receipt replay must precede current version/expiry check for submit. Exact create replay response and bounded cleanup/size/import policy INT-04/05. Module pass independent of retained attempts, no FK to attempt_id, first pass per version durable, old version evidence retained, later fail no downgrade. Current module completion derived from nonempty published lesson set all completed AND current applicable module pass; no module_progress/domain_progress.

### Existing BE-02 tables (12 retained)

| Table | Change |
|---|---|
| platform.lesson_progress | Keep schema; designated lesson pass logic |
| platform.question_progress | last_question_version TEXT -> INTEGER positive; lifetime counters retained |
| platform.quiz_attempts | Add purpose TEXT; scope DOMAIN/MODULE instead of LEVEL/PHASE, remove LESSON+ALL constraint; assessment_version INTEGER nullable only custom; designated RANDOM; retain aggregate counts and timestamps; score derived 100*correct/total, passed iff 2*correct>=total for designated only, null custom |
| platform.quiz_attempt_answers | question_version INTEGER; add position INTEGER (positive, unique per attempt) and question_snapshot JSONB original question presentation/grading/feedback; existing attempt FK cascade and PK retained |
| platform.practice_progress | Keep schema; independent monotonic completion/latest assessment |
| platform.practice_attempts | practice_version INTEGER positive; add engine_version INTEGER positive; existing result/score/status/summary |
| platform.practice_artifacts | Keep schema, independent lifetime and explicit delete |
| platform.bookmarks | Keep schema, registry validation |
| platform.activity_daily | Keep schema, authoritative UTC counters |
| private.operation_receipts | Add operation_stage TEXT QUIZ_CREATE/MUTATION, PK(user_id,operation_id,operation_stage); add CREATE_QUIZ_ASSIGNMENT operation type, stage/type matching; existing mutation conflict semantics preserved within MUTATION, same attemptId allowed for create and submit in separate stages |
| private.user_import_state | Keep schema; revise snapshot validation/import |
| private.retention_policies | Keep schema; quiz history 100, practice 50, recent activity 100 |

Remove private.demo_content_registry active runtime at coordinated cutover, no parallel grading. No practice assignment; validate current supported definition/engine+submission server-side. Attempt answer snapshot keeps original version/order/feedback after bank edits; no regrading. Bound snapshot size and address existing 4 MiB Guest import cap explicitly at INT-04/05; no silent truncation or unapproved increased cap. Clarify WEB-04 score wording: CA-03 percent 0–100, exact integer threshold; no redundant score/passed columns for quiz. No extra FK to current content from historical user records; validate IDs and versions on writes, retain historical references and archive meaning. Content parent FKs restrictive; no cascading removal of user history on content retirement. All owner FKs cascade on account deletion; quiz answers cascade with parent attempt.

### ERD and indexes

```mermaid
erDiagram
  CONTENT_DOMAINS ||--o{ CONTENT_MODULES : contains
  CONTENT_MODULES ||--o{ CONTENT_LESSONS : contains
  CONTENT_LESSONS ||--o{ QUESTION_BANK : owns
  CONTENT_MODULES ||--o{ CONTENT_PRACTICES : owns
  CONTENT_PRACTICES ||--o{ CONTENT_PRACTICE_LESSONS : links
  CONTENT_LESSONS ||--o{ CONTENT_PRACTICE_LESSONS : links
  CONTENT_LESSONS o|--o| ASSESSMENT_DEFINITIONS : lesson_scope
  CONTENT_MODULES o|--o| ASSESSMENT_DEFINITIONS : module_scope
  AUTH_USERS ||--o{ QUIZ_ASSIGNMENTS : owns
  AUTH_USERS ||--o{ QUIZ_ATTEMPTS : owns
  QUIZ_ATTEMPTS ||--|{ QUIZ_ATTEMPT_ANSWERS : contains
  AUTH_USERS ||--o{ MODULE_QUIZ_PASSES : owns
  AUTH_USERS ||--o{ LESSON_PROGRESS : owns
  AUTH_USERS ||--o{ QUESTION_PROGRESS : owns
  AUTH_USERS ||--o{ PRACTICE_PROGRESS : owns
  AUTH_USERS ||--o{ PRACTICE_ATTEMPTS : owns
  AUTH_USERS ||--o{ PRACTICE_ARTIFACTS : owns
  AUTH_USERS ||--o{ BOOKMARKS : owns
  AUTH_USERS ||--o{ ACTIVITY_DAILY : owns
  AUTH_USERS ||--o{ OPERATION_RECEIPTS : owns
  AUTH_USERS ||--o| USER_IMPORT_STATE : eligible
```

Assessment FKs XOR by purpose, not both. Assignment and pass intentionally have no FK to retained attempts; registry_state and retention_policies standalone singleton. New indexes: modules(domain_id,status), lessons(module_id,status), question_bank(lesson_id,status), practices(module_id,status), practice_lessons(lesson_id,practice_id), assignments(user_id,created_at), assignments(expires_at); pass PK sufficient for principal read. Required unique constraints/PK indexes additional. Preserve applicable BE-02 indexes; no speculative JSONB GIN/large-scale optimization. Inspect actual queries, plans and advisors. New forward migrations, never edit applied migrations; local replay/pgTAP/schema security review before separate authorized DEV apply. No implicit data reset, legacy compatibility, new service or official content publication.

| ID | AGREED |
|---|---|
| DB01 | Existing api/platform/private namespaces |
| DB02 | Retain 12 BE-02 tables, replace demo registry |
| DB03 | Minimal relational content registry |
| DB04 | One active registry state |
| DB05 | Central question bank |
| DB06 | JSONB options/correct answers/references |
| DB07 | VI canonical, EN JSONB translation |
| DB08 | Current bank version only |
| DB09 | Designated lesson/module definitions |
| DB10 | Server-side Account assignment |
| DB11 | Fixed snapshot, 7-day validity |
| DB12 | Same attemptId, distinct receipt stage |
| DB13 | Quiz attempt purpose |
| DB14 | Answer position and original snapshot |
| DB15 | Derived percent score, exact pass threshold |
| DB16 | Durable versioned module pass independent of history |
| DB17 | Derived module/domain progress |
| DB18 | Practice registry and lesson relations |
| DB19 | Practice attempt engine version |
| DB20 | Positive integer semantic versions |
| DB21 | Content FK, historical logical references |
| DB22 | Minimal query-driven indexes |
| DB23 | Forward migration, immutable applied migrations |
| DB24 | No speculative tables/services |

## Remaining design groups

| Group | Status | Scope |
|---|---|---|
| INT-01 | AGREED | Shared Content Registry & Manifest |
| INT-02 | AGREED | Taxonomy Cutover |
| INT-03 | AGREED | PostgreSQL Schema & ERD; DB01–DB24, 22-table target |
| INT-04 | PENDING | Supabase API, RPC, RLS/security; ownership/permissions/idempotency |
| INT-05 | PENDING | IndexedDB Schema & Data Core |
| INT-06 | PENDING | Progress & Completion Integration |
| INT-07 | PENDING | Content Publication Pipeline |
| INT-08 | PENDING | WEB-06 integrated acceptance and execution dependency plan |

Design only. No new checkpoint APPROVED, no official authoring, database mutation, main release or changes to previously approved execution revisions. Next INT-04.
