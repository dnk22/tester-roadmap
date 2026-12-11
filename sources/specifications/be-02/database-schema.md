# BE-02 Physical PostgreSQL Schema — v1.2

Approved contract, 2026-12-11. Normative for BE-02.2–.9. Mít implements SQL migrations, not redesign. All tables below are non-exposed. Expose only api views/RPC. See database-security.md for grants, trigger and transaction rules.

## Common conventions
snake_case; TEXT + CHECK rather than enum; UUID owner/attempt/artifact/operation IDs; TEXT stable content IDs/revisions 1–128 characters (trimmed, nonblank); INTEGER nonnegative counters with overflow rejection; TIMESTAMPTZ (UTC serialization), DATE UTC bucket; JSONB validated structured payloads. All fields NOT NULL unless marked "?"; "-" means no default (caller/business function supplies value); timestamps default now() only where listed. UUID IDs generated before mutation, no generated retry ID. All user_id fields FK auth.users(id) ON DELETE CASCADE. Named PK/FK/CHECK constraints; no FK to future CMS. Owner immutable. updated_at assigned by operation, not trusted from client. Historical imported timestamps validated. All JSON byte limits UTF-8 serialized payload, server verifies actual incoming payload and JSON representation consistently; no file/base64 attachments. All status/type checks case-sensitive.

## Table definitions
Notation column | type | default; '?' nullable. Keys/indexes specified separately.

### platform.lesson_progress
| Column | Type | Default |
|---|---|---|
| user_id | UUID | - |
| lesson_id | TEXT | - |
| status | TEXT | 'IN_PROGRESS' |
| started_at | TIMESTAMPTZ | now() |
| completed_at | TIMESTAMPTZ? | NULL |
| last_accessed_at | TIMESTAMPTZ | now() |
| updated_at | TIMESTAMPTZ | now() |

PK(user_id,lesson_id). CHECK status IN ('IN_PROGRESS','COMPLETED'); completed_at IS NOT NULL iff COMPLETED; last_accessed_at >= started_at; completed_at >= started_at when present; updated_at >= started_at. Index(user_id,status), (user_id,last_accessed_at DESC,lesson_id). Absence=NOT_STARTED. First completion immutable; no downgrade. Open/submit do not manufacture a later access event when no actual open; passing direct lesson submit may initialize missing row.

### platform.question_progress
| Column | Type | Default |
|---|---|---|
| user_id | UUID | - |
| question_id | TEXT | - |
| last_question_version | TEXT | - |
| last_result | TEXT | - |
| attempt_count | INTEGER | - |
| correct_count | INTEGER | - |
| incorrect_count | INTEGER | - |
| first_answered_at | TIMESTAMPTZ | now() |
| last_answered_at | TIMESTAMPTZ | now() |
| updated_at | TIMESTAMPTZ | now() |

PK(user_id,question_id). CHECK last_result IN ('CORRECT','INCORRECT'); attempt_count>0; correct_count>=0; incorrect_count>=0; attempt_count=correct_count+incorrect_count (avoid intermediate overflow); latest result has corresponding count>0; last_answered_at>=first_answered_at; updated_at>=last_answered_at. Index(user_id,last_result). No inconsistent counter defaults. Absence=UNANSWERED. Revision mismatch separate needs-review, no fourth status.

### platform.quiz_attempts
| Column | Type | Default |
|---|---|---|
| id | UUID | - |
| user_id | UUID | - |
| scope_type | TEXT | - |
| scope_id | TEXT | - |
| quiz_mode | TEXT | - |
| assessment_version | TEXT | - |
| total_questions | INTEGER | - |
| correct_answers | INTEGER | - |
| incorrect_answers | INTEGER | - |
| started_at | TIMESTAMPTZ | - |
| submitted_at | TIMESTAMPTZ | now() |

PK(id). Scope LESSON/PHASE/LEVEL/GLOBAL; GLOBAL scope_id='global'; modes ALL/RANDOM/INCORRECT/UNANSWERED/BOOKMARKED. Distinguish completion-eligible Lesson Quiz from standalone Review by defining LESSON+ALL as full lesson assessment; standalone scoped review in BE-02 demo uses PHASE; later Review Engine may add explicit assessment purpose if lesson-scoped standalone review required (approval before extension). CHECK LESSON implies ALL; total_questions 1..200; correct/incorrect>=0 and sum=total; submitted_at>=started_at. Index(user_id,submitted_at DESC,id DESC), (user_id,scope_type,scope_id,submitted_at DESC,id DESC). Exact assessment question set validated in transaction. UUID collision with another owner never reveals other data; conflict. Score derived, no column. No partial credit. Mode/scope pairs not implemented by demo reject safely, not invented official curricula.

