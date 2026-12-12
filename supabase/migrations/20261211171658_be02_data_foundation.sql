-- BE-02 v1.2: private data and explicit, least-privilege API.
create schema platform;
create schema private;
create schema api;
revoke all on schema platform, private, api from public, anon, authenticated;
alter default privileges revoke execute on functions from public, anon, authenticated;
create role testerlab_writer nologin noinherit nobypassrls nosuperuser nocreatedb nocreaterole noreplication;
create role testerlab_registration_writer nologin noinherit nobypassrls nosuperuser nocreatedb nocreaterole noreplication;
grant usage on schema platform, private to testerlab_writer;
grant usage on schema private to testerlab_registration_writer;
grant usage on schema api to authenticated;

create table platform.lesson_progress (
  user_id uuid not null,
  lesson_id text not null,
  status text not null default 'IN_PROGRESS',
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  last_accessed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lesson_progress_pk primary key (user_id, lesson_id),
  constraint lesson_progress_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint lesson_progress_id_check check (lesson_id = pg_catalog.btrim(lesson_id) and pg_catalog.char_length(lesson_id) between 1 and 128),
  constraint lesson_progress_status_check check (status in ('IN_PROGRESS', 'COMPLETED')),
  constraint lesson_progress_completion_check check ((completed_at is not null) = (status = 'COMPLETED')),
  constraint lesson_progress_timeline_check check (last_accessed_at >= started_at and completed_at >= started_at and updated_at >= started_at)
);
alter table platform.lesson_progress enable row level security;
revoke all on table platform.lesson_progress from public, anon, authenticated;
create index lesson_progress_status_idx on platform.lesson_progress (user_id, status);
create index lesson_progress_access_idx on platform.lesson_progress (user_id, last_accessed_at desc, lesson_id);

create table platform.question_progress (
  user_id uuid not null,
  question_id text not null,
  last_question_version text not null,
  last_result text not null,
  attempt_count integer not null,
  correct_count integer not null,
  incorrect_count integer not null,
  first_answered_at timestamptz not null default now(),
  last_answered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint question_progress_pk primary key (user_id, question_id),
  constraint question_progress_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint question_progress_identifiers_check check (question_id = pg_catalog.btrim(question_id) and pg_catalog.char_length(question_id) between 1 and 128 and last_question_version = pg_catalog.btrim(last_question_version) and pg_catalog.char_length(last_question_version) between 1 and 128),
  constraint question_progress_result_check check (last_result in ('CORRECT', 'INCORRECT')),
  constraint question_progress_counts_check check (attempt_count > 0 and correct_count >= 0 and incorrect_count >= 0 and attempt_count = correct_count::bigint + incorrect_count and case last_result when 'CORRECT' then correct_count > 0 else incorrect_count > 0 end),
  constraint question_progress_timeline_check check (last_answered_at >= first_answered_at and updated_at >= last_answered_at)
);
alter table platform.question_progress enable row level security;
revoke all on table platform.question_progress from public, anon, authenticated;
create index question_progress_result_idx on platform.question_progress (user_id, last_result);

create table platform.quiz_attempts (
  id uuid not null,
  user_id uuid not null,
  scope_type text not null,
  scope_id text not null,
  quiz_mode text not null,
  assessment_version text not null,
  total_questions integer not null,
  correct_answers integer not null,
  incorrect_answers integer not null,
  started_at timestamptz not null,
  submitted_at timestamptz not null default now(),
  constraint quiz_attempts_pk primary key (id),
  constraint quiz_attempts_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint quiz_attempts_identifiers_check check (scope_id = pg_catalog.btrim(scope_id) and pg_catalog.char_length(scope_id) between 1 and 128 and assessment_version = pg_catalog.btrim(assessment_version) and pg_catalog.char_length(assessment_version) between 1 and 128),
  constraint quiz_attempts_scope_check check (scope_type in ('LESSON', 'PHASE', 'LEVEL', 'GLOBAL') and (scope_type <> 'GLOBAL' or scope_id = 'global')),
  constraint quiz_attempts_mode_check check (quiz_mode in ('ALL', 'RANDOM', 'INCORRECT', 'UNANSWERED', 'BOOKMARKED') and (scope_type <> 'LESSON' or quiz_mode = 'ALL')),
  constraint quiz_attempts_counts_check check (total_questions between 1 and 200 and correct_answers >= 0 and incorrect_answers >= 0 and total_questions = correct_answers::bigint + incorrect_answers),
  constraint quiz_attempts_timeline_check check (submitted_at >= started_at)
);
alter table platform.quiz_attempts enable row level security;
revoke all on table platform.quiz_attempts from public, anon, authenticated;
create index quiz_attempts_time_idx on platform.quiz_attempts (user_id, submitted_at desc, id desc);
create index quiz_attempts_scope_idx on platform.quiz_attempts (user_id, scope_type, scope_id, submitted_at desc, id desc);

