begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(25);

create function pg_temp.quiz_as(p_uid uuid,p_rpc text)
returns jsonb language plpgsql as $$
declare response jsonb;
begin
  perform set_config('request.jwt.claims',jsonb_build_object('sub',p_uid,'role','authenticated')::text,true);
  set local role authenticated;
  execute p_rpc into response;
  reset role;
  return response;
exception when others then
  reset role;
  raise;
end
$$;

insert into auth.users(id) values ('00000000-0000-4000-8000-000000040310'),
  ('00000000-0000-4000-8000-000000040311');
insert into private.user_import_state(user_id,eligible_until,registration_proof_hash)
values ('00000000-0000-4000-8000-000000040310',now()+interval '10 minutes',repeat('a',64));
insert into private.content_registry_state
  (schema_version,content_digest,source_revision,synced_at,question_bank_revision)
  values(1,repeat('d',64),repeat('e',40),now(),2);
insert into platform.content_domains values('fixture-domain','published');
insert into platform.content_modules values ('fixture-module','fixture-domain','published'),
  ('fixture-other-module','fixture-domain','published');
insert into platform.content_lessons values
  ('fixture-lesson-a','fixture-module',1,'published'),('fixture-lesson-b','fixture-module',1,'published'),
  ('fixture-big-lesson','fixture-other-module',1,'published'),
  ('fixture-heavy-lesson','fixture-other-module',1,'published');
insert into platform.assessment_definitions (purpose,lesson_id,module_id,question_count,version)
values ('LESSON_QUIZ','fixture-lesson-a',null,1,1),('MODULE_QUIZ',null,'fixture-module',1,2);

insert into platform.question_bank (
  id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,translations,version,status
) values
  ('q-a','fixture-lesson-a','SINGLE_CHOICE','beginner',E' **VI** \n',
    '[{"id":"a","content":"Có"},{"id":"b","content":"Không"}]','["a"]','VI feedback',
    '{"en":{"translatedFromVersion":2,"content":"EN stem","options":[{"id":"a","content":"Yes"},{"id":"b","content":"No"}],"explanation":"EN feedback"}}',2,'published'),
  ('q-b','fixture-lesson-b','SINGLE_CHOICE','beginner','Second question',
    '[{"id":"a","content":"A"},{"id":"b","content":"B"}]','["a"]','Second feedback',null,1,'published');
insert into platform.question_progress(user_id,question_id,last_question_version,last_result,attempt_count,correct_count,incorrect_count)
values('00000000-0000-4000-8000-000000040310','q-a',1,'INCORRECT',1,0,1);
insert into platform.bookmarks(user_id,target_type,target_id)
values('00000000-0000-4000-8000-000000040310','QUESTION','q-b');

select ok(not has_function_privilege('anon','api.create_quiz_assignment(uuid,jsonb,integer,text)','EXECUTE')
  and not has_function_privilege('anon','api.get_quiz_assignment(uuid)','EXECUTE'),
  'anonymous role cannot create or restore an Account assignment');
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040320','{"purpose":"MODULE_QUIZ","moduleId":"fixture-module"}',1,repeat('f',64))$q$)$t$,
  'P0001','CONTENT_NOT_READY','new assignment refuses wrong expected manifest');
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040320','{"purpose":"MODULE_QUIZ","moduleId":"fixture-module","attemptId":"client"}',1,repeat('d',64))$q$)$t$,
  '22023','VALIDATION_ERROR','duplicate attempt ID is not accepted in request body');

select ok((select status='ELIGIBLE' and processed_at is null from private.user_import_state
  where user_id='00000000-0000-4000-8000-000000040310'),'failed create does not close a valid registration grant');

create temp table assignment_evidence as select pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$
  select api.create_quiz_assignment('00000000-0000-4000-8000-000000040320',
    '{"purpose":"MODULE_QUIZ","moduleId":"fixture-module"}',1,repeat('d',64))
$q$) as result;
select ok((select grant_row.status='EXPIRED' and grant_row.processed_at=(e.result->>'createdAt')::timestamptz
  from private.user_import_state grant_row,assignment_evidence e
  where grant_row.user_id='00000000-0000-4000-8000-000000040310'),
  'accepted create closes the registration grant with exact processed_at');
select is((select jsonb_array_length(result->'questions') from assignment_evidence),2,
  'effective module count increases to cover both published lessons');
select is((select array_agg(q->>'lessonId' order by q->>'lessonId')
  from assignment_evidence cross join lateral jsonb_array_elements(result->'questions') as item(q)),
  array['fixture-lesson-a','fixture-lesson-b'],'module covers each required lesson without duplicate IDs');
select ok((select result::text !~ 'correctAnswerIds|explanation' from assignment_evidence),
  'neither language exposes pre-submit grading fields');
select is((select (result->>'expiresAt')::timestamptz - (result->>'createdAt')::timestamptz from assignment_evidence),
  interval '168 hours','expiry is exactly seven server days');
