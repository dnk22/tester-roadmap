begin;

create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select no_plan();

select ok(
  has_function_privilege('authenticated', 'api.open_lesson(text,uuid)', 'EXECUTE')
  and not has_function_privilege('anon', 'api.open_lesson(text,uuid)', 'EXECUTE')
  and not has_function_privilege('anon', 'private.open_lesson_impl(text,uuid)', 'EXECUTE'),
  'open lesson functions are authenticated-only'
);
select is(
  (select rolname from pg_proc p join pg_roles r on r.oid = p.proowner
   where p.oid = 'private.open_lesson_impl(text,uuid)'::regprocedure and p.prosecdef
     and p.proconfig @> array['search_path=""', 'TimeZone=UTC', 'lock_timeout=3s']),
  'testerlab_writer'::name, 'private implementation has dedicated owner and fixed search path'
);
select ok(
  has_function_privilege('testerlab_writer', 'private.current_auth_user_exists()', 'EXECUTE')
  and not has_schema_privilege('testerlab_writer', 'auth', 'USAGE')
  and not has_column_privilege('testerlab_writer', 'auth.users', 'id', 'SELECT')
  and not has_table_privilege('testerlab_writer', 'auth.users', 'SELECT'),
  'writer checks Auth existence only through its internal helper'
);

insert into auth.users (id) values ('00000000-0000-4000-8000-000000000010'),
  ('00000000-0000-4000-8000-000000000011');
insert into private.user_import_state (user_id, eligible_until, registration_proof_hash)
values ('00000000-0000-4000-8000-000000000010', now() + interval '10 minutes', repeat('a', 64));

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000010","role":"authenticated"}';
do $$
declare
  first_result jsonb;
  duplicate jsonb;
begin
  if exists (select from api.lesson_progress) then
    raise exception 'read returned progress for an unopened lesson';
  end if;
  begin
    perform api.open_lesson('missing', '00000000-0000-4000-8000-000000000030');
    raise exception 'unknown lesson was accepted';
  exception when raise_exception then
    if sqlerrm <> 'CONTENT_NOT_FOUND' then raise; end if;
  end;
  first_result := api.open_lesson('demo-request-response', '00000000-0000-4000-8000-000000000030');
  if (first_result->>'status', first_result->>'lessonId')
       is distinct from ('IN_PROGRESS', 'demo-request-response')
       or first_result->'completedAt' <> 'null'::jsonb
       or first_result->>'startedAt' is distinct from first_result->>'lastAccessedAt' then
    raise exception 'unexpected first open DTO';
  end if;
  duplicate := api.open_lesson('demo-request-response', '00000000-0000-4000-8000-000000000030');
  if duplicate->>'status' is distinct from 'ALREADY_PROCESSED' then
    raise exception 'open replay did not acknowledge original receipt';
  end if;
  if (select extract(epoch from last_accessed_at) from api.lesson_progress)
       <> extract(epoch from (first_result->>'lastAccessedAt')::timestamptz) then
    raise exception 'open replay changed last access';
  end if;
  begin
    perform api.open_lesson('demo-markdown', '00000000-0000-4000-8000-000000000030');
    raise exception 'different payload using same operation ID was accepted';
  exception when raise_exception then
    if sqlerrm <> 'OPERATION_CONFLICT' then raise; end if;
  end;
end;
$$;
reset role;
select pass('open creates IN_PROGRESS and replay/conflict do not update progress');
select is((select count(*) from private.operation_receipts), 1::bigint, 'one receipt persisted');
select is((select status from private.user_import_state), 'EXPIRED', 'accepted normal mutation closes import eligibility');

update platform.lesson_progress
   set status = 'COMPLETED',
       started_at = started_at - interval '1 minute',
       completed_at = started_at - interval '30 seconds',
       last_accessed_at = last_accessed_at - interval '10 seconds';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000010","role":"authenticated"}';
do $$
declare
  old_access timestamptz;
  old_completion timestamptz;
  reopened jsonb;
begin
  select last_accessed_at, completed_at into old_access, old_completion from api.lesson_progress;
  reopened := api.open_lesson('demo-request-response', '00000000-0000-4000-8000-000000000031');
  if reopened->>'status' is distinct from 'COMPLETED'
      or (reopened->>'completedAt')::timestamptz is distinct from old_completion
      or (reopened->>'lastAccessedAt')::timestamptz <= old_access then
    raise exception 'reopen failed to preserve completion or refresh last-access timestamp';
  end if;
end;
$$;
reset role;
select pass('reopening preserves completion and records a later access');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000011","role":"authenticated"}';
do $$
begin
  if exists (select from api.lesson_progress) then
    raise exception 'B unexpectedly saw another owner';
  end if;
  if api.open_lesson('demo-markdown', '00000000-0000-4000-8000-000000000030')->>'status'
      is distinct from 'IN_PROGRESS' then
    raise exception 'B could not use own independent operation ID';
  end if;
end;
$$;
reset role;
select pass('each owner has independent progress and receipt scope');

delete from auth.users where id = '00000000-0000-4000-8000-000000000011';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000011","role":"authenticated"}';
do $$
begin
  begin
    perform api.open_lesson('demo-markdown', '00000000-0000-4000-8000-000000000032');
    raise exception 'stale deleted identity was accepted';
  exception when raise_exception then
    if sqlerrm <> 'UNAUTHENTICATED' then raise; end if;
  end;
end;
$$;
reset role;
select pass('deleted Auth identity cannot mutate with old session context');

select * from finish();
rollback;
