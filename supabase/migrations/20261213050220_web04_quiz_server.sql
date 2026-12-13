-- WC-INT-01 M1, WEB-04.3. Group source only, never an intermediate hosted deploy.
-- Shared exact-set grading: trusted current/fixed snapshots enter here; caller
-- selections are untrusted and checked for type, membership and cardinality.
create function private.grade_quiz_selection(
  p_type text, p_options jsonb, p_correct jsonb, p_selected jsonb
)
returns boolean language plpgsql immutable security invoker set search_path = ''
as $$
begin
  if jsonb_typeof(p_selected) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  if jsonb_array_length(p_selected) = 0
    or (p_type = 'SINGLE_CHOICE' and jsonb_array_length(p_selected) <> 1)
    or jsonb_array_length(p_selected) > jsonb_array_length(p_options)
    or exists (
      select from jsonb_array_elements(p_selected) as selection(id)
      where jsonb_typeof(id) <> 'string' or not exists (
        select from jsonb_array_elements(p_options) as item(option)
        where item.option->'id' = selection.id
      )
    ) or exists (
      select from jsonb_array_elements(p_selected) as selection(id)
      group by id having count(*) > 1
    ) then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  return p_selected @> p_correct and p_correct @> p_selected;
end
$$;

-- Identical private construction for current-bank Guest feedback and Account's
-- pinned assignment. No route or RPC returns this full object before submission.
create function private.build_quiz_question_snapshot(
  p_id text, p_lesson text, p_type text, p_difficulty text, p_version integer,
  p_content text, p_options jsonb, p_correct jsonb, p_explanation text,
  p_references jsonb, p_translations jsonb
)
returns jsonb language plpgsql immutable security invoker set search_path = ''
as $$
declare
  presentation jsonb := private.question_bank_presentation(
    p_id, p_lesson, p_type, p_difficulty, p_version, p_content, p_options, p_translations
  );
  snapshot jsonb;
  en jsonb := presentation #> '{translations,en}';
