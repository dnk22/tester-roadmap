begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(22);

create function pg_temp.import_as(
  p_actor int,p_sequence int,p_data jsonb,p_digest text default repeat('d',64),p_proof text default repeat('p',43)
) returns jsonb language plpgsql as $$
declare
  v_uid text := '00000000-0000-4000-8000-' || lpad(p_actor::text,12,'0');
  v_import uuid := ('00000000-0000-4000-8000-' || lpad(p_sequence::text,12,'0'))::uuid;
  v_result jsonb;
begin
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v_uid,'role','authenticated')::text,true);
  set local role authenticated;
  select api.import_guest_data(v_import,p_proof,2,p_data,1,p_digest) into v_result;
  reset role;
  return v_result;
exception when others then reset role; raise;
end
$$;

insert into auth.users(id) select
 ('00000000-0000-4000-8000-' || lpad(i::text,12,'0'))::uuid from generate_series(601,608) i;
insert into private.user_import_state(user_id,eligible_until,registration_proof_hash)
select id,now()+interval '10 minutes',encode(sha256(convert_to(repeat('p',43),'UTF8')),'hex')
from auth.users where id<>'00000000-0000-4000-8000-000000000606';
update private.user_import_state set eligible_until=now()-interval '1 second'
where user_id='00000000-0000-4000-8000-000000000608';
insert into private.content_registry_state(schema_version,content_digest,source_revision,synced_at)
values(1,repeat('d',64),repeat('e',40),now());
insert into platform.content_domains values('historical-domain','archived'),('current-domain','published');
insert into platform.content_modules values
 ('old-module','historical-domain','archived'),('other-old-module','historical-domain','archived'),('current-module','current-domain','published');
insert into platform.content_lessons values ('old-lesson','old-module',2,'archived'),('current-lesson','current-module',1,'published');
insert into platform.assessment_definitions(purpose,module_id,question_count,version)
values('MODULE_QUIZ','old-module',2,2),('MODULE_QUIZ','other-old-module',1,1);
insert into platform.question_bank(id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,version,status)
values
 ('old-q-a','old-lesson','SINGLE_CHOICE','beginner','Current different stem','[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}]','["no"]','Current different key',2,'archived'),
 ('old-q-b','old-lesson','SINGLE_CHOICE','beginner','Old stored question','[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}]','["no"]','Current different key',2,'archived');
insert into platform.content_practices(id,module_id,component_key,engine_version,version,assessment_method,config,status)
values('current-practice','current-module','system-observation',1,1,'UNASSESSED','{"topics":["cpu","ram"],"offerNotes":true}','published');

