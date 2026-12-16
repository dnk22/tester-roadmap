-- WEB-06.4 equivalent target physical/ACL audit. The historical 001 assertions
-- also run unchanged against the immutable BE-02 eleven-migration prefix.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select no_plan();

select is(
  (select array_agg(format('%I.%I', n.nspname, c.relname) order by n.nspname collate "C", c.relname collate "C")
   from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname in ('api', 'platform', 'private') and c.relkind in ('r', 'p')),
  array[
    'platform.activity_daily', 'platform.assessment_definitions', 'platform.bookmarks',
    'platform.content_domains', 'platform.content_lessons', 'platform.content_modules',
    'platform.content_practice_lessons', 'platform.content_practices', 'platform.lesson_progress',
    'platform.module_quiz_passes', 'platform.practice_artifacts', 'platform.practice_attempts',
    'platform.practice_progress', 'platform.question_bank', 'platform.question_progress',
    'platform.quiz_attempt_answers', 'platform.quiz_attempts', 'private.content_registry_state',
    'private.operation_receipts', 'private.quiz_assignments', 'private.retention_policies',
    'private.user_import_state'
  ], 'exact 22-table target inventory, no legacy/demo registry'
);
select is(
  (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname in ('api', 'platform', 'private') and c.relkind in ('r', 'p') and c.relrowsecurity),
  22::bigint, 'every target application table enables RLS'
);
select is(
  (select array_agg(c.relname::text order by c.relname collate "C")
   from pg_class c where c.relnamespace = 'api'::regnamespace and c.relkind = 'v'
     and c.reloptions @> array['security_invoker=true']),
  array['bookmarks', 'daily_activity', 'lesson_progress', 'module_quiz_passes',
    'practice_artifacts', 'practice_history', 'practice_progress', 'question_progress',
    'quiz_attempt_answers', 'quiz_history'],
  'all ten named API views remain security invoker'
);
select is((select count(*) from pg_class where relnamespace = 'api'::regnamespace and relkind = 'v'),
  10::bigint, 'unlisted views are not added to the exposed schema');

select is(
  (select array_agg(p.proname::text order by p.proname collate "C") from pg_proc p
   where p.pronamespace = 'api'::regnamespace),
  array['create_quiz_assignment', 'delete_artifact', 'get_artifact_detail', 'get_bootstrap',
    'get_content_registry_state', 'get_lesson_status_map', 'get_practice_attempt_detail',
    'get_progress_summary', 'get_published_questions', 'get_question_bank_summary',
    'get_quiz_assignment', 'get_quiz_attempt_detail', 'get_recent_activity', 'grade_quiz',
    'import_guest_data', 'open_lesson', 'open_practice', 'save_artifact', 'set_bookmark',
    'submit_practice', 'submit_quiz'],
  'only the 21 reviewed RPCs exist; no duplicate legacy overload'
);
select is(
  (select array_agg(p.proname::text order by p.proname collate "C") from pg_proc p
   where p.pronamespace = 'api'::regnamespace and has_function_privilege('anon', p.oid, 'execute')),
  array['get_content_registry_state', 'get_published_questions', 'get_question_bank_summary', 'grade_quiz'],
  'the four public read/grade RPCs are the exact anonymous allowlist'
);
select ok(not exists (
  select from pg_proc p where p.pronamespace = 'api'::regnamespace and (
    p.prosecdef or (p.proconfig @> array['search_path=""']) is distinct from true or
    has_function_privilege('service_role', p.oid, 'execute') or
    exists (select from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
      where x.grantee = 0 or (x.grantee <> p.proowner and x.is_grantable)))
), 'API RPCs are invokers with fixed search path and no PUBLIC or grant option');
select ok(
  to_regprocedure('api.get_question_bank_summary(jsonb)') is not null and
  to_regprocedure('api.get_published_questions(jsonb,jsonb,integer)') is not null and
  to_regprocedure('api.get_bootstrap(integer,text)') is not null and
  to_regprocedure('api.get_progress_summary(text,text,integer,text)') is not null and
  to_regprocedure('api.import_guest_data(uuid,text,integer,jsonb,integer,text)') is not null and
  to_regprocedure('api.open_lesson(text,uuid,integer,text)') is not null and
  to_regprocedure('api.grade_quiz(jsonb,jsonb)') is not null and
  to_regprocedure('api.create_quiz_assignment(uuid,jsonb)') is not null and
  to_regprocedure('api.submit_quiz(uuid,jsonb)') is not null and
  to_regprocedure('api.submit_practice(uuid,text,integer,integer,timestamptz,jsonb,integer,text)') is not null,
  'Quiz signatures are independent; non-Quiz expected registry state and fixed replay retained'
);
select ok(not exists (
  select from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname in ('api','platform','private') and p.prosrc ~* '\mdemo_content_registry\M'
), 'no active application routine reaches the retired Demo registry');

