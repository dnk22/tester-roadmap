-- QB-RUNTIME-01: DB-authoritative Quiz only. Run atomically under the ordinary
-- migration owner during a coordinated FE/API cutover. Preserve registry guards
-- on other features, immutable receipt hashes and all existing assignments.
grant testerlab_question_reader, testerlab_quiz_grader, testerlab_writer to current_user;
grant create on schema private to testerlab_question_reader, testerlab_quiz_grader, testerlab_writer;

drop function api.get_question_bank_summary(jsonb,integer,text);
drop function api.get_published_questions(jsonb,integer,text,jsonb,integer);
drop function api.grade_quiz(jsonb,integer,text);
drop function api.create_quiz_assignment(uuid,jsonb,integer,text);
drop function private.get_question_bank_summary_impl(jsonb,integer,text);
drop function private.get_published_questions_impl(jsonb,integer,text,jsonb,integer);
drop function private.grade_guest_quiz_impl(jsonb,integer,text);
drop function private.create_account_quiz_assignment_impl(uuid,jsonb,integer,text);

-- Reuse the writer's existing published-assessment RLS projection. Neither
-- read-only role is granted new table access. Only the two internal callers
-- receive EXECUTE; neither the client nor the publication role can invoke it.
create function private.quiz_assessment_metadata(p_kind text, p_scope_id text)
returns jsonb language sql stable security definer set search_path = ''
return (
  select jsonb_build_object(
    'version', a.version, 'questionCount', a.question_count,
    'lessonIds', case when a.purpose = 'LESSON_QUIZ' then jsonb_build_array(a.lesson_id)
      else to_jsonb(array(select l.id from platform.content_lessons l
        where l.module_id = a.module_id order by l.id collate "C")) end
  )
  from platform.assessment_definitions a
  where (p_kind = 'LESSON' and a.purpose = 'LESSON_QUIZ' and a.lesson_id = p_scope_id)
     or (p_kind = 'MODULE' and a.purpose = 'MODULE_QUIZ' and a.module_id = p_scope_id)
);

-- Check publication under the caller's RLS, not a build-time taxonomy.
-- Preserve a lossless DB revision only for an internally consistent page walk.
create function private.quiz_scope_revision(p_kind text, p_scope_id text)
returns text language plpgsql volatile security invoker set search_path = ''
as $$
declare
  revision text;
begin
  perform private.lock_content_publication_shared();
  if (p_kind = 'DOMAIN' and not exists (select from platform.content_domains where id = p_scope_id))
    or (p_kind = 'MODULE' and not exists (select from platform.content_modules where id = p_scope_id))
    or (p_kind = 'LESSON' and not exists (select from platform.content_lessons where id = p_scope_id)) then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;
  select s.question_bank_revision::text into revision
    from private.content_registry_state s where s.registry_key = 'singleton';
  if not found then
    -- An unseeded bank is empty; there is no cursor to pin. Never invent a
    -- revision for actual questions in a partially initialized database.
    if exists (select from private.eligible_question_bank) then
      raise exception using errcode = 'P0001', message = 'BANK_REVISION_UNAVAILABLE';
    end if;
    return '0';
  end if;
  return revision;
end
$$;

create function private.get_question_bank_summary_impl(p_scope jsonb)
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
declare
  kind text := p_scope->>'scopeType';
  wanted text := p_scope->>'scopeId';
  revision text;
begin
  perform private.validate_question_bank_scope(p_scope);
  revision := private.quiz_scope_revision(kind, wanted);
  return (
    with counts as (
      select case kind when 'GLOBAL' then q.domain_id when 'DOMAIN' then q.module_id
                  when 'MODULE' then q.lesson_id end as group_id, count(*) as size
      from private.eligible_question_bank q
      where kind = 'GLOBAL' or (kind = 'DOMAIN' and q.domain_id = wanted)
        or (kind = 'MODULE' and q.module_id = wanted) or (kind = 'LESSON' and q.lesson_id = wanted)
      group by 1
    )
    select jsonb_build_object('questionBankRevision', revision, 'total', coalesce(sum(size), 0),
      'assessment', private.quiz_assessment_metadata(kind, wanted),
      'groups', coalesce(jsonb_agg(jsonb_build_object('scopeId', group_id, 'count', size)
        order by group_id collate "C") filter (where group_id is not null), '[]'::jsonb))
    from counts
  );
