-- WC-INT-01 M3d: one-shot Guest Import v2. No historical regrading, no hosted apply.
-- The history lookup gets narrow canonical metadata without broadening the
-- published-only RLS used by live Quiz selection and grading.
create role testerlab_import_reader nologin noinherit nobypassrls
  nosuperuser nocreatedb nocreaterole noreplication;
grant usage on schema platform to testerlab_import_reader;
grant select (id,status) on platform.content_domains to testerlab_import_reader;
grant select (id,domain_id,status) on platform.content_modules to testerlab_import_reader;
grant select (id,module_id,version,status) on platform.content_lessons to testerlab_import_reader;
grant select (id,lesson_id,version,status) on platform.question_bank to testerlab_import_reader;
grant select (id,module_id,component_key,engine_version,version,assessment_method,config,status)
  on platform.content_practices to testerlab_import_reader;
grant select (purpose,lesson_id,module_id,version)
  on platform.assessment_definitions to testerlab_import_reader;

create policy import_known_domain on platform.content_domains for select to testerlab_import_reader
using (status in ('published','archived'));
create policy import_known_module on platform.content_modules for select to testerlab_import_reader
using (status in ('published','archived') and exists(select from platform.content_domains d where d.id=content_modules.domain_id));
create policy import_known_lesson on platform.content_lessons for select to testerlab_import_reader
using (status in ('published','archived') and exists(select from platform.content_modules m where m.id=content_lessons.module_id));
create policy import_known_question on platform.question_bank for select to testerlab_import_reader
using (status in ('published','archived') and exists(select from platform.content_lessons l where l.id=question_bank.lesson_id));
create policy import_known_practice on platform.content_practices for select to testerlab_import_reader
using (status in ('published','archived') and exists(select from platform.content_modules m where m.id=content_practices.module_id));
create policy import_known_assessment on platform.assessment_definitions for select to testerlab_import_reader
using ((purpose='LESSON_QUIZ' and exists(select from platform.content_lessons l where l.id=lesson_id))
  or (purpose='MODULE_QUIZ' and exists(select from platform.content_modules m where m.id=module_id)));

create function private.import_known_content_v2(p_kind text,p_id text,p_version integer default null)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  v_known jsonb;
  v_version integer;
begin
  case p_kind
    when 'LESSON' then
      select jsonb_build_object('id',l.id,'version',l.version),l.version into v_known,v_version
      from platform.content_lessons l where l.id=p_id;
    when 'MODULE' then
      select jsonb_build_object('id',m.id) into v_known from platform.content_modules m where m.id=p_id;
    when 'DOMAIN' then
      select jsonb_build_object('id',d.id) into v_known from platform.content_domains d where d.id=p_id;
    when 'QUESTION' then
      select jsonb_build_object('id',q.id,'version',q.version,'lessonId',q.lesson_id),q.version into v_known,v_version
      from platform.question_bank q where q.id=p_id;
    when 'PRACTICE' then
      select jsonb_build_object('id',p.id,'version',p.version,'engineVersion',p.engine_version,
        'componentKey',p.component_key,'assessmentMethod',p.assessment_method,'config',p.config),
        p.version into v_known,v_version from platform.content_practices p where p.id=p_id;
    when 'LESSON_QUIZ','MODULE_QUIZ' then
      select jsonb_build_object('id',p_id,'version',a.version),a.version into v_known,v_version
      from platform.assessment_definitions a where a.purpose=p_kind
        and (case p_kind when 'LESSON_QUIZ' then a.lesson_id else a.module_id end)=p_id;
    else
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end case;
  if v_known is null or (p_version is not null and (v_version is null or p_version not between 1 and v_version)) then
    raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end if;
  return v_known;
end
$$;

revoke all on function private.import_known_content_v2(text,text,integer)
  from public,anon,authenticated,service_role,testerlab_question_reader,testerlab_quiz_grader,testerlab_registration_writer;
grant execute on function private.import_known_content_v2(text,text,integer) to testerlab_writer;
grant testerlab_import_reader to current_user;
grant usage,create on schema private to testerlab_import_reader;
alter function private.import_known_content_v2(text,text,integer) owner to testerlab_import_reader;
revoke create on schema private from testerlab_import_reader;
revoke testerlab_import_reader from current_user;

