begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(25);

create function pg_temp.submit_as(p_uid uuid,p_rpc text)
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

insert into auth.users(id) values ('00000000-0000-4000-8000-000000040330'),('00000000-0000-4000-8000-000000040331');
insert into private.content_registry_state (schema_version,content_digest,source_revision,synced_at,question_bank_revision)
values(1,repeat('d',64),repeat('e',40),now(),2);
insert into platform.content_domains values('scope','published');
insert into platform.content_modules values('module','scope','published');
insert into platform.content_lessons values('lesson-a','module',1,'published'),('lesson-b','module',1,'published');
insert into platform.assessment_definitions(purpose,lesson_id,module_id,question_count,version)
values('LESSON_QUIZ','lesson-a',null,1,1),('MODULE_QUIZ',null,'module',2,3);
insert into platform.question_bank (
  id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,translations,version,status
) values
  ('q-a','lesson-a','SINGLE_CHOICE','beginner',E' **Original VI** \n',
    '[{"id":"a","content":"Có"},{"id":"b","content":"Không"}]','["a"]','VI feedback',
    '{"en":{"translatedFromVersion":2,"content":"Original EN","options":[{"id":"a","content":"Yes"},{"id":"b","content":"No"}],"explanation":"EN feedback"}}',2,'published'),
  ('q-b','lesson-b','MULTIPLE_CHOICE','beginner','Second question',
    '[{"id":"a","content":"A"},{"id":"b","content":"B"}]','["a","b"]','Other feedback',null,1,'published');

select ok(not has_function_privilege('anon','api.submit_quiz(uuid,jsonb)','EXECUTE')
  and not has_function_privilege('anon','api.get_quiz_attempt_detail(uuid)','EXECUTE')
  and to_regprocedure('api.submit_quiz(uuid,text,text,text,text,timestamptz,jsonb)') is null,
  'Account-only submit and history, without old overloaded API');
create temp table original_assignment as select pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$
select api.create_quiz_assignment('00000000-0000-4000-8000-000000040340',
  '{"purpose":"MODULE_QUIZ","moduleId":"module","assessmentVersion":3}')
$q$) as result;

-- Isolate the submit closure independently of create having already closed it.
insert into private.user_import_state(user_id,eligible_until,registration_proof_hash)
values ('00000000-0000-4000-8000-000000040330',now()+interval '10 minutes',repeat('a',64));

select throws_ok($t$select pg_temp.submit_as('00000000-0000-4000-8000-000000040331',$q$select api.submit_quiz(
  '00000000-0000-4000-8000-000000040340','[{"questionId":"q-a","selectedAnswerIds":["a"]}]')$q$)$t$,
  'P0001','NOT_FOUND','foreign assignment cannot submit');
select throws_ok($t$select pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$select api.submit_quiz(
  '00000000-0000-4000-8000-000000040340','[{"questionId":"q-a","selectedAnswerIds":["a"]},{"questionId":"not-assigned","selectedAnswerIds":["a"]}]')$q$)$t$,
  '22023','VALIDATION_ERROR','matching count is insufficient: use exact assigned IDs');
select throws_ok($t$select pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$select api.submit_quiz(
  '00000000-0000-4000-8000-000000040340','[{"questionId":"q-a","selectedAnswerIds":["a"],"score":100}]')$q$)$t$,
  '22023','VALIDATION_ERROR','client score is not an accepted field');
select ok(not exists(select from platform.quiz_attempts) and not exists(select from platform.question_progress)
  and not exists(select from private.operation_receipts where operation_stage='MUTATION'),
  'rejected submission writes no attempt, counts or mutation receipt');

-- A real write failure after attempt, item results, counters and would-be pass
-- must roll back those writes, leaving the fixed assignment retryable.
create function pg_temp.block_daily_fixture() returns trigger language plpgsql as $$
begin raise exception 'ACTIVITY_FIXTURE_FAILURE'; end
$$;
create trigger refuse_daily_fixture before insert on platform.activity_daily
for each row execute function pg_temp.block_daily_fixture();
select throws_ok($t$select pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$select api.submit_quiz(
  '00000000-0000-4000-8000-000000040340','[{"questionId":"q-a","selectedAnswerIds":["a"]},{"questionId":"q-b","selectedAnswerIds":["a"]}]')$q$)$t$,
  'P0001','ACTIVITY_FIXTURE_FAILURE','a downstream storage error aborts the submission');
select ok(not exists(select from platform.quiz_attempts) and not exists(select from platform.quiz_attempt_answers)
  and not exists(select from platform.question_progress) and not exists(select from platform.module_quiz_passes)
  and exists(select from private.quiz_assignments where id='00000000-0000-4000-8000-000000040340'),
  'transaction rollback restores the previous counters, pass and active assignment');
select ok((select status='ELIGIBLE' and processed_at is null from private.user_import_state
  where user_id='00000000-0000-4000-8000-000000040330'),'failed submit does not close a registration grant');
drop trigger refuse_daily_fixture on platform.activity_daily;

