begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(13);

create function pg_temp.as_owner(p_uid uuid,p_query text) returns jsonb language plpgsql as $$
declare response jsonb;
begin
  perform set_config('request.jwt.claims',jsonb_build_object('sub',p_uid,'role','authenticated')::text,true);
  set local role authenticated;
  execute p_query into response;
  reset role;
  return response;
exception when others then reset role; raise;
end
$$;

create function pg_temp.summary(p_type text,p_id text,p_uid uuid default '00000000-0000-4000-8000-000000060001')
returns jsonb language sql as $$
  select pg_temp.as_owner(p_uid,format('select api.get_progress_summary(%L,%L,1,repeat(''d'',64))',p_type,p_id));
$$;

insert into auth.users(id) values ('00000000-0000-4000-8000-000000060001'),('00000000-0000-4000-8000-000000060002');
insert into private.content_registry_state(schema_version,content_digest,source_revision,synced_at)
values(1,repeat('d',64),repeat('e',40),now());
select is(pg_temp.summary('GLOBAL','global')#>'{learning,lessonCompletionPercentage}',
  'null'::jsonb,'empty current curriculum produces unavailable rates, not false zero percentages');

insert into platform.content_domains values('domain-a','published'),('domain-b','archived');
insert into platform.content_modules values('mod-a','domain-a','published'),('mod-b','domain-a','published'),
  ('mod-archived','domain-b','published');
insert into platform.content_lessons values
  ('lesson-a','mod-a',1,'published'),('lesson-b','mod-b',1,'published'),('lesson-c','mod-b',1,'published'),
  ('lesson-d','mod-b',1,'published'),('lesson-archived','mod-archived',1,'published');
insert into platform.assessment_definitions(purpose,module_id,question_count,version)
values('MODULE_QUIZ','mod-a',1,2),('MODULE_QUIZ','mod-b',3,3);
insert into platform.lesson_progress(user_id,lesson_id,status,started_at,completed_at,last_accessed_at,updated_at)
values
 ('00000000-0000-4000-8000-000000060001','lesson-a','COMPLETED','2026-01-01','2026-01-02','2026-01-05','2026-01-05'),
 ('00000000-0000-4000-8000-000000060001','lesson-b','COMPLETED','2026-01-01','2026-01-02','2026-01-05','2026-01-05'),
 ('00000000-0000-4000-8000-000000060001','lesson-c','IN_PROGRESS','2026-01-01',null,'2026-01-04','2026-01-04'),
 ('00000000-0000-4000-8000-000000060001','lesson-archived','COMPLETED','2026-01-01','2026-01-02','2026-01-07','2026-01-07');
insert into platform.module_quiz_passes(user_id,module_id,assessment_version,attempt_id,passed_at)
values ('00000000-0000-4000-8000-000000060001','mod-a',2,'00000000-0000-4000-8000-000000060011','2026-01-02'),
 ('00000000-0000-4000-8000-000000060001','mod-b',2,'00000000-0000-4000-8000-000000060012','2026-01-02');
insert into platform.question_bank(id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,version,status)
values
 ('q-a','lesson-a','SINGLE_CHOICE','beginner','Q a','[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}]','["yes"]','Feedback',2,'published'),
 ('q-b','lesson-b','SINGLE_CHOICE','beginner','Q b','[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}]','["yes"]','Feedback',2,'published'),
 ('q-c','lesson-c','SINGLE_CHOICE','beginner','Q c','[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}]','["yes"]','Feedback',2,'published'),
 ('q-archived','lesson-archived','SINGLE_CHOICE','beginner','Q old','[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}]','["yes"]','Feedback',2,'published');
insert into platform.question_progress(user_id,question_id,last_question_version,last_result,attempt_count,correct_count,incorrect_count)
values
 ('00000000-0000-4000-8000-000000060001','q-a',1,'INCORRECT',4,1,3),
 ('00000000-0000-4000-8000-000000060001','q-b',2,'CORRECT',2,2,0),
 ('00000000-0000-4000-8000-000000060001','q-archived',2,'CORRECT',20,20,0);
insert into platform.content_practices(id,module_id,component_key,engine_version,version,assessment_method,config,status)
values ('practice-multi','mod-b','system-observation',1,1,'UNASSESSED','{"topics":["cpu"],"offerNotes":true}','published');
insert into platform.content_practice_lessons values('practice-multi','lesson-b'),('practice-multi','lesson-c');
insert into platform.practice_progress(user_id,practice_id,completion_status,latest_assessment_result,
  attempt_count,passed_count,failed_count,started_at,completed_at,last_attempted_at,updated_at)