end
$$;

create function private.get_published_questions_impl(p_scope jsonb,p_cursor jsonb,p_limit integer)
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
declare
  kind text := p_scope->>'scopeType';
  wanted text := p_scope->>'scopeId';
  after_id text := p_cursor->>'afterId';
  revision text;
begin
  perform private.validate_question_bank_scope(p_scope);
  if p_limit is null or p_limit not between 1 and 100 then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  if p_cursor is not null then
    if jsonb_typeof(p_cursor) <> 'object' then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    if p_cursor - array['scope', 'afterId', 'questionBankRevision'] <> '{}'::jsonb
      or p_cursor->'scope' is distinct from p_scope
      or jsonb_typeof(p_cursor->'afterId') is distinct from 'string'
      or not private.is_question_bank_id(after_id)
      or jsonb_typeof(p_cursor->'questionBankRevision') is distinct from 'string'
      or p_cursor->>'questionBankRevision' collate "C" !~ '^(0|[1-9][0-9]{0,18})$'
      or (length(p_cursor->>'questionBankRevision') = 19
        and p_cursor->>'questionBankRevision' collate "C" > '9223372036854775807') then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
  end if;
  revision := private.quiz_scope_revision(kind, wanted);
  if p_cursor is not null and p_cursor->>'questionBankRevision' <> revision then
    raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
  end if;
  return (
    with page as (
      select q.id, q.lesson_id, q.question_type, q.difficulty, q.version, q.content,
        q.options, q.translations, row_number() over (order by q.id) as ordinal
      from private.eligible_question_bank q
      where (after_id is null or q.id > after_id collate "C")
        and (kind = 'GLOBAL' or (kind = 'DOMAIN' and q.domain_id = wanted)
          or (kind = 'MODULE' and q.module_id = wanted) or (kind = 'LESSON' and q.lesson_id = wanted))
      order by q.id
      limit (p_limit + 1)
    )
    select jsonb_build_object('questionBankRevision', revision,
      'questions', coalesce(jsonb_agg(private.question_bank_presentation(
        id, lesson_id, question_type, difficulty, version, content, options, translations
      ) order by id) filter (where ordinal <= p_limit), '[]'::jsonb),
      'nextCursor', case when count(*) > p_limit then
        jsonb_build_object('scope', p_scope, 'afterId', max(id) filter (where ordinal = p_limit),
          'questionBankRevision', revision) else null end)
    from page
  );
end
$$;

-- Guest remains read-only. Validate a designated selection atomically with
-- the published question versions. Custom grading has no assessment to pin.
create function private.validate_guest_assessment(p_assessment jsonb, p_questions jsonb)
returns void language plpgsql stable security invoker set search_path = ''
as $$
declare
  kind text;
  definition jsonb;
  lessons jsonb;
begin
  if jsonb_typeof(p_assessment) is distinct from 'object' then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  if p_assessment - array['purpose','scopeId','version'] <> '{}'::jsonb
    or jsonb_typeof(p_assessment->'scopeId') is distinct from 'string'
    or not private.is_question_bank_id(p_assessment->>'scopeId')
    or jsonb_typeof(p_assessment->'version') is distinct from 'number'
    or p_assessment->>'version' !~ '^[1-9][0-9]{0,9}$'
    or (p_assessment->>'version')::numeric > 2147483647
    or (p_assessment->>'purpose' in ('LESSON_QUIZ','MODULE_QUIZ')) is not true then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  kind := case p_assessment->>'purpose' when 'LESSON_QUIZ' then 'LESSON' else 'MODULE' end;
  definition := private.quiz_assessment_metadata(kind, p_assessment->>'scopeId');
  if definition is null then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;
  -- Exact set equality: one or more selections per required lesson, no other lesson.
  select to_jsonb(array(select distinct q.lesson_id collate "C"
    from jsonb_array_elements(p_questions) as item(question)
    join platform.question_bank q on q.id = (question->>'questionId') collate "C"
    order by 1)) into lessons;
  if definition->'version' <> p_assessment->'version'
    or definition->'lessonIds' <> lessons
    or jsonb_array_length(p_questions) <> greatest(
      (definition->>'questionCount')::integer, jsonb_array_length(lessons)) then
    raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
  end if;
