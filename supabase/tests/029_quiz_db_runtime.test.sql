-- QB-RUNTIME-01. The active registry deliberately differs from a potential
-- newer FE. Only the 72 published rows in this transaction may be used.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public, pg_catalog;
select no_plan();

select ok((select p.prosecdef and p.proowner = 'testerlab_writer'::regrole
    and p.proconfig @> array['search_path=""'] and not exists (
      select from aclexplode(p.proacl) where grantee not in
        (p.proowner, 'testerlab_question_reader'::regrole, 'testerlab_quiz_grader'::regrole)
    ) from pg_proc p where p.oid = 'private.quiz_assessment_metadata(text,text)'::regprocedure)
    and not has_any_column_privilege('testerlab_question_reader','platform.assessment_definitions','SELECT')
    and not has_any_column_privilege('testerlab_quiz_grader','platform.assessment_definitions','SELECT'),
  'assessment projection grants no new table or client privileges');
select ok(not exists (
  select from pg_proc p where p.oid in (
    'private.validate_guest_assessment(jsonb,jsonb)'::regprocedure,
    'private.quiz_scope_revision(text,text)'::regprocedure
  ) and (p.prosecdef or has_function_privilege('anon',p.oid,'execute')
      or has_function_privilege('authenticated',p.oid,'execute')
      or has_function_privilege('service_role',p.oid,'execute'))
), 'internal validators are invokers with no client access');

insert into auth.users(id) values ('00000000-0000-4000-8000-000000029001');
insert into private.content_registry_state(schema_version,content_digest,source_revision,synced_at,question_bank_revision)
values(1,repeat('a',64),repeat('b',40),now(),1);
insert into platform.content_domains values ('d','published');
insert into platform.content_modules values ('m','d','published'),('unrelated','d','published');
insert into platform.content_lessons values
  ('l-one','m',1,'published'), ('l-two','m',1,'published'), ('l-hidden','m',1,'archived'),
  ('l-empty','unrelated',1,'published');
insert into platform.assessment_definitions(purpose,lesson_id,module_id,question_count,version) values
  ('LESSON_QUIZ','l-one',null,1,2), ('MODULE_QUIZ',null,'m',1,4);
insert into platform.question_bank
  (id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,version,status)
select 'q-' || n,case when n<=36 then 'l-one' else 'l-two' end,'SINGLE_CHOICE','beginner',
  'Question '||n,'[{"id":"a","content":"A"},{"id":"b","content":"B"}]',
  '["a"]','Feedback',1,'published' from generate_series(1,72) n;

set local role anon;
select is(api.get_question_bank_summary('{"scopeType":"GLOBAL","scopeId":"global"}')->>'total',
  '72','global pool availability reflects published data only');
select is(jsonb_array_length(api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',null,100)->'questions'),
  72,'all published presentations readable');
select is(api.get_question_bank_summary('{"scopeType":"MODULE","scopeId":"m"}')->'assessment',
  '{"version":4,"questionCount":1,"lessonIds":["l-one","l-two"]}'::jsonb,
  'module definition lists every published lesson even if configured count is smaller');
select is(api.get_question_bank_summary('{"scopeType":"LESSON","scopeId":"l-one"}')->'assessment',
  '{"version":2,"questionCount":1,"lessonIds":["l-one"]}'::jsonb, 'lesson definition from DB');
select is(api.get_question_bank_summary('{"scopeType":"LESSON","scopeId":"l-two"}')->'assessment',
  'null'::jsonb,'no invented designated definition');
select is(api.get_question_bank_summary('{"scopeType":"LESSON","scopeId":"l-empty"}')->>'total',
  '0','existing scope without eligible questions is empty');
select throws_ok($q$select api.get_question_bank_summary('{"scopeType":"LESSON","scopeId":"l-new"}')$q$,
  'P0001','CONTENT_NOT_FOUND','an FE-only lesson is not published');
select throws_ok($q$select api.get_published_questions('{"scopeType":"LESSON","scopeId":"l-hidden"}')$q$,
  'P0001','CONTENT_NOT_FOUND','archived and unknown scopes have the same denial');
select is(api.grade_quiz('[{"questionId":"q-1","questionVersion":1,"selectedAnswerIds":["a"]}]',
  '{"purpose":"LESSON_QUIZ","scopeId":"l-one","version":2}')->>'correctAnswers','1','current designated lesson grades');
select is(api.grade_quiz('[{"questionId":"q-1","questionVersion":1,"selectedAnswerIds":["a"]},
  {"questionId":"q-37","questionVersion":1,"selectedAnswerIds":["a"]}]',
  '{"purpose":"MODULE_QUIZ","scopeId":"m","version":4}')->>'correctAnswers','2','complete module coverage grades');