begin
  snapshot := (presentation - array['id', 'version', 'difficulty', 'translations'])
    || jsonb_build_object(
      'questionId', p_id, 'questionVersion', p_version, 'locale', 'vi',
      'correctAnswerIds', p_correct, 'explanation', p_explanation, 'references', coalesce(p_references, '[]'::jsonb),
      'translations', case when en is not null then jsonb_build_object('en', en || jsonb_build_object(
        'explanation', p_translations #>> '{en,explanation}',
        'references', coalesce(p_translations #> '{en,references}', '[]'::jsonb)
      )) else null end
    );
  if octet_length(convert_to(snapshot::text, 'UTF8')) > 16384 then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  return snapshot;
end
$$;

-- Rebuild the full projection rather than deleting a list of private keys.
create function private.quiz_assignment_question(p_snapshot jsonb)
returns jsonb language sql immutable security invoker set search_path = ''
return jsonb_build_object(
  'questionId', p_snapshot->'questionId', 'questionVersion', p_snapshot->'questionVersion',
  'lessonId', p_snapshot->'lessonId', 'type', p_snapshot->'type', 'content', p_snapshot->'content',
  'options', (select jsonb_agg(jsonb_build_object('id', o->'id', 'content', o->'content') order by n)
              from jsonb_array_elements(p_snapshot->'options') with ordinality as item(o, n)),
  'translations', case when p_snapshot #> '{translations,en}' is not null then jsonb_build_object('en',
    jsonb_build_object(
      'translatedFromVersion', p_snapshot #> '{translations,en,translatedFromVersion}',
      'content', p_snapshot #> '{translations,en,content}',
      'options', (select jsonb_agg(jsonb_build_object('id', o->'id', 'content', o->'content') order by n)
              from jsonb_array_elements(p_snapshot #> '{translations,en,options}') with ordinality as item(o, n))
    )) else null end
);

revoke all on function
  private.grade_quiz_selection(text,jsonb,jsonb,jsonb),
  private.build_quiz_question_snapshot(text,text,text,text,integer,text,jsonb,jsonb,text,jsonb,jsonb),
  private.quiz_assignment_question(jsonb)
from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;

-- Never infer a target purpose, position, or original snapshot from demo rows.
-- This guard runs under locks in the same migration transaction as the DDL.
lock table platform.question_progress, platform.quiz_attempts, platform.quiz_attempt_answers,
  private.operation_receipts in access exclusive mode;
do $migration$
begin
  if exists (select from platform.question_progress)
    or exists (select from platform.quiz_attempts)
    or exists (select from platform.quiz_attempt_answers) then
    raise exception using errcode = 'P0001', message = 'QUIZ_MIGRATION_BLOCKED',
      detail = 'Legacy Quiz rows require explicit disposition before target migration.';
  end if;
end
$migration$;

create function private.valid_quiz_identity(
  p_purpose text, p_scope_type text, p_scope_id text, p_mode text, p_assessment_version integer
)
returns boolean language sql immutable security invoker set search_path = ''
return coalesce(
  private.is_question_bank_id(p_scope_id)
  and p_scope_type in ('GLOBAL','DOMAIN','MODULE','LESSON')
  and (p_scope_type <> 'GLOBAL' or p_scope_id = 'global')
  and p_mode in ('RANDOM','ALL','UNANSWERED','INCORRECT','BOOKMARKED')
  and (
    (p_purpose = 'CUSTOM_QUIZ' and p_assessment_version is null)
    or (p_mode = 'RANDOM' and p_assessment_version >= 1
      and ((p_purpose = 'LESSON_QUIZ' and p_scope_type = 'LESSON')
        or (p_purpose = 'MODULE_QUIZ' and p_scope_type = 'MODULE')))
  ), false
);

create table private.quiz_assignments (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose text not null,
  scope_type text not null,
  scope_id text not null,
  quiz_mode text not null,
  assessment_version integer,
  question_snapshot jsonb not null,
  created_at timestamptz not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  constraint quiz_assignments_identity check (private.valid_quiz_identity(
    purpose, scope_type, scope_id, quiz_mode, assessment_version
  )),
  constraint quiz_assignments_timeline check (
    isfinite(created_at) and isfinite(expires_at)
    and expires_at = created_at + interval '168 hours'
    and (revoked_at is null or (isfinite(revoked_at) and revoked_at >= created_at))
  ),
  constraint quiz_assignments_snapshot check (case when jsonb_typeof(question_snapshot) = 'array'
    then jsonb_array_length(question_snapshot) between 1 and 200
      and octet_length(convert_to(question_snapshot::text, 'UTF8')) <= 2097152
    else false end)
);
create index quiz_assignments_owner_created_idx on private.quiz_assignments(user_id, created_at);
create index quiz_assignments_expires_idx on private.quiz_assignments(expires_at);

create table platform.module_quiz_passes (
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null check (private.is_question_bank_id(module_id)),
  assessment_version integer not null check (assessment_version >= 1),
  passed_at timestamptz not null check (isfinite(passed_at)),
  attempt_id uuid not null,
  primary key(user_id, module_id, assessment_version)
);

alter table private.quiz_assignments enable row level security;
alter table platform.module_quiz_passes enable row level security;
revoke all on private.quiz_assignments, platform.module_quiz_passes
from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;
grant select, insert, delete on private.quiz_assignments to testerlab_writer;
grant select, insert on platform.module_quiz_passes to testerlab_writer;
grant select (user_id,module_id,assessment_version,passed_at,attempt_id) on platform.module_quiz_passes to authenticated;
create policy writer_select on private.quiz_assignments for select to testerlab_writer
  using ((select private.request_auth_uid()) = user_id);
create policy writer_insert on private.quiz_assignments for insert to testerlab_writer
  with check ((select private.request_auth_uid()) = user_id);
create policy writer_delete on private.quiz_assignments for delete to testerlab_writer
  using ((select private.request_auth_uid()) = user_id);
create policy writer_select on platform.module_quiz_passes for select to testerlab_writer
  using ((select private.request_auth_uid()) = user_id);
create policy writer_insert on platform.module_quiz_passes for insert to testerlab_writer
  with check ((select private.request_auth_uid()) = user_id);
create policy read_own on platform.module_quiz_passes for select to authenticated
  using ((select auth.uid()) = user_id);

-- The legacy submit body cannot operate against the target schema. The new
-- Account submit is added in this same unmerged migration before M1 is prepared.
drop function api.submit_quiz(uuid,text,text,text,text,timestamptz,jsonb);
grant testerlab_writer to current_user;
drop function private.submit_quiz_impl(uuid,text,text,text,text,timestamptz,jsonb);
revoke testerlab_writer from current_user;

-- Drop only the three dependent invoker views, not their base policies or ACLs.
drop view api.question_progress, api.quiz_history, api.quiz_attempt_answers;
alter table platform.question_progress
  drop constraint question_progress_identifiers_check,
  alter column last_question_version type integer using last_question_version::integer,
  add constraint question_progress_identifiers_check
    check (private.is_question_bank_id(question_id) and last_question_version >= 1);

alter table platform.quiz_attempts
  drop constraint quiz_attempts_identifiers_check,
  drop constraint quiz_attempts_scope_check,
  drop constraint quiz_attempts_mode_check,
  alter column assessment_version type integer using assessment_version::integer,
  alter column assessment_version drop not null,
  add column purpose text not null,
  add constraint quiz_attempts_identity check (private.valid_quiz_identity(
    purpose, scope_type, scope_id, quiz_mode, assessment_version
  ));
alter table platform.quiz_attempt_answers
  drop constraint quiz_attempt_answers_identifiers_check,
  alter column question_version type integer using question_version::integer,
  add column position integer not null,
  add column question_snapshot jsonb,
  add constraint quiz_attempt_answers_identifiers_check
    check (private.is_question_bank_id(question_id) and question_version >= 1),
  add constraint quiz_attempt_answers_position_range check (position between 1 and 200),
  add constraint quiz_attempt_answers_position_key unique (attempt_id, position),
  add constraint quiz_attempt_answers_snapshot check (question_snapshot is null or
    (jsonb_typeof(question_snapshot) = 'object'
      and octet_length(convert_to(question_snapshot::text, 'UTF8')) <= 16384));

create view api.question_progress with (security_invoker = true) as
  select user_id,question_id,last_question_version,last_result,attempt_count,correct_count,
    incorrect_count,first_answered_at,last_answered_at,updated_at
  from platform.question_progress;
create view api.quiz_history with (security_invoker = true) as
  select id,user_id,purpose,scope_type,scope_id,quiz_mode,assessment_version,total_questions,
    correct_answers,incorrect_answers,started_at,submitted_at
  from platform.quiz_attempts;
create view api.quiz_attempt_answers with (security_invoker = true) as
  select attempt_id,question_id,question_version,position,selected_answer_ids,is_correct
  from platform.quiz_attempt_answers;
create view api.module_quiz_passes with (security_invoker = true) as
  select user_id,module_id,assessment_version,passed_at,attempt_id
  from platform.module_quiz_passes;
revoke all on api.question_progress, api.quiz_history, api.quiz_attempt_answers, api.module_quiz_passes
from public, anon, authenticated, service_role;
grant select on api.question_progress, api.quiz_history, api.quiz_attempt_answers, api.module_quiz_passes
to authenticated;
grant select (purpose) on platform.quiz_attempts to authenticated;
grant select (position) on platform.quiz_attempt_answers to authenticated;

-- All valid existing receipts were MUTATION. This backfill preserves the hash
-- verbatim (including prior non-Quiz operations) and does not delete rows.
alter table private.operation_receipts
  add column operation_stage text not null default 'MUTATION',
  drop constraint operation_receipts_type_check,
  drop constraint operation_receipts_pk,
  add constraint operation_receipts_pk primary key(user_id,operation_id,operation_stage),
  add constraint operation_receipts_stage_type check (
    (operation_stage = 'QUIZ_CREATE' and operation_type = 'CREATE_QUIZ_ASSIGNMENT')
    or (operation_stage = 'MUTATION' and operation_type in (
      'OPEN_LESSON','SUBMIT_QUIZ','OPEN_PRACTICE','SUBMIT_PRACTICE','SET_BOOKMARK','SAVE_ARTIFACT','DELETE_ARTIFACT'
    ))
  );
alter table private.operation_receipts alter column operation_stage drop default;

revoke all on function private.valid_quiz_identity(text,text,text,text,integer)
from public, anon, authenticated, service_role, testerlab_registration_writer;
grant execute on function private.valid_quiz_identity(text,text,text,text,integer),
  private.is_question_bank_id(text)
to testerlab_writer;


-- Stage-scope existing non-Quiz receipts without changing normalized payload hashes.
grant testerlab_writer to current_user;

create or replace function private.open_lesson_impl(p_lesson_id text, p_operation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
set lock_timeout = '3s'
as $function$
declare
  v_uid uuid := private.require_learning_actor();
  v_now timestamptz;
  v_hash text;
  v_receipt private.operation_receipts%rowtype;
  v_progress platform.lesson_progress%rowtype;
begin
  if p_operation_id is null or p_lesson_id is null
     or pg_catalog.char_length(p_lesson_id) not between 1 and 128
     or p_lesson_id <> pg_catalog.btrim(p_lesson_id) then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('testerlab:user:' || v_uid::text, 0)
  );
  v_now := pg_catalog.clock_timestamp();
  v_hash := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
    pg_catalog.jsonb_build_array('OPEN_LESSON', p_lesson_id)::text, 'UTF8'
  )), 'hex');

  select r.* into v_receipt
    from private.operation_receipts as r
    where r.user_id = v_uid and r.operation_id = p_operation_id and r.operation_stage = 'MUTATION';
  if found then
    if v_receipt.operation_type <> 'OPEN_LESSON' or v_receipt.payload_hash <> v_hash then
      raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT';
    end if;
    return pg_catalog.jsonb_build_object(
      'status', 'ALREADY_PROCESSED', 'operationId', p_operation_id,
      'processedAt', v_receipt.processed_at, 'resultReference', v_receipt.result_reference
    );
  end if;

  if not exists (
    select 1 from private.demo_content_registry as d
    where d.content_type = 'LESSON' and d.content_id = p_lesson_id and d.content_version = '1'
  ) then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;

  update private.user_import_state
     set status = 'EXPIRED', processed_at = v_now
   where user_id = v_uid and status = 'ELIGIBLE';

  -- Separate accesses less than one second apart share the most recent view.
  -- A replay above never refreshes last_accessed_at, regardless of timing.
  insert into platform.lesson_progress as p
    (user_id, lesson_id, started_at, last_accessed_at, updated_at)
  values (v_uid, p_lesson_id, v_now, v_now, v_now)
  on conflict (user_id, lesson_id) do update
    set last_accessed_at = excluded.last_accessed_at,
        updated_at = greatest(p.updated_at, excluded.updated_at)
    where excluded.last_accessed_at >= p.last_accessed_at + interval '1 second'
  returning p.* into v_progress;

  if not found then
    select p.* into strict v_progress from platform.lesson_progress as p
      where p.user_id = v_uid and p.lesson_id = p_lesson_id;
  end if;

  insert into private.operation_receipts
    (user_id, operation_id, operation_stage, operation_type, payload_hash, processed_at)
  values (v_uid, p_operation_id, 'MUTATION', 'OPEN_LESSON', v_hash, v_now);

  return pg_catalog.jsonb_build_object(
    'lessonId', v_progress.lesson_id, 'status', v_progress.status,
    'startedAt', v_progress.started_at, 'completedAt', v_progress.completed_at,
    'lastAccessedAt', v_progress.last_accessed_at, 'updatedAt', v_progress.updated_at
  );
