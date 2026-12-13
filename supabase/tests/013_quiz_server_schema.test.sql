begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public, pg_catalog;
select plan(10);

select is((select data_type::text from information_schema.columns
  where table_schema = 'api' and table_name = 'question_progress' and column_name = 'last_question_version'),
  'integer', 'question progress invoker view transports numeric versions');
select is((select data_type::text from information_schema.columns
  where table_schema = 'api' and table_name = 'quiz_history' and column_name = 'assessment_version'),
  'integer', 'summary transports numeric assessment versions');
select ok(not exists (select from information_schema.columns
  where table_schema='api' and table_name in ('quiz_history','quiz_attempt_answers')
    and column_name = 'question_snapshot'), 'history views cannot expose a full snapshot');
select ok(not has_table_privilege('authenticated','private.quiz_assignments','SELECT')
  and not has_any_column_privilege('anon','platform.module_quiz_passes','SELECT')
  and not has_any_column_privilege('authenticated','platform.module_quiz_passes','INSERT,UPDATE'),
  'private assignments and durable passes do not grant client writes');

insert into auth.users(id) values ('00000000-0000-4000-8000-000000040300');
insert into private.operation_receipts (user_id,operation_id,operation_stage,operation_type,payload_hash) values
  ('00000000-0000-4000-8000-000000040300','00000000-0000-4000-8000-000000040301','QUIZ_CREATE','CREATE_QUIZ_ASSIGNMENT',repeat('a',64));
select lives_ok($q$insert into private.operation_receipts
  (user_id,operation_id,operation_stage,operation_type,payload_hash) values
  ('00000000-0000-4000-8000-000000040300','00000000-0000-4000-8000-000000040301','MUTATION','SUBMIT_QUIZ',repeat('b',64))$q$,
  'same owner and UUID can have separate quiz create and mutation receipts');
select throws_ok($q$insert into private.operation_receipts
  (user_id,operation_id,operation_stage,operation_type,payload_hash) values
  ('00000000-0000-4000-8000-000000040300','00000000-0000-4000-8000-000000040302','MUTATION','CREATE_QUIZ_ASSIGNMENT',repeat('b',64))$q$,
  '23514',null,'receipt stage and operation type must agree');
select throws_ok($q$insert into private.operation_receipts
  (user_id,operation_id,operation_stage,operation_type,payload_hash) values
  ('00000000-0000-4000-8000-000000040300','00000000-0000-4000-8000-000000040301','MUTATION','OPEN_LESSON',repeat('c',64))$q$,
  '23505',null,'mutation stage still has one operation per owner and UUID');
select ok(not private.valid_quiz_identity('LESSON_QUIZ','MODULE','module','RANDOM',1)
  and not private.valid_quiz_identity('MODULE_QUIZ','MODULE','module','ALL',1)
  and not private.valid_quiz_identity('CUSTOM_QUIZ','GLOBAL','wrong','RANDOM',null)
  and private.valid_quiz_identity('CUSTOM_QUIZ','LESSON','lesson','ALL',null),
  'purpose, scope, mode and applicability constraints match the target');
select lives_ok($q$insert into platform.module_quiz_passes
  (user_id,module_id,assessment_version,passed_at,attempt_id) values
  ('00000000-0000-4000-8000-000000040300','fixture-module',2,now(),'00000000-0000-4000-8000-000000040304')$q$,
  'module pass does not require the historical attempt to remain stored');
select ok((select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in ('platform','private') and c.relkind = 'r') = 22
  and to_regclass('private.quiz_assignments') is not null
  and to_regclass('platform.module_quiz_passes') is not null
  and to_regclass('private.demo_content_registry') is null,
  'both quiz tables exist within the final 22 after guarded Demo retirement');

select * from finish();
rollback;