end
$$;

create function private.grade_guest_quiz_impl(
  p_questions jsonb, p_assessment jsonb
)
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
declare
  input_count integer;
  entry record;
  grade jsonb;
  feedback jsonb[] := '{}';
  correct integer := 0;
  response jsonb;
begin
  if jsonb_typeof(p_questions) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  input_count := jsonb_array_length(p_questions);
  if input_count not between 1 and 200 or octet_length(convert_to(p_questions::text, 'UTF8')) > 2097152
    or exists (
      select from jsonb_array_elements(p_questions) as request(item)
      where case when jsonb_typeof(item) = 'object' then
        item - array['questionId','questionVersion','selectedAnswerIds'] <> '{}'::jsonb
        or jsonb_typeof(item->'questionId') is distinct from 'string'
        or not private.is_question_bank_id(item->>'questionId')
        or jsonb_typeof(item->'selectedAnswerIds') is distinct from 'array'
        or case when jsonb_typeof(item->'questionVersion') = 'number' then
          (item->>'questionVersion')::numeric not between 1 and 2147483647
          or (item->>'questionVersion')::numeric <> trunc((item->>'questionVersion')::numeric)
        else true end
      else true end
    ) or (select count(distinct item->>'questionId') from jsonb_array_elements(p_questions) as request(item)) <> input_count
  then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;

  perform private.lock_content_publication_shared();
  if p_assessment is not null then
    perform private.validate_guest_assessment(p_assessment, p_questions);
  end if;
  for entry in
    select requested.item->'selectedAnswerIds' as choices, q.id as found_id, q.version as found_version,
      (requested.item->>'questionVersion')::numeric::integer as expected_version,
      case when q.version = (requested.item->>'questionVersion')::numeric::integer then
        private.build_quiz_question_snapshot(q.id,q.lesson_id,q.question_type,q.difficulty,q.version,
          q.content,q.options,q.correct_answer_ids,q.explanation,q."references",q.translations)
      end as snapshot
    from jsonb_array_elements(p_questions) with ordinality as requested(item,position)
    left join platform.question_bank q on q.id = (requested.item->>'questionId') collate "C"
    order by requested.position
  loop
    if entry.found_id is null then
      raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
    end if;
    if entry.found_version <> entry.expected_version then
      raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
    end if;
    grade := private.quiz_graded_question(entry.snapshot,entry.choices);
    correct := correct + (grade->>'isCorrect')::boolean::integer;
    feedback := array_append(feedback,grade);
  end loop;
  response := jsonb_build_object(
    'totalQuestions',input_count,'correctAnswers',correct,'incorrectAnswers',input_count-correct,
    'score',100::numeric*correct/input_count,'questionResults',to_jsonb(feedback)
  );
  if octet_length(convert_to(response::text, 'UTF8')) > 2097152 then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  return response;
end
$$;

create function private.create_account_quiz_assignment_impl(
  p_attempt_id uuid,p_request jsonb
)
returns jsonb language plpgsql volatile security definer
set search_path = '' set timezone = 'UTC' set lock_timeout = '3s'
as $$
declare
  actor uuid := private.require_learning_actor();
  -- A designated version is a scoped precondition, not a new request identity.
  -- Keep the normalized payload/hash stable for pre-cutover receipt replays.
  request jsonb := private.normalized_quiz_create_request(
    case when p_request->>'purpose' in ('LESSON_QUIZ','MODULE_QUIZ')
      then p_request - 'assessmentVersion' else p_request end
  );
  purpose text := request->>'purpose';
  scope_type text;
  scope_id text;
  mode text := 'RANDOM';
  version integer;
  item_count integer;
  required_lessons integer := 0;
  accepted_at timestamptz;
  snapshot jsonb;
  hash text;
  prior private.operation_receipts%rowtype;
  assignment private.quiz_assignments%rowtype;
  response jsonb;
