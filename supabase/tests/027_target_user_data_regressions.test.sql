-- Preserve owner/business behaviors from 002–004 and 008 against the
-- registered curriculum and current signatures, not the Demo-only topology.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select no_plan();

create function pg_temp.as_owner(p_query text,p_uid uuid default '00000000-0000-4000-8000-000000064101') returns jsonb
language plpgsql as $$
declare reply jsonb;
begin
  perform set_config('request.jwt.claims',jsonb_build_object('sub',p_uid,'role','authenticated')::text,true);
  set local role authenticated;
  execute p_query into reply;
  reset role;
  return reply;
exception when others then reset role; raise;
end
$$;

insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000064101'),('00000000-0000-4000-8000-000000064102');
insert into private.content_registry_state(schema_version,content_digest,source_revision,synced_at,question_bank_revision)
values(1,repeat('e',64),repeat('f',40),now(),1);
insert into platform.content_domains values('retention-domain','published');
insert into platform.content_modules values('retention-module','retention-domain','published');
insert into platform.content_lessons values
 ('retention-lesson','retention-module',1,'published'),('other-lesson','retention-module',1,'published');
insert into platform.content_practices(id,module_id,component_key,engine_version,version,assessment_method,config,status)
values('retention-practice','retention-module','system-observation',1,1,'UNASSESSED','{"topics":["cpu"],"offerNotes":true}','published');
insert into platform.assessment_definitions(purpose,lesson_id,module_id,question_count,version)
values('LESSON_QUIZ','retention-lesson',null,3,1),('LESSON_QUIZ','other-lesson',null,1,1),
      ('MODULE_QUIZ',null,'retention-module',3,1);
insert into platform.question_bank(id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,
  explanation,version,status)
select q,'retention-lesson','SINGLE_CHOICE','beginner','Technical stem',
  '[{"id":"a","content":"First"},{"id":"b","content":"Second"}]','["a"]','private-feedback-marker',1,'published'
from unnest(array['retention-q-a','retention-q-b','retention-q-c']) q;
update private.retention_policies set quiz_history_limit=1 where policy_key='DEFAULT';

select is(pg_temp.as_owner($q$select api.open_lesson('retention-lesson','00000000-0000-4000-8000-000000064110',1,repeat('e',64))$q$)->>'status',
  'IN_PROGRESS','opening a published lesson starts progress but does not complete');
select is(pg_temp.as_owner($q$select api.open_lesson('retention-lesson','00000000-0000-4000-8000-000000064110',1,repeat('e',64))$q$,
  '00000000-0000-4000-8000-000000064102')->>'status','IN_PROGRESS',
  'a second owner can independently use the same operation ID');
create temp table times as select user_id,started_at,last_accessed_at,updated_at from platform.lesson_progress;
select is(pg_temp.as_owner($q$select api.open_lesson('retention-lesson','00000000-0000-4000-8000-000000064110',1,repeat('e',64))$q$)->>'status',
  'ALREADY_PROCESSED','same lesson operation replays a receipt');
select ok(not exists (
  select from times t join platform.lesson_progress p using (user_id)
  where (t.started_at,t.last_accessed_at,t.updated_at) is distinct from
    (p.started_at,p.last_accessed_at,p.updated_at)
), 'idempotent replay never changes lesson timestamps');
select throws_ok($w$select pg_temp.as_owner($q$select api.open_lesson('other-lesson',
  '00000000-0000-4000-8000-000000064110',1,repeat('e',64))$q$)$w$,
  'P0001','OPERATION_CONFLICT','reusing the same owner operation for a different lesson is rejected');

do $$
begin
  perform pg_temp.as_owner($q$select api.create_quiz_assignment('00000000-0000-4000-8000-000000064120',
    '{"purpose":"LESSON_QUIZ","lessonId":"retention-lesson","assessmentVersion":1}')$q$);
end
$$;
select is(pg_temp.as_owner($q$select api.submit_quiz('00000000-0000-4000-8000-000000064120',
  '[{"questionId":"retention-q-a","selectedAnswerIds":["a"]},{"questionId":"retention-q-b","selectedAnswerIds":["a"]},{"questionId":"retention-q-c","selectedAnswerIds":["b"]}]')$q$)->'passed',
  'true'::jsonb,'two of three correct answers complete the designated lesson');

do $$
begin
  perform pg_temp.as_owner($q$select api.create_quiz_assignment('00000000-0000-4000-8000-000000064121',
    '{"purpose":"LESSON_QUIZ","lessonId":"retention-lesson","assessmentVersion":1}')$q$);
end
$$;
select is(pg_temp.as_owner($q$select api.submit_quiz('00000000-0000-4000-8000-000000064121',
  '[{"questionId":"retention-q-a","selectedAnswerIds":["a"]},{"questionId":"retention-q-b","selectedAnswerIds":["b"]},{"questionId":"retention-q-c","selectedAnswerIds":["b"]}]')$q$)->'passed',
  'false'::jsonb,'one of three correct answers cannot complete a designated lesson');
