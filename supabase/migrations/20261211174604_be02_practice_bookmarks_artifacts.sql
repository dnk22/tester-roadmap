-- BE-02.5: validated Practice, Bookmark and Artifact operations.
grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;

create function private.require_learning_actor() returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare v_user uuid := auth.uid();
begin
  if v_user is null or not exists (select 1 from auth.users u where u.id = v_user) then
    raise exception using errcode = 'P0001', message = 'UNAUTHENTICATED';
  end if;
  return v_user;
end;
$function$;
alter function private.require_learning_actor() owner to testerlab_writer;
revoke all on function private.require_learning_actor() from public, anon, authenticated;

create function private.begin_practice_mutation(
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
    where r.user_id = actor and r.operation_id = p_operation_id;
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
alter function private.begin_practice_mutation(uuid,text,jsonb) owner to testerlab_writer;
revoke all on function private.begin_practice_mutation(uuid,text,jsonb) from public, anon, authenticated;

create function private.practice_progress_dto(p platform.practice_progress) returns jsonb
language sql
security invoker
set search_path = ''
set timezone = 'UTC'
as $function$
  select pg_catalog.jsonb_build_object(
    'practiceId', p.practice_id, 'completionStatus', p.completion_status,
    'latestAssessmentResult', p.latest_assessment_result, 'attemptCount', p.attempt_count,
    'passedCount', p.passed_count, 'failedCount', p.failed_count,
    'startedAt', p.started_at, 'completedAt', p.completed_at,
    'lastAttemptedAt', p.last_attempted_at, 'updatedAt', p.updated_at
  );
$function$;
alter function private.practice_progress_dto(platform.practice_progress) owner to testerlab_writer;
revoke all on function private.practice_progress_dto(platform.practice_progress) from public, anon, authenticated;

create function private.artifact_dto(p platform.practice_artifacts) returns jsonb
language sql
security invoker
set search_path = ''
set timezone = 'UTC'
as $function$
  select pg_catalog.jsonb_build_object(
    'id', p.id, 'practiceId', p.practice_id, 'artifactType', p.artifact_type,
    'title', p.title, 'content', p.content, 'schemaVersion', p.schema_version,
    'createdAt', p.created_at, 'updatedAt', p.updated_at
  );
$function$;
alter function private.artifact_dto(platform.practice_artifacts) owner to testerlab_writer;
revoke all on function private.artifact_dto(platform.practice_artifacts) from public, anon, authenticated;

create function private.open_practice_impl(p_practice_id text, p_operation_id uuid) returns jsonb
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
    (user_id, operation_id, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_operation_id, 'OPEN_PRACTICE', v_ctx.request_hash, null, v_ctx.accepted_at);
  return private.practice_progress_dto(v_progress);
end;
$function$;
alter function private.open_practice_impl(text,uuid) owner to testerlab_writer;
revoke all on function private.open_practice_impl(text,uuid) from public, anon, authenticated;
grant execute on function private.open_practice_impl(text,uuid) to authenticated;

create function private.submit_practice_impl(p_attempt_id uuid, p_practice_id text, p_practice_version text, p_started_at timestamptz, p_submission jsonb) returns jsonb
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
    (user_id, operation_id, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_attempt_id, 'SUBMIT_PRACTICE', v_ctx.request_hash, p_attempt_id, v_ctx.accepted_at);
  return pg_catalog.jsonb_build_object(
    'attemptId', v_attempt.id, 'practiceId', v_attempt.practice_id,
    'completionStatus', v_attempt.completion_status, 'assessmentResult', v_attempt.assessment_result,
    'score', v_attempt.score, 'resultSummary', v_attempt.result_summary,
    'submittedAt', v_attempt.submitted_at, 'practiceProgress', private.practice_progress_dto(v_progress)
  );
end;
$function$;
alter function private.submit_practice_impl(uuid,text,text,timestamptz,jsonb) owner to testerlab_writer;
revoke all on function private.submit_practice_impl(uuid,text,text,timestamptz,jsonb) from public, anon, authenticated;
grant execute on function private.submit_practice_impl(uuid,text,text,timestamptz,jsonb) to authenticated;

create function private.set_bookmark_impl(p_operation_id uuid, p_target_type text, p_target_id text, p_bookmarked boolean) returns jsonb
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
    (user_id, operation_id, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_operation_id, 'SET_BOOKMARK', v_ctx.request_hash, null, v_ctx.accepted_at);
  return pg_catalog.jsonb_build_object(
    'targetType', p_target_type, 'targetId', p_target_id, 'bookmarked', p_bookmarked, 'createdAt', v_created
  );
end;
$function$;
alter function private.set_bookmark_impl(uuid,text,text,boolean) owner to testerlab_writer;
revoke all on function private.set_bookmark_impl(uuid,text,text,boolean) from public, anon, authenticated;
grant execute on function private.set_bookmark_impl(uuid,text,text,boolean) to authenticated;

create function private.save_artifact_impl(p_operation_id uuid, p_artifact_id uuid, p_practice_id text, p_artifact_type text, p_title text, p_content jsonb, p_schema_version integer) returns jsonb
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
    (user_id, operation_id, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_operation_id, 'SAVE_ARTIFACT', v_ctx.request_hash, p_artifact_id, v_ctx.accepted_at);
  return private.artifact_dto(v_artifact);
end;
$function$;
alter function private.save_artifact_impl(uuid,uuid,text,text,text,jsonb,integer) owner to testerlab_writer;
revoke all on function private.save_artifact_impl(uuid,uuid,text,text,text,jsonb,integer) from public, anon, authenticated;
grant execute on function private.save_artifact_impl(uuid,uuid,text,text,text,jsonb,integer) to authenticated;

create function private.delete_artifact_impl(p_operation_id uuid, p_artifact_id uuid) returns jsonb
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
    (user_id, operation_id, operation_type, payload_hash, result_reference, processed_at)
  values (v_ctx.actor, p_operation_id, 'DELETE_ARTIFACT', v_ctx.request_hash, p_artifact_id, v_ctx.accepted_at);
  return pg_catalog.jsonb_build_object('artifactId', p_artifact_id, 'deleted', v_deleted);
end;
$function$;
alter function private.delete_artifact_impl(uuid,uuid) owner to testerlab_writer;
revoke all on function private.delete_artifact_impl(uuid,uuid) from public, anon, authenticated;
grant execute on function private.delete_artifact_impl(uuid,uuid) to authenticated;

create function private.get_artifact_detail_impl(p_artifact_id uuid) returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
as $function$
declare
  v_actor uuid := private.require_learning_actor();
  v_artifact platform.practice_artifacts%rowtype;
begin
  select a.* into v_artifact from platform.practice_artifacts a
    where a.user_id = v_actor and a.id = p_artifact_id;
  if not found then raise exception using errcode = 'P0001', message = 'NOT_FOUND'; end if;
  return private.artifact_dto(v_artifact);
end;
$function$;
alter function private.get_artifact_detail_impl(uuid) owner to testerlab_writer;
revoke all on function private.get_artifact_detail_impl(uuid) from public, anon, authenticated;
grant execute on function private.get_artifact_detail_impl(uuid) to authenticated;

create function private.get_practice_attempt_detail_impl(p_attempt_id uuid) returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
as $function$
declare
  v_actor uuid := private.require_learning_actor();
  v_attempt platform.practice_attempts%rowtype;
begin
  select a.* into v_attempt from platform.practice_attempts a
    where a.user_id = v_actor and a.id = p_attempt_id;
  if not found then raise exception using errcode = 'P0001', message = 'NOT_FOUND'; end if;
  return pg_catalog.jsonb_build_object(
    'id', v_attempt.id, 'practiceId', v_attempt.practice_id, 'practiceVersion', v_attempt.practice_version,
    'completionStatus', v_attempt.completion_status, 'assessmentResult', v_attempt.assessment_result,
    'score', v_attempt.score, 'startedAt', v_attempt.started_at, 'submittedAt', v_attempt.submitted_at,
    'resultSummary', v_attempt.result_summary
  );
end;
$function$;
alter function private.get_practice_attempt_detail_impl(uuid) owner to testerlab_writer;
revoke all on function private.get_practice_attempt_detail_impl(uuid) from public, anon, authenticated;
grant execute on function private.get_practice_attempt_detail_impl(uuid) to authenticated;

revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;

create function api.open_practice(p_practice_id text, p_operation_id uuid) returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.open_practice_impl(p_practice_id, p_operation_id);
$function$;
revoke all on function api.open_practice(text,uuid) from public, anon, authenticated;
grant execute on function api.open_practice(text,uuid) to authenticated;

create function api.submit_practice(p_attempt_id uuid, p_practice_id text, p_practice_version text, p_started_at timestamptz, p_submission jsonb) returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.submit_practice_impl(p_attempt_id, p_practice_id, p_practice_version, p_started_at, p_submission);
$function$;
revoke all on function api.submit_practice(uuid,text,text,timestamptz,jsonb) from public, anon, authenticated;
grant execute on function api.submit_practice(uuid,text,text,timestamptz,jsonb) to authenticated;

create function api.set_bookmark(p_operation_id uuid, p_target_type text, p_target_id text, p_bookmarked boolean) returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.set_bookmark_impl(p_operation_id, p_target_type, p_target_id, p_bookmarked);
$function$;
revoke all on function api.set_bookmark(uuid,text,text,boolean) from public, anon, authenticated;
grant execute on function api.set_bookmark(uuid,text,text,boolean) to authenticated;

create function api.save_artifact(p_operation_id uuid, p_artifact_id uuid, p_practice_id text, p_artifact_type text, p_title text, p_content jsonb, p_schema_version integer) returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.save_artifact_impl(p_operation_id, p_artifact_id, p_practice_id, p_artifact_type, p_title, p_content, p_schema_version);
$function$;
revoke all on function api.save_artifact(uuid,uuid,text,text,text,jsonb,integer) from public, anon, authenticated;
grant execute on function api.save_artifact(uuid,uuid,text,text,text,jsonb,integer) to authenticated;

create function api.delete_artifact(p_operation_id uuid, p_artifact_id uuid) returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.delete_artifact_impl(p_operation_id, p_artifact_id);
$function$;
revoke all on function api.delete_artifact(uuid,uuid) from public, anon, authenticated;
grant execute on function api.delete_artifact(uuid,uuid) to authenticated;

create function api.get_artifact_detail(p_artifact_id uuid) returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.get_artifact_detail_impl(p_artifact_id);
$function$;
revoke all on function api.get_artifact_detail(uuid) from public, anon, authenticated;
grant execute on function api.get_artifact_detail(uuid) to authenticated;

create function api.get_practice_attempt_detail(p_attempt_id uuid) returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.get_practice_attempt_detail_impl(p_attempt_id);
$function$;
revoke all on function api.get_practice_attempt_detail(uuid) from public, anon, authenticated;
grant execute on function api.get_practice_attempt_detail(uuid) to authenticated;
