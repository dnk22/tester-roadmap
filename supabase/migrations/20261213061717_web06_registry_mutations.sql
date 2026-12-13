-- WC-INT-01 M3c: registry-aware shared writes, owner-only and replay safe.
-- Existing payload hashes remain byte-compatible. Only fresh content-dependent
-- writes validate the new expected tuple. Archived detail/delete remain owned.
grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;


drop function api.open_lesson(text,uuid);
drop function private.open_lesson_impl(text,uuid);


create function private.open_lesson_impl(p_lesson_id text, p_operation_id uuid,p_expected_schema_version integer,p_expected_content_digest text)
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

  perform private.lock_content_publication_shared();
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

  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
  if not exists (
    select from platform.content_lessons l where l.id=p_lesson_id and l.status='published'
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

drop function api.open_practice(text,uuid);
drop function private.open_practice_impl(text,uuid);


create function private.open_practice_impl(p_practice_id text, p_operation_id uuid,p_expected_schema_version integer,p_expected_content_digest text) returns jsonb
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
  perform private.lock_content_publication_shared();
  select * into strict v_ctx from private.begin_practice_mutation(
    p_operation_id, 'OPEN_PRACTICE', pg_catalog.jsonb_build_array(p_practice_id));
  if v_ctx.replay is not null then return v_ctx.replay; end if;
  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
  if not exists (select from platform.content_practices p where p.id=p_practice_id and p.status='published') then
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

drop function api.set_bookmark(uuid,text,text,boolean);
drop function private.set_bookmark_impl(uuid,text,text,boolean);


create function private.set_bookmark_impl(p_operation_id uuid, p_target_type text, p_target_id text, p_bookmarked boolean,p_expected_schema_version integer,p_expected_content_digest text) returns jsonb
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
  if p_bookmarked then perform private.lock_content_publication_shared(); end if;
  select * into strict v_ctx from private.begin_practice_mutation(
    p_operation_id, 'SET_BOOKMARK', pg_catalog.jsonb_build_array(p_target_type, p_target_id, p_bookmarked));
  if v_ctx.replay is not null then return v_ctx.replay; end if;
  if p_bookmarked then
    perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
    if not (case p_target_type
      when 'LESSON' then exists(select from platform.content_lessons l where l.id=p_target_id and l.status='published')
      when 'QUESTION' then exists(select from platform.question_bank q where q.id=p_target_id and q.status='published')
      when 'PRACTICE' then exists(select from platform.content_practices p where p.id=p_target_id and p.status='published')
      else false
    end) then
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

drop function api.save_artifact(uuid,uuid,text,text,text,jsonb,integer);
drop function private.save_artifact_impl(uuid,uuid,text,text,text,jsonb,integer);


create function private.save_artifact_impl(p_operation_id uuid, p_artifact_id uuid, p_practice_id text, p_artifact_type text, p_title text, p_content jsonb, p_schema_version integer,p_expected_schema_version integer,p_expected_content_digest text) returns jsonb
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
  -- Only bounded structured text. Never accept raw request/response or attachment fields.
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
  perform private.lock_content_publication_shared();
  select * into strict v_ctx from private.begin_practice_mutation(
    p_operation_id, 'SAVE_ARTIFACT', pg_catalog.jsonb_build_array(p_artifact_id, p_practice_id, p_artifact_type, p_title, p_content, p_schema_version));
  if v_ctx.replay is not null then return v_ctx.replay; end if;
  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
  if not exists (select from platform.content_practices p where p.id=p_practice_id and p.status='published') then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;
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

create function api.open_lesson(p_lesson_id text, p_operation_id uuid,p_expected_schema_version integer,p_expected_content_digest text)
returns jsonb language sql volatile security invoker set search_path = ''
return private.open_lesson_impl(p_lesson_id,p_operation_id,p_expected_schema_version,p_expected_content_digest);

alter function private.open_lesson_impl(text,uuid,integer,text) owner to testerlab_writer;

create function api.open_practice(p_practice_id text, p_operation_id uuid,p_expected_schema_version integer,p_expected_content_digest text)
returns jsonb language sql volatile security invoker set search_path = ''
return private.open_practice_impl(p_practice_id,p_operation_id,p_expected_schema_version,p_expected_content_digest);

alter function private.open_practice_impl(text,uuid,integer,text) owner to testerlab_writer;

create function api.set_bookmark(p_operation_id uuid, p_target_type text, p_target_id text, p_bookmarked boolean,p_expected_schema_version integer,p_expected_content_digest text)
returns jsonb language sql volatile security invoker set search_path = ''
return private.set_bookmark_impl(p_operation_id,p_target_type,p_target_id,p_bookmarked,p_expected_schema_version,p_expected_content_digest);

alter function private.set_bookmark_impl(uuid,text,text,boolean,integer,text) owner to testerlab_writer;

create function api.save_artifact(p_operation_id uuid, p_artifact_id uuid, p_practice_id text, p_artifact_type text, p_title text, p_content jsonb, p_schema_version integer,p_expected_schema_version integer,p_expected_content_digest text)
returns jsonb language sql volatile security invoker set search_path = ''
return private.save_artifact_impl(p_operation_id,p_artifact_id,p_practice_id,p_artifact_type,p_title,p_content,p_schema_version,p_expected_schema_version,p_expected_content_digest);

alter function private.save_artifact_impl(uuid,uuid,text,text,text,jsonb,integer,integer,text) owner to testerlab_writer;

revoke all on function
  private.open_lesson_impl(text,uuid,integer,text),
  api.open_lesson(text,uuid,integer,text),
  private.open_practice_impl(text,uuid,integer,text),
  api.open_practice(text,uuid,integer,text),
  private.set_bookmark_impl(uuid,text,text,boolean,integer,text),
  api.set_bookmark(uuid,text,text,boolean,integer,text),
  private.save_artifact_impl(uuid,uuid,text,text,text,jsonb,integer,integer,text),
  api.save_artifact(uuid,uuid,text,text,text,jsonb,integer,integer,text)
from public,anon,authenticated,service_role,testerlab_registration_writer,testerlab_question_reader,testerlab_quiz_grader;
grant execute on function
  private.open_lesson_impl(text,uuid,integer,text),
  api.open_lesson(text,uuid,integer,text),
  private.open_practice_impl(text,uuid,integer,text),
  api.open_practice(text,uuid,integer,text),
  private.set_bookmark_impl(uuid,text,text,boolean,integer,text),
  api.set_bookmark(uuid,text,text,boolean,integer,text),
  private.save_artifact_impl(uuid,uuid,text,text,text,jsonb,integer,integer,text),
  api.save_artifact(uuid,uuid,text,text,text,jsonb,integer,integer,text)
to authenticated;
revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;
