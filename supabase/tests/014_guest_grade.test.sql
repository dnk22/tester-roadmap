begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(16);

create function pg_temp.grade_as(p_actor text, p_questions jsonb,
  p_schema integer default 1, p_digest text default repeat('d',64))
returns jsonb language plpgsql as $$
declare response jsonb;
begin
  if p_actor not in ('anon','authenticated') then raise exception 'fixture role'; end if;
  execute format('set local role %I',p_actor);
  select api.grade_quiz(p_questions,p_schema,p_digest) into response;
  reset role;
  return response;
exception when others then
  reset role;
  raise;
end
$$;

select ok((select prosecdef and proowner='testerlab_quiz_grader'::regrole
  and proconfig @> array['search_path=""']
  from pg_proc where oid='private.grade_guest_quiz_impl(jsonb,integer,text)'::regprocedure),
  'private grade implementation uses the restricted grader and a fixed path');
select ok(not has_any_column_privilege('testerlab_quiz_grader','auth.users','SELECT')
  and not has_any_column_privilege('testerlab_quiz_grader','platform.quiz_attempts','SELECT')
  and not has_table_privilege('testerlab_quiz_grader','platform.question_bank','INSERT,UPDATE,DELETE')
  and not has_function_privilege('anon','private.quiz_graded_question(jsonb,jsonb)','EXECUTE'),
  'no general grade helper, Auth, User Data or bank mutation privileges');

select throws_ok($q$select pg_temp.grade_as('anon',
  '[{"questionId":"q-a","questionVersion":2,"selectedAnswerIds":["a"]}]')$q$,
  'P0001','CONTENT_NOT_READY','no fabricated actual state');
insert into private.content_registry_state (schema_version,content_digest,source_revision,synced_at,question_bank_revision)
  values (1,repeat('d',64),repeat('e',40),now(),2);
insert into platform.content_domains values ('scope','published'),('hidden','draft');
insert into platform.content_modules values ('module','scope','published'),('hidden-module','hidden','published');
insert into platform.content_lessons values ('lesson','module',1,'published'),('hidden-lesson','hidden-module',1,'published');
insert into platform.question_bank (
  id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,translations,version,status
) values
  ('q-a','lesson','SINGLE_CHOICE','beginner',E' **Câu hỏi** \n',
    '[{"id":"a","content":"Có"},{"id":"b","content":"Không"}]','["a"]','VI feedback',
    '{"en":{"translatedFromVersion":2,"content":"EN stem","options":[{"id":"a","content":"Yes"},{"id":"b","content":"No"}],"explanation":"EN feedback"}}',2,'published'),
  ('q-b','lesson','MULTIPLE_CHOICE','beginner','Second question',
    '[{"id":"a","content":"A"},{"id":"b","content":"B"}]','["a","b"]','Second feedback',null,1,'published'),
  ('q-hidden','hidden-lesson','SINGLE_CHOICE','beginner','Hidden question',
    '[{"id":"a","content":"A"},{"id":"b","content":"B"}]','["a"]','Hidden feedback',null,1,'published');

create temp table guest_grade_evidence as
select pg_temp.grade_as('anon',payload) as guest, pg_temp.grade_as('authenticated',payload) as account
from (select '[
  {"questionId":"q-b","questionVersion":1,"selectedAnswerIds":["a"]},
  {"questionId":"q-a","questionVersion":2,"selectedAnswerIds":["a"]}
]'::jsonb as payload) fixtures;
select ok((select guest=account from guest_grade_evidence),'both roles get identical grade-only responses');
select is((select guest #>> '{questionResults,0,questionId}' from guest_grade_evidence),'q-b','question order is preserved');
select is((select guest->>'score' from guest_grade_evidence)::numeric,50::numeric,'exact set grading and 0–100 scale');
select is((select guest #>> '{questionResults,1,translations,en,explanation}' from guest_grade_evidence),
  'EN feedback','applicable EN feedback is shown only in grade result');
select ok((select not (guest ?| array['attemptId','userId','passed','submittedAt'])
  from guest_grade_evidence),'no attempt or completion assertion returned');
select ok(not exists (select from platform.quiz_attempts) and not exists (select from platform.question_progress)
  and not exists (select from private.quiz_assignments) and not exists (select from private.operation_receipts)
  and not exists (select from platform.activity_daily) and not exists (select from platform.lesson_progress)
  and not exists (select from platform.module_quiz_passes),'Guest grade and the authenticated caller of it write no User Data');

select throws_ok($q$select pg_temp.grade_as('anon',
  '[{"questionId":"q-a","questionVersion":2,"selectedAnswerIds":["a"]}]',1,repeat('f',64))$q$,
  'P0001','CONTENT_NOT_READY','expected schema and digest gate fresh current grading');
select throws_ok($q$select pg_temp.grade_as('anon',
  '[{"questionId":"q-a","questionVersion":1,"selectedAnswerIds":["a"]}]')$q$,
  'P0001','CONTENT_VERSION_MISMATCH','stale semantic version refuses regrade');
select throws_ok($q$select pg_temp.grade_as('anon',
  '[{"questionId":"q-a","questionVersion":2,"selectedAnswerIds":["a"]},
    {"questionId":"q-hidden","questionVersion":1,"selectedAnswerIds":["a"]}]')$q$,
  'P0001','CONTENT_NOT_FOUND','hidden ancestor rejects the complete request');
select throws_ok($q$select pg_temp.grade_as('anon',
  '[{"questionId":"q-a","questionVersion":2,"selectedAnswerIds":["a"]},
    {"questionId":"q-a","questionVersion":2,"selectedAnswerIds":["a"]}]')$q$,
  '22023','VALIDATION_ERROR','duplicate question IDs rejected');
select throws_ok($q$select pg_temp.grade_as('anon',
  '[{"questionId":"q-a","questionVersion":2,"selectedAnswerIds":["a"],"score":100}]')$q$,
  '22023','VALIDATION_ERROR','extra payload fields are not authority');
select throws_ok($q$select pg_temp.grade_as('anon',
  '[{"questionId":"q-a","questionVersion":2.5,"selectedAnswerIds":["a"]}]')$q$,
  '22023','VALIDATION_ERROR','fractional version cannot coerce');
update private.content_registry_state set question_bank_revision=3;
select is(pg_temp.grade_as('anon',
  '[{"questionId":"q-a","questionVersion":2,"selectedAnswerIds":["a"]}]')->>'correctAnswers','1',
  'bank revision change alone does not stale a valid selected question');

select * from finish();
rollback;