begin
  if p_attempt_id is null then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  hash := encode(sha256(convert_to(jsonb_build_object(
    'operation','CREATE_QUIZ_ASSIGNMENT','request',request
  )::text,'UTF8')),'hex');
  perform private.lock_content_publication_shared();
  perform pg_advisory_xact_lock(hashtextextended('testerlab:user:'||actor::text,0));
  accepted_at := clock_timestamp();

  select * into prior from private.operation_receipts r
    where r.user_id=actor and r.operation_id=p_attempt_id and r.operation_stage='QUIZ_CREATE';
  if found then
    if prior.payload_hash <> hash then
      raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT';
    end if;
    assignment := private.require_fixed_quiz_assignment(actor,p_attempt_id,accepted_at);
    if p_request ? 'assessmentVersion'
      and p_request->'assessmentVersion' is distinct from to_jsonb(assignment.assessment_version) then
      raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT';
    end if;
    return private.account_quiz_assignment_dto(assignment);
  end if;
  select * into prior from private.operation_receipts r
    where r.user_id=actor and r.operation_id=p_attempt_id and r.operation_stage='MUTATION';
  if found then
    if prior.operation_type='SUBMIT_QUIZ' then
      raise exception using errcode = 'P0001', message = 'ALREADY_SUBMITTED';
    end if;
    raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT';
  end if;

  if purpose <> 'CUSTOM_QUIZ' and (
    jsonb_typeof(p_request->'assessmentVersion') is distinct from 'number'
    or p_request->>'assessmentVersion' !~ '^[1-9][0-9]{0,9}$'
    or (p_request->>'assessmentVersion')::numeric > 2147483647
  ) then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  if purpose = 'LESSON_QUIZ' then
    scope_type := 'LESSON';
    scope_id := request->>'lessonId';
    select a.version,a.question_count into version,item_count
    from platform.assessment_definitions a where a.lesson_id=scope_id and a.purpose='LESSON_QUIZ';
    if not found then raise exception using errcode='P0001',message='CONTENT_NOT_FOUND'; end if;
  elsif purpose = 'MODULE_QUIZ' then
    scope_type := 'MODULE';
    scope_id := request->>'moduleId';
    select a.version,a.question_count into version,item_count
    from platform.assessment_definitions a where a.module_id=scope_id and a.purpose='MODULE_QUIZ';
    if not found then raise exception using errcode='P0001',message='CONTENT_NOT_FOUND'; end if;
    select count(*)::integer into required_lessons
    from platform.content_lessons l where l.module_id=scope_id;
    if required_lessons not between 1 and 200 then
      raise exception using errcode='P0001',message='INSUFFICIENT_QUESTIONS';
    end if;
    item_count := greatest(item_count,required_lessons);
  else
    scope_type := request #>> '{scope,scopeType}';
    scope_id := request #>> '{scope,scopeId}';
    mode := request->>'mode';
    if request->>'count' <> 'ALL' then item_count := (request->>'count')::integer; end if;
    if (scope_type='DOMAIN' and not exists (select from platform.content_domains d where d.id=scope_id))
      or (scope_type='MODULE' and not exists (select from platform.content_modules m where m.id=scope_id))
      or (scope_type='LESSON' and not exists (select from platform.content_lessons l where l.id=scope_id)) then
      raise exception using errcode='P0001',message='CONTENT_NOT_FOUND';
    end if;
  end if;
  if version is not null and p_request->'assessmentVersion' <> to_jsonb(version) then
    raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
  end if;
  delete from private.quiz_assignments a
  where a.user_id=actor and a.id in (
    select stale.id from private.quiz_assignments stale
    where stale.user_id=actor and (stale.expires_at <= accepted_at or stale.revoked_at is not null)
    order by stale.expires_at,stale.id limit 20
  );
  if (select count(*) from private.quiz_assignments a where a.user_id=actor
    and a.expires_at > accepted_at and a.revoked_at is null) >= 20 then
    raise exception using errcode='P0001',message='ASSIGNMENT_LIMIT_REACHED';
  end if;

  snapshot := private.pick_account_quiz_questions(actor,scope_type,scope_id,mode,item_count,required_lessons);
  insert into private.quiz_assignments (
    id,user_id,purpose,scope_type,scope_id,quiz_mode,assessment_version,question_snapshot,created_at,expires_at
  ) values (
    p_attempt_id,actor,purpose,scope_type,scope_id,mode,version,snapshot,accepted_at,accepted_at+interval '168 hours'
  ) on conflict (id) do nothing returning * into assignment;
  if not found then raise exception using errcode='P0001',message='OPERATION_CONFLICT'; end if;
  response := private.account_quiz_assignment_dto(assignment);
  if octet_length(convert_to((response || jsonb_build_object('questions',snapshot))::text,'UTF8')) > 2097152 then
    raise exception using errcode='22023',message='VALIDATION_ERROR';
  end if;
  update private.user_import_state set status='EXPIRED', processed_at=accepted_at
    where user_id=actor and status='ELIGIBLE';
  insert into private.operation_receipts (
    user_id,operation_id,operation_stage,operation_type,payload_hash,processed_at,result_reference
  ) values (actor,p_attempt_id,'QUIZ_CREATE','CREATE_QUIZ_ASSIGNMENT',hash,accepted_at,p_attempt_id);
  return response;