grant execute on function private.valid_question_bank_options(jsonb),private.valid_question_bank_references(jsonb),
  private.question_bank_has_text(text) to testerlab_writer;

create function private.validate_guest_question_v2(p_snapshot jsonb,p_selected jsonb,p_correct boolean)
returns void language plpgsql immutable security invoker set search_path = ''
as $$
begin
  if p_snapshot='null'::jsonb then return; end if;
  if jsonb_typeof(p_snapshot) is distinct from 'object'
    or not (p_snapshot ?& array['lessonId','type','content','options','locale','correctAnswerIds','explanation'])
    or p_snapshot-array['lessonId','type','content','options','locale','correctAnswerIds','explanation','references'] <> '{}'::jsonb
    or jsonb_typeof(p_snapshot->'lessonId') is distinct from 'string'
    or not private.is_question_bank_id(p_snapshot->>'lessonId')
    or jsonb_typeof(p_snapshot->'type') is distinct from 'string'
    or p_snapshot->>'type' not in ('SINGLE_CHOICE','MULTIPLE_CHOICE')
    or jsonb_typeof(p_snapshot->'locale') is distinct from 'string'
    or p_snapshot->>'locale' not in ('vi','en')
    or not coalesce(private.question_bank_has_text(p_snapshot->>'content'),false)
    or jsonb_typeof(p_snapshot->'content') is distinct from 'string'
    or jsonb_typeof(p_snapshot->'explanation') is distinct from 'string'
    or not coalesce(private.question_bank_has_text(p_snapshot->>'explanation'),false)
    or not coalesce(private.valid_question_bank_options(p_snapshot->'options'),false)
    or (p_snapshot ? 'references' and not coalesce(private.valid_question_bank_references(p_snapshot->'references'),false))
    or octet_length(convert_to(p_snapshot::text,'UTF8'))>16384 then
    raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end if;
  -- Checks the saved snapshot internally; never reads the active Bank answer key.
  perform private.grade_quiz_selection(p_snapshot->>'type',p_snapshot->'options',
    p_snapshot->'correctAnswerIds',p_snapshot->'correctAnswerIds');
  if private.grade_quiz_selection(p_snapshot->>'type',p_snapshot->'options',
    p_snapshot->'correctAnswerIds',p_selected) is distinct from p_correct then
    raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end if;
end
$$;

create function private.validate_guest_practice_summary_v2(
  p_payload jsonb,p_outcome text,p_version integer,p_engine integer,p_current jsonb
)
returns void language plpgsql immutable security invoker set search_path = ''
as $$
declare
  v_component text;
  v_expected jsonb;
  v_selected jsonb;
  v_missing jsonb;
  v_extra jsonb;
  v_check record;
  v_request jsonb;