select throws_ok($q$select api.grade_quiz('[{"questionId":"q-1","questionVersion":1,"selectedAnswerIds":["a"]}]',
  '{"purpose":"LESSON_QUIZ","scopeId":"l-one","version":1}')$q$,
  'P0001','CONTENT_VERSION_MISMATCH','stale Guest definition cannot confer local completion');
select throws_ok($q$select api.grade_quiz('[{"questionId":"q-37","questionVersion":1,"selectedAnswerIds":["a"]}]',
  '{"purpose":"LESSON_QUIZ","scopeId":"l-one","version":2}')$q$,
  'P0001','CONTENT_VERSION_MISMATCH','Guest assessment refuses unrelated lessons');
select throws_ok($q$select api.grade_quiz('[{"questionId":"q-1","questionVersion":1,"selectedAnswerIds":["a"]},
  {"questionId":"q-2","questionVersion":1,"selectedAnswerIds":["a"]}]',
  '{"purpose":"MODULE_QUIZ","scopeId":"m","version":4}')$q$,
  'P0001','CONTENT_VERSION_MISMATCH','right count with incomplete coverage is rejected');
select throws_ok($q$select api.grade_quiz('[{"questionId":"q-1","questionVersion":1,"selectedAnswerIds":["a"]},
  {"questionId":"q-2","questionVersion":1,"selectedAnswerIds":["a"]}]',
  '{"purpose":"LESSON_QUIZ","scopeId":"l-one","version":2}')$q$,
  'P0001','CONTENT_VERSION_MISMATCH','Guest designated count cannot be overridden');
select throws_ok($q$select api.grade_quiz('[{"questionId":"q-37","questionVersion":1,"selectedAnswerIds":["a"]}]',
  '{"purpose":"LESSON_QUIZ","scopeId":"l-two","version":2}')$q$,
  'P0001','CONTENT_NOT_FOUND','missing assessment blocks only that designated quiz');
select is(api.grade_quiz('[{"questionId":"q-37","questionVersion":1,"selectedAnswerIds":["a"]}]')->>'correctAnswers',
  '1','Custom grade is independent of missing assessment metadata');
reset role;

set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000029001","role":"authenticated"}';
set local role authenticated;
select throws_ok($q$select api.create_quiz_assignment('00000000-0000-4000-8000-000000029101',
  '{"purpose":"LESSON_QUIZ","lessonId":"l-one"}')$q$,'22023','VALIDATION_ERROR',
  'new designated assignment must pin the requested definition');
create temp table fixed as select api.create_quiz_assignment('00000000-0000-4000-8000-000000029101',
  '{"purpose":"LESSON_QUIZ","lessonId":"l-one","assessmentVersion":2}') as result;
reset role;

update platform.assessment_definitions set version = 3 where lesson_id='l-one';
update private.content_registry_state set schema_version=2, content_digest=repeat('c',64);
set local role authenticated;
select is(api.get_quiz_assignment('00000000-0000-4000-8000-000000029101'),
  (select result from fixed),'fixed restore survives assessment and digest changes');
select is(api.create_quiz_assignment('00000000-0000-4000-8000-000000029101',
  '{"purpose":"LESSON_QUIZ","lessonId":"l-one"}'),(select result from fixed),
  'an earlier receipt without an assessment precondition can replay, not reallocate');
select throws_ok($q$select api.create_quiz_assignment('00000000-0000-4000-8000-000000029101',
  '{"purpose":"LESSON_QUIZ","lessonId":"l-one","assessmentVersion":3}')$q$,'P0001','OPERATION_CONFLICT',
  'changed designated version cannot replace the fixed receipt');
select is(api.submit_quiz('00000000-0000-4000-8000-000000029101',
  jsonb_build_array(jsonb_build_object('questionId',(select result #>> '{questions,0,questionId}' from fixed),
    'selectedAnswerIds','["a"]'::jsonb)))->>'passed','true','original assignment grades as assigned');
reset role;
select ok(not exists(select from platform.lesson_progress)
  and (select lessons_completed=0 and quiz_submissions=1 from platform.activity_daily)
  and (select assessment_version=2 from platform.quiz_attempts),
  'historical result does not confer new unversioned lesson credit');

set local role authenticated;
create temp table current_assignment as select api.create_quiz_assignment('00000000-0000-4000-8000-000000029102',
  '{"purpose":"LESSON_QUIZ","lessonId":"l-one","assessmentVersion":3}') as result;
select is(api.submit_quiz('00000000-0000-4000-8000-000000029102',
  jsonb_build_array(jsonb_build_object('questionId',(select result #>> '{questions,0,questionId}' from current_assignment),
    'selectedAnswerIds','["a"]'::jsonb)))->>'passed','true','current assignment passes with newer scoped metadata');
reset role;
select ok((select status='COMPLETED' from platform.lesson_progress where lesson_id='l-one')
  and (select lessons_completed=1 and quiz_submissions=2 from platform.activity_daily),
  'only the valid designated pass advances completion and the daily counter');

select * from finish();
rollback;