create function pg_temp.history_snapshot() returns jsonb language sql as $$
select '{
  "lessonProgress":[],
  "questionProgress":[
    {"questionId":"old-q-a","lastQuestionVersion":1,"lastResult":"CORRECT","attemptCount":1,"correctCount":1,"incorrectCount":0,"firstAnsweredAt":"2026-01-01T00:00:01Z","lastAnsweredAt":"2026-01-01T00:00:01Z","updatedAt":"2026-01-01T00:00:01Z"},
    {"questionId":"old-q-b","lastQuestionVersion":1,"lastResult":"INCORRECT","attemptCount":1,"correctCount":0,"incorrectCount":1,"firstAnsweredAt":"2026-01-01T00:00:01Z","lastAnsweredAt":"2026-01-01T00:00:01Z","updatedAt":"2026-01-01T00:00:01Z"}
  ],
  "quizAttempts":[{
    "id":"00000000-0000-4000-8000-000000000650","purpose":"MODULE_QUIZ","scopeType":"MODULE","scopeId":"old-module",
    "quizMode":"RANDOM","assessmentVersion":1,"totalQuestions":2,"correctAnswers":1,"incorrectAnswers":1,
    "startedAt":"2026-01-01T00:00:00Z","submittedAt":"2026-01-01T00:00:01Z",
    "answers":[
      {"questionId":"old-q-a","questionVersion":1,"position":1,"selectedAnswerIds":["yes"],"isCorrect":true,
       "questionSnapshot":{"lessonId":"old-lesson","type":"SINGLE_CHOICE","locale":"en","content":"Saved English stem","options":[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}],"correctAnswerIds":["yes"],"explanation":"Saved explanation"}},
      {"questionId":"old-q-b","questionVersion":1,"position":2,"selectedAnswerIds":["yes"],"isCorrect":false,"questionSnapshot":null}
    ]
  }],
  "moduleQuizPasses":[
    {"moduleId":"old-module","assessmentVersion":1,"attemptId":"00000000-0000-4000-8000-000000000650","passedAt":"2026-01-01T00:00:01Z"},
    {"moduleId":"other-old-module","assessmentVersion":1,"attemptId":"00000000-0000-4000-8000-000000000651","passedAt":"2026-01-01T00:00:00Z"}
  ],
  "practiceProgress":[{
    "practiceId":"current-practice","completionStatus":"COMPLETED","latestAssessmentResult":"NOT_ASSESSED","attemptCount":1,
    "passedCount":0,"failedCount":0,"startedAt":"2026-01-01T00:00:00Z","completedAt":"2026-01-01T00:00:02Z",
    "lastAttemptedAt":"2026-01-01T00:00:02Z","updatedAt":"2026-01-01T00:00:02Z"
  }],
  "practiceAttempts":[{
    "id":"00000000-0000-4000-8000-000000000652","practiceId":"current-practice","practiceVersion":1,"engineVersion":1,
    "completionStatus":"COMPLETED","assessmentResult":"NOT_ASSESSED","score":null,
    "resultSummary":{"componentKey":"system-observation","engineVersion":1,"observed":["cpu","ram"]},
    "startedAt":"2026-01-01T00:00:00Z","submittedAt":"2026-01-01T00:00:02Z"
  }],
  "bookmarks":[{"targetType":"PRACTICE","targetId":"current-practice","createdAt":"2026-01-01T00:01:00Z"}],
  "artifacts":[{"id":"00000000-0000-4000-8000-000000000655","practiceId":"current-practice","artifactType":"NOTE",
    "title":"Imported technical note","content":{"text":"Synthetic retained observation"},"schemaVersion":1,
    "createdAt":"2026-01-01T00:01:00Z","updatedAt":"2026-01-01T00:01:01Z"}],
  "dailyActivity":[{"activityDate":"2026-01-01","lessonsCompleted":0,"quizSubmissions":10,"questionsAnswered":20,"practiceSubmissions":1}]
}'::jsonb;
$$;

select ok(to_regprocedure('api.import_guest_data(uuid,text,integer,jsonb)') is null
  and not has_function_privilege('anon','api.import_guest_data(uuid,text,integer,jsonb,integer,text)','EXECUTE')
  and not has_function_privilege('authenticated','private.import_known_content_v2(text,text,integer)','EXECUTE')
  and not has_column_privilege('testerlab_import_reader','platform.question_bank','correct_answer_ids','SELECT'),
  'exact authenticated import signature and metadata-only history authority');
select throws_ok($$select pg_temp.import_as(606,680,pg_temp.history_snapshot())$$,
  'P0001','IMPORT_NOT_ALLOWED','an existing account without a registration grant cannot import');
select throws_ok($$select pg_temp.import_as(601,681,pg_temp.history_snapshot(),repeat('f',64))$$,
  'P0001','CONTENT_NOT_READY','fresh stale expectation does not admit an import');
select ok(exists(select from private.user_import_state where user_id='00000000-0000-4000-8000-000000000601'
  and status='ELIGIBLE' and import_id is null),'fresh incompatible state does not consume the grant');
select throws_ok($$select pg_temp.import_as(601,681,pg_temp.history_snapshot(),repeat('d',64),repeat('z',64))$$,
  'P0001','IMPORT_NOT_ALLOWED','nonmatching proof remains denied');
select is(pg_temp.import_as(608,688,pg_temp.history_snapshot())->>'errorCode','IMPORT_NOT_ALLOWED',
  'expired grant cannot transfer even when the actor and proof match');
select ok((select status='EXPIRED' and import_id is null and processed_at is not null
    from private.user_import_state where user_id='00000000-0000-4000-8000-000000000608')
  and not exists (select from platform.practice_artifacts where user_id='00000000-0000-4000-8000-000000000608'),
  'expiry is terminal and records no imported owner data');
select is(pg_temp.import_as(601,681,pg_temp.history_snapshot())->>'status',
  'IMPORTED','eligible actor imports structurally valid older archived data without current regrade');