end
$$;

create or replace function private.submit_account_quiz_impl(p_attempt_id uuid,p_answers jsonb)
returns jsonb language plpgsql volatile security definer
set search_path = '' set timezone = 'UTC' set lock_timeout = '3s'
as $$
declare
  actor uuid := private.require_learning_actor();
  choices jsonb := private.normalized_quiz_submit_answers(p_answers);
  hash text;
  accepted_at timestamptz;
  prior private.operation_receipts%rowtype;
  assignment private.quiz_assignments%rowtype;
  question jsonb;
  result jsonb;
  feedback jsonb[] := '{}';
  response jsonb;
  position integer := 0;
  total_questions integer;
  correct integer := 0;
  passed boolean;
  lesson_completed boolean := false;
  history_limit integer;
begin
  if p_attempt_id is null then raise exception using errcode='22023',message='VALIDATION_ERROR'; end if;
  hash := encode(sha256(convert_to(jsonb_build_object('operation','SUBMIT_QUIZ','answers',choices)::text,'UTF8')),'hex');
  perform private.lock_content_publication_shared();
  perform pg_advisory_xact_lock(hashtextextended('testerlab:user:'||actor::text,0));
  accepted_at := clock_timestamp();

  select * into prior from private.operation_receipts r
    where r.user_id=actor and r.operation_id=p_attempt_id and r.operation_stage='MUTATION';
  if found then
    if prior.operation_type <> 'SUBMIT_QUIZ' or prior.payload_hash <> hash then
      raise exception using errcode='P0001',message='OPERATION_CONFLICT';
    end if;
    return jsonb_build_object('status','ALREADY_PROCESSED','operationId',p_attempt_id,
      'processedAt',prior.processed_at,'resultReference',prior.result_reference);
  end if;

  assignment := private.require_fixed_quiz_assignment(actor,p_attempt_id,accepted_at);
  total_questions := jsonb_array_length(assignment.question_snapshot);
  if total_questions <> jsonb_array_length(p_answers) then
    raise exception using errcode='22023',message='VALIDATION_ERROR';
  end if;
  -- Validate and grade the entire assigned set before any persistent change.
  -- There is deliberately no current bank lookup for an unrevoked fixed snapshot.
  for question in select value from jsonb_array_elements(assignment.question_snapshot) loop
    result := private.quiz_graded_question(question,choices->(question->>'questionId'));
    correct := correct + (result->>'isCorrect')::boolean::integer;
    feedback := array_append(feedback,result);
  end loop;
  passed := case when assignment.purpose='CUSTOM_QUIZ' then null else 2*correct >= total_questions end;
  response := jsonb_build_object(
    'attemptId',p_attempt_id,'totalQuestions',total_questions,'correctAnswers',correct,
    'incorrectAnswers',total_questions-correct,'score',100::numeric*correct/total_questions,
    'passed',passed,'submittedAt',accepted_at,'questionResults',to_jsonb(feedback)
  );
  if octet_length(convert_to(response::text,'UTF8')) > 2097152 then
    raise exception using errcode='22023',message='VALIDATION_ERROR';
  end if;
  select quiz_history_limit into strict history_limit from private.retention_policies where policy_key='DEFAULT';

  insert into platform.quiz_attempts (
    id,user_id,scope_type,scope_id,quiz_mode,assessment_version,purpose,total_questions,correct_answers,
    incorrect_answers,started_at,submitted_at
  ) values (
    p_attempt_id,actor,assignment.scope_type,assignment.scope_id,assignment.quiz_mode,
    assignment.assessment_version,assignment.purpose,total_questions,correct,total_questions-correct,
    assignment.created_at,accepted_at
  ) on conflict (id) do nothing;
  if not found then raise exception using errcode='P0001',message='OPERATION_CONFLICT'; end if;

  for question in select value from jsonb_array_elements(assignment.question_snapshot) loop
    position := position + 1;
    result := feedback[position];
    insert into platform.quiz_attempt_answers (
      attempt_id,question_id,question_version,position,selected_answer_ids,is_correct,question_snapshot
    ) values (
      p_attempt_id,question->>'questionId',(question->>'questionVersion')::integer,position,
      result->'selectedAnswerIds',(result->>'isCorrect')::boolean,question-array['questionId','questionVersion']
    );
    insert into platform.question_progress as q (
      user_id,question_id,last_question_version,last_result,attempt_count,correct_count,
      incorrect_count,first_answered_at,last_answered_at,updated_at
    ) values (
      actor,question->>'questionId',(question->>'questionVersion')::integer,
      case when (result->>'isCorrect')::boolean then 'CORRECT' else 'INCORRECT' end,
      1,(result->>'isCorrect')::boolean::integer,(not (result->>'isCorrect')::boolean)::integer,
      accepted_at,accepted_at,accepted_at
    ) on conflict (user_id,question_id) do update
      set last_question_version=excluded.last_question_version,last_result=excluded.last_result,
        attempt_count=q.attempt_count+1,correct_count=q.correct_count+excluded.correct_count,
        incorrect_count=q.incorrect_count+excluded.incorrect_count,
        last_answered_at=greatest(q.last_answered_at,accepted_at),updated_at=greatest(q.updated_at,accepted_at);
  end loop;

  -- Always grade and retain a valid fixed snapshot. A newly earned unversioned
  -- Lesson completion requires the same published definition; an existing
  -- completion is never revoked. Module passes already pin their own version.
  if passed and assignment.purpose='LESSON_QUIZ' and exists (
    select from platform.assessment_definitions a
    where a.purpose = 'LESSON_QUIZ' and a.lesson_id = assignment.scope_id
      and a.version = assignment.assessment_version
  ) then
    insert into platform.lesson_progress as lesson (
      user_id,lesson_id,status,started_at,completed_at,last_accessed_at,updated_at
    ) values (
      actor,assignment.scope_id,'COMPLETED',assignment.created_at,accepted_at,accepted_at,accepted_at
    ) on conflict (user_id,lesson_id) do update
      set status='COMPLETED',completed_at=greatest(lesson.started_at,accepted_at),
        updated_at=greatest(lesson.updated_at,lesson.started_at,accepted_at)
      where lesson.status <> 'COMPLETED';
    lesson_completed := found;
  elsif passed and assignment.purpose='MODULE_QUIZ' then
    insert into platform.module_quiz_passes (user_id,module_id,assessment_version,passed_at,attempt_id)
    values(actor,assignment.scope_id,assignment.assessment_version,accepted_at,p_attempt_id)
    on conflict(user_id,module_id,assessment_version) do nothing;
  end if;

  insert into platform.activity_daily as day (
    user_id,activity_date,lessons_completed,quiz_submissions,questions_answered
  ) values (
    actor,(accepted_at at time zone 'UTC')::date,lesson_completed::integer,1,total_questions
  ) on conflict (user_id,activity_date) do update
    set lessons_completed=day.lessons_completed+excluded.lessons_completed,
      quiz_submissions=day.quiz_submissions+1,questions_answered=day.questions_answered+excluded.questions_answered;

  delete from platform.quiz_attempts a where a.user_id=actor and a.id in (
    select retained.id from platform.quiz_attempts retained where retained.user_id=actor
    order by retained.submitted_at desc,retained.id desc offset history_limit
  );
  update private.user_import_state set status='EXPIRED', processed_at=accepted_at
    where user_id=actor and status='ELIGIBLE';
  insert into private.operation_receipts (
    user_id,operation_id,operation_stage,operation_type,payload_hash,result_reference,processed_at
  ) values (actor,p_attempt_id,'MUTATION','SUBMIT_QUIZ',hash,p_attempt_id,accepted_at);
  delete from private.quiz_assignments where id=p_attempt_id and user_id=actor;
  return response;