end;
$function$;

create or replace function private.begin_practice_mutation(
  p_operation_id uuid, p_operation_type text, p_payload jsonb
) returns table(actor uuid, accepted_at timestamptz, request_hash text, replay jsonb)
language plpgsql
security invoker
set search_path = ''
set timezone = 'UTC'
as $function$
declare v_receipt private.operation_receipts%rowtype;
begin
  actor := private.require_learning_actor();
  if p_operation_id is null then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('testerlab:user:' || actor::text, 0)
  );
  accepted_at := pg_catalog.clock_timestamp();
  request_hash := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
    pg_catalog.jsonb_build_array(p_operation_type, p_payload)::text, 'UTF8'
  )), 'hex');
  select r.* into v_receipt from private.operation_receipts r
    where r.user_id = actor and r.operation_id = p_operation_id and r.operation_stage = 'MUTATION';
  if found then
    if v_receipt.operation_type <> p_operation_type or v_receipt.payload_hash <> request_hash then
      raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT';
    end if;
    replay := pg_catalog.jsonb_build_object(
      'status', 'ALREADY_PROCESSED', 'operationId', p_operation_id,
      'processedAt', v_receipt.processed_at, 'resultReference', v_receipt.result_reference
    );
  else
    update private.user_import_state set status = 'EXPIRED', processed_at = accepted_at
      where user_id = actor and status = 'ELIGIBLE';
  end if;
  return next;
