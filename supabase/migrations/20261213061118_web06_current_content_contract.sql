-- WC-INT-01 M3 / WEB-06.3, current-content state and public question projections.
-- Source preparation only. No active runtime or hosted operation before M4.
-- One shared transactional authority for current content; replays/fixed history
-- bypass this guard only where their original contract already permits it.
create function private.read_content_state_v2()
returns table(schema_version integer, content_digest text, question_bank_revision text)
language plpgsql volatile security invoker set search_path = ''
as $$
begin
  -- Caller already holds the shared/exclusive publication transaction lock.
  return query select s.schema_version,s.content_digest,s.question_bank_revision::text
    from private.content_registry_state s where s.registry_key='singleton';
  if not found then
    raise exception using errcode='P0001',message='CONTENT_NOT_READY';
  end if;
end
$$;

create function private.require_current_content_v2(p_schema_version integer,p_content_digest text)
returns void language plpgsql volatile security invoker set search_path = ''
as $$
begin
  if p_schema_version is null or p_schema_version < 1 or p_content_digest is null
    or p_content_digest collate "C" !~ '^[a-f0-9]{64}$'
    or not exists (
      select from private.content_registry_state s where s.registry_key='singleton'
        and s.schema_version=p_schema_version and s.content_digest=p_content_digest
    ) then
    raise exception using errcode='P0001',message='CONTENT_NOT_READY';
  end if;
end
$$;

create function private.get_content_registry_state_impl()
returns jsonb language plpgsql volatile security definer set search_path = '' set lock_timeout = '3s'
as $$
declare current_state record;
begin
  perform private.lock_content_publication_shared();
  select * into strict current_state from private.read_content_state_v2();
  return jsonb_build_object(
    'schemaVersion',current_state.schema_version,'contentDigest',current_state.content_digest,
    'questionBankRevision',current_state.question_bank_revision
  );
end
$$;

grant testerlab_question_reader, testerlab_quiz_grader, testerlab_writer to current_user;
grant create on schema private to testerlab_question_reader;
drop function api.get_question_bank_summary(jsonb);
drop function api.get_published_questions(jsonb,jsonb,integer);
drop function private.get_question_bank_summary_impl(jsonb);
drop function private.get_published_questions_impl(jsonb,jsonb,integer);
drop function private.question_bank_revision();

create function private.get_question_bank_summary_impl(p_scope jsonb,p_expected_schema_version integer,p_expected_content_digest text)
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
declare
  kind text := p_scope->>'scopeType';
  wanted text := p_scope->>'scopeId';
  revision text;
begin
  perform private.validate_question_bank_scope(p_scope);
  perform private.lock_content_publication_shared();
  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
  select question_bank_revision into strict revision from private.read_content_state_v2();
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
      'groups', coalesce(jsonb_agg(jsonb_build_object('scopeId', group_id, 'count', size)
        order by group_id collate "C") filter (where group_id is not null), '[]'::jsonb))
    from counts
  );
end
$$;

create function private.get_published_questions_impl(p_scope jsonb,p_expected_schema_version integer,p_expected_content_digest text,p_cursor jsonb,p_limit integer)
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
  perform private.lock_content_publication_shared();
  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
  select question_bank_revision into strict revision from private.read_content_state_v2();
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

