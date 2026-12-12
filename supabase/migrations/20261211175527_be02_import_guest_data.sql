-- BE-02.6: one-shot Guest import. Only the exact demo snapshot is accepted.
grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;

create function private.assert_import_shape(p_value jsonb, p_fields text[]) returns void
language plpgsql security invoker set search_path = '' as $f$
begin
  if pg_catalog.jsonb_typeof(p_value) is distinct from 'object' then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  if not (p_value ?& p_fields)
     or (select pg_catalog.count(*) from pg_catalog.jsonb_object_keys(p_value)) <> pg_catalog.cardinality(p_fields) then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
end;
$f$;
alter function private.assert_import_shape(jsonb,text[]) owner to testerlab_writer;
revoke all on function private.assert_import_shape(jsonb,text[]) from public, anon, authenticated;

create function private.import_text(p_value jsonb, p_limit integer default 128) returns text
language plpgsql security invoker set search_path = '' as $f$
declare v_text text;
begin
  if pg_catalog.jsonb_typeof(p_value) is distinct from 'string' then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  v_text := p_value #>> '{}';
  if pg_catalog.char_length(v_text) not between 1 and p_limit or v_text ~ '^[[:space:]]|[[:space:]]$' then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  return v_text;
end;
$f$;
alter function private.import_text(jsonb,integer) owner to testerlab_writer;
revoke all on function private.import_text(jsonb,integer) from public, anon, authenticated;