end;
$function$;

create or replace function private.open_practice_impl(p_practice_id text, p_operation_id uuid) returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
set lock_timeout = '3s'
as $function$
declare
  v_ctx record;
  v_progress platform.practice_progress%rowtype;
begin
  if (p_practice_id is null or pg_catalog.char_length(p_practice_id) not between 1 and 128 or p_practice_id <> pg_catalog.btrim(p_practice_id)) then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  select * into strict v_ctx from private.begin_practice_mutation(
    p_operation_id, 'OPEN_PRACTICE', pg_catalog.jsonb_build_array(p_practice_id));
  if v_ctx.replay is not null then return v_ctx.replay; end if;
  if not exists (select 1 from private.demo_content_registry d
                 where d.content_type = 'PRACTICE' and d.content_id = p_practice_id) then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;
  insert into platform.practice_progress
    (user_id, practice_id, started_at, updated_at)
  values (v_ctx.actor, p_practice_id, v_ctx.accepted_at, v_ctx.accepted_at)
  on conflict (user_id,practice_id) do nothing;
  select p.* into strict v_progress from platform.practice_progress p
    where p.user_id = v_ctx.actor and p.practice_id = p_practice_id;
  insert into private.operation_receipts
    (user_id, operation_id, operation_stage, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_operation_id, 'MUTATION', 'OPEN_PRACTICE', v_ctx.request_hash, null, v_ctx.accepted_at);
  return private.practice_progress_dto(v_progress);
end;
$function$;

create or replace function private.submit_practice_impl(p_attempt_id uuid, p_practice_id text, p_practice_version text, p_started_at timestamptz, p_submission jsonb) returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
set lock_timeout = '3s'
as $function$
declare
  v_ctx record;
  v_progress platform.practice_progress%rowtype;
  v_attempt platform.practice_attempts%rowtype;
  v_definition jsonb;
  v_outcome text;
  v_quantity numeric;
  v_score numeric(5,2);
  v_summary jsonb;
  v_submission jsonb;
  v_limit integer;
