# ENG-04 — Integration & Data Contracts v0.3

Date: 2026-12-12. PO approves INT-01, INT-02 (INT01-A–J, INT02-A–H) and INT-03 (DB01–DB24, 2026-12-13 ICT). PO additionally approves INT-04 API01–API30 as amended for Guest online server grading. Partial design agreement; INT-05–08 pending. No new implementation admission, hosted DB change or release authority. Preserve WEB-03 v1.1, WEB-04 v1.2 immutable .1/.4 execution scopes (v1.3 target design), and WEB-05 v1.0 approved scope/revisions, existing execution claims and BE-02 integrated baseline. Physical contracts below remain open until explicitly approved. CA-02.1/02.2/02.3, CA-03–08 and Web Core First bind this design.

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

Scope GLOBAL/DOMAIN/MODULE/LESSON; GLOBAL id global; designated purpose matching scope and RANDOM, positive assessment version; custom version null. Assignment authoritative Account owner-bound ordered snapshot contains question ID/version, lesson ID, type, canonical presentation/options/correct answer IDs, explanation, applicable translation and references; bounded 1..200 unique questions. No raw authoritative snapshot in Account presentation DTO; Guest can access eligible published presentation only; grade-only server RPC returns answers/explanations after valid grading request (INT-04 amendment). Server expiry created+7 days; revoked/expired unavailable, no silent resampling. State derived, no separate status. Accepted submit transaction grades snapshot, stores history, counters, pass and receipt, then removes used assignment. Expired/revoked cleanup bounded on relevant operations or controlled maintenance; no dedicated cron service required. Same attemptId never recreated after expiry/revoke/consumption; durable create receipt prevents reuse. Receipt replay must precede current version/expiry check for submit. Exact create replay response and bounded cleanup/size/import policy INT-04/05. Module pass independent of retained attempts, no FK to attempt_id, first pass per version durable, old version evidence retained, later fail no downgrade. Current module completion derived from nonempty published lesson set all completed AND current applicable module pass; no module_progress/domain_progress.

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

## INT-04 — Supabase API, RPC & RLS Security (AGREED)

PO approves API01–API30 with amendment 2026-12-13 ICT: Guest and Account BOTH grade quizzes on server; Guest grade-only RPC makes no User Data writes, retains local assignment/progress/history in IndexedDB, internet required for grading. No pre-submit correct answers/explanations in public question provider. WEB-04 v1.3 supersedes local Guest production grading in earlier design, not integrated .1 or active .4 immutable v1.2 execution. INT-03 22-table target unchanged. Future system-wide anti-spam/abuse design phase ABUSE-01 recorded separately DRAFT; no additional infrastructure or implementation now.

### Transport and authorization

Reuse BE-02 Supabase SDK .schema("api"), explicit snake_case p_ args and camelCase JSONB DTOs, security-invoker read views, allowlisted RPCs, existing Data Core identity/QueryClient/cache/pending/error contracts. No separate backend, Edge Function requirement, generic CRUD, new API gateway or DI framework. api only exposed; platform/private not directly exposed. Guest = anon (no anonymous Auth account), Account = authenticated current UID; admin content management via authorized tooling only, not arbitrary access to all user data. No browser secret/service_role. No role-based privilege from user_metadata.

Public content RPCs:
| API | Input | Output |
|---|---|---|
| get_content_registry_state | none | schemaVersion, contentDigest; no internal credentials/provenance required |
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

## Remaining design groups

| Group | Status | Scope |
|---|---|---|
| INT-01 | AGREED | Shared Content Registry & Manifest |
| INT-02 | AGREED | Taxonomy Cutover |
| INT-03 | AGREED | PostgreSQL Schema & ERD; DB01–DB24, 22-table target |
| INT-04 | AGREED | Supabase API/RPC/RLS, API01–30 amended Guest online server grading |
| INT-05 | PENDING | IndexedDB Schema & Data Core |
| INT-06 | PENDING | Progress & Completion Integration |
| INT-07 | PENDING | Content Publication Pipeline |
| INT-08 | PENDING | WEB-06 integrated acceptance and execution dependency plan |

Design only. No new checkpoint APPROVED, no official authoring, database mutation, main release or changes to previously approved execution revisions. Next INT-05. Separate follow-up ABUSE-01 DRAFT: system-wide abuse/spam design after ENG-04 discussion, before public launch review; not an executable checkpoint.