begin
  if jsonb_typeof(p_payload) is distinct from 'object'
    or octet_length(convert_to(p_payload::text,'UTF8'))>65536
    or p_engine<>1 or private.import_count(p_payload->'engineVersion')<>p_engine then
    raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end if;
  v_component := private.import_text(p_payload->'componentKey');
  if p_version=(p_current->>'version')::integer and (
    v_component<>p_current->>'componentKey' or p_engine<>(p_current->>'engineVersion')::integer
    or p_current->>'assessmentMethod'<>(case v_component
      when 'system-observation' then 'UNASSESSED' when 'boundary-values' then 'AUTOMATIC'
      when 'registration-report' then 'SELF_ASSESSMENT' else '' end)
  ) then
    raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end if;
  case v_component
    when 'system-observation' then
      perform private.assert_import_shape(p_payload,array['componentKey','engineVersion','observed']);
      v_request:=private.normalize_practice_submission_v1(jsonb_build_object('observed',p_payload->'observed','confirmed',true));
      if v_request->'observed' is distinct from p_payload->'observed' or p_outcome<>'NOT_ASSESSED' then
        raise exception using errcode='P0200',message='VALIDATION_ERROR';
      end if;
    when 'boundary-values' then
      perform private.assert_import_shape(p_payload,array['componentKey','engineVersion','selected','expected','missing','extra']);
      v_request:=private.normalize_practice_submission_v1(jsonb_build_object('values',p_payload->'selected'));
      v_selected:=v_request->'values';
      v_expected:=private.normalize_practice_submission_v1(jsonb_build_object('values',p_payload->'expected'))->'values';
      select coalesce(jsonb_agg(value order by ord),'[]'::jsonb) into v_missing
      from jsonb_array_elements(v_expected) with ordinality a(value,ord)
      where not (v_selected @> jsonb_build_array(value));
      select coalesce(jsonb_agg(value order by ord),'[]'::jsonb) into v_extra
      from jsonb_array_elements(v_selected) with ordinality a(value,ord)
      where not (v_expected @> jsonb_build_array(value));
      if jsonb_array_length(v_expected) not between 3 and 6 or jsonb_array_length(v_extra)>4 or v_selected is distinct from p_payload->'selected'
        or v_expected is distinct from p_payload->'expected' or v_missing is distinct from p_payload->'missing'
        or v_extra is distinct from p_payload->'extra'
        or p_outcome<>(case when v_selected=v_expected then 'PASSED' else 'FAILED' end) then
        raise exception using errcode='P0200',message='VALIDATION_ERROR';
      end if;
    when 'registration-report' then
      perform private.assert_import_shape(p_payload,array['componentKey','engineVersion','expectedDecision','actualDecision']);
      if p_outcome<>'SELF_ASSESSED'
        or private.import_text(p_payload->'expectedDecision') not in ('accepted','alias-length','age-range')
        or private.import_text(p_payload->'actualDecision') not in ('accepted','alias-length','age-range') then
        raise exception using errcode='P0200',message='VALIDATION_ERROR';
      end if;
    else
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end case;
  if v_request is not null and p_version=(p_current->>'version')::integer then
    select * into strict v_check from private.assess_practice_v1(
      v_component,p_engine,p_current->>'assessmentMethod',p_current->'config',v_request
    );
    if v_check.assessment_result<>p_outcome or v_check.result_summary<>p_payload then
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
    end if;
  end if;
end
$$;

grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;
drop function api.import_guest_data(uuid,text,integer,jsonb);
drop function private.import_guest_data_impl(uuid,text,integer,jsonb);
drop function private.apply_guest_snapshot(uuid,timestamptz,jsonb);
drop function private.import_registered(text,text,text);