values ('00000000-0000-4000-8000-000000060001','practice-multi','COMPLETED','NOT_ASSESSED',
  1,0,0,'2026-01-01','2026-01-02','2026-01-02','2026-01-02');
insert into platform.activity_daily(user_id,activity_date,quiz_submissions,practice_submissions)
values ('00000000-0000-4000-8000-000000060001','2026-01-05',12,6);

create temp table global_progress as select pg_temp.summary('GLOBAL','global') as body;
select is((select body#>>'{learning,lessonCompletionPercentage}' from global_progress)::numeric,50::numeric,
  'raw lesson weights across unequal modules, not an average of module percentages');
select ok((select (body#>>'{learning,publishedModules}')::int=2
      and (body#>>'{learning,completedModules}')::int=1 and (body#>>'{learning,passedModuleQuizzes}')::int=1
    from global_progress),'only applicable durable module passes count; old pass does not complete current module');
select ok((select (body#>>'{quiz,publishedQuestions}')::int=3 and (body#>>'{quiz,answeredQuestions}')::int=2
      and (body#>>'{quiz,currentCorrectQuestions}')::int=1 and (body#>>'{quiz,needsReviewQuestions}')::int=1
      and (body#>>'{quiz,totalAnswers}')::int=6 and (body#>>'{quiz,attemptAccuracyPercentage}')::numeric=50
    from global_progress),'stale result counts for coverage and lifetime answers, not current accuracy');
select ok((select (body#>>'{practice,publishedPractices}')::int=1 and (body#>>'{practice,completedPractices}')::int=1 from global_progress),
  'one linked Practice is counted once despite two lesson links');
select is((select body->'activity' from global_progress),'{"quizSubmissions":12,"practiceSubmissions":6}'::jsonb,
  'global lifetime totals come from UTC daily facts rather than pruned attempts');
create temp table lesson_progress_view as select pg_temp.summary('LESSON','lesson-b') as body;
select ok((select (body#>>'{learning,publishedLessons}')::int=1
  and body#>'{learning,publishedModules}'='null'::jsonb and body#>'{activity,practiceSubmissions}'='null'::jsonb
  and (body#>>'{practice,publishedPractices}')::int=1 from lesson_progress_view),
  'lesson excludes module and unreconstructible activity rates but includes the explicit Practice link');
select throws_ok($$select pg_temp.summary('DOMAIN','domain-b')$$,'P0001','CONTENT_NOT_FOUND',
  'archived ancestor is unavailable');
select is(pg_temp.summary('GLOBAL','global','00000000-0000-4000-8000-000000060002')#>'{quiz,totalAnswers}',
  '0'::jsonb,'another Account sees catalog but none of the original owner facts');
create temp table bootstrap as select pg_temp.as_owner('00000000-0000-4000-8000-000000060001',
  $$select api.get_bootstrap(1,repeat('d',64))$$) as body;
select ok((select body->>'lastAccessedLessonId'='lesson-a' and not (body->'lessonStatusMap' ? 'lesson-archived')
  and body->'summary' = (select body from global_progress) from bootstrap),
  'resume picks stable eligible completed lesson on a tie and summary matches global');
select is(pg_temp.as_owner('00000000-0000-4000-8000-000000060001',
  $$select api.get_lesson_status_map(array['lesson-b','lesson-archived'],1,repeat('d',64))$$),
  '{"lesson-b":"COMPLETED"}'::jsonb,'bounded status map excludes hidden and unrequested IDs');
select throws_ok($$select pg_temp.as_owner('00000000-0000-4000-8000-000000060001',
  $x$select api.get_lesson_status_map(array['lesson-b','lesson-b'],1,repeat('d',64))$x$)$$,
  '22023','VALIDATION_ERROR','bounded list validates stable unique IDs before read');
select ok(not has_function_privilege('anon','api.get_progress_summary(text,text,integer,text)','EXECUTE')
  and not has_function_privilege('authenticated','private.current_progress_summary_v2(uuid,text,text)','EXECUTE')
  and to_regprocedure('api.get_bootstrap()') is null,'current progress only accepts owner-bound invoker API with expected state');
select * from finish();
rollback;