### platform.quiz_attempt_answers
| Column | Type | Default |
|---|---|---|
| attempt_id | UUID | - |
| question_id | TEXT | - |
| question_version | TEXT | - |
| selected_answer_ids | JSONB | - |
| is_correct | BOOLEAN | - |

PK(attempt_id,question_id); FK attempt_id -> platform.quiz_attempts(id) ON DELETE CASCADE. No user_id. CHECK jsonb_typeof(selected_answer_ids)='array' and nonempty; validate distinct nonblank string IDs, correct set, option existence/cardinality in RPC. PK supports parent lookup. Answer count and aggregate correctness checked in submit transaction.

### platform.practice_progress
| Column | Type | Default |
|---|---|---|
| user_id | UUID | - |
| practice_id | TEXT | - |
| completion_status | TEXT | 'IN_PROGRESS' |
| latest_assessment_result | TEXT | 'NOT_ASSESSED' |
| attempt_count | INTEGER | 0 |
| passed_count | INTEGER | 0 |
| failed_count | INTEGER | 0 |
| started_at | TIMESTAMPTZ | now() |
| completed_at | TIMESTAMPTZ? | NULL |
| last_attempted_at | TIMESTAMPTZ? | NULL |
| updated_at | TIMESTAMPTZ | now() |

PK(user_id,practice_id). Completion IN_PROGRESS/COMPLETED; assessment PASSED/FAILED/SELF_ASSESSED/NOT_ASSESSED. completed_at iff COMPLETED; all counts>=0, passed+failed<=attempt; last_attempted_at null iff attempt_count=0; timestamps >=started_at when present; updated_at>=started_at and latest recorded timestamps. Zero attempts implies NOT_ASSESSED. Index(user_id,completion_status). Completion monotonic; latest assessment independent.

### platform.practice_attempts
| Column | Type | Default |
|---|---|---|
| id | UUID | - |
| user_id | UUID | - |
| practice_id | TEXT | - |
| practice_version | TEXT | - |
| completion_status | TEXT | - |
| assessment_result | TEXT | - |
| score | NUMERIC(5,2)? | NULL |
| result_summary | JSONB | '{}'::jsonb |
| started_at | TIMESTAMPTZ | - |
| submitted_at | TIMESTAMPTZ | now() |

PK(id); same completion/assessment sets; score null or finite 0..100, validate before rounding; JSON object <=64 KiB; submitted_at>=started_at. Index(user_id,submitted_at DESC,id DESC), (user_id,practice_id,submitted_at DESC,id DESC). Grader returns outcome per validated engine; no arbitrary client PASSED; self-assessment explicitly labeled.

### platform.practice_artifacts
| Column | Type | Default |
|---|---|---|
| id | UUID | - |
| user_id | UUID | - |
| practice_id | TEXT | - |
| artifact_type | TEXT | - |
| title | TEXT | - |
| content | JSONB | - |
| schema_version | INTEGER | 1 |
| created_at | TIMESTAMPTZ | now() |
| updated_at | TIMESTAMPTZ | now() |

PK(id); type TEST_CASE/BUG_REPORT/NOTE; title trimmed 1..200 chars; JSON object <=256 KiB, version>0; updated_at>=created_at. Index(user_id,practice_id), (user_id,updated_at DESC,id DESC). No FK to attempts, no automatic artifact pruning. No change owner; practice/type immutable on update; explicit delete only.

### platform.bookmarks
| Column | Type | Default |
|---|---|---|
| user_id | UUID | - |
| target_type | TEXT | - |
| target_id | TEXT | - |
| created_at | TIMESTAMPTZ | now() |

PK(user_id,target_type,target_id); type LESSON/QUESTION/PRACTICE. Index(user_id,created_at DESC,target_type DESC,target_id DESC) for cursor. PK prefix covers user/type, no duplicate index. Desired state insert/delete; retain existing created_at on repeated add. Archive does not delete bookmarks.