begin
  if (p_practice_id is null or pg_catalog.char_length(p_practice_id) not between 1 and 128 or p_practice_id <> pg_catalog.btrim(p_practice_id)) or (p_practice_version is null or pg_catalog.char_length(p_practice_version) not between 1 and 128 or p_practice_version <> pg_catalog.btrim(p_practice_version))
     or p_started_at is null or not pg_catalog.isfinite(p_started_at)
     or pg_catalog.jsonb_typeof(p_submission) is distinct from 'object'
     or pg_catalog.octet_length(pg_catalog.convert_to(p_submission::text, 'UTF8')) > 65536 then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  if (select pg_catalog.count(*) from pg_catalog.jsonb_object_keys(p_submission)) <> 2 then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  if p_submission->>'kind' = 'RANGE' and pg_catalog.jsonb_typeof(p_submission->'quantity') = 'number' then
    v_quantity := (p_submission->>'quantity')::numeric;
    if v_quantity <> pg_catalog.trunc(v_quantity)
       or v_quantity not between -9007199254740991 and 9007199254740991 then
      raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
    end if;
    v_submission := pg_catalog.jsonb_build_object('kind', 'RANGE', 'quantity', v_quantity::bigint);
  elsif p_submission->>'kind' = 'SELF_ASSESSMENT' and p_submission->'confirmed' = 'true'::jsonb then
    v_submission := pg_catalog.jsonb_build_object('kind', 'SELF_ASSESSMENT', 'confirmed', true);
  else
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  select * into strict v_ctx from private.begin_practice_mutation(
    p_attempt_id, 'SUBMIT_PRACTICE', pg_catalog.jsonb_build_array(p_practice_id, p_practice_version, p_started_at, v_submission));
  if v_ctx.replay is not null then return v_ctx.replay; end if;
  if p_started_at > v_ctx.accepted_at then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;

  select d.definition into v_definition from private.demo_content_registry d
    where d.content_type = 'PRACTICE' and d.content_id = p_practice_id
      and d.content_version = p_practice_version;
  if not found then
    if exists (select 1 from private.demo_content_registry d
               where d.content_type = 'PRACTICE' and d.content_id = p_practice_id) then
      raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
    end if;
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;
  if v_definition->>'engineKey' is distinct from 'range-check'
     or pg_catalog.jsonb_typeof(v_definition->'minimum') is distinct from 'number'
     or pg_catalog.jsonb_typeof(v_definition->'maximum') is distinct from 'number' then
    raise exception using errcode = 'P0001', message = 'INTERNAL_ERROR';
  end if;
  if v_submission->>'kind' = 'RANGE' then
    v_outcome := case when v_quantity between (v_definition->>'minimum')::numeric
                                              and (v_definition->>'maximum')::numeric
                      then 'PASSED' else 'FAILED' end;
    v_score := case when v_outcome = 'PASSED' then 100 else 0 end;
  else
    v_outcome := 'SELF_ASSESSED';
  end if;
  v_summary := v_submission;
  select r.practice_history_limit into v_limit from private.retention_policies r where r.policy_key = 'DEFAULT';
  if not found or v_limit < 1 then
    raise exception using errcode = 'P0001', message = 'INTERNAL_ERROR';
  end if;
  insert into platform.practice_attempts (
    id, user_id, practice_id, practice_version, completion_status, assessment_result,
    score, result_summary, started_at, submitted_at
  ) values (
    p_attempt_id, v_ctx.actor, p_practice_id, p_practice_version, 'COMPLETED', v_outcome,
    v_score, v_summary, p_started_at, v_ctx.accepted_at
  ) on conflict (id) do nothing returning * into v_attempt;
  if not found then raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT'; end if;

  insert into platform.practice_progress as p (
    user_id, practice_id, completion_status, latest_assessment_result, attempt_count, passed_count,
    failed_count, started_at, completed_at, last_attempted_at, updated_at
  ) values (
    v_ctx.actor, p_practice_id, 'COMPLETED', v_outcome, 1, (v_outcome = 'PASSED')::integer,
    (v_outcome = 'FAILED')::integer, v_ctx.accepted_at, v_ctx.accepted_at, v_ctx.accepted_at, v_ctx.accepted_at
  ) on conflict (user_id,practice_id) do update set
    completion_status = 'COMPLETED',
    latest_assessment_result = excluded.latest_assessment_result,
    attempt_count = p.attempt_count + 1, passed_count = p.passed_count + excluded.passed_count,
    failed_count = p.failed_count + excluded.failed_count,
    completed_at = coalesce(p.completed_at, greatest(p.started_at, excluded.completed_at)),
    last_attempted_at = greatest(p.started_at, p.last_attempted_at, excluded.last_attempted_at),
    updated_at = greatest(p.updated_at, excluded.updated_at)
  returning * into v_progress;

  insert into platform.activity_daily as a (user_id, activity_date, practice_submissions)
  values (v_ctx.actor, (v_ctx.accepted_at at time zone 'UTC')::date, 1)
  on conflict (user_id,activity_date) do update set practice_submissions = a.practice_submissions + 1;

  delete from platform.practice_attempts
  where user_id = v_ctx.actor and id in (
    select a.id from platform.practice_attempts a where a.user_id = v_ctx.actor
    order by a.submitted_at desc, a.id desc offset v_limit
  );
  insert into private.operation_receipts
    (user_id, operation_id, operation_stage, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_attempt_id, 'MUTATION', 'SUBMIT_PRACTICE', v_ctx.request_hash, p_attempt_id, v_ctx.accepted_at);
  return pg_catalog.jsonb_build_object(
    'attemptId', v_attempt.id, 'practiceId', v_attempt.practice_id,
    'completionStatus', v_attempt.completion_status, 'assessmentResult', v_attempt.assessment_result,
    'score', v_attempt.score, 'resultSummary', v_attempt.result_summary,
    'submittedAt', v_attempt.submitted_at, 'practiceProgress', private.practice_progress_dto(v_progress)
  );