end
$$;

create function api.get_question_bank_summary(p_scope jsonb)
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_question_bank_summary_impl(p_scope);

create function api.get_published_questions(
  p_scope jsonb, p_cursor jsonb default null, p_limit integer default 20
)
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_published_questions_impl(p_scope,p_cursor,p_limit);

create function api.grade_quiz(p_questions jsonb, p_assessment jsonb default null)
returns jsonb language sql volatile security invoker set search_path = ''
return private.grade_guest_quiz_impl(p_questions,p_assessment);

create function api.create_quiz_assignment(p_attempt_id uuid, p_request jsonb)
returns jsonb language sql volatile security invoker set search_path = ''
return private.create_account_quiz_assignment_impl(p_attempt_id,p_request);

revoke all on function
  private.quiz_assessment_metadata(text,text), private.quiz_scope_revision(text,text),
  private.validate_guest_assessment(jsonb,jsonb),
  private.get_question_bank_summary_impl(jsonb), private.get_published_questions_impl(jsonb,jsonb,integer),
  private.grade_guest_quiz_impl(jsonb,jsonb), private.create_account_quiz_assignment_impl(uuid,jsonb),
  api.get_question_bank_summary(jsonb), api.get_published_questions(jsonb,jsonb,integer),
  api.grade_quiz(jsonb,jsonb), api.create_quiz_assignment(uuid,jsonb)
