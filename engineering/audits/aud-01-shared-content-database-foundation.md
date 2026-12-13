# AUD-01 — Shared Content Registry & Database Foundation

Date: 2026-12-13 ICT. Reviewed immutable dev 7f6bb9ce61e19fc8ea3a3e4bfa0253e10c478ce0; Stage A and WEB-05.4-FIX integrated. F03/F04 closed; F01/F02/F05 deferred unchanged. Audit PASS for additive foundation approach, PO approved SF01–SF12 and WEB-06.1 bounded execution on 2026-12-13 ICT; remaining WEB-06.2 and Stages C–E DRAFT. No application code, hosted mutation, deployment or release. Read-only DEV catalog/ledger inspection; no local migration replay, full grant/RLS audit or benchmark performed.

## Evidence and existing foundation

- website/src/features/content/contentSchemas.ts and validateContent.ts: schema + canonical VI/EN maps, all statuses, relationship/locale validation. contentRegistry.ts exposes published learner lookup, not a complete manifest source. Derive both from same validated canonical input, not second editable registry. Reuse validateContent canonical maps directly.
- website/src/features/practice/core/validatePractices.ts after PR #19 returns normalized config; representativePracticeEngines.ts code-owned exact key/version/config validators, no UI load. Use all validated definitions, not published-only lookup. Existing F04 closed.
- website/src/features/quiz/core/quizSchemas.ts already has designatedAssessmentSchema (LESSON_QUIZ lessonId or MODULE_QUIZ moduleId, version, optional count 1..200), LESSON_DEFAULT_COUNT 5, MODULE_DEFAULT_COUNT 10 and MAX_QUIZ_QUESTIONS 200. Reuse this, not duplicate assessment model. New source-list validation ensures unique scope, parent existence, published lesson/module coverage of definitions, nonempty published modules and effective count <=200. Question pool/byte constructibility remains WEB-04.2/.3 and WEB-06.3.
- website/src/content.config.ts, utils/contentSchemas.ts, utils/siteContent.ts, config/curriculum.ts still active legacy Level/Phase, docs/questions/practices collections and demo. Do not migrate or convert legacy content to new canonical source in .1. No official authoring.
- Supabase DEV read-only catalog: 13 app base tables (9 platform + 4 private), all RLS enabled, postgres-owned. Migration ledger 11 entries (20261211171658 be02_data_foundation through 20261212001839 be02_private_auth_existence), no new migrations. Do not edit applied migrations. Repo supabase/config.toml exposes api only; hosted actual exposure previously verified BE-02, not rechecked this audit.
- Existing private.demo_content_registry referenced directly in nine function bodies: open_lesson_impl, submit_quiz_impl, open_practice_impl, submit_practice_impl, save_artifact_impl, set_bookmark_impl, import_registered, get_bootstrap_impl, get_progress_summary_impl. Indirect callers must be audited in AUD-02–05. Do not drop until WEB-06.4. Existing user locks use bigint hashtextextended('testerlab:user:' || uid,0) in 20261211172342_be02_open_lesson.sql and 20261211173156_be02_submit_quiz.sql; practice/import also lock through helpers.
- Database CI supabase/ci/run-database-ci.sh: pinned CLI 3.6.0, disposable PG17, immutable migration checksum, ledger comparison, security fingerprint before/after, >=96 pgTAP assertions and Advisors. Reuse and extend, never change old checksum to hide drift. .github/workflows/database-ci.yml runs website/scripts/verify-demo-registry.mjs against current legacy source and original seed migration. This gate and script must be retired/replaced in coordinated cutover; maintain immutable SQL and baseline assertions now. See F07.
- Existing positive integer schemas accept values exceeding PG int4 max (F06); narrow semantic versions before manifest boundary and ensure parity in quiz/practice/domain relevant schemas. No need new general validator framework.
- Current F04 comparison uses JSON.stringify object key order; valid normalized config is retained. Manifest canonical serialization must recursively sort object keys, independent of insertion order; preserve semantic array order, sort entity rows and set-like related lesson IDs. No F04 reopen. Explicit test in WEB-06.1.

## WEB-06.1 bounded specification v1.0 (APPROVED)

### A. Canonical preparation and manifest