-- Carry forward the exact prepared engine implementations, with only the common guard binding changed.
create or replace function private.grade_guest_quiz_impl(
  p_questions jsonb, p_expected_schema_version integer, p_expected_content_digest text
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
  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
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

create or replace function private.create_account_quiz_assignment_impl(
  p_attempt_id uuid,p_request jsonb,p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language plpgsql volatile security definer
set search_path = '' set timezone = 'UTC' set lock_timeout = '3s'
as $$
declare
  actor uuid := private.require_learning_actor();
  request jsonb := private.normalized_quiz_create_request(p_request);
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

  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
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

create or replace function private.submit_practice_impl(
  p_attempt_id uuid,p_practice_id text,p_practice_version integer,p_engine_version integer,
  p_started_at timestamptz,p_submission jsonb,p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language plpgsql volatile security definer set search_path = ''
set timezone = 'UTC' set lock_timeout = '3s'
as $$
declare
  v_ctx record;
  v_progress platform.practice_progress%rowtype;
  v_attempt platform.practice_attempts%rowtype;
  v_definition record;
  v_assessed record;
  v_submission jsonb;
  v_limit integer;
begin
  perform private.require_learning_actor();
  if p_attempt_id is null or p_practice_id is null
    or pg_catalog.char_length(p_practice_id) not between 1 and 128
    or p_practice_id collate "C" !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or p_practice_version is null or p_practice_version < 1
    or p_engine_version is null or p_engine_version < 1
    or p_started_at is null or not pg_catalog.isfinite(p_started_at) then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;

  v_submission := private.normalize_practice_submission_v1(p_submission);
  perform private.lock_content_publication_shared();
  select * into strict v_ctx from private.begin_practice_mutation(
    p_attempt_id,'SUBMIT_PRACTICE',
    pg_catalog.jsonb_build_array(p_practice_id,p_practice_version,p_engine_version,p_started_at,v_submission)
  );
  if v_ctx.replay is not null then return v_ctx.replay; end if;

  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
  if p_started_at > v_ctx.accepted_at then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  select d.version,d.engine_version,d.component_key,d.assessment_method,d.config
    into v_definition from platform.content_practices d
    where d.id=p_practice_id and d.status='published';
  if not found then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;
  if v_definition.version <> p_practice_version or v_definition.engine_version <> p_engine_version then
    raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
  end if;
  select * into strict v_assessed from private.assess_practice_v1(
    v_definition.component_key,v_definition.engine_version,v_definition.assessment_method,v_definition.config,v_submission
  );

  select r.practice_history_limit into v_limit
    from private.retention_policies r where r.policy_key='DEFAULT';
  if not found or v_limit < 1 then
    raise exception using errcode='P0001',message='INTERNAL_ERROR';
  end if;
  insert into platform.practice_attempts (
    id,user_id,practice_id,practice_version,engine_version,completion_status,assessment_result,
    score,result_summary,started_at,submitted_at
  ) values (
    p_attempt_id,v_ctx.actor,p_practice_id,p_practice_version,p_engine_version,'COMPLETED',
    v_assessed.assessment_result,null,v_assessed.result_summary,p_started_at,v_ctx.accepted_at
  ) on conflict (id) do nothing returning * into v_attempt;
  if not found then raise exception using errcode='P0001',message='OPERATION_CONFLICT'; end if;

  insert into platform.practice_progress as progress (
    user_id,practice_id,completion_status,latest_assessment_result,attempt_count,passed_count,
    failed_count,started_at,completed_at,last_attempted_at,updated_at
  ) values (
    v_ctx.actor,p_practice_id,'COMPLETED',v_assessed.assessment_result,1,
    (v_assessed.assessment_result='PASSED')::integer,(v_assessed.assessment_result='FAILED')::integer,
    v_ctx.accepted_at,v_ctx.accepted_at,v_ctx.accepted_at,v_ctx.accepted_at
  ) on conflict (user_id,practice_id) do update set
    completion_status='COMPLETED',
    latest_assessment_result=case
      when progress.last_attempted_at > excluded.last_attempted_at then progress.latest_assessment_result
      else excluded.latest_assessment_result end,
    attempt_count=progress.attempt_count+1,
    passed_count=progress.passed_count+excluded.passed_count,
    failed_count=progress.failed_count+excluded.failed_count,
    completed_at=coalesce(progress.completed_at,greatest(progress.started_at,excluded.completed_at)),
    last_attempted_at=greatest(progress.started_at,progress.last_attempted_at,excluded.last_attempted_at),
    updated_at=greatest(progress.updated_at,excluded.updated_at)
  returning * into v_progress;

  insert into platform.activity_daily as a (user_id,activity_date,practice_submissions)
    values (v_ctx.actor,(v_ctx.accepted_at at time zone 'UTC')::date,1)
    on conflict (user_id,activity_date) do update set practice_submissions=a.practice_submissions+1;

  delete from platform.practice_attempts
    where user_id=v_ctx.actor and id in (
      select a.id from platform.practice_attempts a where a.user_id=v_ctx.actor
      order by a.submitted_at desc,a.id desc offset v_limit
    );
  insert into private.operation_receipts (
    user_id,operation_id,operation_stage,operation_type,payload_hash,result_reference,processed_at
  ) values (v_ctx.actor,p_attempt_id,'MUTATION','SUBMIT_PRACTICE',v_ctx.request_hash,p_attempt_id,v_ctx.accepted_at);
  return pg_catalog.jsonb_build_object(
    'attemptId',v_attempt.id,'practiceId',v_attempt.practice_id,'completionStatus',v_attempt.completion_status,
    'assessmentResult',v_attempt.assessment_result,'score',v_attempt.score,'resultSummary',v_attempt.result_summary,
    'submittedAt',v_attempt.submitted_at,'practiceProgress',private.practice_progress_dto(v_progress)
  );
end
$$;

-- Stable API names with one exact signature each.
create function api.get_content_registry_state()
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_content_registry_state_impl();

create function api.get_question_bank_summary(
  p_scope jsonb,p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_question_bank_summary_impl(p_scope,p_expected_schema_version,p_expected_content_digest);

create function api.get_published_questions(
  p_scope jsonb,p_expected_schema_version integer,p_expected_content_digest text,
  p_cursor jsonb default null,p_limit integer default 20
)
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_published_questions_impl(p_scope,p_expected_schema_version,p_expected_content_digest,p_cursor,p_limit);

revoke all on function private.read_content_state_v2(),private.require_current_content_v2(integer,text),
  private.get_content_registry_state_impl(),private.get_question_bank_summary_impl(jsonb,integer,text),
  private.get_published_questions_impl(jsonb,integer,text,jsonb,integer),
  api.get_content_registry_state(),api.get_question_bank_summary(jsonb,integer,text),
  api.get_published_questions(jsonb,integer,text,jsonb,integer)
from public,anon,authenticated,service_role,testerlab_question_reader,testerlab_quiz_grader,testerlab_writer,testerlab_registration_writer;
grant select (schema_version,content_digest) on private.content_registry_state to testerlab_question_reader;
grant execute on function private.read_content_state_v2() to testerlab_question_reader;
grant execute on function private.require_current_content_v2(integer,text)
to testerlab_question_reader,testerlab_quiz_grader,testerlab_writer;
grant execute on function private.get_content_registry_state_impl(),
  private.get_question_bank_summary_impl(jsonb,integer,text),
  private.get_published_questions_impl(jsonb,integer,text,jsonb,integer),
  api.get_content_registry_state(),api.get_question_bank_summary(jsonb,integer,text),
  api.get_published_questions(jsonb,integer,text,jsonb,integer)
to anon,authenticated;

alter function private.get_content_registry_state_impl() owner to testerlab_question_reader;
alter function private.get_question_bank_summary_impl(jsonb,integer,text) owner to testerlab_question_reader;
alter function private.get_published_questions_impl(jsonb,integer,text,jsonb,integer) owner to testerlab_question_reader;
drop function private.require_quiz_content(integer,text);
revoke create on schema private from testerlab_question_reader;
revoke testerlab_question_reader,testerlab_quiz_grader,testerlab_writer from current_user;