end;
$function$;

create or replace function private.set_bookmark_impl(p_operation_id uuid, p_target_type text, p_target_id text, p_bookmarked boolean) returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
set lock_timeout = '3s'
as $function$
declare
  v_ctx record;
  v_created timestamptz;
begin
  if (p_target_id is null or pg_catalog.char_length(p_target_id) not between 1 and 128 or p_target_id <> pg_catalog.btrim(p_target_id)) or p_target_type is null
     or p_target_type not in ('LESSON','QUESTION','PRACTICE') or p_bookmarked is null then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  select * into strict v_ctx from private.begin_practice_mutation(
    p_operation_id, 'SET_BOOKMARK', pg_catalog.jsonb_build_array(p_target_type, p_target_id, p_bookmarked));
  if v_ctx.replay is not null then return v_ctx.replay; end if;
  if p_bookmarked then
    if not exists (select 1 from platform.bookmarks b
                   where b.user_id = v_ctx.actor and b.target_type = p_target_type and b.target_id = p_target_id)
       and not exists (select 1 from private.demo_content_registry d
                       where d.content_type = p_target_type and d.content_id = p_target_id) then
      raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
    end if;
    insert into platform.bookmarks (user_id,target_type,target_id,created_at)
      values (v_ctx.actor,p_target_type,p_target_id,v_ctx.accepted_at)
      on conflict (user_id,target_type,target_id) do nothing;
    select b.created_at into strict v_created from platform.bookmarks b
      where b.user_id = v_ctx.actor and b.target_type = p_target_type and b.target_id = p_target_id;
  else
    delete from platform.bookmarks b
      where b.user_id = v_ctx.actor and b.target_type = p_target_type and b.target_id = p_target_id;
  end if;
  insert into private.operation_receipts
    (user_id, operation_id, operation_stage, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_operation_id, 'MUTATION', 'SET_BOOKMARK', v_ctx.request_hash, null, v_ctx.accepted_at);
  return pg_catalog.jsonb_build_object(
    'targetType', p_target_type, 'targetId', p_target_id, 'bookmarked', p_bookmarked, 'createdAt', v_created
  );
end;
$function$;

create or replace function private.save_artifact_impl(p_operation_id uuid, p_artifact_id uuid, p_practice_id text, p_artifact_type text, p_title text, p_content jsonb, p_schema_version integer) returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
set lock_timeout = '3s'
as $function$
declare
  v_ctx record;
  v_artifact platform.practice_artifacts%rowtype;
  v_expected_keys integer;