-- Old valid assignment keeps its original version, keys and EN even after
-- the live bank and active build digest change.
update platform.question_bank set version=3,content='Changed stem',correct_answer_ids='["b"]' where id='q-a';
update private.content_registry_state set content_digest=repeat('f',64),question_bank_revision=3;
create temp table submission_evidence as select pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$
select api.submit_quiz('00000000-0000-4000-8000-000000040340',
  '[{"questionId":"q-b","selectedAnswerIds":["a"]},{"questionId":"q-a","selectedAnswerIds":["a"]}]')
$q$) as result;
select ok((select grant_row.status='EXPIRED' and grant_row.processed_at=(e.result->>'submittedAt')::timestamptz
  from private.user_import_state grant_row,submission_evidence e
  where grant_row.user_id='00000000-0000-4000-8000-000000040330'),
  'accepted submit closes the grant with exact processed_at');
select is((select (result->>'score')::numeric from submission_evidence),50::numeric,
  'fixed original produces exact 50 percent, not current-bank grading');
select is((select result->'passed' from submission_evidence),'true'::jsonb,'designated exact half passes');
select is((select result #>> '{questionResults,0,questionId}' from submission_evidence),
  (select result #>> '{questions,0,questionId}' from original_assignment),'feedback follows assigned positions');
select is((select count(*)::integer from private.operation_receipts
  where user_id='00000000-0000-4000-8000-000000040330' and operation_id='00000000-0000-4000-8000-000000040340'),
  2,'create and mutation receipts coexist for same attempt ID');
select ok(not exists(select from private.quiz_assignments where id='00000000-0000-4000-8000-000000040340')
  and (select count(*) from platform.quiz_attempt_answers)=2
  and (select quiz_submissions=1 and questions_answered=2 and lessons_completed=0
    from platform.activity_daily where user_id='00000000-0000-4000-8000-000000040330'),
  'consume the assignment and commit exactly one activity increment');
select is((select attempt_id from platform.module_quiz_passes where module_id='module' and assessment_version=3),
  '00000000-0000-4000-8000-000000040340'::uuid,'module pass is durable at the pinned assessment version');
select throws_ok($t$select pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$select api.get_quiz_assignment(
  '00000000-0000-4000-8000-000000040340')$q$)$t$,'P0001','ALREADY_SUBMITTED','consumed own assignment does not restore');

create temp table history_evidence as select pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$
select api.get_quiz_attempt_detail('00000000-0000-4000-8000-000000040340')
$q$) as result;
select is((select a #>> '{questionSnapshot,translations,en,content}' from history_evidence
  cross join lateral jsonb_array_elements(result->'answers') as answer(a) where a->>'questionId'='q-a'),
  'Original EN','historical detail retains original bilingual text after bank change');
select ok(not exists(select from history_evidence cross join lateral jsonb_array_elements(result->'answers') as answer(a)
  where a->'questionSnapshot' ?| array['questionVersion','questionId']),
  'the history envelope owns IDs and versions, not its nested snapshot');
select throws_ok($t$select pg_temp.submit_as('00000000-0000-4000-8000-000000040331',$q$select api.get_quiz_attempt_detail(
  '00000000-0000-4000-8000-000000040340')$q$)$t$,'P0001','NOT_FOUND','foreign Account cannot read retained history');

delete from platform.quiz_attempts where id='00000000-0000-4000-8000-000000040340';
select is(pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$select api.submit_quiz(
  '00000000-0000-4000-8000-000000040340','[{"questionId":"q-a","selectedAnswerIds":["a"]},{"questionId":"q-b","selectedAnswerIds":["a"]}]')$q$)->>'status',
  'ALREADY_PROCESSED','normalized same-payload replay survives removed history and changed digest');
select throws_ok($t$select pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$select api.submit_quiz(
  '00000000-0000-4000-8000-000000040340','[{"questionId":"q-a","selectedAnswerIds":["b"]},{"questionId":"q-b","selectedAnswerIds":["a"]}]')$q$)$t$,
  'P0001','OPERATION_CONFLICT','changed selection cannot replay consumed mutation');
select is((select count(*)::integer from platform.module_quiz_passes where module_id='module'),1,
  'pruned attempt history does not remove or duplicate the module pass');

do $fixture$ begin
  perform pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$select api.create_quiz_assignment(
  '00000000-0000-4000-8000-000000040341','{"purpose":"LESSON_QUIZ","lessonId":"lesson-a","assessmentVersion":1}')$q$);
end $fixture$;
select is(pg_temp.submit_as('00000000-0000-4000-8000-000000040330',$q$select api.submit_quiz(
  '00000000-0000-4000-8000-000000040341','[{"questionId":"q-a","selectedAnswerIds":["b"]}]')$q$)->'passed',
  'true'::jsonb,'new assignment uses current valid snapshot and completes designated lesson');
select is((select status from platform.lesson_progress where lesson_id='lesson-a'),
  'COMPLETED','designated lesson progress advances from server-confirmed result');
select is((select questions_answered+10*quiz_submissions+100*lessons_completed from platform.activity_daily
  where user_id='00000000-0000-4000-8000-000000040330'),123,
  'real counters include two accepted submissions and one designated completion only');

select * from finish();
rollback;