-- Verify target column changes and protection of the same BE-02 write cases.
select is(
  (select jsonb_object_agg(n.nspname || '.' || c.relname || '.' || a.attname,
      pg_catalog.format_type(a.atttypid,a.atttypmod) || ':' || a.attnotnull)
   from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_namespace n on n.oid=c.relnamespace
   where (n.nspname,c.relname,a.attname) in (
     ('platform','question_progress','last_question_version'),
     ('platform','quiz_attempts','purpose'),
     ('platform','quiz_attempts','assessment_version'),
     ('platform','quiz_attempt_answers','question_version'),
     ('platform','quiz_attempt_answers','position'),
     ('platform','quiz_attempt_answers','question_snapshot'),
     ('platform','practice_attempts','practice_version'),
     ('platform','practice_attempts','engine_version'),
     ('private','operation_receipts','operation_stage')
   )),
  '{"platform.question_progress.last_question_version":"integer:true",
    "platform.quiz_attempts.purpose":"text:true",
    "platform.quiz_attempts.assessment_version":"integer:false",
    "platform.quiz_attempt_answers.question_version":"integer:true",
    "platform.quiz_attempt_answers.position":"integer:true",
    "platform.quiz_attempt_answers.question_snapshot":"jsonb:false",
    "platform.practice_attempts.practice_version":"integer:true",
    "platform.practice_attempts.engine_version":"integer:true",
    "private.operation_receipts.operation_stage":"text:true"}'::jsonb,
  'versioned target fields, ordered answers, import-only nullable snapshot and receipt stage'
);
select is((select pg_get_constraintdef(oid) from pg_constraint
   where conrelid = 'private.operation_receipts'::regclass and contype = 'p'),
  'PRIMARY KEY (user_id, operation_id, operation_stage)', 'resource receipts bind owner, operation and stage');
select ok(not has_column_privilege('authenticated','platform.question_bank','correct_answer_ids','select')
  and not has_column_privilege('authenticated','platform.question_bank','explanation','select')
  and not has_column_privilege('authenticated','platform.practice_artifacts','content','select')
  and not has_column_privilege('authenticated','platform.practice_attempts','result_summary','select')
  and not has_table_privilege('authenticated','private.operation_receipts','select')
  and not has_table_privilege('authenticated','private.user_import_state','select'),
  'client still cannot directly read bank answers, private receipts or bounded detail fields');
select is((select concat_ws('/',quiz_history_limit,practice_history_limit,recent_activity_limit)
   from private.retention_policies where policy_key='DEFAULT'), '100/50/100',
   'immutable user-data retention defaults');
select is((select count(*) from private.content_registry_state), 0::bigint,
  'no activation was seeded by replay');
select is((select count(*) from platform.question_bank), 0::bigint,
  'ordinary migration replay does not seed the bank');

insert into auth.users (id) values
  ('00000000-0000-4000-8000-000000064001'), ('00000000-0000-4000-8000-000000064002');
insert into platform.lesson_progress (user_id, lesson_id) values
  ('00000000-0000-4000-8000-000000064001','target-owner-a'),
  ('00000000-0000-4000-8000-000000064002','target-owner-b');
insert into platform.quiz_attempts
   (id,user_id,purpose,scope_type,scope_id,quiz_mode,assessment_version,total_questions,
    correct_answers,incorrect_answers,started_at)
values ('00000000-0000-4000-8000-000000064020','00000000-0000-4000-8000-000000064002',
        'LESSON_QUIZ','LESSON','target-owner-b','RANDOM',1,1,1,0,now());
insert into platform.quiz_attempt_answers
   (attempt_id,question_id,question_version,position,selected_answer_ids,is_correct)
values ('00000000-0000-4000-8000-000000064020','target-question-b',1,1,'["selected"]',true);

select throws_ok($$update platform.lesson_progress set status='COMPLETED'$$,
  '23514', null, 'completion requires a completion time');
select throws_ok($$insert into platform.question_progress
  (user_id,question_id,last_question_version,last_result,attempt_count,correct_count,incorrect_count)
  values ('00000000-0000-4000-8000-000000064001','target-question-a',1,'CORRECT',1,0,1)$$,
  '23514', null, 'question progress counters must agree with verdict');
select throws_ok($$update platform.quiz_attempt_answers set selected_answer_ids='{}'$$,
  '23514', null, 'answer sets require a non-empty JSON array');
select throws_ok($$update platform.quiz_attempt_answers set position=0$$,
  '23514', null, 'answer positions are one-based');

set local role anon;
select throws_ok($$select lesson_id from api.lesson_progress$$, '42501', null, 'anon cannot read account views');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000064001","role":"authenticated"}';
select is((select array_agg(lesson_id) from api.lesson_progress), array['target-owner-a'],
  'A sees only A progress');
select is((select count(*) from api.quiz_attempt_answers), 0::bigint, 'A cannot see B quiz answers');
select throws_ok($$update api.lesson_progress set status='COMPLETED'$$,
  '42501', null, 'client cannot write progress through a view');
select throws_ok($$select payload_hash from private.operation_receipts$$,
  '42501', null, 'client cannot read private receipt payloads');
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000064002","role":"authenticated"}';
select is((select array_agg(lesson_id) from api.lesson_progress), array['target-owner-b'],
  'B sees only B progress');
select is((select count(*) from api.quiz_attempt_answers), 1::bigint, 'B can read B quiz answers');
reset role;

set local role testerlab_writer;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000064001","role":"authenticated"}';
do $$
begin
  if (select array_agg(lesson_id) from platform.lesson_progress) is distinct from array['target-owner-a'] then
    raise exception 'writer did not retain caller ownership';
  end if;
  begin
    insert into platform.lesson_progress (user_id,lesson_id)
    values ('00000000-0000-4000-8000-000000064002','forged-next-lesson');
    raise exception 'writer unexpectedly inserted for a different owner';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;
reset role;
select pass('writer sees and writes only rows for the caller without added test role access');

delete from auth.users where id='00000000-0000-4000-8000-000000064002';
select is((select count(*) from platform.quiz_attempt_answers),0::bigint,
  'owner deletion cascades to quiz answers');
select is((select count(*) from platform.lesson_progress),1::bigint,
  'owner cascade preserves unrelated account data');

select * from finish();
rollback;