Pure TypeScript module under website/src/features/content/manifest (or equivalent minimal existing structure) + repository CLI under website/scripts/content. Shared validated canonical source bundle from explicit inputs (ContentSource[], designated assessment sources, PracticeSource[], approved engine allowlist); do not scan/parse legacy collections, invent new curriculum loader or YAML parser, or populate official files. Use isolated fixture inputs/test runner for this checkpoint, no automatic production content load yet. Define a clean adapter boundary; actual canonical Astro loader and build integration when active curriculum is switched in WEB-03.2/.6 and WEB-06.4. If standard build invokes pure validation, it must not generate a misleading active empty registry or include fixture payload in dist. Explicit manifest CLI consumes input bundle, writes generated artifact outside public/dist/tracked canonical source (e.g. ignored website/test-results/content-manifest for fixtures); sourceRevision exact Git SHA input/provenance, fail missing/invalid provenance for release candidate rather than invent. No DB connection or privileged credentials required, no sync/apply in .1.

Manifest schemaVersion initial 1 (distinct from BE-02 import schema version), sourceRevision, contentDigest lowercase 64 hex SHA256 of canonical serialized semantic payload including schemaVersion; exclude digest itself, provenance, timestamps, titles/slugs/order/locale/presentation/bodies, references/media, Question Bank/answers, user data, code/secrets. Arrays:
- domains [{id,status}];
- modules [{id,domainId,status}];
- lessons [{id,moduleId,version,status}];
- assessments [{purpose,lessonId OR moduleId,questionCount,version}] map existing count/defaults 5/10 explicitly; fixed rules by schema/contract, no configurable extra fields or DB-generated ID in digest;
- practices [{id,moduleId,lessonIds,componentKey,engineVersion,version,assessmentMethod,config,status}], normalized grading/config subset. Existing supported configs contain only required model data; no arbitrary extra presentation fields. No separate domainId on practice, type derives engine contract, no duplicate practice relation array in DB table.
Sort entity arrays by stable ID, assessments by purpose then scope ID, lessonIds as set sorted; recursively sort JSON object keys by deterministic code-unit order, preserve meaningful nested config array order, JSON finite values only. Use Node crypto and UTF-8, no new dependency. Explicit manifest schema validation and canonical serialization reusable for future dry-run. Distinguish semantic changes (status/version/membership/count/config/parent) from cosmetic/code/provenance changes. Tests reordered sources/object keys, locale/title/body/order/slug/provenance no change, significant config array order changes digest, normalized defaults/trim, draft/archive included, no leak fields, invalid relationships/duplicate IDs/assessment scopes/oversized count/empty published module/invalid semantic int; exact known hash vector. Publication completeness of Question Bank not asserted before actual bank exists.

### B. Additive PostgreSQL migration preparation

Create forward migration(s) using existing CLI workflow, local disposable stack only. Seven tables owned by this checkpoint:
1. platform.content_domains(id,status)
2. platform.content_modules(id,domain_id FK,status)
3. platform.content_lessons(id,module_id FK,version int,status)
4. platform.assessment_definitions(id bigint generated identity PK, purpose, lesson_id nullable FK XOR module_id nullable FK, question_count int 1..200, version int; unique scope via partial unique indexes)
5. platform.content_practices(id,module_id FK,component_key,engine_version int,version int,assessment_method,config jsonb,status)
6. platform.content_practice_lessons(practice_id,lesson_id composite PK, FKs)
7. private.content_registry_state(registry_key text PK DEFAULT singleton CHECK singleton, schema_version int, content_digest 64 hex, source_revision Git provenance, synced_at timestamptz, question_bank_revision bigint default 0 >=0)

