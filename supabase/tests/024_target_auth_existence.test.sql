-- Target counterpart to the unchanged 009 baseline.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select plan(16);

select ok((
  select p.prosecdef and p.pronargs = 0 and p.prorettype = 'boolean'::regtype
    and p.proconfig @> array['search_path=""'] and o.rolname = 'postgres'
  from pg_proc p join pg_roles o on o.oid = p.proowner
  where p.oid = 'private.current_auth_user_exists()'::regprocedure
), 'existence helper is a fixed-path boolean definer under the migration owner');
select ok((
  select not p.prosecdef and p.pronargs = 0 and p.prorettype = 'uuid'::regtype
    and p.proconfig @> array['search_path=""']
  from pg_proc p where p.oid = 'private.request_auth_uid()'::regprocedure
), 'request UID adapter is a fixed-path invoker');
select ok(
  has_function_privilege('testerlab_writer', 'private.current_auth_user_exists()', 'EXECUTE')
  and has_function_privilege('testerlab_writer', 'private.request_auth_uid()', 'EXECUTE')
  and not has_function_privilege('anon', 'private.current_auth_user_exists()', 'EXECUTE')
  and not has_function_privilege('authenticated', 'private.current_auth_user_exists()', 'EXECUTE')
  and not has_function_privilege('testerlab_registration_writer', 'private.current_auth_user_exists()', 'EXECUTE')
  and not has_function_privilege('authenticated', 'private.request_auth_uid()', 'EXECUTE'),
  'only the business writer can invoke the internal functions'
);
select is((
  select count(*) from pg_proc p, lateral aclexplode(p.proacl) acl
  where p.oid in ('private.current_auth_user_exists()'::regprocedure, 'private.request_auth_uid()'::regprocedure)
    and acl.grantee <> p.proowner and acl.grantee <> 'testerlab_writer'::regrole
), 0::bigint, 'no extra explicit or PUBLIC helper execution grants');
select ok((
  select not r.rolsuper and not r.rolbypassrls and not r.rolcanlogin
  from pg_roles r where r.rolname = 'testerlab_writer'
) and not has_schema_privilege('testerlab_writer', 'private', 'CREATE')
  and not exists (
    select from pg_auth_members where roleid = 'testerlab_writer'::regrole
      and member = 'postgres'::regrole and (set_option or inherit_option)
  ),
  'no writer elevation, lingering CREATE, or inherited migration-role access');
select ok(
  not has_column_privilege('testerlab_writer', 'auth.users', 'id', 'SELECT')
  and not has_column_privilege('testerlab_writer', 'auth.users', 'email', 'SELECT')
  and not has_table_privilege('testerlab_writer', 'auth.users', 'SELECT')
  and not has_column_privilege('authenticated', 'auth.users', 'id', 'SELECT')
  and not has_column_privilege('anon', 'auth.users', 'id', 'SELECT'),
  'there is no direct Auth-table access for writer or clients'
);

insert into private.content_registry_state
  (schema_version, content_digest, source_revision, synced_at, question_bank_revision)
values (1, repeat('a',64), repeat('b',40), now(), 1);
insert into platform.content_domains values ('auth-target-topic','published');
insert into platform.content_modules values ('auth-target-chapter','auth-target-topic','published');
insert into platform.content_lessons values ('auth-target-lesson','auth-target-chapter',1,'published');

insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000000901'),
  ('00000000-0000-4000-8000-000000000902');

set local role testerlab_writer;
set local request.jwt.claims = '{}';
do $test$
begin
  if private.current_auth_user_exists() or private.request_auth_uid() is not null then
    raise exception 'missing caller accepted by the Auth helper';
  end if;
end;
$test$;
reset role;
select pass('writer cannot resolve an actor without a verified UID');

set local role testerlab_writer;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000901","role":"authenticated"}';
do $test$
begin
  if not private.current_auth_user_exists()
    or private.require_learning_actor() is distinct from '00000000-0000-4000-8000-000000000901'::uuid then
    raise exception 'existing owner failed the Auth helper';
  end if;
  begin
    perform id from auth.users;
    raise exception 'writer unexpectedly read the Auth table';
  exception when insufficient_privilege then null;
  end;
end;
$test$;
reset role;
select pass('writer recognizes only the request UID without direct Auth-table access');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000901","role":"authenticated"}';
do $test$
begin
  begin
    perform private.current_auth_user_exists();
    raise exception 'authenticated caller unexpectedly executed the Auth helper';
  exception when insufficient_privilege then null;
  end;
  perform api.open_lesson('auth-target-lesson','00000000-0000-4000-8000-000000000903',1,repeat('a',64));
end;
$test$;
reset role;
select pass('authenticated user can open a lesson but cannot execute the helper');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000902","role":"authenticated"}';
do $test$
begin
  if exists (select from api.lesson_progress)
    or coalesce(api.get_bootstrap(1,repeat('a',64))->'lessonStatusMap', 'null') <> '{}'::jsonb then
    raise exception 'second owner saw first owner progress';
  end if;
end;
$test$;
reset role;
select pass('the second account cannot read the first account');

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
do $test$
begin
  begin
    perform private.current_auth_user_exists();
    raise exception 'anonymous caller unexpectedly executed the Auth helper';
  exception when insufficient_privilege then null;
  end;
  begin
    perform api.open_lesson('auth-target-lesson','00000000-0000-4000-8000-000000000904',1,repeat('a',64));
    raise exception 'anonymous caller unexpectedly opened a lesson';
  exception when insufficient_privilege then null;
  end;
end;
$test$;
reset role;
select pass('anonymous caller rejected at both the helper and mutation boundary');

delete from auth.users where id = '00000000-0000-4000-8000-000000000901';

set local role testerlab_writer;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000901","role":"authenticated"}';
do $test$
begin
  if private.current_auth_user_exists() then
    raise exception 'Auth helper accepted the removed UID from surviving claims';
  end if;
end;
$test$;
reset role;
select pass('deleted account is rejected even with its original claims');

set local role authenticated;
do $test$
begin
  begin
    perform api.get_bootstrap(1,repeat('a',64));
    raise exception 'deleted identity unexpectedly loaded bootstrap';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'UNAUTHENTICATED' then raise; end if;
  end;
  begin
    perform api.open_lesson('auth-target-lesson','00000000-0000-4000-8000-000000000904',1,repeat('a',64));
    raise exception 'deleted identity unexpectedly opened a lesson';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'UNAUTHENTICATED' then raise; end if;
  end;
  begin
    perform api.submit_quiz(
      '00000000-0000-4000-8000-000000000905', '[]'::jsonb
    );
    raise exception 'deleted identity unexpectedly reached quiz validation';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'UNAUTHENTICATED' then raise; end if;
  end;
end;
$test$;
reset role;
select pass('deleted UID rejected before bootstrap, direct lesson and direct quiz operations');

select is((select count(*) from platform.lesson_progress), 0::bigint,
  'deletion cascades and later requests could not recreate progress');
select is((select count(*) from private.operation_receipts), 0::bigint,
  'denied requests did not persist receipts');
select is((select count(*) from auth.users where id = '00000000-0000-4000-8000-000000000902'), 1::bigint,
  'the other Auth account remains intact');

select * from finish();
rollback;