### platform.activity_daily
| Column | Type | Default |
|---|---|---|
| user_id | UUID | - |
| activity_date | DATE | - |
| lessons_completed | INTEGER | 0 |
| quiz_submissions | INTEGER | 0 |
| questions_answered | INTEGER | 0 |
| practice_submissions | INTEGER | 0 |

PK(user_id,activity_date); counts>=0; UTC day of server accepted submission/completion, validated historical UTC dates for import. Count first lesson completion once, quiz/practice accepted attempts once, questions submitted. Demo activity must not be represented as official progress: activity chart may explicitly label all activity including demo; official summary excludes demo/retired/draft numerator and denominator. No separate event log; recent activity reconstructed from retained sources, not audit log. Preserve aggregate despite retention.

### private.operation_receipts
| Column | Type | Default |
|---|---|---|
| user_id | UUID | - |
| operation_id | UUID | - |
| operation_type | TEXT | - |
| payload_hash | TEXT | - |
| result_reference | UUID? | NULL |
| processed_at | TIMESTAMPTZ | now() |

PK(user_id,operation_id); operation type OPEN_LESSON/SUBMIT_QUIZ/OPEN_PRACTICE/SUBMIT_PRACTICE/SET_BOOKMARK/SAVE_ARTIFACT/DELETE_ARTIFACT; hash lowercase 64 hex SHA-256; no FK to pruned attempts. Compact receipts retained for account lifetime. Return ALREADY_PROCESSED with receipt metadata if original response unavailable; never invent original state or reapply. No stored full payload/result. Import uses user_import_state instead.

### private.user_import_state
| Column | Type | Default |
|---|---|---|
| user_id | UUID | - |
| status | TEXT | 'ELIGIBLE' |
| eligible_until | TIMESTAMPTZ | - |
| processed_at | TIMESTAMPTZ? | NULL |
| import_id | UUID? | NULL |
| registration_proof_hash | TEXT | - |

PK(user_id); status ELIGIBLE/IMPORTED/FAILED/EXPIRED; hash lowercase 64 hex captured once on auth insert; ELIGIBLE => processed_at and import_id null; IMPORTED/FAILED => both nonnull; EXPIRED => processed_at nonnull, import_id nullable. Eligibility 10 minutes, first accepted normal business mutation closes eligibility; terminal state not reopened. No retrofit old accounts. Replay terminal import ID with matching proof returns terminal status only, not another write. See security contract for transport ambiguity.

### private.retention_policies
| Column | Type | Default |
|---|---|---|
| policy_key | TEXT | 'DEFAULT' |
| quiz_history_limit | INTEGER | 100 |
| practice_history_limit | INTEGER | 50 |
| recent_activity_limit | INTEGER | 100 |
| updated_at | TIMESTAMPTZ | now() |

PK(policy_key); CHECK policy_key='DEFAULT' and all limits>0; seed exactly one row. Missing policy fails safely. Admin-only configuration, not entitlement/billing. Prune oldest timestamp+ID per user after submit/import. No cron required. Recent activity display bounded by min(config,100). Guest constants same baseline, no account policy fetch for Guest.

## Demo registry (runtime supporting objects, not official content schema)
12 tables above are User Data/internal policy baseline. Minimal private.demo_content_registry supporting table is proposed physical fixture implementation: content_type TEXT, content_id TEXT, content_version TEXT, definition JSONB, PK(content_type,content_id,content_version); content_type LESSON/QUESTION/ASSESSMENT/PRACTICE, same ID/version bounds, JSON object validated at build/seed, writer SELECT only, no API exposure. Definition includes status demo, phase/lesson associations and question options/correct IDs/assessment exact scope set or practice engine config. Reuse existing demo IDs; fixture version "1"; single generated source validated against FE. No official publication/version retention pipeline. Supporting fixture schema may be refined only with architect approval if implementation cannot use this form. No CMS tables. No practice sandbox schema yet.

## Cross-table invariants
Use transactions, not cross-table CHECKs. Owner FKs cascade on account deletion. Verify all IDs against registry before new writes; retain existing historical IDs after retirement. Import validates entire snapshot, aggregates vs retained subset, does not invent attempts from legacy events. Bounded JSON/text/counter checks in RPC in addition to DB constraints. Indexes listed above only; explain any extra index before adding. Test physical schema via catalog introspection and pgTAP. No change to type/nullability/default/key/constraint without approval.