select ok(exists(select from platform.quiz_attempt_answers where attempt_id='00000000-0000-4000-8000-000000000650'
  and position=1 and question_snapshot->>'locale'='en' and is_correct)
  and exists(select from platform.quiz_attempt_answers where attempt_id='00000000-0000-4000-8000-000000000650'
  and position=2 and question_snapshot is null),'stored original language preserved and compact stays NULL');
select is((select count(*) from platform.module_quiz_passes where user_id='00000000-0000-4000-8000-000000000601'),
  2::bigint,'retained and pruned historical module passes are independent of current version');
select is((select result_summary->>'componentKey' from platform.practice_attempts where id='00000000-0000-4000-8000-000000000652'),
  'system-observation','current Practice typed result survives import and remains readable');
select ok(exists(select from platform.bookmarks where user_id='00000000-0000-4000-8000-000000000601'
    and target_type='PRACTICE' and target_id='current-practice')
  and exists(select from platform.practice_artifacts where user_id='00000000-0000-4000-8000-000000000601'
    and practice_id='current-practice' and content->>'text'='Synthetic retained observation'),
  'explicit bounded bookmark and artifact are preserved under the new owner');
select is((select quiz_submissions+questions_answered+practice_submissions from platform.activity_daily
    where user_id='00000000-0000-4000-8000-000000000601' and activity_date='2026-01-01'),
  31,'import keeps lifetime UTC totals rather than deriving them from retained attempts');
select throws_ok($$select pg_temp.import_as(601,689,pg_temp.history_snapshot())$$,
  'P0001','IMPORT_NOT_ALLOWED','a terminal proof cannot be used for a new operation ID');
select is(pg_temp.import_as(601,681,'{}'::jsonb,repeat('f',64))->>'status','IMPORTED',
  'terminal same-ID proof replays before expectation or snapshot validation');
select is(pg_temp.import_as(602,682,jsonb_set(jsonb_set(jsonb_set(pg_temp.history_snapshot(),
  '{quizAttempts,0,id}','"00000000-0000-4000-8000-000000000653"'),
  '{moduleQuizPasses,0,attemptId}','"00000000-0000-4000-8000-000000000653"'),
  '{practiceAttempts,0,id}','"00000000-0000-4000-8000-000000000654"')
  #-'{questionProgress,1}')->>'status','FAILED','invalid retained lower bounds fail atomically');
select ok(not exists(select from platform.question_progress where user_id='00000000-0000-4000-8000-000000000602')
  and not exists(select from platform.quiz_attempts where user_id='00000000-0000-4000-8000-000000000602')
  and exists(select from private.user_import_state where user_id='00000000-0000-4000-8000-000000000602' and status='FAILED'),
  'failed snapshot writes no owner facts but leaves a terminal receipt');
select is(pg_temp.import_as(603,683,jsonb_set(pg_temp.history_snapshot(),'{questionProgress,0,lastQuestionVersion}','3'))->>'status',
  'FAILED','future semantic versions cannot invent history');
insert into private.operation_receipts(user_id,operation_id,operation_stage,operation_type,payload_hash,processed_at)
values('00000000-0000-4000-8000-000000000604','00000000-0000-4000-8000-000000000659','QUIZ_CREATE','CREATE_QUIZ_ASSIGNMENT',repeat('a',64),now());
select is(pg_temp.import_as(604,684,pg_temp.history_snapshot())->>'errorCode','IMPORT_NOT_ALLOWED',
  'QUIZ_CREATE also disqualifies first-time import');
select is(pg_temp.import_as(605,685,jsonb_build_object('oversized',repeat('ấ',1400000)))->>'status','FAILED',
  'service bounds actual JSONB UTF-8 payload before attempting writes');
select is(pg_temp.import_as(607,687,jsonb_set(jsonb_set(jsonb_set(pg_temp.history_snapshot(),
  '{practiceProgress,0,attemptCount}','0'),'{practiceProgress,0,lastAttemptedAt}','null'),
  '{practiceAttempts}','[]'))->>'status','FAILED','a pruned history cannot invent completion with zero lifetime attempts');
do $$begin perform set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000601","role":"authenticated"}',true); end$$;
set local role authenticated;
select is(api.get_quiz_attempt_detail('00000000-0000-4000-8000-000000000650')#>'{answers,1,questionSnapshot}',
  'null'::jsonb,'owned archived detail renders explicit unavailable compact snapshot without active gate');
reset role;
select * from finish();
rollback;
