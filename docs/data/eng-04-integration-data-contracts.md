# ENG-04 — Integration & Data Contracts v1.1

<!-- docs-graph -->
```json
{
  "id": "ENG-04",
  "kind": "specification"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approves INT-01, INT-02 (INT01-A–J, INT02-A–H) and INT-03 (DB01–DB24, 2026-12-13 ICT). PO additionally approves INT-04 API01–API30 as amended for Guest online server grading. PO additionally approves INT-05 IDB01–IDB30, including compact import consent and nullable imported history snapshot. PO additionally approves INT-06 PG01–PG28. PO additionally approves INT-07 CP01–CP30. PO additionally approves INT-08 WC01–WC26. ENG-04 DESIGN COMPLETE. Stage A WEB-05.1–.4 approved under WEB-05 v1.1 only; no hosted DB change or release authority. Preserve WEB-03 v1.1, WEB-04 v1.2 immutable .1/.4 execution scopes (v1.3 target design), and WEB-05 v1.0 approved scope/revisions, existing execution claims and BE-02 integrated baseline. Physical target contracts below agreed; implementation details and later bounded execution require separate approval. CA-02.1/02.2/02.3, CA-03–08 and Web Core First bind this design.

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
| private.content_registry_state | registry_key TEXT PK DEFAULT singleton, schema_version INTEGER >=1, content_digest TEXT SHA-256 hex, source_revision TEXT, synced_at TIMESTAMPTZ, question_bank_revision BIGINT >=0 DEFAULT 0 (INT-07) |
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

Scope GLOBAL/DOMAIN/MODULE/LESSON; GLOBAL id global; designated purpose matching scope and RANDOM, positive assessment version; custom version null. Assignment authoritative Account owner-bound ordered snapshot contains question ID/version, lesson ID, type, canonical presentation/options/correct answer IDs, explanation, applicable translation and references; bounded 1..200 unique questions. No raw authoritative snapshot in Account presentation DTO; Guest can access eligible published presentation only; grade-only server RPC returns answers/explanations after valid grading request (INT-04 amendment). Server expiry created+7 days; revoked/expired unavailable, no silent resampling. State derived, no separate status. Accepted submit transaction grades snapshot, stores history, counters, pass and receipt, then removes used assignment. Expired/revoked cleanup bounded on relevant operations or controlled maintenance; no dedicated cron service required. Same attemptId never recreated after expiry/revoke/consumption; durable create receipt prevents reuse. Receipt replay must precede current version/expiry check for submit. Exact create replay response and bounded cleanup/size/import policy INT-04/05. Module pass independent of retained attempts, no FK to attempt_id, first pass per version durable, old version evidence retained, later fail no downgrade. Current module completion derived from nonempty published lesson set all completed AND current applicable module pass; no module_progress/domain_progress.

### Existing BE-02 tables (12 retained)

| Table | Change |
|---|---|
| platform.lesson_progress | Keep schema; designated lesson pass logic |
| platform.question_progress | last_question_version TEXT -> INTEGER positive; lifetime counters retained |
| platform.quiz_attempts | Add purpose TEXT; scope DOMAIN/MODULE instead of LEVEL/PHASE, remove LESSON+ALL constraint; assessment_version INTEGER nullable only custom; designated RANDOM; retain aggregate counts and timestamps; score derived 100*correct/total, passed iff 2*correct>=total for designated only, null custom |
| platform.quiz_attempt_answers | question_version INTEGER; add position INTEGER (positive, unique per attempt) and question_snapshot JSONB original question presentation/grading/feedback (nullable only on explicitly consented compact Guest import under INT-05); existing attempt FK cascade and PK retained |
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

## INT-04 — Supabase API, RPC & RLS Security (AGREED)

PO approves API01–API30 with amendment 2026-12-13 ICT: Guest and Account BOTH grade quizzes on server; Guest grade-only RPC makes no User Data writes, retains local assignment/progress/history in IndexedDB, internet required for grading. No pre-submit correct answers/explanations in public question provider. WEB-04 v1.3 supersedes local Guest production grading in earlier design, not integrated .1 or active .4 immutable v1.2 execution. INT-03 22-table target unchanged. Future system-wide anti-spam/abuse design phase ABUSE-01 recorded separately DRAFT; no additional infrastructure or implementation now.

### Transport and authorization

Reuse BE-02 Supabase SDK .schema("api"), explicit snake_case p_ args and camelCase JSONB DTOs, security-invoker read views, allowlisted RPCs, existing Data Core identity/QueryClient/cache/pending/error contracts. No separate backend, Edge Function requirement, generic CRUD, new API gateway or DI framework. api only exposed; platform/private not directly exposed. Guest = anon (no anonymous Auth account), Account = authenticated current UID; admin content management via authorized tooling only, not arbitrary access to all user data. No browser secret/service_role. No role-based privilege from user_metadata.

Public content RPCs:
| API | Input | Output |
|---|---|---|
| get_content_registry_state | none | schemaVersion, contentDigest, questionBankRevision decimal string (INT-07); no internal credentials/provenance required |
| get_question_bank_summary | validated scope or bounded batch/grouped scopes | eligible published counts, no per-domain N+1 |
| get_published_questions | validated scope, cursor, limit | Page of question ID/version/lesson relationship/type/difficulty, safe presentation/option IDs and applicable translations; no correct IDs/explanations/answer-bearing translation fields |
| grade_quiz | p_questions JSONB | read-only grading result below |

All public bank and grading reads require current published question AND published ancestors, explicit columns/DTO allowlist, no arbitrary query. Page default20/max100, keyset cursor with validated filters; local sampling from complete eligible scope (not first page only), bounded batch downloads on demand. Public read of draft/archived questions or internal config/snapshot prohibited; eligibility enforced transactionally, not client filters. Digest mismatch behavior INT-07.

### Guest grade-only RPC (PO amendment)

api.grade_quiz(p_questions JSONB) RETURNS JSONB, EXECUTE explicitly granted anon and authenticated, no user-data writes regardless of identity. Request array of {questionId,questionVersion,selectedAnswerIds}; 1..200 distinct questions, positive versions, each answer nonempty, known unique option IDs, type cardinality. Read current eligible rows in consistent snapshot, reject whole request on missing/ineligible/stale version/invalid selection, never grade newer version silently. Return totalQuestions, correctAnswers, incorrectAnswers, score (0–100), questionResults (questionId, questionVersion, selectedAnswerIds, correctAnswerIds, isCorrect, explanation and applicable localized presentation/references needed for feedback/history). Preserve requested order and stable IDs; VI fallback for stale/missing EN. No owner, scope, purpose, completion or persisted attempt result from this RPC. Shared private deterministic exact-match grading helper with Account submit; no writes from grading helper. Public entry/helper must not grant access to user tables or generic key lookup; use least-privilege read-only role/grants and reviewed narrowly scoped private implementation, not unrestricted writer/service_role for anon. Public grading is a deliberate feedback endpoint, not protected exam/anti-cheat; repeated valid submissions can harvest answers. No local production grading fallback, no server Guest identity/assignment/receipts/history. Guest validates whole local assignment, posts grade request, commits feedback/progress/history/pass once per stable attempt ID in IndexedDB only after valid response/current identity; preserve draft offline or on transport failure, online retry, explicit restart when expired/version mismatch/ineligible. Guest remains self-reported assignment and import evidence. Local pure TS model remains fixture/test parity reference. Account may call public grade but cannot thereby persist results or bypass authoritative submit. No new table.

### Authenticated Quiz operations

api.create_quiz_assignment(p_attempt_id UUID,p_request JSONB) returns QuizAssignment (WEB-04 DTO): discriminated request body excludes duplicate attemptId; lesson/module designated requests use ID only, server derives version/count/rules; custom scope/mode/count presets or ALL. Verify UID/existence, per-user lock, QUIZ_CREATE receipt before current content, validate published scope/rules, select eligible questions, fixed ordered server snapshot, persist assignment+receipt transactionally. Return presentation only, never pre-submit answer keys/explanations (including translations). No user score/purpose override or chosen designated question set. api.get_quiz_assignment(p_attempt_id UUID) restores own active unexpired/unrevoked fixed presentation; other owner/unknown NOT_FOUND without disclosure. Active limit 20 per UID (operational cap not attempt/retry limit); bounded expiry cleanup, no cron requirement. Same create ID/hash active returns original; different hash OPERATION_CONFLICT; consumed ALREADY_SUBMITTED, known expired/revoked specific errors, cleaned unavailable ASSIGNMENT_UNAVAILABLE; never recreate ID. Seven-day expiry server acceptance time; offline pending received after expiry rejects unless prior successful receipt. No resampling.

api.submit_quiz(p_attempt_id UUID,p_answers JSONB) RETURNS MutationResult<QuizResult>; authenticated only. Validate own UID, lock, MUTATION receipt first (including replay after expiry/pruning), then authoritative assignment existence/ownership/expiry/revocation, exact assigned set and valid option cardinality; grade snapshot with shared private helper, persist attempt + ordered answer snapshots, question progress, designated lesson completion/module pass, UTC daily activity, retention, receipt, delete used assignment within one transaction. No client score/status/version/scope/purpose/owner; no completion RPC. Score percent, pass exact 2*correct>=total, custom passed null. Return approved WEB-04 result and feedback; invalidate affected authoritative reads rather than return all bootstrap. No account fallback via public grader. Same stage/hash replay no new counters, different payload conflict. Replays use existing MutationResult/ALREADY_PROCESSED and refresh semantics. Old valid Account assignment grades original snapshot; current module pass requires applicable version. Exact current-eligibility and revoked-content behavior follows CA-06 and INT-06/07.

Custom modes unchanged: RANDOM eligible, ALL eligible, UNANSWERED no ever-answer, INCORRECT latest recorded incorrect, BOOKMARKED current bookmarks; stale version needs-review separate, not new mode. Account filters server-side; Guest filters locally from own facts. Insufficient selected count explicit error/choose smaller, no silent count reduction; ALL >200 bounded attempts, no guaranteed nonoverlap without separate approved batching. Designated quizzes full-submit feedback only. Optional per-question Custom feedback deferred, no extra answer lookup endpoint.

### Existing reads/writes

Keep getBootstrap, getLessonStatusMap, getQuestionProgress, getQuizHistory, getQuizAttemptDetail, getPracticeProgress, getPracticeHistory, getPracticeAttemptDetail, getArtifacts, getArtifactDetail, getBookmarks, getProgressSummary, getDailyActivity, getRecentActivity with affected integer versions/purpose/snapshot/target scopes; add own read view api.module_quiz_passes / getModuleQuizPass. Summary views omit large snapshot, detail RPC returns own historical feedback; owner/other/not found indistinguishable. Bounded batches 200 IDs, keyset pagination default20/max100; same existing date windows and history retention. No per-item requests; get_progress_summary and bootstrap use current published registry. Exact progress read models INT-06.

Keep open_lesson/open_practice existing p_id + operation UUID, validate new registry, no direct completion. submit_practice(p_attempt_id UUID,p_practice_id TEXT,p_practice_version INTEGER,p_engine_version INTEGER,p_started_at TIMESTAMPTZ,p_submission JSONB) returns existing PracticeSubmissionResult; validate compatible definition/engine, allowlisted feature-specific server validator/grader, no dynamic SQL/JS, client score/status/owner. Guest Practice still local model (this amendment Quiz only), equivalent shared test vectors; self rubric not objective certification, unassessed explicit completion. Keep save_artifact/delete_artifact/set_bookmark signatures and own read/metadata/detail; validate actual supported artifact schema and stable practice/type, explicit delete and desired state.

import_guest_data existing one-shot registration grant/proof, new payload schema version includes durable module passes, integer versions, answer snapshots, engine version; no drafts, open assignments, receipts, pending ops or owner; self-reported Guest data not authoritative account evidence. Keep 4 MiB/all-or-nothing/no retry/no silent truncation baseline, sizing and exact snapshot policy INT-05. Existing registration trigger/proof/expiry/cleanup and per-user lock, close eligibility on first accepted normal mutation, atomic rollback remain. No existing-user automatic import.

### Security / concurrency / operational limits

Reuse BE-02 database-security contract: deny-by-default explicit grants/revoke PUBLIC execute incl default privileges, RLS all tables, non-exposed platform/private, owner read only for authenticated via invoker views, no direct writes. Owner RLS SELECT/DELETE USING auth.uid, INSERT WITH CHECK, UPDATE both; answers parent ownership, assignments/pass direct UID, private receipts no public read. Public content read eligibility with ancestor checks; no direct grant to grading key fields or draft/archive, private configs only needed server roles. SECURITY INVOKER api wrapper -> private narrowly granted SECURITY DEFINER owned by existing NOLOGIN NOINHERIT NOBYPASSRLS non-table-owner testerlab_writer for authenticated writes; private entry authenticates UID/existence and validates itself; fixed empty search_path, qualified objects, no dynamic SQL. Public grader read-only restricted path as above. Verify actual grants, RLS, role inheritance, exposed schema, function owner/search_path and deny direct SQL/Data API writes. JWT identity not client userId, deleted-user guard; no claim instant logout revocation. Account per-user transaction advisory lock before receipt and accepted mutation; no global lock for user writes. Publication/assignment consistent snapshot/lock ordering INT-07, no Redis or distributed lock. Admin content operations authorized CLI/dry-run/explicit target and transaction, no browser CMS/RBAC framework now; not general admin user-data access.

Reuse DataError safe localized mapping, add ASSIGNMENT_EXPIRED, ASSIGNMENT_REVOKED, ASSIGNMENT_UNAVAILABLE, ALREADY_SUBMITTED, INSUFFICIENT_QUESTIONS, CONTENT_NOT_READY, ASSIGNMENT_LIMIT_REACHED (non-retryable automatically), existing CONTENT_VERSION_MISMATCH etc; no raw SQL/other-owner details. Existing network/rate-limit bounded retry and receipt semantics, no import retry. Guest read-only grading retry safe but no duplicate local commits or stale UID application. Offline Guest drafts retained, no offline grading or optimistic confirmed completion. Existing limits: 200 questions/assignment, 20 default/100 max page, 200 ID batch, 7 days validity, 20 active Account assignments, quiz history100/practice50/activity100, artifact256KiB/practice result64KiB, Guest import4MiB, account pending queue100/4MiB. Exact question/snapshot byte bounds and Guest import policy INT-05; no silent omission/increase. Auth rate limit does not protect all RPC. Defer system-wide abuse/spam design to ABUSE-01 (public content/grading, assignment creation, auth, mutations, scraping, resource quotas, rate limiting and monitoring); no implementation authorization; assess before public launch. Validate hard payload/count/timeout limits in bounded API implementation regardless of future abuse phase.

Acceptance: contract tests and DB pgTAP/real concurrency/DEV representative anonymous and A/B Auth; public provider excludes correct keys/explanation incl translations, anon grading returns expected result without ANY user writes, invalid set/version/eligibility reject atomically, no anon account submit/assignment/history, owner isolation, direct DML denial, forged score/status rejection, exact-set server grading and snapshot invariants, replay and rollback counters, Guest local commit once, offline draft/reconnect, version mismatch restart, Guest/Account same grading results, import boundaries and existing affected regressions. No hosted migration or implementation now.

| ID | AGREED |
|---|---|
| API01 | Supabase SDK, no separate backend |
| API02 | Public Content / User Data / Management boundaries |
| API03 | Public published presentation only, no pre-submit keys/explanation |
| API04 | Bounded bank pagination |
| API05 | Server creates Account assignments |
| API06 | Discriminated JSONB create request |
| API07 | Restore own Account assignment RPC |
| API08 | Account submit attemptId + answers only; Guest grade-only request with IDs/versions/answers |
| API09 | Shared server exact-set grading; Guest no writes |
| API10 | Separate presentation and grading snapshot |
| API11 | Create/submit receipt stages |
| API12 | No resampling on create replay |
| API13 | Server acceptance time for Account expiry |
| API14 | Existing five custom modes |
| API15 | No direct completion API |
| API16 | Practice API reuse plus versions |
| API17 | Feature-specific server practice grading |
| API18 | Artifact/bookmark reuse |
| API19 | One-shot Guest import with new schema |
| API20 | Deny direct writes |
| API21 | Owner RLS and published content eligibility |
| API22 | Invoker API wrapper |
| API23 | Restricted private definer; read-only public grading path |
| API24 | Per-user transaction locking |
| API25 | Authorized CLI content management |
| API26 | Reuse DataError, assignment errors |
| API27 | Max 20 active Account assignments |
| API28 | No speculative gateway/Redis/RBAC |
| API29 | Shared server quiz grading; Guest/Account business parity tests |
| API30 | Snapshot/import sizing INT-05, publication concurrency INT-07; separate future ABUSE-01 design |

## INT-05 — IndexedDB Schema & Data Core (AGREED)

PO approves IDB01–IDB30 on 2026-12-13 ICT, including conditional compact Guest Import with explicit consent, count/byte-based Guest Quiz History retention, and no persistent full Question Bank. Audit basis: dev e1a1cfa, BE-02 IndexedDB v1.2, BE-02.10 and actual dataDatabase.ts (15 stores, Dexie v1), dataContracts.ts, dataRuntime.ts and browserLearningSyncHost.ts. This target supersedes affected BE-02 physical local/API contracts on authorized coordinated cutover only; immutable integrated/active approvals and current runtime unchanged. INT-03 remains 22 tables, with a narrowly approved nullable history snapshot exception below.

### Dexie v2 target

Reuse testerlab-data, one Dexie database and current BE-02 Data Core (Supabase SDK, TanStack Query, limited Zustand auth/sync, local/remote feature repositories, identity/transition host, pending dispatcher, DataError). No extra DB, global store, generic CRUD/base repository, DI or offline sync framework. Keep camelCase, epoch-ms local timestamps, UUID strings, explicit nulls, structured clone, UTC date strings; remote DTO timestamps ISO UTC, cursor precision unchanged. Semantic versions positive integers. Preserve v1 declaration as required for Dexie upgrade; v2 schema adds guestModuleQuizPasses and removes legacyMigrationEvidence (already obsolete under BE-02.10). Target 15 stores:

```ts
db.version(2).stores({
  guestLessonProgress: "lessonId, status, lastAccessedAt",
  guestQuestionProgress: "questionId, lastResult",
  guestQuizAttempts: "id, [submittedAt+id], [scopeType+scopeId+submittedAt+id]",
  guestModuleQuizPasses: "[moduleId+assessmentVersion], moduleId",
  guestPracticeProgress: "practiceId, completionStatus",
  guestPracticeAttempts: "id, [submittedAt+id], [practiceId+submittedAt+id]",
  guestArtifacts: "id, practiceId, [updatedAt+id]",
  guestBookmarks: "[targetType+targetId], [createdAt+targetType+targetId]",
  guestActivityDaily: "activityDate",
  guestOperationReceipts: "operationId, processedAt",
  accountCache: "[userId+cacheKey], userId, expiresAt",
  pendingOperations: "operationId, [userId+createdAt], [userId+status], nextRetryAt",
  quizDrafts: "[ownerKey+draftKey], ownerKey, updatedAt",
  practiceDrafts: "[ownerKey+practiceId], ownerKey, updatedAt",
  metadata: "key",
  legacyMigrationEvidence: null
});
```

One active Guest identity, no redundant owner per guest business row. Existing unchanged local records follow BE-02 unless amended here. guestQuestionProgress.lastQuestionVersion number; guestPracticeAttempts.practiceVersion and engineVersion positive numbers. guestModuleQuizPasses {moduleId,assessmentVersion:number,passedAt:epochMs,attemptId}, first pass per version durable independent of attempts/pruning, failure never removes pass. Current module/domain progress derived, no stores for aggregates.

guestQuizAttempts embeds ordered answers: {id,purpose,scopeType,scopeId,quizMode,assessmentVersion:number|null,totalQuestions,correctAnswers,incorrectAnswers,startedAt,submittedAt,answers: [{questionId,questionVersion:number,position,selectedAnswerIds,isCorrect,questionSnapshot}]}. Position one-based per INT-03, score derived 0–100, passed derived only for designated purposes. Full Guest history snapshot after valid server response contains type, stem, options, correctAnswerIds, explanation, lessonId, actual locale (VI/EN or actual fallback) and relevant optional references, fixed assigned version. Retain only actual presentation language for each question, not both translations; locale change in history can retain original language with notice, never substitute newer question. No separate answers store. Normal Guest result commit and normal Account submit require complete supported snapshots; import-only compact exception below.

### Quiz draft/assignment and submission

Embed presentation-only ordered assignment in existing quizDrafts (no separate assignments store). Row: ownerKey, draftKey, attemptId, purpose, scope (scopeType/scopeId), mode, assessmentVersion:number|null, questions:AssignedQuestion[] (stable question/option IDs, versions, ordered presentation and compatible locale data without grading keys/explanation), answers:Record<string,string[]>, currentQuestionIndex, createdAt/expiresAt/updatedAt epochMs, submissionState EDITING/SUBMIT_PENDING. Draft key canonical collision-free tuple [purpose,scopeType,scopeId,mode], not locale, one active draft per owner+key. Restore same assignment/answers/order; incompatible/expired explicit restart, no resampling; if a submission is pending, never silently replace it. Account cached presentation is not authoritative; server assignment remains authoritative, restore via RPC as needed. Seven-day validity from INT-04. Freeze answers and stable attemptId on submit, no editing same unresolved attempt into a different payload. Draft retains frozen request or deterministic immutable equivalent. Save local draft during editing; no API per answer.

Guest submission: validate whole local assignment/full answer set/expiry, freeze draft, public grade_quiz RPC with IDs/versions/answers, validate entire response incl exact IDs/versions/options/result counts/order and feedback, verify current persisted owner+generation and same attempt/payload inside Dexie transaction, atomically insert attempt, update question counters, designated lesson completion/current-version module pass as applicable, activity, receipt, prune per retention, and delete only matching completed draft. Network/Web Crypto outside transaction; existing guestOperationReceipts keyed by operationId (=attemptId) plus operationType/payloadHash, durable for guest lifetime. Replay same ID/hash no second increment; conflict reject; receipt checked before replaying a previously committed operation, do not replace newer draft or result. Two tabs/late response cannot double commit or write across identity. No result/confirmed completion if network/invalid response/storage failure; rollback all and retain draft, surface failure. Retry read-only grading online with same frozen answers; stale/ineligible question version rejects entire request, explicit restart; no offline grading fallback. No Guest pendingOperations queue or background sync framework: SUBMIT_PENDING draft suffices, explicit retry after reconnect. Guest Practice local grading unchanged. Pure TS quiz grading model remains fixture/reference only, not production local grading.

Account create/restore online only, not queued; timeout retry same attemptId and same create request (reuse/preserve ID for unresolved create, never silently generate a new ID). Submit via existing durable UID-scoped pendingOperations, payload only attemptId/full answers; atomic local freeze and queue enqueue before first send, then remote receipt flow. Keep 100 ops or 4 MiB per UID, 3 automatic transient retries 2/5/15s and Retry-After, no retry on validation/version/permission/expired/revoked, offline does not burn retry budget. Keep immutable payload, existing cross-tab lease/fencing and related FIFO; no false synced grade/progress. Terminal failure visible, explicit restart/discard handling, no transferring answers to a different assignment. Server acceptance time controls expiry, successful prior receipt replay before expiry check. Confirmed response/receipt reconciles local pending and matching draft, targeted authoritative reads; old responses never overwrite newer cache. No local authoritative Account fallback.

### Practice draft

Keep practiceDrafts PK(ownerKey,practiceId); row ownerKey,practiceId,practiceVersion:number,componentKey,engineVersion:number,draftSchemaVersion:number,data:validated JsonObject,startedAt/updatedAt. Distinguish content, engine and local encoding versions. Restore compatible versions and locale switch, incompatible explicit restart, no per-feature migration framework. Reset clears only relevant draft, confirmed submit clears matching draft, failure retains; pending Account payload immutable via existing queue. No credentials, raw sensitive request/response logs, tokens or file blobs. Artifact lifetime independent.

### Cache, isolation and migration

Question bank pages/summary memory QueryClient only; no persistent bank store or full offline bank sync. Active assignment persisted in quizDrafts, submitted Guest history snapshot in guestQuizAttempts. No guaranteed new offline assignment or static page availability without loaded content; absent backend config still permits static reading/local eligible practice, Quiz cannot obtain grading (explicit unavailable), no demo/local grade fallback in target. Account L1 memory/L2 selective cache: bootstrap, lesson-status-map, progress-summary, domain/module-progress, module-quiz-pass, lightweight question/practice progress, replace legacy phase keys. No persistent history/details/artifact bodies/answer keys outside completed Guest history. Existing freshness policy; cache max24h from successful fetch, 4 MiB/UID, evict old cache only, not drafts or unsynced mutations. Keys include mode/owner/schema/scope/current applicability; targeted invalidation, no cache as auth truth.

Reuse ownerKey guest:<guestId>/account:<UID>, activeOwner/dataGeneration persisted fencing, host/transition lifecycle, cross-tab invalidation and auth barrier. Check identity and generation INSIDE transaction on every delayed write. Preserve existing one-shot registration import, login/logout clearing, failed auth retention, bounded pending flush or explicit discard; include new module pass store, drafts, cache, receipts in lifecycle cleanup; no mixing Guest/Account, no resurrection on late grading response. Preserve SDK session and preference keys (theme/locale/layout); no localStorage.clear, blanket DB deletion, new identity manager. v1 -> v2 controlled upgrade, remove obsolete evidence store, invalidate obsolete taxonomy cache, target DTO/scope/version types, no mapping disposable demo taxonomy or legacy migration. Inspect actual consumers and incompatible rows; destructive disposal of confirmed DEV/demo data only with explicit PO approval, preserve compatible data where possible and do not silently erase unknown/real user data. Coordinate schema upgrade across tabs, fail closed on unresolved identity/storage, report blocked upgrade/quota errors. Account remote DB unaffected by local migration. No active runtime cutover until INT-02 coordinated authorization.

### Import schema v2 and compact snapshot exception

Keep one-shot BE-02 registration proof/grant, all-or-nothing DB transaction, 4 MiB UTF-8 serialized request limit, no retry/pending import, existing auth transition cleanup. Snapshot business fields only: lessonProgress, questionProgress, quizAttempts, moduleQuizPasses, practiceProgress, practiceAttempts, bookmarks, artifacts, dailyActivity; schemaVersion:2, importId, registrationProof. Exclude owner/guestId, drafts/open assignment, cache, pending, receipts, session/proof storage. Guest data remains self-reported even after online grading; validate consistency without claims of certification. Import module passes independent of retained attempts and version applicability; no manufactured history.

Default full retained snapshot if entire actual request fits. If over 4 MiB, offer compact import with explicit pre-registration disclosure/consent: remove only historical question presentation/feedback snapshot from older quiz answers as needed, retain question ID/version/position/selected IDs/isCorrect, attempt summary/counts and every retained attempt, all progress/counters/module passes/activity/bookmarks/practice history/artifacts. No silent deletion/truncation; compact export does not modify original local history before approved auth transition. Measure serialized UTF-8 request including envelope/proof, not estimated record size. Consent to compact distinct from consent to proceed without import if still oversize. If even compact payload exceeds cap, notify before signup; user may cancel and retain Guest data or explicitly accept existing no-import/data-loss policy, no automatic splitting/increased cap. Exact UI and byte-selection algorithm refined in implementation; oldest history first deterministic, disclose extent. No rewriting grades or filling missing snapshots from current bank.

**Approved INT-03/04 amendment:** platform.quiz_attempt_answers.question_snapshot JSONB may be NULL exclusively for compact imported Guest history. Ordinary authenticated submit must store full snapshot; only authorized validated one-shot import may omit it under explicit compact policy. No new table; nullable snapshot in history/detail/import contracts, explicit unavailable original content display; keep selected IDs/version/result/position and summary. No fake current-version display or regrading; enforce write-path validation, no client direct writes. Existing Account snapshots and retained historical results unaffected. No full version archive.

### Retention and byte limits

Keep quiz 100 attempts, practice 50, recent activity 100, artifact JSON 256 KiB, practice result64 KiB, Account cache4 MiB/UID, pending100/4 MiB, import4 MiB. Initial approved engineering targets for verification: question snapshot <=16 KiB per question, assignment snapshot <=2 MiB, Guest Quiz History <=16 MiB serialized snapshots and <=100 attempts. Measure representative VI/EN fixtures, worst cases and transport envelope against actual provider/browser limits before implementation acceptance; exact encoding and feasible relationship between 200-question cap and bytes require validation, report blocker/review if adjustment needed. No silent count reduction/partial assignment when byte cap exceeded, reject explicitly and validate authoring. Bound presentation/feedback RPC payload and response consistently; no local truncation to fabricate valid snapshot. Guest history prune oldest by (submittedAt,id) within atomic commit to satisfy count and byte cap, never prune lifetime counters, lesson completion, module pass, artifacts or pending solely to fit history/import. 4 MiB import limit is not total Guest DB quota. Storage errors explicit, no quota guarantee. System-wide abuse/rate-limit remains ABUSE-01 DRAFT.

Acceptance direction: Dexie v1->v2 upgrade and new store/index tests, owner/session/prefs preserved as applicable, full/compact/oversize import with consent and no hidden omission, null snapshot history fallback, correct byte measurement for multibyte VI and envelope, retention/counts/pass/artifact preservation, Guest valid/invalid/timeout/version mismatch/offline grading denial, atomic rollback, duplicate two-tab submits, late identity response, Account immutable queue/expiry/replay, draft resume/reset/locale, no persistent full bank, cache fences and existing affected regressions. Browser/CI and relevant DB/API/DEV gates later in authorized checkpoints. No new execution admission or hosted writes.

| ID | AGREED |
|---|---|
| IDB01 | Reuse BE-02 Data Core |
| IDB02 | Keep testerlab-data |
| IDB03 | Dexie schema v2 |
| IDB04 | Remove legacyMigrationEvidence |
| IDB05 | Add guestModuleQuizPasses |
| IDB06 | Target 15 stores |
| IDB07 | Integer semantic versions |
| IDB08 | Embed attempt answers |
| IDB09 | Guest history actual-language snapshot |
| IDB10 | Embed assignment in quizDrafts |
| IDB11 | Draft key Purpose/Scope/Mode |
| IDB12 | Freeze immutable submission |
| IDB13 | Guest online RPC grading |
| IDB14 | Atomic Guest result transaction |
| IDB15 | Guest commit idempotency by attemptId |
| IDB16 | No Guest pending queue |
| IDB17 | Reuse Account pending queue |
| IDB18 | No automatic retry on expired assignment |
| IDB19 | Practice definition/engine/draft schema versions |
| IDB20 | No persisted full Question Bank |
| IDB21 | Reuse selective L1/L2 Account cache |
| IDB22 | Reuse owner/generation fencing |
| IDB23 | Guest Import schema v2 |
| IDB24 | Compact import only with explicit consent; nullable imported history snapshot |
| IDB25 | Keep 4 MiB one-shot import |
| IDB26 | Guest Quiz count + byte retention (initial 16 MiB history, 16 KiB/question, 2 MiB/assignment, verify) |
| IDB27 | Never prune progress/durable pass/artifact for history retention |
| IDB28 | No speculative legacy migration |
| IDB29 | Preserve browser preferences and SDK Auth session |
| IDB30 | Guest/Account parity and cross-tab regressions |

## INT-06 — Progress & Completion Integration (AGREED)

PO approves PG01–PG28 on 2026-12-13 ICT. Read models over existing confirmed user data and current published content, no independent Progress Engine, materialized aggregate tables/stores or global Zustand progress store. Reuse BE-02, ENG-01/02/03, CA-03/06/08 and INT-01–05. PostgreSQL target remains 22 tables; Dexie target 15 stores. No implementation or official content authorization.

### Completion

Lesson NOT_STARTED derived from absence, IN_PROGRESS on actual open (not prefetch), COMPLETED only on confirmed designated LESSON_QUIZ full assigned-set pass, exact 2*correct>=total and nonzero total. Successful submission may create missing row; preserve prior COMPLETED even after failure; no manual completion, scroll/time/inline simulator, related practice, custom quiz or module quiz completion side effect. Stable ID completion monotonic across ordinary content/question version changes; genuinely replaced learning objective gets new ID. Account valid old assignment may grade original snapshot; historical outcomes retained, retired IDs excluded from current progress. Revoked/ineligible content behavior coordinated INT-07. No prerequisite locking.

Module eligible if published ancestry and nonempty published lesson set, with required applicable assessment definition; invalid/unready published module fails publication validation, defensive unavailable state not completed. COMPLETED iff all current eligible lessons completed AND durable pass of current module assessment version. IN_PROGRESS if any eligible lesson opened/completed or historical designated module quiz pass/activity evidence; otherwise NOT_STARTED; no activity inference from unrelated Custom Quiz or Practice. Missing/zero eligible curriculum UNAVAILABLE (derived UI status, not persisted enum). Preserve historical pass first per version and no downgrade on later same-version failure, independent of history pruning. Old valid assignment may grant old-version pass only, not current. Adding/removing/archiving published lesson, changed assessed scope/count/rules increments module assessment version; routine bank edits, reorder, typo, translation/illustrations do not. Module progress may revert from completed when curriculum changes; never delete historical evidence. Chapter quiz accessible before all lessons done, never marks individual lessons complete. Practice not a gate.

Domain COMPLETED iff nonempty eligible published module set all completed; IN_PROGRESS if any eligible module started/completed; NOT_STARTED otherwise; UNAVAILABLE for no eligible modules. Exclude unpublished planned curriculum, draft/archive/demo/technical fixtures from official numerator and denominator. Required published modules must meet coverage validation; do not silently treat invalid curriculum as completed. Separate lesson completion rate from module completion rate; 100% lessons alone does not imply completed module. Global/domain ratios use total eligible entities, not average of child percentages. No aggregate mastery score, XP/streak/leaderboard/certification.

### Quiz and practice metrics

Derive per-question display UNANSWERED (no ever-answer), CORRECT/INCORRECT (latest recorded result matches current semantic version), NEEDS_REVIEW (answered but last version differs). Do not persist status flag or regrade history. Keep five approved custom modes: UNANSWERED no ever-answer, INCORRECT latest recorded wrong even when stale, BOOKMARKED, ALL, RANDOM; no new mode. All quiz purposes update question stats only on confirmed complete submission. Coverage=100*ever-answered current published questions/published questions, includes stale versions. Current accuracy=100*current-version latest correct/current-version answered; exclude needs-review from both. Attempt accuracy=100*sum(correctCount)/sum(attemptCount) over current published scoped question IDs, includes historical versions and independent of retained attempts. All rates null for zero denominator, display counts with rates; no rounding before business decisions. Latest result follows accepted mutation order (Account server, Guest atomic local), not highest version or client time. Old valid Account answer may set lastVersion to older version, producing NEEDS_REVIEW; counters still increment once. No silent mode redefinition.

Practice completion independent of latest PASSED/FAILED/SELF_ASSESSED/NOT_ASSESSED; stable completion monotonic, feature-specific rule, no generic quiz threshold. Completion rate completed/published practices. Scope GLOBAL all eligible, DOMAIN via primary module parent, MODULE primary module, LESSON explicit relation; count unique practice IDs, never sum duplicated lesson links. No generic accuracy blending different assessment methods. Reset/draft/artifact save alone no completion unless separately accepted feature submission. Guest local practice remains per ENG-03, Account server validation.

### Target read models

Evolve existing BootstrapSummary/ProgressSummary and dataContracts.ts on coordinated cutover; one shared typed DTO, logical nested shape (not a second API framework):
- ProgressSummary {scope:QuizScope,learning:LearningProgressSummary,quiz:QuizProgressSummary,practice:PracticeProgressSummary,activity:ActivitySummary}.
- learning: publishedLessons, completedLessons, inProgressLessons, publishedModules (eligible), completedModules, passedModuleQuizzes (applicable version), lessonCompletionPercentage:number|null, moduleCompletionPercentage:number|null. Lesson-only scope module counts/rate not applicable (null or explicit appropriate scoped shape, no fictional module).
- quiz: publishedQuestions, answeredQuestions, unansweredQuestions, currentVersionAnsweredQuestions, currentCorrectQuestions, currentIncorrectQuestions, needsReviewQuestions, totalAnswers, correctAnswers, incorrectAnswers, coveragePercentage/currentAccuracyPercentage/attemptAccuracyPercentage:number|null. published=answered+unanswered; answered=currentVersionAnswered+needsReview; currentVersionAnswered=currentCorrect+currentIncorrect; totalAnswers=correct+incorrect. Scope via canonical relationships and current eligibility.
- practice: publishedPractices, completedPractices, inProgressPractices, completionPercentage:number|null. No assessment distribution in every response unless actual UI needs.
- activity: quizSubmissions/practiceSubmissions:number|null, global lifetime from activity_daily, non-global null when exact counts not reconstructible. Distinguish all-activity (can include archived/demo, label accurately) from official current curriculum metrics. Do not derive lifetime counts from pruned history.
- Bootstrap compact lesson status map, lightweight summary, last eligible accessed lesson ID or null, updatedAt; preserve existing read operation and bounded response. Never fetch complete history/artifact bodies for summary.
Reuse getBootstrap, getLessonStatusMap, getProgressSummary(scope), getModuleQuizPass, getQuestionProgress, getPracticeProgress, getDailyActivity, getRecentActivity. Grouped/batched read model for catalog/sidebar, no N+1; extend existing RPC or add bounded read-only RPC only on actual need, exact signature at checkpoint. Account scoped aggregation in PostgreSQL; Guest pure TS using validated published content facts and local progress, no entire persistent bank cache. Guest current-bank metrics require actual eligible ID/version facts, bounded paged or suitable grouped provider; offline/missing facts must be unavailable/stale, not fake zero. Shared DTO/invariants/test vectors, no Account authoritative local calculation from stale data. Physical read details within authorized integration.

### UI, activity and invalidation

Preserve current homepage hero/resume/discovery and three CTAs /learn/, /quizzes/, /practice/ with locale prefix as appropriate, separate resume card. Resolve latest accessed published routable lesson (including completed) from valid scope, deterministic timestamp/ID ordering, next eligible prior lesson if archived/unavailable, else Learn Overview. No automatic advance or new resume table; navigation next lesson/quiz as ENG-01. Keep /progress/ and existing visual components, adapt Domain/Module metrics; show lesson completion count/rate and chapter pass/completion separately, coverage/current accuracy/needs-review and practice completion, scoped overview, existing activity/history. No full dashboard redesign; examples illustrative not official counts.

Reuse UTC activity_daily: increment lessons_completed only first transition to completed, quiz_submissions and questions_answered on confirmed accepted quiz once, practice_submissions on accepted practice once; no draft/create/retry/reset events, no module_completed counter (derived and mutable). Keep existing daily window/recent timeline, label UTC day bucket (cannot reconstruct local-day events from UTC aggregate alone). Historical activity may include archived/demo, not official numerator. No generic telemetry.

Targeted query invalidation after confirmed commit/replay refresh: open lesson -> lesson status/resume/bootstrap; lesson quiz -> question progress/metrics, lesson status, ancestor and global summary, history/activity/bootstrap; module quiz -> question metrics, applicable module pass, ancestor/global summary, history/activity/bootstrap; custom -> affected question IDs, their scope/ancestor/global metrics, history/activity/bootstrap (no completion change); practice open/submit -> affected practice status/summary including linked lessons, history/activity on submit; bookmark -> bookmark reads and bookmarked selection counts; artifact save/delete -> list/detail and relevant activity; publication -> content-dependent reads and current applicability; identity transition -> all user-scoped caches. Preserve BE-02 owner/generation fences, cross-tab invalidation, no stale responses overwriting new state, no full QueryClient invalidation per ordinary action. Cache keys mode/owner/schema/scope and appropriate content compatibility/freshness; manifest digest does not necessarily change on bank-only publication, INT-07 to settle bank freshness/revision. Current pass checked against applicable assessment version, cache not authorization. Pending submission not confirmed, no optimistic completion; Guest result only after validated RPC and local atomic commit, Account server confirmed only. Zero eligible content unavailable/null, valid nonempty scope with no learning 0%, loading skeleton, errors explicit, cached stale labeled; static reading stays accessible.

Acceptance: shared Guest/Account vectors (zero denominator, new/archived lesson, old pass version, monotonic completion, custom no gate, odd threshold, stale question status/modes, weighted counts not averages, unique practice scope, history prune, exact once counters, resume fallback); batch/no N+1, cache invalidation ancestor/global, publication revision and cross-tab/identity race, offline/pending/error UI, VI/EN shared identity. No fake official progress, no scope expansion.

| ID | AGREED |
|---|---|
| PG01 | Progress read models, no independent engine |
| PG02 | No aggregate table/store |
| PG03 | Designated Knowledge Check completion |
| PG04 | Monotonic lesson completion by stable ID |
| PG05 | Module all lessons and applicable quiz pass |
| PG06 | Domain derives eligible module completion |
| PG07 | Lesson rate separate from chapter pass |
| PG08 | Separate module completion rate |
| PG09 | Current published curriculum metrics |
| PG10 | Assessment membership/rule changes bump version |
| PG11 | Four derived question display statuses |
| PG12 | Coverage ever answered |
| PG13 | Current accuracy matching version only |
| PG14 | Attempt accuracy cumulative counters |
| PG15 | Existing five custom modes |
| PG16 | Needs-review not new mode |
| PG17 | Independent practice completion/assessment |
| PG18 | Unique practice aggregation |
| PG19 | Evolve existing progress DTO |
| PG20 | Grouped/batched reads, no N+1 |
| PG21 | Resume latest eligible lesson |
| PG22 | Existing homepage CTAs and /progress/ |
| PG23 | Reuse daily/recent activity |
| PG24 | No module completion counter |
| PG25 | Targeted invalidation |
| PG26 | Shared metric contracts and parity tests |
| PG27 | No optimistic confirmed completion |
| PG28 | Distinct empty/loading/error/stale states |

## INT-07 — Content Publication Pipeline (AGREED)

PO approves CP01–CP30 on 2026-12-13 ICT. Refines CA-07 PUB01–20, INT-01/03/04/06 and Development Workflow v1.6. No hosted write, deployment setting change, main release or new execution admission. Target 22 PostgreSQL tables and 15 Dexie stores unchanged. Actual Vercel plan/settings and protected staging/cutover feasibility must be verified before bounded implementation; do not claim configured or available until verified.

### Release categories and canonical sources

UI/code-only changes use Git/Vercel, no DB sync if semantic registry/contracts unchanged. Compatible Question Bank-only changes use authorized DB content operation, no FE build. Curriculum/assessment/practice changes use Git build and registry sync when manifest differs, bank changes as required. Schema/contract changes require reviewed forward migrations and coordinated consumers. Git canonical curriculum/MDX/assets/definitions/feature code; Supabase canonical bank and account data. JSON import is transport, not second editable bank. One active relational registry, draft/published/archived only; review/approval via Git/authorized tooling, not additional content status. Published requires all published ancestors and valid current release; DEV publication does not imply PROD. Archive preserves ID/history, no hard delete or ID reuse. No official authoring before Web Core acceptance.

### Manifest, bank revision and freshness

Generate deterministic manifest from validated canonical inputs using shared WEB-03.1 foundation; generated artifact not committed as hand-maintained source, regenerate for exact candidate. schemaVersion, normalized semantic SHA-256 contentDigest (excludes provenance/time/hash itself), sourceRevision Git SHA. Record sourceRevision of actual sync; code-only changes with unchanged digest need no registry sync. Add question_bank_revision BIGINT NOT NULL DEFAULT 0 CHECK >=0 to private.content_registry_state, monotonic per environment, increment once per committed batch that changes actual bank data (including presentation/translation, even if semantic questionVersion unchanged), not on identical/no-op or failed apply. No new table. Expand public get_content_registry_state DTO {schemaVersion:number,contentDigest:string,questionBankRevision:string} (decimal string avoids unsafe JS bigint conversion). Bank revision separate from individual question/assessment/engine versions and manifest digest; no cross-environment revision equality requirement. Cache invalidate bank-dependent pages, counts and current-version metrics upon changed bank revision; appropriate freshness/refetch on bootstrap/focus/reconnect and creation, no request on each click or new sync service. Server verifies current eligibility/contracts regardless of client cache. Draft/archived excluded at DB boundary.

### Dry run and transactional apply

Repository TS scripts reuse schemas/normalization/validator. Proposed commands pnpm content:manifest, content:sync --dry-run / apply, questions:import --dry-run / apply, names refined within scope. Explicit target env/project, exact candidate/provenance and approved change set; no default PROD, browser privileged keys, secrets in repo/build/CI artifacts. Dry run read-only, deterministic diff (insert/update/archive/no-op/conflict, affected IDs/scopes/versions/coverage, breaking/destructive changes), expected active registry digest and bank revision plus expected current values/fingerprints where needed. Apply under exclusive publication transaction lock: compare expected state, reject stale dry run and re-review; apply parent/child registry, definitions, bank change set if coordinated; validate complete final state; update registry metadata and bank revision atomically; rollback on any error. Identical replay no duplicates or revision increment; already-applied state can report no-op, conflicting intervening state rejected. Never delete absent import IDs or clear/reinsert whole bank. Batch size bounded by actual transport/transaction measurements; 100–200 questions illustrative not mandatory. Separate batches allowed only if each preserves live eligibility/coverage; mutually dependent changes activate together. Draft preparation for new IDs can be separate if inaccessible and does not change current released semantics; no second active registry, no staging live row overwrite for existing published IDs.

Import validated JSON: new stable ID insert, identical version/payload no-op, valid higher semantic version update, reject lower version or same-version semantic/answer/option-ID meaning changes; same-version presentation-only edits allowed with expected-value conflict check and review. Validate parent/ancestry, option IDs/sets/cardinality, semantic version, locale applicability, content bounds, references and safe Markdown. Explicit archive only, revalidate affected published lesson and module assessments. No publish if insufficient eligible bank: every published lesson has enough for designated count, module nonempty and >=1 eligible per published lesson, effective count max(configured,published lesson count)<=200 and sufficient unique pool; enforce approved byte caps and assignment constructibility, not counts alone. Module scope/rule changes bump assessment version per INT-06. No CMS/RBAC framework required for initial import. Retain bank-only compatible update without FE release.

### DEV/PROD and controlled deployment

Separate DEV and PROD Supabase projects, Vercel env/credentials and user data; dev integrated DEV, main approved released candidate, feature PR CI mandatory but preview build not required. Same revision/runtime/business behavior independent of host/branch; no data/user/Auth/receipt copy, only approved migrations/manifest/question changes. Ordinary CI/Vercel build generate/validate only, no hosted DEV or PROD writes. Local disposable migration/pgTAP/fixture tests, reviewed authorized hosted DEV operation separately. Preserve main-only explicit PO release authority and existing sync workflow.

PROD target retains automatic Git build for main with staged production deployment (no automatic public-domain assignment) and explicit controlled promotion of exact tested production-target build, not arbitrary DEV Preview. Verify actual project settings, supported plan/permissions, staging protection, target production env and exact artifact before configuring or releasing. DEV retains automatic deploy on dev; feature builds optional, respect separately approved Vercel settings. No new CI deployment service, blue-green DB or distributed transaction. If provider staging/traffic controls unavailable, report blocker and obtain reviewed alternative (controlled maintenance/release), never silently auto-promote. Do not claim main SHA is publicly live until promotion verified.

Coordinated release: approved module-sized change set and exact DEV acceptance -> inspect full diff, migration/readiness/recovery plan and PO authorization -> stage protected production-target build without public domain assignment -> prepare compatible draft data or offline change set (no public eligibility before matching FE) -> dry run against correct PROD, verify actual candidate, activate registry/bank and promote FE in approved short controlled cutover -> verify public domain exact revision, active digest/schema, bank coverage, routes, quiz/practice/progress and security -> evidence and sync main to dev. No assumption of atomic Vercel+Postgres commit. For content-changing releases, plan mismatch window explicitly; JS guard alone does not hide Astro static HTML. If strict no-mismatch availability required, use verified traffic/maintenance control and API guards for both sides, or block release until feasible. Compatible additive release may accept short bounded, disclosed operation unavailability under approved cutover; breaking contracts require separately reviewed maintenance and recovery, no speculative dual runtime. Hold no database lock during build/approval/promotion. No exposure of unfinished draft material through staged URLs.

Runtime: compare schema/digest on content-dependent reads/assignment creation with cached registry state; matching digest/new bank revision invalidates bank reads; mismatched digest pauses incompatible operations and prompts refresh/reconcile, schema incompatibility explicit unavailable. Static reading remains when backend down; no local Quiz grading fallback. Exact compatibility guard must not block valid old Account snapshot submission or receipt replay merely due to new digest; validate authoritative assignment/eligibility separately. For strict server contract checks do not rely on client cache/digest alone; define bounded expected revision checks where needed. Preserve seven-day valid Account snapshot across ordinary bank edits; explicit revoke only reviewed serious issue/retirement policy, no blanket revoke for ordinary publication. Old valid module pass applies to old version only. Guest current-version grading rejects stale/ineligible set atomically, explicit restart. No history regrade. Archive vs revoke affected assignments decision recorded per release.

### Concurrency, rollback and evidence

Transaction-level shared publication advisory lock for consistent content-dependent multi-read operations (assignment creation, Guest grading, applicable assessment/practice/progress reads and writes as needed); exclusive lock for authorized registry/bank mutation. All affected paths including administrative writes must participate; no long transaction across network/build. Use consistent lock order when per-user lock also needed (proposed publication shared before user lock, no reverse path; receipt-first business validation after lock, do not gate replay on current digest); verify deadlock/concurrent publication tests. Single-statement consistent reads may use equivalent snapshot guarantees. No Redis/distributed service.

Rollback: failed DB transaction leaves prior state/revision; failed build no activation; compatible FE rollback only after matching DB verified; after partial cross-system cutover pause affected operations/traffic, reconcile or approved targeted forward correction, do not pretend automatic distributed rollback. Semantic correction uses forward version, not lower version overwrite. Explicit archive with coverage/revoke review. Reviewed forward migration for incompatible schema; never routine restore whole database over user data. Preserve accepted results/history/durable counters/artifacts; actual incident data recovery separate approval.

Record concise release evidence in Git/PR: release ID, source SHA, target project/environment, schema/digest/bank revision before/after, approved change set/dry-run/coverage, checks and DEV acceptance, deployment ID and actual public alias, sync/promotion/verification outcomes, rollback/cutover limitations, approval. No secret/user payload, no release history table. Applicable CI: existing frozen install/check/format/validate/test/build, database replay/pgTAP/security, manifest reproducibility, coverage and representative browser flows. Test idempotent import, stale dry run, conflict/rollback, ancestry, bank-only cache invalidation, concurrent assignment/grading vs publication, old valid assignment and receipt replay, incompatible guard, environment isolation and protected staged deployment verification. No hosted mutation or implementation admission now.

| ID | AGREED |
|---|---|
| CP01 | Classify UI/bank/curriculum/schema releases |
| CP02 | Compatible bank-only publication |
| CP03 | draft/published/archived |
| CP04 | Published ancestry |
| CP05 | Generated manifest, no manual copy |
| CP06 | Deterministic semantic digest |
| CP07 | Bank revision field in registry state |
| CP08 | Read-only registry dry run |
| CP09 | Transactional registry sync |
| CP10 | Expected revision conflict detection |
| CP11 | Validated JSON bank import |
| CP12 | Idempotent import, no implicit delete |
| CP13 | Semantic question version validation |
| CP14 | Assessment coverage before publish |
| CP15 | Coverage on archive/update |
| CP16 | DEV/PROD isolation |
| CP17 | No user data transfer |
| CP18 | Retain automatic Git builds |
| CP19 | Staged production build |
| CP20 | Explicit controlled promotion |
| CP21 | Coordinated FE/DB cutover |
| CP22 | Runtime compatibility guard |
| CP23 | PostgreSQL publication locking |
| CP24 | Preserve valid Account assignments |
| CP25 | Guest stale version restart |
| CP26 | Authorized repository CLI tooling |
| CP27 | Ordinary CI no hosted writes |
| CP28 | Targeted rollback/fix-forward |
| CP29 | Git release evidence |
| CP30 | No standalone publication service |

## INT-08 — WEB-06 Integrated Acceptance & Execution Plan (AGREED)

PO approves WC01–WC26 on 2026-12-13 ICT. ENG-04 DESIGN COMPLETE v1.0. See [WEB-06 Integrated Web Core v1.0](../architecture/integration/web-06-integrated-web-core.md) for full scope, dependencies, ownership, fixture and acceptance plan. 28 checkpoints (23 existing + 5 WEB-06), six already INTEGRATED including WEB-04.4 (reconciled by Mít at 9548391); 22 remaining. Only Stage A WEB-05.1–.4 individually APPROVED under WEB-05 v1.1, sequentially with prior integrated dependencies, scoped PR, architect review/green CI and separate PO merge. Stages B–E remain DRAFT pending explicit bounded admission. No hosted migration or official authoring/release authority.

| Stage | Order |
|---|---|
| A | WEB-05.1 -> .2 -> .3 -> .4 (independent reusable Practice Core/Registry/Workspace/features) |
| B | WEB-06.1 shared content/DB foundation -> .2 shared Data Core v2 |
| C | WEB-04.2 bank -> .3 assessment/assignment -> .5 persistence -> WEB-05.5 practice persistence -> WEB-06.3 progress/publication integration |
| D | WEB-03.2 taxonomy/routes -> WEB-04.6 quiz catalog -> WEB-05.6 practice catalog -> WEB-04.7 quiz integration -> WEB-05.7 practice integration -> WEB-03.6 locale/search -> WEB-06.4 coordinated activation |
| E | WEB-03.7 -> WEB-04.8 -> WEB-05.8 -> WEB-06.5 integrated acceptance |

B–D preparation in local/isolated context, no breaking hosted migration or active runtime cutover before reviewed complete candidate. Independent merge only if dev remains functional; breaking dependency group may use one explicitly scoped integration branch after separate approval of grouping, claim/evidence rules, exact dependencies, migration order and recovery. Reviewed prepared commits are not falsely INTEGRATED; default scheduled protocol stays unchanged until group-specific approval. No dual active runtime. Audit actual consumers before admission. WEB-06.1 owns shared registry/lock primitives, .2 shared data contracts/infra, .3 aggregate/publication orchestration, .4 coordinated cutover, .5 final acceptance; engine checkpoints own feature-specific bank/grading/persistence/UI. Avoid circular dependencies: Learning route/slot preparation precedes actual quiz/practice integration, full standalone acceptance after coordinated cutover. Existing integrated revisions remain immutable.

Technical fixture curriculum target 1 domain/2 modules/4 lessons/40 questions, 4 lesson quizzes/2 chapter quizzes, Step Flow/Range Simulator and three reusable Practice features (N01/F04/F05 representative, not official definitions), locale/version/draft/archive/invalid/>200 edge variants isolated. No fixtures in official routes/search/progress/PROD artifact. Verify actual DEV integrated user journeys and applicable CA-08 five gates: Guest/Account grading and persistence, completion/versioning/retention, practice methods/layouts/artifacts, import/identity/cross-tab/pending/replay, RLS/security, publication compatibility and transactional recovery, responsive/keyboard/theme/VI/EN, Chromium and Safari/WebKit where feasible. No blanket 100% coverage, report limitations. PASS / PASS WITH CONDITIONS only noncritical PO accepted / FAIL, blockers cannot be waived. Exact candidate evidence and architect review plus PO acceptance. No new table/store/services. Web Core acceptance then separately approved N01 authoring, not automatic main release. ABUSE-01 DRAFT design deferred until WEB-06.5 Web Core acceptance by latest PO decision (2026-12-13 ICT); not a Web Core dependency, separate public launch gate. Existing hard payload/count/timeout limits, grants/RLS, ownership, idempotency and security acceptance remain mandatory.

| ID | AGREED |
|---|---|
| WC01 | Web Core First, official content later |
| WC02 | Five implementation stages |
| WC03 | Prioritize WEB-05.1–.4 |
| WC04 | WEB-06.1 Shared Content & Database Foundation |
| WC05 | WEB-06.2 Shared Data Core v2 |
| WC06 | WEB-06.3 Progress & Publication Integration |
| WC07 | WEB-06.4 Coordinated Runtime Cutover |
| WC08 | WEB-06.5 Integrated Acceptance |
| WC09 | WEB-06 spans engine implementation |
| WC10 | No breaking hosted migration before cutover |
| WC11 | Approved integration branch for breaking group |
| WC12 | No legacy runtime after cutover |
| WC13 | 28 total checkpoints |
| WC14 | Isolated 1 domain/2 modules/4 lessons fixture |
| WC15 | Three reusable representative practices |
| WC16 | Critical user journey acceptance |
| WC17 | Risk-based regression |
| WC18 | Responsive/theme/i18n/accessibility |
| WC19 | Guest/Account parity and isolation |
| WC20 | Publication and security acceptance |
| WC21 | Actual DEV acceptance |
| WC22 | PASS / PASS WITH CONDITIONS / FAIL |
| WC23 | ABUSE-01 design after Web Core acceptance (PO amendment 2026-12-13 ICT) |
| WC24 | Separate public launch approval |
| WC25 | Explicit checkpoint admission |
| WC26 | N01 after Web Core acceptance and separate scope |

## Design group status

| Group | Status | Scope |
|---|---|---|
| INT-01 | AGREED | Shared Content Registry & Manifest |
| INT-02 | AGREED | Taxonomy Cutover |
| INT-03 | AGREED | PostgreSQL Schema & ERD; DB01–DB24, 22-table target |
| INT-04 | AGREED | Supabase API/RPC/RLS, API01–30 amended Guest online server grading |
| INT-05 | AGREED | IndexedDB Schema & Data Core; IDB01–30, 15-store Dexie v2, compact import |
| INT-06 | AGREED | Progress & Completion Integration; PG01–28 |
| INT-07 | AGREED | Content Publication Pipeline; CP01–30 |
| INT-08 | AGREED | WEB-06 integrated acceptance and execution dependency plan; WC01–26 |

DESIGN COMPLETE. WEB-05.1–.4 only newly APPROVED under immutable WEB-05 v1.1; all other future checkpoints DRAFT. No official authoring, database mutation, main release or changes to previously approved execution revisions. Next Web Core implementation. Separate ABUSE-01 DRAFT: discuss after WEB-06.5 acceptance, before public launch review; not an executable checkpoint or prerequisite of Web Core. No other scope or execution authorization changes.

## PO operational amendment — standing dev merge delegation (2026-12-13 ICT)
Development Workflow v1.8 and scheduled execution protocol v1.1 govern merge authority: Mít may self-merge scoped dev PRs for explicitly APPROVED WEB-03/04/05/06 checkpoints after applicable mandatory exact-candidate CI and checks green, developer self-review and repository protections satisfied, no unresolved blocking defects or scope drift. Verify integration and proceed to next eligible task; detailed independent review consolidated after Web Core implementation, before final WEB-06.5 acceptance. Supersedes separate PO merge/per-PR architect review language for delegated scope only. No change to architecture, immutable approved task revisions, task admission, migration/cutover authorization, final acceptance, or main/PROD authority. B–E DRAFT; ABUSE-01 after Web Core.

## Approved audit decision references (on demand)

Current integrated runtime, approved INT contracts, applicable later amendments, and current task scope govern new work. The original approved audit constraints remain traceable at their exact approval commits below. Consult only the relevant rule IDs when assessing a dependent contract, regression or historical acceptance; do not load all audit reports by default or treat their historical DRAFT/APPROVED checkpoint states as current admission. The [execution queue](../workflows/development/implementation-status.md) and [review findings](../qa/review-findings.md) retain actual status, dispositions and evidence.

- [AUD-01](https://github.com/dnk22/tester-roadmap/blob/17be5f721a8d60951d8f0d1c51c3c9d2ca487bfe/engineering/audits/aud-01-shared-content-database-foundation.md) — SF01–SF12: registry/schema foundation and lock.
- [AUD-02](https://github.com/dnk22/tester-roadmap/blob/79ac05019945b8cb3c413e55d29cb3a6a73d598c/engineering/audits/aud-02-data-core-v2-indexeddb.md) — DC01–DC17: Data Core / IndexedDB.
- [AUD-03](https://github.com/dnk22/tester-roadmap/blob/41defe73acf71e23d073d7d5584fdcd4b89cd212/engineering/audits/aud-03-quiz-practice-data-integration.md) — QP01–QP15: Quiz/Practice integration.
- [AUD-04](https://github.com/dnk22/tester-roadmap/blob/d3da1c234461ba15f5307a9c7b0431dface73426/engineering/audits/aud-04-progress-publication-integration.md) — PP01–PP18: progress/publication.
- [AUD-05](https://github.com/dnk22/tester-roadmap/blob/3a01eddb465d15b5c8c68bde22d02eef76350653/engineering/audits/aud-05-taxonomy-cutover-consumer-dependencies.md) — TC01–TC17: taxonomy and consumers.
- [AUD-06](https://github.com/dnk22/tester-roadmap/blob/0f9551783cd574d7a6cd1de7e46746ca7e3e0b81/engineering/audits/aud-06-integration-branch-execution-strategy.md) — IG01–IG17: historical integration/operational plan.
- [AUD-07](https://github.com/dnk22/tester-roadmap/blob/97c7a1cca91bf5dbf62fb83d6ec4c92b18c45539/engineering/audits/aud-07-integrated-acceptance.md) — AC01–AC17: historical acceptance and evidence.
