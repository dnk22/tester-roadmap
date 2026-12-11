begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select no_plan();

select ok(has_function_privilege('authenticated','api.get_bootstrap()','EXECUTE')
  and not has_function_privilege('anon','api.get_bootstrap()','EXECUTE'),
  'only authenticated accounts can load bootstrap');
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000330'),('00000000-0000-4000-8000-000000000331');
insert into platform.lesson_progress
  (user_id,lesson_id,status,started_at,completed_at,last_accessed_at,updated_at)
values ('00000000-0000-4000-8000-000000000330','demo-request-response','COMPLETED',
  now()-interval '2 days',now()-interval '1 day',now()-interval '1 day',now()-interval '1 day'),
 ('00000000-0000-4000-8000-000000000330','demo-markdown','IN_PROGRESS',
  now()-interval '1 hour',null,now()-interval '1 hour',now()-interval '1 hour');
set local role authenticated;
do $$
declare state jsonb;
begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000330","role":"authenticated"}', true);
  state := api.get_bootstrap();
  if state->'lessonStatusMap' is distinct from '{"demo-request-response":"COMPLETED","demo-markdown":"IN_PROGRESS"}'::jsonb
     or state->>'lastAccessedLessonId' is distinct from 'demo-markdown'
     or state#>>'{summary,completedLessons}' is distinct from '0'
     or state ? 'email' or state ? 'userId' then
    raise exception 'incorrect authenticated bootstrap projection';
  end if;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000331","role":"authenticated"}', true);
  state := api.get_bootstrap();
  if state->'lessonStatusMap' is distinct from '{}'::jsonb or state->'lastAccessedLessonId' is distinct from 'null'::jsonb then
    raise exception 'other owner saw private navigation state';
  end if;
end;
$$;
reset role;
select pass('bootstrap keeps visible demo navigation owner-specific and excludes it from formal totals');
select is((select count(*) from private.operation_receipts),0::bigint,'bootstrap read has no write receipt');
select is((select count(*) from platform.lesson_progress),2::bigint,'bootstrap read does not create or open lessons');
select * from finish();
rollback;