create function private.import_uuid(p_value jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $f$
declare v_value text := private.import_text(p_value, 36);
begin
  if v_value !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  return v_value::uuid;
end;
$f$;
alter function private.import_uuid(jsonb) owner to testerlab_writer;
revoke all on function private.import_uuid(jsonb) from public, anon, authenticated;

create function private.import_count(p_value jsonb) returns integer
language plpgsql security invoker set search_path = '' as $f$
declare v_count numeric;
begin
  if pg_catalog.jsonb_typeof(p_value) is distinct from 'number' then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  v_count := (p_value #>> '{}')::numeric;
  if v_count <> pg_catalog.trunc(v_count) or v_count not between 0 and 2147483647 then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  return v_count::integer;
end;
$f$;
alter function private.import_count(jsonb) owner to testerlab_writer;
revoke all on function private.import_count(jsonb) from public, anon, authenticated;

create function private.import_time(p_value jsonb, p_now timestamptz, p_nullable boolean default false) returns timestamptz
language plpgsql security invoker set search_path = '' as $f$
declare v_text text; v_value timestamptz;
begin
  if p_nullable and p_value = 'null'::jsonb then return null; end if;
  v_text := private.import_text(p_value, 40);
  if v_text !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]{1,6})?(Z|\+00:00)$'
     or v_text like '0000%' then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  v_value := v_text::timestamptz;
  if not pg_catalog.isfinite(v_value) or v_value > p_now
     or pg_catalog.to_char(v_value at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS') <> pg_catalog.left(v_text, 19) then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  return v_value;
end;
$f$;
alter function private.import_time(jsonb,timestamptz,boolean) owner to testerlab_writer;
revoke all on function private.import_time(jsonb,timestamptz,boolean) from public, anon, authenticated;

create function private.import_registered(p_kind text, p_id text, p_version text default '1') returns jsonb
language plpgsql security invoker set search_path = '' as $f$
declare v_def jsonb;
begin
  select d.definition into v_def from private.demo_content_registry d
    where d.content_type = p_kind and d.content_id = p_id and d.content_version = p_version;
  if not found or v_def->>'status' is distinct from 'demo' then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  return v_def;
end;
$f$;
alter function private.import_registered(text,text,text) owner to testerlab_writer;
revoke all on function private.import_registered(text,text,text) from public, anon, authenticated;

create function private.apply_guest_snapshot(p_actor uuid, p_now timestamptz, p_data jsonb) returns void
language plpgsql security invoker set search_path = '' set timezone = 'UTC' as $f$
declare
  v_input jsonb;
  v_field text;
  v_row jsonb;
  v_answer jsonb;
  v_def jsonb;
  v_question jsonb;
  v_selected jsonb;
  v_id text;
  v_type text;
  v_version text;
  v_scope text;
  v_attempt uuid;
  v_total integer;
  v_correct integer;
  v_grade boolean;
  v_amount numeric;
  v_score numeric;
  v_day_text text;
  v_day date;
begin
  if p_actor is distinct from private.require_learning_actor() then
    raise exception using errcode = 'P0001', message = 'UNAUTHENTICATED';
  end if;
  if p_data is null or pg_catalog.octet_length(pg_catalog.convert_to(p_data::text, 'UTF8')) > 4194304 then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;
  perform private.assert_import_shape(p_data, array['lessonProgress','questionProgress','quizAttempts',
    'practiceProgress','practiceAttempts','bookmarks','artifacts','dailyActivity']);
  for v_field, v_input in select key,value from pg_catalog.jsonb_each(p_data) loop
    if pg_catalog.jsonb_typeof(v_input) is distinct from 'array' then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
  end loop;
  if pg_catalog.jsonb_array_length(p_data->'quizAttempts') > 100 or pg_catalog.jsonb_array_length(p_data->'practiceAttempts') > 50 then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'lessonProgress') loop
    perform private.assert_import_shape(v_row, array['lessonId','status','startedAt','completedAt','lastAccessedAt','updatedAt']);
    v_id := private.import_text(v_row->'lessonId');
    perform private.import_registered('LESSON', v_id);
    insert into platform.lesson_progress (user_id, lesson_id, status, started_at, completed_at, last_accessed_at, updated_at)
      values (p_actor, v_id, private.import_text(v_row->'status'), private.import_time(v_row->'startedAt', p_now), private.import_time(v_row->'completedAt', p_now, true), private.import_time(v_row->'lastAccessedAt', p_now), private.import_time(v_row->'updatedAt', p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'questionProgress') loop
    perform private.assert_import_shape(v_row, array['questionId','lastQuestionVersion','lastResult','attemptCount','correctCount','incorrectCount','firstAnsweredAt','lastAnsweredAt','updatedAt']);
    v_id := private.import_text(v_row->'questionId');
    v_version := private.import_text(v_row->'lastQuestionVersion');
    perform private.import_registered('QUESTION', v_id, v_version);
    insert into platform.question_progress (user_id, question_id, last_question_version, last_result, attempt_count, correct_count, incorrect_count, first_answered_at, last_answered_at, updated_at)
      values (p_actor, v_id, v_version, private.import_text(v_row->'lastResult'), private.import_count(v_row->'attemptCount'), private.import_count(v_row->'correctCount'), private.import_count(v_row->'incorrectCount'), private.import_time(v_row->'firstAnsweredAt', p_now), private.import_time(v_row->'lastAnsweredAt', p_now), private.import_time(v_row->'updatedAt', p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'practiceProgress') loop
    perform private.assert_import_shape(v_row, array['practiceId','completionStatus','latestAssessmentResult','attemptCount','passedCount','failedCount','startedAt','completedAt','lastAttemptedAt','updatedAt']);
    v_id := private.import_text(v_row->'practiceId');
    perform private.import_registered('PRACTICE', v_id);
    insert into platform.practice_progress (user_id, practice_id, completion_status, latest_assessment_result, attempt_count, passed_count, failed_count, started_at, completed_at, last_attempted_at, updated_at)
      values (p_actor, v_id, private.import_text(v_row->'completionStatus'), private.import_text(v_row->'latestAssessmentResult'), private.import_count(v_row->'attemptCount'), private.import_count(v_row->'passedCount'), private.import_count(v_row->'failedCount'), private.import_time(v_row->'startedAt', p_now), private.import_time(v_row->'completedAt', p_now, true), private.import_time(v_row->'lastAttemptedAt', p_now, true), private.import_time(v_row->'updatedAt', p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'quizAttempts') loop
    perform private.assert_import_shape(v_row, array['id','scopeType','scopeId','quizMode','assessmentVersion',
      'totalQuestions','correctAnswers','incorrectAnswers','startedAt','submittedAt','answers']);
    v_attempt := private.import_uuid(v_row->'id');
    v_type := private.import_text(v_row->'scopeType');
    v_scope := private.import_text(v_row->'scopeId');
    v_version := private.import_text(v_row->'assessmentVersion');
    if v_type not in ('LESSON','PHASE') or private.import_text(v_row->'quizMode') <> 'ALL'
       or pg_catalog.jsonb_typeof(v_row->'answers') is distinct from 'array' then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    v_total := private.import_count(v_row->'totalQuestions');
    if v_total not between 1 and 200 or pg_catalog.jsonb_array_length(v_row->'answers') <> v_total then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    v_correct := 0;
    v_def := private.import_registered('ASSESSMENT', v_type || ':' || v_scope, v_version);
    if pg_catalog.jsonb_array_length(v_def->'questionIds') <> v_total then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    insert into platform.quiz_attempts (id,user_id,scope_type,scope_id,quiz_mode,assessment_version,
       total_questions,correct_answers,incorrect_answers,started_at,submitted_at)
    values (v_attempt,p_actor,v_type,v_scope,'ALL',v_version,v_total,
       private.import_count(v_row->'correctAnswers'),private.import_count(v_row->'incorrectAnswers'),
       private.import_time(v_row->'startedAt',p_now),private.import_time(v_row->'submittedAt',p_now));
    for v_answer in select value from pg_catalog.jsonb_array_elements(v_row->'answers') loop
      perform private.assert_import_shape(v_answer, array['questionId','questionVersion','selectedAnswerIds','isCorrect']);
      v_id := private.import_text(v_answer->'questionId');
      if not (v_def->'questionIds' ? v_id) or private.import_text(v_answer->'questionVersion') <> v_version
         or pg_catalog.jsonb_typeof(v_answer->'selectedAnswerIds') is distinct from 'array'
         or pg_catalog.jsonb_typeof(v_answer->'isCorrect') is distinct from 'boolean' then
        raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
      end if;
      v_question := private.import_registered('QUESTION', v_id, v_version);
      v_selected := v_answer->'selectedAnswerIds';
      if pg_catalog.jsonb_array_length(v_selected) not between 1 and 200
         or (v_question->>'type' = 'single-choice' and pg_catalog.jsonb_array_length(v_selected) <> 1)
         or not (v_question->'optionIds' @> v_selected)
         or (select pg_catalog.count(distinct value) from pg_catalog.jsonb_array_elements(v_selected))
             <> pg_catalog.jsonb_array_length(v_selected) then
        raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
      end if;
      v_grade := v_selected @> (v_question->'correctAnswerIds') and (v_question->'correctAnswerIds') @> v_selected;
      if (v_answer->>'isCorrect')::boolean is distinct from v_grade then
        raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
      end if;
      v_correct := v_correct + v_grade::integer;
      insert into platform.quiz_attempt_answers
        (attempt_id, question_id, question_version, selected_answer_ids, is_correct)
      values (v_attempt, v_id, v_version, v_selected, v_grade);
    end loop;
    if v_correct <> private.import_count(v_row->'correctAnswers') then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'practiceAttempts') loop
    perform private.assert_import_shape(v_row, array['id','practiceId','practiceVersion','completionStatus',
      'assessmentResult','score','resultSummary','startedAt','submittedAt']);
    v_attempt := private.import_uuid(v_row->'id');
    v_id := private.import_text(v_row->'practiceId');
    v_version := private.import_text(v_row->'practiceVersion');
    v_def := private.import_registered('PRACTICE', v_id, v_version);
    v_input := v_row->'resultSummary';
    if v_def->>'engineKey' is distinct from 'range-check' or private.import_text(v_row->'completionStatus') <> 'COMPLETED'
       or pg_catalog.jsonb_typeof(v_input) is distinct from 'object' then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    if v_input->>'kind' = 'RANGE' then
      perform private.assert_import_shape(v_input, array['kind','quantity']);
      if pg_catalog.jsonb_typeof(v_input->'quantity') is distinct from 'number' then
        raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
      end if;
      v_amount := (v_input->>'quantity')::numeric;
      if v_amount <> pg_catalog.trunc(v_amount) or v_amount not between -9007199254740991 and 9007199254740991 then
        raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
      end if;
      v_grade := v_amount between (v_def->>'minimum')::numeric and (v_def->>'maximum')::numeric;
      v_type := case when v_grade then 'PASSED' else 'FAILED' end;
      v_score := case when v_grade then 100 else 0 end;
    elsif v_input->>'kind' = 'SELF_ASSESSMENT' then
      perform private.assert_import_shape(v_input, array['kind','confirmed']);
      if v_input->'confirmed' is distinct from 'true'::jsonb then
        raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
      end if;
      v_type := 'SELF_ASSESSED';
      v_score := null;
    else
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    if (v_score is null and v_row->'score' is distinct from 'null'::jsonb)
       or (v_score is not null and pg_catalog.to_jsonb(v_score) is distinct from v_row->'score')
       or private.import_text(v_row->'assessmentResult') <> v_type then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    insert into platform.practice_attempts (id,user_id,practice_id,practice_version,completion_status,
      assessment_result,score,result_summary,started_at,submitted_at)
    values (v_attempt,p_actor,v_id,v_version,'COMPLETED',v_type,v_score,v_input,
      private.import_time(v_row->'startedAt',p_now),private.import_time(v_row->'submittedAt',p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'bookmarks') loop
    perform private.assert_import_shape(v_row, array['targetType','targetId','createdAt']);
    v_type := private.import_text(v_row->'targetType');
    v_id := private.import_text(v_row->'targetId');
    if v_type not in ('LESSON','QUESTION','PRACTICE') then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    perform private.import_registered(v_type, v_id);
    insert into platform.bookmarks (user_id, target_type, target_id, created_at)
      values (p_actor, v_type, v_id, private.import_time(v_row->'createdAt', p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'artifacts') loop
    perform private.assert_import_shape(v_row, array['id','practiceId','artifactType','title','content','schemaVersion','createdAt','updatedAt']);
    v_id := private.import_text(v_row->'practiceId');
    perform private.import_registered('PRACTICE', v_id);
    v_type := private.import_text(v_row->'artifactType');
    v_input := v_row->'content';
    if v_type not in ('NOTE','TEST_CASE','BUG_REPORT') or private.import_count(v_row->'schemaVersion') <> 1
       or pg_catalog.octet_length(pg_catalog.convert_to(v_input::text, 'UTF8')) > 262144 then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    if v_type = 'NOTE' then
      perform private.assert_import_shape(v_input, array['text']);
      if pg_catalog.jsonb_typeof(v_input->'text') is distinct from 'string' or v_input->>'text' ~ '^[[:space:]]*$' then
        raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
      end if;
    else
      perform private.assert_import_shape(v_input, case when v_type = 'TEST_CASE'
        then array['steps','expected'] else array['steps','expected','actual'] end);
      if pg_catalog.jsonb_typeof(v_input->'steps') is distinct from 'array'
         or pg_catalog.jsonb_typeof(v_input->'expected') is distinct from 'string' or v_input->>'expected' ~ '^[[:space:]]*$'
         or (v_type = 'BUG_REPORT' and (pg_catalog.jsonb_typeof(v_input->'actual') is distinct from 'string'
             or v_input->>'actual' ~ '^[[:space:]]*$')) then
        raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
      end if;
      if pg_catalog.jsonb_array_length(v_input->'steps') not between 1 and 64
         or exists (select 1 from pg_catalog.jsonb_array_elements(v_input->'steps') as step(value)
                    where pg_catalog.jsonb_typeof(value) is distinct from 'string' or value #>> '{}' ~ '^[[:space:]]*$') then
        raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
      end if;
    end if;
    if pg_catalog.concat_ws(' ', v_row->>'title', v_input->>'text', v_input->>'expected', v_input->>'actual',
       (select pg_catalog.string_agg(step, ' ') from pg_catalog.jsonb_array_elements_text(v_input->'steps') step))
       ~* 'data:[^,;[:space:]]+;base64,|authorization[[:space:]]*:[[:space:]]*(bearer|basic)[[:space:]]+[a-z0-9+/_=.~-]+' then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    insert into platform.practice_artifacts
      (id,user_id,practice_id,artifact_type,title,content,schema_version,created_at,updated_at)
    values (private.import_uuid(v_row->'id'),p_actor,v_id,v_type,private.import_text(v_row->'title',200),
      v_input,1,private.import_time(v_row->'createdAt',p_now),private.import_time(v_row->'updatedAt',p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'dailyActivity') loop
    perform private.assert_import_shape(v_row, array['activityDate','lessonsCompleted','quizSubmissions','questionsAnswered','practiceSubmissions']);
    v_day_text := private.import_text(v_row->'activityDate', 10);
    if v_day_text !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or v_day_text like '0000%' then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    v_day := v_day_text::date;
    if v_day > (p_now at time zone 'UTC')::date then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    insert into platform.activity_daily (user_id, activity_date, lessons_completed, quiz_submissions, questions_answered, practice_submissions)
      values (p_actor, v_day, private.import_count(v_row->'lessonsCompleted'), private.import_count(v_row->'quizSubmissions'), private.import_count(v_row->'questionsAnswered'), private.import_count(v_row->'practiceSubmissions'));
  end loop;

  if exists (
    select 1 from (
      select a.question_id, pg_catalog.count(*) as attempts, pg_catalog.count(*) filter (where a.is_correct) as correct,
             pg_catalog.min(q.submitted_at) as first_at, pg_catalog.max(q.submitted_at) as last_at
      from platform.quiz_attempt_answers a join platform.quiz_attempts q on q.id=a.attempt_id
      where q.user_id=p_actor group by a.question_id
    ) r left join platform.question_progress p on p.user_id=p_actor and p.question_id=r.question_id
    where p.question_id is null or p.attempt_count < r.attempts or p.correct_count < r.correct
      or p.incorrect_count < r.attempts-r.correct or p.first_answered_at > r.first_at or p.last_answered_at < r.last_at
  ) or exists (
    select 1 from (
      select practice_id, pg_catalog.count(*) as attempts, pg_catalog.count(*) filter (where assessment_result='PASSED') as passed,
             pg_catalog.count(*) filter (where assessment_result='FAILED') as failed, pg_catalog.max(submitted_at) as last_at
      from platform.practice_attempts where user_id=p_actor group by practice_id
    ) r left join platform.practice_progress p on p.user_id=p_actor and p.practice_id=r.practice_id
    where p.practice_id is null or p.completion_status <> 'COMPLETED' or p.attempt_count < r.attempts
      or p.passed_count < r.passed or p.failed_count < r.failed or p.last_attempted_at < r.last_at
  ) or exists (
    select 1 from platform.quiz_attempts q
    left join platform.lesson_progress p on p.user_id=q.user_id and p.lesson_id=q.scope_id
    where q.user_id=p_actor and q.scope_type='LESSON' and 2*q.correct_answers>=q.total_questions
      and (p.lesson_id is null or p.status<>'COMPLETED' or p.completed_at>q.submitted_at)
  ) or exists (
    select 1 from (
      select day, pg_catalog.sum(lessons) as lessons, pg_catalog.sum(quizzes) as quizzes,
             pg_catalog.sum(questions) as questions, pg_catalog.sum(practices) as practices
      from (
        select (completed_at at time zone 'UTC')::date as day, 1 as lessons,0 as quizzes,0 as questions,0 as practices
        from platform.lesson_progress where user_id=p_actor and completed_at is not null
        union all
        select (submitted_at at time zone 'UTC')::date, 0,1,total_questions,0 from platform.quiz_attempts where user_id=p_actor
        union all
        select (submitted_at at time zone 'UTC')::date, 0,0,0,1 from platform.practice_attempts where user_id=p_actor
      ) r group by day
    ) a left join platform.activity_daily d on d.user_id=p_actor and d.activity_date=a.day
    where d.activity_date is null or d.lessons_completed < a.lessons or d.quiz_submissions < a.quizzes
      or d.questions_answered < a.questions or d.practice_submissions < a.practices
  ) then
    raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
  end if;

  -- Guest limits may exceed a locally tightened account policy.
  select quiz_history_limit, practice_history_limit into strict v_correct, v_total
    from private.retention_policies where policy_key = 'DEFAULT';
  delete from platform.quiz_attempts where user_id=p_actor and id in (
    select id from platform.quiz_attempts where user_id=p_actor order by submitted_at desc,id desc offset v_correct
  );
  delete from platform.practice_attempts where user_id=p_actor and id in (
    select id from platform.practice_attempts where user_id=p_actor order by submitted_at desc,id desc offset v_total
  );
end;
$f$;
alter function private.apply_guest_snapshot(uuid,timestamptz,jsonb) owner to testerlab_writer;
revoke all on function private.apply_guest_snapshot(uuid,timestamptz,jsonb) from public, anon, authenticated;

create function private.import_guest_data_impl(
  p_import_id uuid, p_registration_proof text, p_schema_version integer, p_data jsonb
) returns jsonb
language plpgsql security definer set search_path = '' set timezone = 'UTC' set lock_timeout = '3s' as $f$
declare
  v_actor uuid := private.require_learning_actor();
  v_grant private.user_import_state%rowtype;
  v_now timestamptz;
  v_hash text;
begin
  if p_import_id is null or p_registration_proof is null or pg_catalog.char_length(p_registration_proof) <> 43
     or p_registration_proof !~ '^[A-Za-z0-9_-]{43}$' then
    raise exception using errcode = 'P0001', message = 'IMPORT_NOT_ALLOWED';
  end if;
  v_hash := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_registration_proof,'UTF8')), 'hex');
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('testerlab:user:' || v_actor::text, 0));
  v_now := pg_catalog.clock_timestamp();

  select s.* into v_grant from private.user_import_state s where s.user_id = v_actor;
  if not found or v_grant.registration_proof_hash <> v_hash then
    raise exception using errcode = 'P0001', message = 'IMPORT_NOT_ALLOWED';
  end if;
  if v_grant.status = 'IMPORTED' and v_grant.import_id = p_import_id then
    return pg_catalog.jsonb_build_object('status','IMPORTED','importId',p_import_id,'importedAt',v_grant.processed_at);
  elsif v_grant.status = 'FAILED' and v_grant.import_id = p_import_id then
    return pg_catalog.jsonb_build_object('status','FAILED','importId',p_import_id,'errorCode','VALIDATION_ERROR');
  elsif v_grant.status <> 'ELIGIBLE' then
    raise exception using errcode = 'P0001', message = 'IMPORT_NOT_ALLOWED';
  end if;

  if v_grant.eligible_until <= v_now
     or exists (select 1 from private.operation_receipts where user_id=v_actor)
     or exists (select 1 from platform.lesson_progress where user_id=v_actor)
     or exists (select 1 from platform.question_progress where user_id=v_actor)
     or exists (select 1 from platform.practice_progress where user_id=v_actor)
     or exists (select 1 from platform.quiz_attempts where user_id=v_actor)
     or exists (select 1 from platform.practice_attempts where user_id=v_actor)
     or exists (select 1 from platform.bookmarks where user_id=v_actor)
     or exists (select 1 from platform.practice_artifacts where user_id=v_actor)
     or exists (select 1 from platform.activity_daily where user_id=v_actor) then
    update private.user_import_state set status='EXPIRED',processed_at=v_now where user_id=v_actor;
    return pg_catalog.jsonb_build_object('status','FAILED','importId',p_import_id,'errorCode','IMPORT_NOT_ALLOWED');
  end if;

  -- This state change is outside the rollback block for the snapshot writes.
  update private.user_import_state set status='FAILED',processed_at=v_now,import_id=p_import_id
    where user_id=v_actor;
  begin
    if p_schema_version is distinct from 1 then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    perform private.apply_guest_snapshot(v_actor,v_now,p_data);
  exception when sqlstate 'P0200' or data_exception or integrity_constraint_violation then
    return pg_catalog.jsonb_build_object('status','FAILED','importId',p_import_id,'errorCode','VALIDATION_ERROR');
  end;
  update private.user_import_state set status='IMPORTED' where user_id=v_actor;
  return pg_catalog.jsonb_build_object('status','IMPORTED','importId',p_import_id,'importedAt',v_now);
end;
$f$;
alter function private.import_guest_data_impl(uuid,text,integer,jsonb) owner to testerlab_writer;
revoke all on function private.import_guest_data_impl(uuid,text,integer,jsonb) from public, anon, authenticated;
grant execute on function private.import_guest_data_impl(uuid,text,integer,jsonb) to authenticated;

revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;

create function api.import_guest_data(
  p_import_id uuid, p_registration_proof text, p_schema_version integer, p_data jsonb
) returns jsonb
language sql security invoker set search_path = '' as $f$
  select private.import_guest_data_impl(p_import_id,p_registration_proof,p_schema_version,p_data);
$f$;
revoke all on function api.import_guest_data(uuid,text,integer,jsonb) from public, anon, authenticated;
grant execute on function api.import_guest_data(uuid,text,integer,jsonb) to authenticated;