Follow INT-03/07 exact column semantics. ID checks match lowercase kebab ASCII and <=128, positive int4 versions. Restrictive parent FK, explicit status/method/purpose checks, JSON object config with reviewed bound if required (no arbitrary limit change), indexes on parent/status and reverse practice lesson lookup. Same-module junction invariant and published ancestry validate complete final state in future publication transaction; provide minimal reusable private validation helper if needed for .3, do not enforce transient intermediate ordering via row triggers or add redundant parent fields. Test valid/invalid final-state validation on disposable fixtures, no direct client DML. No active state row with fake digest; empty until authorized activation. RLS all seven, revoke default PUBLIC/anon/authenticated grants including functions and sequences, no client access to registry/state and no exposed new endpoint. Restrict existing writer access to needed internal read scope when downstream task admits it; no blanket grants. No new roles unless separately required by approved later public grader/publication roles. Retain private demo registry and existing 12 user tables/RPCs unchanged. Intermediate replay count 20 application tables (13+7); later 3 tables question_bank (WEB-04.2), quiz_assignments and module_quiz_passes (WEB-04.3) and remove demo registry at cutover -> final 22. Intermediate unpopulated schema is preparation, not dual active runtime. No migration apply to hosted DEV or PROD.

### C. Publication lock primitive

Provide minimal private transaction shared/exclusive helper(s) with one reserved two-int advisory key (separate key space from existing bigint UID locks); document exact chosen constant, shared before UID lock, no reverse order, no long transactions across network or deployment, no session locks or Redis. Use schema-qualified pg_catalog, empty search_path, no exposed API or public EXECUTE. Current legacy paths unchanged; actual lock participation in new content-dependent RPCs, publication write path and final concurrency test in WEB-04.3/WEB-05.5/WEB-06.3, verify at cutover. Test two independent disposable sessions: shared/shared coexist; exclusive conflicts with shared; exclusive/exclusive serialize; lock releases on rollback/commit; UID lock namespace distinct. Do not claim real concurrent coverage from a one-session test. No publication state RPC or activation in .1 (WEB-06.3).

### D. Execution and evidence

Approved independent scoped PR feat/web-06.1-shared-content-foundation -> dev under standing delegation. This additive migration is safe to merge as source if existing runtime still functions and local DB CI replay verifies unchanged BE-02 behaviors; normal Git/CI only, no hosted apply. If cannot satisfy this boundary, stop and propose separately approved integration group, not disable baseline tests. No other B–D checkpoint approval implied. Validate frozen install/check/format/validate:content/test/build, standard Chromium legacy smoke, no fixture leakage, migration ledger replay (11 original + new forward migration files), >=96 original pgTAP plus target table/constraint/ACL and new lock tests, Advisors, no secrets or linked hosted context. Extend existing Database CI paths if needed for new manifest/assessment/registry test dependencies without new infra. Capture exact PR/candidate/merge SHA and pre/post CI, schema inventory and limitations, register finding closure F06 only when relevant boundary tests pass. No user data cleanup, no seed of actual target registry, no new bank API, runtime guard, publication apply, Dexie or progress work. Next WEB-06.2 audit separately; actual migration ordering and activation authorization in WEB-06.4.

## Findings handoff

F06 — semantic int4 boundary mismatch: fix in WEB-06.1 before manifest, reuse bounded semantic version schema as appropriate; test 1, 2147483647, 2147483648, 0/fraction. Do not unnecessarily cap unrelated UI order/duration or change legacy string version runtime. F07 — legacy CI seed verifier coupling: deferred to WEB-06.4, preserve old migration bytes, replace obsolete active source dependency with immutable replay validation and target manifest/registry gate; audit all CI paths and old pgTAP assumptions with equivalent target security/business assertions, do not silently drop coverage. F08 — publication locking integration: .1 primitive, later full integration in WEB-06.3 and verify .4/.5, no new system service. See engineering/review-findings.md for durable evidence.

## PO decisions SF01–SF12 (AGREED)

| ID | Decision |
|---|---|
| SF01 | Reuse Content Foundation |
| SF02 | Reuse designatedAssessmentSchema |
| SF03 | Generate manifest from validated canonical inputs |
| SF04 | Canonical serialization and SHA-256 |
| SF05 | Seven registry tables |
| SF06 | Additive forward migration |
| SF07 | Preserve active legacy runtime until cutover |
| SF08 | No hosted DEV apply |
| SF09 | Shared/exclusive publication lock primitive |
| SF10 | Resolve F06 in WEB-06.1 |
| SF11 | F07 deferred to .4; F08 primitive now and integration later |
| SF12 | Independent scoped PR and standing dev self-merge delegation |

Approval applies only to WEB-06.1, after integrated dependencies and F03/F04 closure. No hosted mutation, official authoring or release. Remaining checkpoints require separate approval.