create table platform.quiz_attempt_answers (
  attempt_id uuid not null,
  question_id text not null,
  question_version text not null,
  selected_answer_ids jsonb not null,
  is_correct boolean not null,
  constraint quiz_attempt_answers_pk primary key (attempt_id, question_id),
  constraint quiz_attempt_answers_attempt_fk foreign key (attempt_id) references platform.quiz_attempts (id) on delete cascade,
  constraint quiz_attempt_answers_identifiers_check check (question_id = pg_catalog.btrim(question_id) and pg_catalog.char_length(question_id) between 1 and 128 and question_version = pg_catalog.btrim(question_version) and pg_catalog.char_length(question_version) between 1 and 128),
  constraint quiz_attempt_answers_selection_check check (case when pg_catalog.jsonb_typeof(selected_answer_ids) = 'array' then pg_catalog.jsonb_array_length(selected_answer_ids) > 0 else false end)
);
alter table platform.quiz_attempt_answers enable row level security;
revoke all on table platform.quiz_attempt_answers from public, anon, authenticated;


create table platform.practice_progress (
  user_id uuid not null,
  practice_id text not null,
  completion_status text not null default 'IN_PROGRESS',
  latest_assessment_result text not null default 'NOT_ASSESSED',
  attempt_count integer not null default 0,
  passed_count integer not null default 0,
  failed_count integer not null default 0,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  last_attempted_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint practice_progress_pk primary key (user_id, practice_id),
  constraint practice_progress_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint practice_progress_id_check check (practice_id = pg_catalog.btrim(practice_id) and pg_catalog.char_length(practice_id) between 1 and 128),
  constraint practice_progress_completion_check check (completion_status in ('IN_PROGRESS', 'COMPLETED') and (completed_at is not null) = (completion_status = 'COMPLETED')),
  constraint practice_progress_assessment_check check (latest_assessment_result in ('PASSED', 'FAILED', 'SELF_ASSESSED', 'NOT_ASSESSED') and (attempt_count > 0 or latest_assessment_result = 'NOT_ASSESSED')),
  constraint practice_progress_counts_check check (attempt_count >= 0 and passed_count >= 0 and failed_count >= 0 and passed_count::bigint + failed_count <= attempt_count),
  constraint practice_progress_timeline_check check ((last_attempted_at is null) = (attempt_count = 0) and completed_at >= started_at and last_attempted_at >= started_at and updated_at >= greatest(started_at, completed_at, last_attempted_at))
);
alter table platform.practice_progress enable row level security;
revoke all on table platform.practice_progress from public, anon, authenticated;
create index practice_progress_completion_idx on platform.practice_progress (user_id, completion_status);

create table platform.practice_attempts (
  id uuid not null,
  user_id uuid not null,
  practice_id text not null,
  practice_version text not null,
  completion_status text not null,
  assessment_result text not null,
  score numeric(5,2),
  result_summary jsonb not null default '{}'::jsonb,
  started_at timestamptz not null,
  submitted_at timestamptz not null default now(),
  constraint practice_attempts_pk primary key (id),
  constraint practice_attempts_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint practice_attempts_identifiers_check check (practice_id = pg_catalog.btrim(practice_id) and pg_catalog.char_length(practice_id) between 1 and 128 and practice_version = pg_catalog.btrim(practice_version) and pg_catalog.char_length(practice_version) between 1 and 128),
  constraint practice_attempts_completion_check check (completion_status in ('IN_PROGRESS', 'COMPLETED')),
  constraint practice_attempts_assessment_check check (assessment_result in ('PASSED', 'FAILED', 'SELF_ASSESSED', 'NOT_ASSESSED')),
  constraint practice_attempts_score_check check (score between 0 and 100),
  constraint practice_attempts_summary_check check (pg_catalog.jsonb_typeof(result_summary) = 'object' and pg_catalog.octet_length(pg_catalog.convert_to(result_summary::text, 'UTF8')) <= 65536),
  constraint practice_attempts_timeline_check check (submitted_at >= started_at)
);
alter table platform.practice_attempts enable row level security;
revoke all on table platform.practice_attempts from public, anon, authenticated;
create index practice_attempts_time_idx on platform.practice_attempts (user_id, submitted_at desc, id desc);
create index practice_attempts_practice_idx on platform.practice_attempts (user_id, practice_id, submitted_at desc, id desc);

create table platform.practice_artifacts (
  id uuid not null,
  user_id uuid not null,
  practice_id text not null,
  artifact_type text not null,
  title text not null,
  content jsonb not null,
  schema_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint practice_artifacts_pk primary key (id),
  constraint practice_artifacts_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint practice_artifacts_id_check check (practice_id = pg_catalog.btrim(practice_id) and pg_catalog.char_length(practice_id) between 1 and 128),
  constraint practice_artifacts_type_check check (artifact_type in ('TEST_CASE', 'BUG_REPORT', 'NOTE')),
  constraint practice_artifacts_title_check check (title = pg_catalog.btrim(title) and pg_catalog.char_length(title) between 1 and 200),
  constraint practice_artifacts_content_check check (pg_catalog.jsonb_typeof(content) = 'object' and pg_catalog.octet_length(pg_catalog.convert_to(content::text, 'UTF8')) <= 262144),
  constraint practice_artifacts_version_check check (schema_version > 0),
  constraint practice_artifacts_timeline_check check (updated_at >= created_at)
);
alter table platform.practice_artifacts enable row level security;
revoke all on table platform.practice_artifacts from public, anon, authenticated;
create index practice_artifacts_practice_idx on platform.practice_artifacts (user_id, practice_id);
create index practice_artifacts_updated_idx on platform.practice_artifacts (user_id, updated_at desc, id desc);