select is(pg_temp.as_owner($q$select api.open_lesson('retention-lesson',
  '00000000-0000-4000-8000-000000064111',1,repeat('e',64))$q$)->>'status',
  'COMPLETED','a lower score and later open cannot downgrade confirmed completion');
select is((select count(*) from platform.quiz_attempts),1::bigint,'Quiz respects configured retained-attempt cap');
select is((select count(*) from platform.quiz_attempt_answers),3::bigint,
  'pruning the first attempt cascades only its ordered answers');
select is((select sum(quiz_submissions+questions_answered+lessons_completed) from platform.activity_daily),9::bigint,
  'retention and idempotent reopen do not change independent lifetime activity');
select throws_ok($w$select pg_temp.as_owner($q$select api.get_quiz_attempt_detail(
  '00000000-0000-4000-8000-000000064120')$q$)$w$,'P0001','NOT_FOUND','pruned detail is unavailable');

create temp table first_bookmark as select pg_temp.as_owner($q$
  select api.set_bookmark('00000000-0000-4000-8000-000000064130','LESSON','retention-lesson',true,1,repeat('e',64))
$q$) reply;
select is(pg_temp.as_owner($q$select api.set_bookmark('00000000-0000-4000-8000-000000064131','LESSON',
  'retention-lesson',true,1,repeat('e',64))$q$)->>'createdAt',
  (select reply->>'createdAt' from first_bookmark),'desired-on does not move the creation timestamp');
select is(pg_temp.as_owner($q$select api.set_bookmark('00000000-0000-4000-8000-000000064132','LESSON',
  'retention-lesson',false,null,null)$q$)->'bookmarked','false'::jsonb,'explicit bookmark removal is confirmed');
select is(pg_temp.as_owner($q$select api.set_bookmark('00000000-0000-4000-8000-000000064130','LESSON',
  'retention-lesson',true,1,repeat('e',64))$q$)->>'status','ALREADY_PROCESSED','old add is receipt-only');
select is((select count(*) from platform.bookmarks),0::bigint,'old add did not restore a removed bookmark');

select throws_ok($w$select pg_temp.as_owner($q$select api.save_artifact('00000000-0000-4000-8000-000000064140',
  '00000000-0000-4000-8000-000000064149','retention-practice','NOTE','Invalid',
  '{"text":"Example","extra":"Unsupported field"}',1,1,repeat('e',64))$q$)$w$,
  'P0001','VALIDATION_ERROR','artifact schema rejects unsupported fields');
do $$
begin
  perform pg_temp.as_owner($q$select api.save_artifact('00000000-0000-4000-8000-000000064140',
    '00000000-0000-4000-8000-000000064149','retention-practice','NOTE','First artifact',
    '{"text":"private-note-marker"}',1,1,repeat('e',64))$q$);
  perform pg_temp.as_owner($q$select api.delete_artifact('00000000-0000-4000-8000-000000064141',
    '00000000-0000-4000-8000-000000064149')$q$);
  perform pg_temp.as_owner($q$select api.save_artifact('00000000-0000-4000-8000-000000064142',
    '00000000-0000-4000-8000-000000064149','retention-practice','NOTE','Recreated artifact',
    '{"text":"private-note-marker"}',1,1,repeat('e',64))$q$);
end
$$;
select is(pg_temp.as_owner($q$select api.delete_artifact('00000000-0000-4000-8000-000000064141',
    '00000000-0000-4000-8000-000000064149')$q$)->>'status','ALREADY_PROCESSED','stale deletion returns receipt');
select is((select title from platform.practice_artifacts),'Recreated artifact','stale delete cannot remove recreated artifact');
select is(pg_temp.as_owner($q$select api.get_artifact_detail('00000000-0000-4000-8000-000000064149')$q$)#>>'{content,text}',
  'private-note-marker','exact owner can read artifact body through reviewed RPC');
select throws_ok($w$select pg_temp.as_owner($q$select api.get_artifact_detail('00000000-0000-4000-8000-000000064149')$q$,
  '00000000-0000-4000-8000-000000064102')$w$,'P0001','NOT_FOUND','other owner cannot see artifact body');

create temp table feed as select pg_temp.as_owner('select api.get_recent_activity()') reply;
select ok((select jsonb_array_length(reply) >= 2 and reply::text not like '%private-note-marker%'
   and reply::text not like '%private-feedback-marker%'
   and reply::text not like '%00000000-0000-4000-8000-000000064120%' from feed),
  'recent activity redacts private bodies and excludes pruned attempt');
select is(pg_temp.as_owner('select to_jsonb(jsonb_array_length(api.get_recent_activity(1)))'),
  '1'::jsonb,'recent activity enforces the caller limit');
select throws_ok($w$select pg_temp.as_owner('select api.get_recent_activity(101)')$w$,
  'P0001','VALIDATION_ERROR','recent activity refuses values above the allowed maximum');
select is(pg_temp.as_owner('select api.get_recent_activity()','00000000-0000-4000-8000-000000064102'),
  '[]'::jsonb,'another owner does not see A quiz or artifact activity');

select * from finish();
rollback;