begin
  if p_artifact_id is null or (p_practice_id is null or pg_catalog.char_length(p_practice_id) not between 1 and 128 or p_practice_id <> pg_catalog.btrim(p_practice_id))
     or p_artifact_type is null or p_artifact_type not in ('NOTE','TEST_CASE','BUG_REPORT')
     or p_schema_version is distinct from 1
     or p_title is null or p_title ~ '^[[:space:]]|[[:space:]]$' or pg_catalog.char_length(p_title) not between 1 and 200
     or pg_catalog.jsonb_typeof(p_content) is distinct from 'object'
     or pg_catalog.octet_length(pg_catalog.convert_to(p_content::text, 'UTF8')) > 262144 then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  -- Only structured demo text. Never accept raw request/response or attachment fields.
  v_expected_keys := case p_artifact_type when 'NOTE' then 1 when 'TEST_CASE' then 2 else 3 end;
  if (select pg_catalog.count(*) from pg_catalog.jsonb_object_keys(p_content)) <> v_expected_keys then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  if p_artifact_type = 'NOTE' then
    if pg_catalog.jsonb_typeof(p_content->'text') is distinct from 'string'
       or p_content->>'text' ~ '^[[:space:]]*$' then
      raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
    end if;
  else
    if pg_catalog.jsonb_typeof(p_content->'steps') is distinct from 'array'
       or pg_catalog.jsonb_typeof(p_content->'expected') is distinct from 'string'
       or p_content->>'expected' ~ '^[[:space:]]*$'
       or (p_artifact_type = 'BUG_REPORT' and
           (pg_catalog.jsonb_typeof(p_content->'actual') is distinct from 'string'
            or p_content->>'actual' ~ '^[[:space:]]*$')) then
      raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
    end if;
    if pg_catalog.jsonb_array_length(p_content->'steps') not between 1 and 64
       or exists (select 1 from pg_catalog.jsonb_array_elements(p_content->'steps') as step(value)
                  where pg_catalog.jsonb_typeof(value) is distinct from 'string' or value #>> '{}' ~ '^[[:space:]]*$') then
      raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
    end if;
  end if;
  if pg_catalog.concat_ws(' ', p_title, p_content->>'text', p_content->>'expected', p_content->>'actual',
       (select pg_catalog.string_agg(step, ' ') from pg_catalog.jsonb_array_elements_text(p_content->'steps') step)) ~* 'data:[^,;[:space:]]+;base64,|authorization[[:space:]]*:[[:space:]]*(bearer|basic)[[:space:]]+[a-z0-9+/_=.~-]+' then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  select * into strict v_ctx from private.begin_practice_mutation(
    p_operation_id, 'SAVE_ARTIFACT', pg_catalog.jsonb_build_array(p_artifact_id, p_practice_id, p_artifact_type, p_title, p_content, p_schema_version));
  if v_ctx.replay is not null then return v_ctx.replay; end if;
  select a.* into v_artifact from platform.practice_artifacts a
    where a.user_id = v_ctx.actor and a.id = p_artifact_id;
  if found then
    if v_artifact.practice_id <> p_practice_id or v_artifact.artifact_type <> p_artifact_type then
      raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
    end if;
    update platform.practice_artifacts a set
      title = p_title, content = p_content, schema_version = p_schema_version,
      updated_at = greatest(a.updated_at, v_ctx.accepted_at)
    where a.user_id = v_ctx.actor and a.id = p_artifact_id returning * into v_artifact;
  else
    if not exists (select 1 from private.demo_content_registry d
                   where d.content_type = 'PRACTICE' and d.content_id = p_practice_id) then
      raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
    end if;
    insert into platform.practice_artifacts (
      id,user_id,practice_id,artifact_type,title,content,schema_version,created_at,updated_at
    ) values (
      p_artifact_id,v_ctx.actor,p_practice_id,p_artifact_type,p_title,p_content,p_schema_version,
      v_ctx.accepted_at,v_ctx.accepted_at
    ) on conflict (id) do nothing returning * into v_artifact;
    if not found then raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT'; end if;
  end if;
  insert into private.operation_receipts
    (user_id, operation_id, operation_stage, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_operation_id, 'MUTATION', 'SAVE_ARTIFACT', v_ctx.request_hash, p_artifact_id, v_ctx.accepted_at);
  return private.artifact_dto(v_artifact);
end;
$function$;

create or replace function private.delete_artifact_impl(p_operation_id uuid, p_artifact_id uuid) returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
set lock_timeout = '3s'
as $function$
declare v_ctx record; v_deleted boolean;
begin
  if p_artifact_id is null then raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR'; end if;
  select * into strict v_ctx from private.begin_practice_mutation(
    p_operation_id, 'DELETE_ARTIFACT', pg_catalog.jsonb_build_array(p_artifact_id));
  if v_ctx.replay is not null then return v_ctx.replay; end if;
  delete from platform.practice_artifacts a where a.user_id = v_ctx.actor and a.id = p_artifact_id;
  v_deleted := found;
  insert into private.operation_receipts
    (user_id, operation_id, operation_stage, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_operation_id, 'MUTATION', 'DELETE_ARTIFACT', v_ctx.request_hash, p_artifact_id, v_ctx.accepted_at);
  return pg_catalog.jsonb_build_object('artifactId', p_artifact_id, 'deleted', v_deleted);
end;
$function$;

revoke testerlab_writer from current_user;

-- Separate reader for the intentional after-grade feedback path. The bank
-- presentation reader still cannot select canonical keys or explanations.
create role testerlab_quiz_grader nologin noinherit nobypassrls nosuperuser
  nocreatedb nocreaterole noreplication;
grant usage on schema platform, private to testerlab_quiz_grader;
grant select (id,status) on platform.content_domains to testerlab_quiz_grader;
grant select (id,domain_id,status) on platform.content_modules to testerlab_quiz_grader;
grant select (id,module_id,status) on platform.content_lessons to testerlab_quiz_grader;
grant select (registry_key,schema_version,content_digest) on private.content_registry_state to testerlab_quiz_grader;
grant select (id,lesson_id,question_type,difficulty,version,content,options,correct_answer_ids,
  explanation,"references",translations,status)
on platform.question_bank to testerlab_quiz_grader;
alter policy question_reader_published_domain on platform.content_domains
to testerlab_question_reader, testerlab_quiz_grader;
alter policy question_reader_published_module on platform.content_modules
to testerlab_question_reader, testerlab_quiz_grader;
alter policy question_reader_published_lesson on platform.content_lessons
to testerlab_question_reader, testerlab_quiz_grader;
alter policy question_reader_active_state on private.content_registry_state
to testerlab_question_reader, testerlab_quiz_grader;
alter policy question_reader_published_question on platform.question_bank
to testerlab_question_reader, testerlab_quiz_grader;

-- Must be called by a current-content operation *after* it takes the shared
-- publication lock. The future common M3 guard takes the same explicit tuple.
create function private.require_quiz_content(p_schema_version integer, p_content_digest text)
returns void language plpgsql volatile security invoker set search_path = ''
as $$
begin
  if p_schema_version is null or p_schema_version < 1
    or p_content_digest is null or p_content_digest collate "C" !~ '^[a-f0-9]{64}$'
    or not exists (
      select from private.content_registry_state s where s.registry_key = 'singleton'
        and s.schema_version = p_schema_version and s.content_digest = p_content_digest
    ) then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
  end if;
end
$$;

create function private.quiz_graded_question(p_snapshot jsonb,p_selected jsonb)
returns jsonb language sql immutable security invoker set search_path = ''
return jsonb_build_object(
  'questionId', p_snapshot->'questionId', 'questionVersion', p_snapshot->'questionVersion',
  'lessonId', p_snapshot->'lessonId', 'content', p_snapshot->'content', 'options', p_snapshot->'options',
  'selectedAnswerIds', p_selected, 'correctAnswerIds', p_snapshot->'correctAnswerIds',
  'isCorrect', private.grade_quiz_selection(
    p_snapshot->>'type', p_snapshot->'options', p_snapshot->'correctAnswerIds', p_selected
  ), 'explanation', p_snapshot->'explanation', 'references', p_snapshot->'references',
  'translations', p_snapshot->'translations'
);

create function private.grade_guest_quiz_impl(
  p_questions jsonb, p_expected_schema_version integer, p_expected_content_digest text
)
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
declare
  input_count integer;
  entry record;
  grade jsonb;
  feedback jsonb[] := '{}';
  correct integer := 0;
  response jsonb;
begin
  if jsonb_typeof(p_questions) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  input_count := jsonb_array_length(p_questions);
  if input_count not between 1 and 200 or octet_length(convert_to(p_questions::text, 'UTF8')) > 2097152
    or exists (
      select from jsonb_array_elements(p_questions) as request(item)
      where case when jsonb_typeof(item) = 'object' then
        item - array['questionId','questionVersion','selectedAnswerIds'] <> '{}'::jsonb
        or jsonb_typeof(item->'questionId') is distinct from 'string'
        or not private.is_question_bank_id(item->>'questionId')
        or jsonb_typeof(item->'selectedAnswerIds') is distinct from 'array'
        or case when jsonb_typeof(item->'questionVersion') = 'number' then
          (item->>'questionVersion')::numeric not between 1 and 2147483647
          or (item->>'questionVersion')::numeric <> trunc((item->>'questionVersion')::numeric)
        else true end
      else true end
    ) or (select count(distinct item->>'questionId') from jsonb_array_elements(p_questions) as request(item)) <> input_count
  then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;

  perform private.lock_content_publication_shared();
  perform private.require_quiz_content(p_expected_schema_version,p_expected_content_digest);
  for entry in
    select requested.item->'selectedAnswerIds' as choices, q.id as found_id, q.version as found_version,
      (requested.item->>'questionVersion')::numeric::integer as expected_version,
      case when q.version = (requested.item->>'questionVersion')::numeric::integer then
        private.build_quiz_question_snapshot(q.id,q.lesson_id,q.question_type,q.difficulty,q.version,
          q.content,q.options,q.correct_answer_ids,q.explanation,q."references",q.translations)
      end as snapshot
    from jsonb_array_elements(p_questions) with ordinality as requested(item,position)
    left join platform.question_bank q on q.id = (requested.item->>'questionId') collate "C"
    order by requested.position
  loop
    if entry.found_id is null then
      raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
    end if;
    if entry.found_version <> entry.expected_version then
      raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
    end if;
    grade := private.quiz_graded_question(entry.snapshot,entry.choices);
    correct := correct + (grade->>'isCorrect')::boolean::integer;
    feedback := array_append(feedback,grade);
  end loop;
  response := jsonb_build_object(
    'totalQuestions',input_count,'correctAnswers',correct,'incorrectAnswers',input_count-correct,
    'score',100::numeric*correct/input_count,'questionResults',to_jsonb(feedback)
  );
  if octet_length(convert_to(response::text, 'UTF8')) > 2097152 then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  return response;
end
$$;

create function api.grade_quiz(
  p_questions jsonb, p_expected_schema_version integer, p_expected_content_digest text
)
returns jsonb language sql volatile security invoker set search_path = ''
return private.grade_guest_quiz_impl(p_questions,p_expected_schema_version,p_expected_content_digest);

revoke all on function private.require_quiz_content(integer,text), private.quiz_graded_question(jsonb,jsonb),
  private.grade_guest_quiz_impl(jsonb,integer,text), api.grade_quiz(jsonb,integer,text)
from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;
grant execute on function private.is_question_bank_id(text),
  private.grade_quiz_selection(text,jsonb,jsonb,jsonb),
  private.build_quiz_question_snapshot(text,text,text,text,integer,text,jsonb,jsonb,text,jsonb,jsonb),
  private.question_bank_presentation(text,text,text,text,integer,text,jsonb,jsonb),
  private.lock_content_publication_shared(), private.require_quiz_content(integer,text),
  private.quiz_graded_question(jsonb,jsonb)
to testerlab_quiz_grader;
grant execute on function private.grade_guest_quiz_impl(jsonb,integer,text),
  api.grade_quiz(jsonb,integer,text)
to anon, authenticated;

grant testerlab_quiz_grader to current_user;
grant create on schema private to testerlab_quiz_grader;
alter function private.grade_guest_quiz_impl(jsonb,integer,text) owner to testerlab_quiz_grader;
revoke create on schema private from testerlab_quiz_grader;
revoke testerlab_quiz_grader from current_user;