create table platform.bookmarks (
  user_id uuid not null,
  target_type text not null,
  target_id text not null,
  created_at timestamptz not null default now(),
  constraint bookmarks_pk primary key (user_id, target_type, target_id),
  constraint bookmarks_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint bookmarks_id_check check (target_id = pg_catalog.btrim(target_id) and pg_catalog.char_length(target_id) between 1 and 128),
  constraint bookmarks_type_check check (target_type in ('LESSON', 'QUESTION', 'PRACTICE'))
);
alter table platform.bookmarks enable row level security;
revoke all on table platform.bookmarks from public, anon, authenticated;
create index bookmarks_created_idx on platform.bookmarks (user_id, created_at desc, target_type desc, target_id desc);

create table platform.activity_daily (
  user_id uuid not null,
  activity_date date not null,
  lessons_completed integer not null default 0,
  quiz_submissions integer not null default 0,
  questions_answered integer not null default 0,
  practice_submissions integer not null default 0,
  constraint activity_daily_pk primary key (user_id, activity_date),
  constraint activity_daily_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint activity_daily_counts_check check (lessons_completed >= 0 and quiz_submissions >= 0 and questions_answered >= 0 and practice_submissions >= 0)
);
alter table platform.activity_daily enable row level security;
revoke all on table platform.activity_daily from public, anon, authenticated;


create table private.operation_receipts (
  user_id uuid not null,
  operation_id uuid not null,
  operation_type text not null,
  payload_hash text not null,
  result_reference uuid,
  processed_at timestamptz not null default now(),
  constraint operation_receipts_pk primary key (user_id, operation_id),
  constraint operation_receipts_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint operation_receipts_type_check check (operation_type in ('OPEN_LESSON', 'SUBMIT_QUIZ', 'OPEN_PRACTICE', 'SUBMIT_PRACTICE', 'SET_BOOKMARK', 'SAVE_ARTIFACT', 'DELETE_ARTIFACT')),
  constraint operation_receipts_hash_check check (payload_hash ~ '^[0-9a-f]{64}$')
);
alter table private.operation_receipts enable row level security;
revoke all on table private.operation_receipts from public, anon, authenticated;


create table private.user_import_state (
  user_id uuid not null,
  status text not null default 'ELIGIBLE',
  eligible_until timestamptz not null,
  processed_at timestamptz,
  import_id uuid,
  registration_proof_hash text not null,
  constraint user_import_state_pk primary key (user_id),
  constraint user_import_state_user_fk foreign key (user_id) references auth.users (id) on delete cascade,
  constraint user_import_state_hash_check check (registration_proof_hash ~ '^[0-9a-f]{64}$'),
  constraint user_import_state_status_check check ((status = 'ELIGIBLE' and processed_at is null and import_id is null) or (status in ('IMPORTED', 'FAILED') and processed_at is not null and import_id is not null) or (status = 'EXPIRED' and processed_at is not null))
);
alter table private.user_import_state enable row level security;
revoke all on table private.user_import_state from public, anon, authenticated;


create table private.retention_policies (
  policy_key text not null default 'DEFAULT',
  quiz_history_limit integer not null default 100,
  practice_history_limit integer not null default 50,
  recent_activity_limit integer not null default 100,
  updated_at timestamptz not null default now(),
  constraint retention_policies_pk primary key (policy_key),
  constraint retention_policies_key_check check (policy_key = 'DEFAULT'),
  constraint retention_policies_limits_check check (quiz_history_limit > 0 and practice_history_limit > 0 and recent_activity_limit > 0)
);
alter table private.retention_policies enable row level security;
revoke all on table private.retention_policies from public, anon, authenticated;


create table private.demo_content_registry (
  content_type text not null,
  content_id text not null,
  content_version text not null,
  definition jsonb not null,
  constraint demo_content_registry_pk primary key (content_type, content_id, content_version),
  constraint demo_content_registry_identifiers_check check (content_id = pg_catalog.btrim(content_id) and pg_catalog.char_length(content_id) between 1 and 128 and content_version = pg_catalog.btrim(content_version) and pg_catalog.char_length(content_version) between 1 and 128),
  constraint demo_content_registry_type_check check (content_type in ('LESSON', 'QUESTION', 'ASSESSMENT', 'PRACTICE')),
  constraint demo_content_registry_definition_check check (pg_catalog.jsonb_typeof(definition) = 'object')
);
alter table private.demo_content_registry enable row level security;
revoke all on table private.demo_content_registry from public, anon, authenticated;


insert into private.retention_policies default values;