create function private.apply_guest_snapshot_v2(p_actor uuid, p_now timestamptz, p_data jsonb) returns void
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
  v_version integer;
  v_purpose text;
  v_mode text;
  v_position integer;
  v_scope text;
  v_attempt uuid;
  v_total integer;
  v_correct integer;
  v_grade boolean;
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
    'practiceProgress','practiceAttempts','bookmarks','artifacts','dailyActivity','moduleQuizPasses']);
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
    perform private.import_known_content_v2('LESSON', v_id);
    insert into platform.lesson_progress (user_id, lesson_id, status, started_at, completed_at, last_accessed_at, updated_at)
      values (p_actor, v_id, private.import_text(v_row->'status'), private.import_time(v_row->'startedAt', p_now), private.import_time(v_row->'completedAt', p_now, true), private.import_time(v_row->'lastAccessedAt', p_now), private.import_time(v_row->'updatedAt', p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'questionProgress') loop
    perform private.assert_import_shape(v_row, array['questionId','lastQuestionVersion','lastResult','attemptCount','correctCount','incorrectCount','firstAnsweredAt','lastAnsweredAt','updatedAt']);
    v_id := private.import_text(v_row->'questionId');
    v_version := private.import_count(v_row->'lastQuestionVersion');
    perform private.import_known_content_v2('QUESTION', v_id, v_version);
    insert into platform.question_progress (user_id, question_id, last_question_version, last_result, attempt_count, correct_count, incorrect_count, first_answered_at, last_answered_at, updated_at)
      values (p_actor, v_id, v_version, private.import_text(v_row->'lastResult'), private.import_count(v_row->'attemptCount'), private.import_count(v_row->'correctCount'), private.import_count(v_row->'incorrectCount'), private.import_time(v_row->'firstAnsweredAt', p_now), private.import_time(v_row->'lastAnsweredAt', p_now), private.import_time(v_row->'updatedAt', p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'practiceProgress') loop
    perform private.assert_import_shape(v_row, array['practiceId','completionStatus','latestAssessmentResult','attemptCount','passedCount','failedCount','startedAt','completedAt','lastAttemptedAt','updatedAt']);
    v_id := private.import_text(v_row->'practiceId');
    perform private.import_known_content_v2('PRACTICE', v_id);
    if (v_row->>'completionStatus'='COMPLETED' and private.import_count(v_row->'attemptCount')=0)
      or (v_row->>'latestAssessmentResult'='PASSED' and private.import_count(v_row->'passedCount')=0)
      or (v_row->>'latestAssessmentResult'='FAILED' and private.import_count(v_row->'failedCount')=0) then
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
    end if;
    insert into platform.practice_progress (user_id, practice_id, completion_status, latest_assessment_result, attempt_count, passed_count, failed_count, started_at, completed_at, last_attempted_at, updated_at)
      values (p_actor, v_id, private.import_text(v_row->'completionStatus'), private.import_text(v_row->'latestAssessmentResult'), private.import_count(v_row->'attemptCount'), private.import_count(v_row->'passedCount'), private.import_count(v_row->'failedCount'), private.import_time(v_row->'startedAt', p_now), private.import_time(v_row->'completedAt', p_now, true), private.import_time(v_row->'lastAttemptedAt', p_now, true), private.import_time(v_row->'updatedAt', p_now));
  end loop;

  for v_row in select value from jsonb_array_elements(p_data->'quizAttempts') loop
    perform private.assert_import_shape(v_row,array['id','purpose','scopeType','scopeId','quizMode','assessmentVersion',
      'totalQuestions','correctAnswers','incorrectAnswers','startedAt','submittedAt','answers']);
    v_attempt := private.import_uuid(v_row->'id');
    v_type := private.import_text(v_row->'scopeType');
    v_scope := private.import_text(v_row->'scopeId');
    v_purpose := private.import_text(v_row->'purpose');
    v_mode := private.import_text(v_row->'quizMode');
    v_version := case when v_row->'assessmentVersion'='null'::jsonb then null else private.import_count(v_row->'assessmentVersion') end;
    if not private.valid_quiz_identity(v_purpose,v_type,v_scope,v_mode,v_version)
      or jsonb_typeof(v_row->'answers') is distinct from 'array'
      or octet_length(convert_to(v_row::text,'UTF8'))>2097152 then
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
    end if;
    if v_type<>'GLOBAL' then perform private.import_known_content_v2(v_type,v_scope); end if;
    if v_purpose<>'CUSTOM_QUIZ' then
      perform private.import_known_content_v2(v_purpose,v_scope,v_version);
    end if;
    v_total := private.import_count(v_row->'totalQuestions');
    v_correct := 0;
    v_position := 0;
    if v_total not between 1 and 200 or jsonb_array_length(v_row->'answers')<>v_total then
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
    end if;
    insert into platform.quiz_attempts (id,user_id,purpose,scope_type,scope_id,quiz_mode,assessment_version,
      total_questions,correct_answers,incorrect_answers,started_at,submitted_at)
    values(v_attempt,p_actor,v_purpose,v_type,v_scope,v_mode,v_version,v_total,
      private.import_count(v_row->'correctAnswers'),private.import_count(v_row->'incorrectAnswers'),
      private.import_time(v_row->'startedAt',p_now),private.import_time(v_row->'submittedAt',p_now));

    for v_answer in select value from jsonb_array_elements(v_row->'answers') loop
      perform private.assert_import_shape(v_answer,
        array['questionId','questionVersion','position','selectedAnswerIds','isCorrect','questionSnapshot']);
      v_id := private.import_text(v_answer->'questionId');
      v_question := private.import_known_content_v2('QUESTION',v_id,private.import_count(v_answer->'questionVersion'));
      v_position := v_position+1;
      v_selected := v_answer->'selectedAnswerIds';
      if private.import_count(v_answer->'position')<>v_position or jsonb_typeof(v_selected) is distinct from 'array'
        or jsonb_typeof(v_answer->'isCorrect') is distinct from 'boolean' then
        raise exception using errcode='P0200',message='VALIDATION_ERROR';
      end if;
      if jsonb_array_length(v_selected)=0
        or exists(select from jsonb_array_elements(v_selected) a(v)
          where jsonb_typeof(v) is distinct from 'string' or not private.is_question_bank_id(v#>>'{}'))
        or (select count(distinct value) from jsonb_array_elements(v_selected))<>jsonb_array_length(v_selected) then
        raise exception using errcode='P0200',message='VALIDATION_ERROR';
      end if;
      v_grade := (v_answer->>'isCorrect')::boolean;
      perform private.validate_guest_question_v2(v_answer->'questionSnapshot',v_selected,v_grade);
      if v_answer->'questionSnapshot'<>'null'::jsonb then
        perform private.import_known_content_v2('LESSON',v_answer#>>'{questionSnapshot,lessonId}');
        -- The current parent is comparable only for the same question version.
        if private.import_count(v_answer->'questionVersion')=(v_question->>'version')::integer
          and v_answer#>>'{questionSnapshot,lessonId}'<>v_question->>'lessonId' then
          raise exception using errcode='P0200',message='VALIDATION_ERROR';
        end if;
      end if;
      v_correct := v_correct+v_grade::integer;
      insert into platform.quiz_attempt_answers
        (attempt_id,question_id,question_version,position,selected_answer_ids,is_correct,question_snapshot)
      values(v_attempt,v_id,private.import_count(v_answer->'questionVersion'),v_position,v_selected,v_grade,
        nullif(v_answer->'questionSnapshot','null'::jsonb));
    end loop;
    if v_correct<>private.import_count(v_row->'correctAnswers') then
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
    end if;
  end loop;

  for v_row in select value from jsonb_array_elements(p_data->'practiceAttempts') loop
    perform private.assert_import_shape(v_row,array['id','practiceId','practiceVersion','engineVersion',
      'completionStatus','assessmentResult','score','resultSummary','startedAt','submittedAt']);
    v_id := private.import_text(v_row->'practiceId');
    v_version := private.import_count(v_row->'practiceVersion');
    v_def := private.import_known_content_v2('PRACTICE',v_id,v_version);
    v_type := private.import_text(v_row->'assessmentResult');
    if private.import_text(v_row->'completionStatus')<>'COMPLETED' or v_row->'score' is distinct from 'null'::jsonb then
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
    end if;
    perform private.validate_guest_practice_summary_v2(v_row->'resultSummary',v_type,
      v_version,private.import_count(v_row->'engineVersion'),v_def);
    insert into platform.practice_attempts (id,user_id,practice_id,practice_version,engine_version,
      completion_status,assessment_result,score,result_summary,started_at,submitted_at)
    values (private.import_uuid(v_row->'id'),p_actor,v_id,v_version,private.import_count(v_row->'engineVersion'),
      'COMPLETED',v_type,null,v_row->'resultSummary',
      private.import_time(v_row->'startedAt',p_now),private.import_time(v_row->'submittedAt',p_now));
  end loop;

  for v_row in select value from jsonb_array_elements(p_data->'moduleQuizPasses') loop
    perform private.assert_import_shape(v_row,array['moduleId','assessmentVersion','attemptId','passedAt']);
    v_id := private.import_text(v_row->'moduleId');
    v_version := private.import_count(v_row->'assessmentVersion');
    perform private.import_known_content_v2('MODULE_QUIZ',v_id,v_version);
    insert into platform.module_quiz_passes(user_id,module_id,assessment_version,attempt_id,passed_at)
    values(p_actor,v_id,v_version,private.import_uuid(v_row->'attemptId'),private.import_time(v_row->'passedAt',p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'bookmarks') loop
    perform private.assert_import_shape(v_row, array['targetType','targetId','createdAt']);
    v_type := private.import_text(v_row->'targetType');
    v_id := private.import_text(v_row->'targetId');
    if v_type not in ('LESSON','QUESTION','PRACTICE') then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    perform private.import_known_content_v2(v_type, v_id);
    insert into platform.bookmarks (user_id, target_type, target_id, created_at)
      values (p_actor, v_type, v_id, private.import_time(v_row->'createdAt', p_now));
  end loop;

  for v_row in select value from pg_catalog.jsonb_array_elements(p_data->'artifacts') loop
    perform private.assert_import_shape(v_row, array['id','practiceId','artifactType','title','content','schemaVersion','createdAt','updatedAt']);
    v_id := private.import_text(v_row->'practiceId');
    perform private.import_known_content_v2('PRACTICE', v_id);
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
    where q.user_id=p_actor and q.scope_type='LESSON' and q.purpose='LESSON_QUIZ' and 2*q.correct_answers>=q.total_questions
      and (p.lesson_id is null or p.status<>'COMPLETED')
  ) or exists (
    select from platform.quiz_attempts q
    left join platform.module_quiz_passes p on p.user_id=q.user_id and p.module_id=q.scope_id
      and p.assessment_version=q.assessment_version
    where q.user_id=p_actor and q.purpose='MODULE_QUIZ' and 2*q.correct_answers>=q.total_questions
      and p.module_id is null
  ) or exists (
    select from platform.module_quiz_passes p join platform.quiz_attempts a on a.user_id=p.user_id and a.id=p.attempt_id
    where p.user_id=p_actor and (a.purpose <> 'MODULE_QUIZ' or a.scope_id<>p.module_id
      or a.assessment_version is distinct from p.assessment_version or 2*a.correct_answers<a.total_questions
      or a.submitted_at<>p.passed_at)
  ) or exists (
    select from platform.module_quiz_passes p where p.user_id=p_actor
      group by p.attempt_id having count(*)>1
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

create function private.import_guest_data_impl(
  p_import_id uuid, p_registration_proof text, p_schema_version integer, p_data jsonb,
  p_expected_schema_version integer,p_expected_content_digest text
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
  perform private.lock_content_publication_shared();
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
     or exists (select 1 from private.quiz_assignments where user_id=v_actor)
     or exists (select 1 from platform.module_quiz_passes where user_id=v_actor)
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

  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);

  -- This state change is outside the rollback block for the snapshot writes.
  update private.user_import_state set status='FAILED',processed_at=v_now,import_id=p_import_id
    where user_id=v_actor;
  begin
    if p_schema_version is distinct from 2 then
      raise exception using errcode = 'P0200', message = 'VALIDATION_ERROR';
    end if;
    perform private.apply_guest_snapshot_v2(v_actor,v_now,p_data);
  exception when sqlstate 'P0200' or data_exception or integrity_constraint_violation then
    return pg_catalog.jsonb_build_object('status','FAILED','importId',p_import_id,'errorCode','VALIDATION_ERROR');
  end;
  update private.user_import_state set status='IMPORTED' where user_id=v_actor;
  return pg_catalog.jsonb_build_object('status','IMPORTED','importId',p_import_id,'importedAt',v_now);
end;
$f$;
create function api.import_guest_data(
  p_import_id uuid,p_registration_proof text,p_schema_version integer,p_data jsonb,
  p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language sql volatile security invoker set search_path = ''
return private.import_guest_data_impl(
  p_import_id,p_registration_proof,p_schema_version,p_data,p_expected_schema_version,p_expected_content_digest
);

revoke all on function private.validate_guest_question_v2(jsonb,jsonb,boolean),
  private.validate_guest_practice_summary_v2(jsonb,text,integer,integer,jsonb),
  private.apply_guest_snapshot_v2(uuid,timestamptz,jsonb),
  private.import_guest_data_impl(uuid,text,integer,jsonb,integer,text),
  api.import_guest_data(uuid,text,integer,jsonb,integer,text)
from public,anon,authenticated,service_role,testerlab_registration_writer,testerlab_question_reader,testerlab_quiz_grader,testerlab_import_reader;
grant execute on function private.validate_guest_question_v2(jsonb,jsonb,boolean),
  private.validate_guest_practice_summary_v2(jsonb,text,integer,integer,jsonb),
  private.apply_guest_snapshot_v2(uuid,timestamptz,jsonb)
to testerlab_writer;
grant execute on function private.import_guest_data_impl(uuid,text,integer,jsonb,integer,text),
  api.import_guest_data(uuid,text,integer,jsonb,integer,text) to authenticated;
alter function private.import_guest_data_impl(uuid,text,integer,jsonb,integer,text) owner to testerlab_writer;
revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;