select is(pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040320','{"moduleId":"fixture-module","purpose":"MODULE_QUIZ"}',1,repeat('f',64))$q$),
  (select result from assignment_evidence),'same logical create replays before live expected-state validation');
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040320','{"purpose":"LESSON_QUIZ","lessonId":"fixture-lesson-a"}',1,repeat('d',64))$q$)$t$,
  'P0001','OPERATION_CONFLICT','same attempt cannot accept different logical input');
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040311',$q$select api.get_quiz_assignment(
  '00000000-0000-4000-8000-000000040320')$q$)$t$,'P0001','NOT_FOUND','foreign restore does not reveal the assignment');
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040311',$q$select api.get_quiz_assignment(
  '00000000-0000-4000-8000-000000040321')$q$)$t$,'P0001','NOT_FOUND','unknown restore has identical result');

update platform.question_bank set version=3,content='new content' where id='q-a';
select is(pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.get_quiz_assignment(
  '00000000-0000-4000-8000-000000040320')$q$),
  (select result from assignment_evidence),'old owned restore uses pinned original both languages after a bank update');

select is(pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040322','{"purpose":"CUSTOM_QUIZ","scope":{"scopeType":"MODULE","scopeId":"fixture-module"},"mode":"INCORRECT","count":"ALL"}',
  1,repeat('d',64))$q$) #>> '{questions,0,questionId}','q-a','INCORRECT includes authored stale counter based on latest result');
select is(pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040323','{"purpose":"CUSTOM_QUIZ","scope":{"scopeType":"MODULE","scopeId":"fixture-module"},"mode":"BOOKMARKED","count":"ALL"}',
  1,repeat('d',64))$q$) #>> '{questions,0,questionId}','q-b','BOOKMARKED uses authoritative owner bookmarks');
select is(pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040324','{"purpose":"CUSTOM_QUIZ","scope":{"scopeType":"MODULE","scopeId":"fixture-module"},"mode":"UNANSWERED","count":"ALL"}',
  1,repeat('d',64))$q$) #>> '{questions,0,questionId}','q-b','UNANSWERED uses lifetime ownership facts, not current version');

insert into platform.question_bank (id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,version,status)
select 'batch-'||n,'fixture-big-lesson','SINGLE_CHOICE','beginner','Batched question',
  '[{"id":"a","content":"A"},{"id":"b","content":"B"}]','["a"]','Feedback',1,'published'
from generate_series(1,205) n;
select is(jsonb_array_length(pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040325','{"purpose":"CUSTOM_QUIZ","scope":{"scopeType":"LESSON","scopeId":"fixture-big-lesson"},"mode":"ALL","count":"ALL"}',
  1,repeat('d',64))$q$)->'questions'),200,'large ALL produces one approved bounded 200-item attempt');
update private.quiz_assignments set created_at=created_at-interval '8 days',expires_at=expires_at-interval '8 days'
where id='00000000-0000-4000-8000-000000040320';
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.get_quiz_assignment(
  '00000000-0000-4000-8000-000000040320')$q$)$t$,'P0001','ASSIGNMENT_EXPIRED','owned expired assignment has a specific reason');
update private.quiz_assignments set revoked_at=clock_timestamp()
where id='00000000-0000-4000-8000-000000040322';
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.get_quiz_assignment(
  '00000000-0000-4000-8000-000000040322')$q$)$t$,'P0001','ASSIGNMENT_REVOKED','revoked owned assignment does not restore');
delete from private.quiz_assignments where id='00000000-0000-4000-8000-000000040320';
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040320','{"purpose":"MODULE_QUIZ","moduleId":"fixture-module"}',1,repeat('d',64))$q$)$t$,
  'P0001','ASSIGNMENT_UNAVAILABLE','durable create receipt never recreates a cleaned assignment');
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040326','{"purpose":"CUSTOM_QUIZ","scope":{"scopeType":"MODULE","scopeId":"fixture-module"},"mode":"RANDOM","count":5}',
  1,repeat('d',64))$q$)$t$,'P0001','INSUFFICIENT_QUESTIONS','explicit count is never silently reduced');
insert into platform.question_bank (id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,version,status)
select 'heavy-'||n,'fixture-heavy-lesson','SINGLE_CHOICE','beginner',repeat('ệ',4000),
  '[{"id":"a","content":"A"},{"id":"b","content":"B"}]','["a"]','Feedback',1,'published'
from generate_series(1,200) n;
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040310',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040327','{"purpose":"CUSTOM_QUIZ","scope":{"scopeType":"LESSON","scopeId":"fixture-heavy-lesson"},"mode":"ALL","count":"ALL"}',
  1,repeat('d',64))$q$)$t$,'22023','VALIDATION_ERROR','legal per-question sizes still reject a >2 MiB complete assignment');
select ok(not exists(select from private.operation_receipts
  where operation_id='00000000-0000-4000-8000-000000040327')
  and not exists(select from private.quiz_assignments where id='00000000-0000-4000-8000-000000040327'),
  'oversize failure leaves no partial assignment or receipt');
delete from auth.users where id = '00000000-0000-4000-8000-000000040311';
select throws_ok($t$select pg_temp.quiz_as('00000000-0000-4000-8000-000000040311',$q$select api.get_quiz_assignment(
  '00000000-0000-4000-8000-000000040320')$q$)$t$,'P0001','UNAUTHENTICATED','deleted Auth identity cannot restore');

select * from finish();
rollback;
