-- BE-02.3 implements the first owner-scoped mutation only.
-- No auth trigger: BE-02.6 will create registration eligibility.
grant usage on schema auth to testerlab_writer;
grant execute on function auth.uid() to testerlab_writer;
grant select (id) on auth.users to testerlab_writer;

grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;
alter default privileges for role testerlab_writer
  revoke execute on functions from public, anon, authenticated;

create function private.open_lesson_impl(p_lesson_id text, p_operation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
set lock_timeout = '3s'
as $function$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz;
  v_hash text;
  v_receipt private.operation_receipts%rowtype;
  v_progress platform.lesson_progress%rowtype;
begin
  if v_uid is null or not exists (select 1 from auth.users as u where u.id = v_uid) then
    raise exception using errcode = 'P0001', message = 'UNAUTHENTICATED';
  end if;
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
    where r.user_id = v_uid and r.operation_id = p_operation_id;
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
    (user_id, operation_id, operation_type, payload_hash, processed_at)
  values (v_uid, p_operation_id, 'OPEN_LESSON', v_hash, v_now);

  return pg_catalog.jsonb_build_object(
    'lessonId', v_progress.lesson_id, 'status', v_progress.status,
    'startedAt', v_progress.started_at, 'completedAt', v_progress.completed_at,
    'lastAccessedAt', v_progress.last_accessed_at, 'updatedAt', v_progress.updated_at
  );
end;
$function$;
alter function private.open_lesson_impl(text, uuid) owner to testerlab_writer;
revoke all on function private.open_lesson_impl(text, uuid) from public, anon, authenticated;
revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;

create function api.open_lesson(p_lesson_id text, p_operation_id uuid)
returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.open_lesson_impl(p_lesson_id, p_operation_id);
$function$;
revoke all on function api.open_lesson(text, uuid) from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.open_lesson_impl(text, uuid) to authenticated;
grant execute on function api.open_lesson(text, uuid) to authenticated;