from public,anon,authenticated,service_role,testerlab_writer,testerlab_registration_writer,
  testerlab_question_reader,testerlab_quiz_grader,testerlab_import_reader,testerlab_publisher;

grant execute on function private.quiz_assessment_metadata(text,text)
  to testerlab_question_reader, testerlab_quiz_grader;
grant execute on function private.quiz_scope_revision(text,text) to testerlab_question_reader;
grant execute on function private.validate_guest_assessment(jsonb,jsonb) to testerlab_quiz_grader;
grant execute on function private.get_question_bank_summary_impl(jsonb),
  private.get_published_questions_impl(jsonb,jsonb,integer), private.grade_guest_quiz_impl(jsonb,jsonb),
  api.get_question_bank_summary(jsonb), api.get_published_questions(jsonb,jsonb,integer),
  api.grade_quiz(jsonb,jsonb) to anon,authenticated;
grant execute on function private.create_account_quiz_assignment_impl(uuid,jsonb),
  api.create_quiz_assignment(uuid,jsonb) to authenticated;

alter function private.quiz_assessment_metadata(text,text) owner to testerlab_writer;
alter function private.get_question_bank_summary_impl(jsonb) owner to testerlab_question_reader;
alter function private.get_published_questions_impl(jsonb,jsonb,integer) owner to testerlab_question_reader;
alter function private.grade_guest_quiz_impl(jsonb,jsonb) owner to testerlab_quiz_grader;
alter function private.create_account_quiz_assignment_impl(uuid,jsonb) owner to testerlab_writer;

revoke create on schema private from testerlab_question_reader, testerlab_quiz_grader, testerlab_writer;
revoke testerlab_question_reader, testerlab_quiz_grader, testerlab_writer from current_user;
notify pgrst, 'reload schema';
