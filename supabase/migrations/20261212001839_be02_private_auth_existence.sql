-- BE-02.9: isolate the provider Auth lookup. Run as the existing migration
-- role; managed Supabase postgres can read the Auth ID without owning auth.users.
do $migration$
begin
  if current_user <> 'postgres'
     or not pg_catalog.has_schema_privilege(current_user, 'auth', 'USAGE')
     or not pg_catalog.has_column_privilege(current_user, 'auth.users', 'id', 'SELECT WITH GRANT OPTION')
     or pg_catalog.row_security_active('auth.users'::regclass) then
    raise exception 'Private Auth lookup requires the verified Supabase migration owner';
  end if;
end;
$migration$;

create function private.current_auth_user_exists() returns boolean
language sql stable security definer
set search_path = ''
return exists (select 1 from auth.users as u where u.id = (select auth.uid()));

revoke all on function private.current_auth_user_exists() from public, anon, authenticated;
grant execute on function private.current_auth_user_exists() to testerlab_writer;

-- Bind the provider's auth.uid() when creating this SECURITY INVOKER function.
-- It does not read auth.users, parse JWTs, or need the writer to have USAGE on auth.
create function private.request_auth_uid() returns uuid
language sql stable security invoker
set search_path = ''
return auth.uid();

revoke all on function private.request_auth_uid() from public, anon, authenticated;
grant execute on function private.request_auth_uid() to testerlab_writer;

grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;

create or replace function private.require_learning_actor() returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if not private.current_auth_user_exists() then
    raise exception using errcode = 'P0001', message = 'UNAUTHENTICATED';
  end if;
  return private.request_auth_uid();
end;
$function$;

-- Replace the two earlier entry points so all operations use the same guard.
-- Keep their ownership, ACL, and business logic unchanged.
create or replace function private.open_lesson_impl(p_lesson_id text, p_operation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
set lock_timeout = '3s'
as $function$
declare
  v_uid uuid := private.require_learning_actor();
  v_now timestamptz;
  v_hash text;
  v_receipt private.operation_receipts%rowtype;
  v_progress platform.lesson_progress%rowtype;
begin
  if p_operation_id is null or p_lesson_id is null
     or pg_catalog.char_length(p_lesson_id) not between 1 and 128
     or p_lesson_id <> pg_catalog.btrim(p_lesson_id) then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('testerlab:user:' || v_uid::text, 0)
  );
  v_now := pg_catalog.clock_timestamp();
  v_hash := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
    pg_catalog.jsonb_build_array('OPEN_LESSON', p_lesson_id)::text, 'UTF8'
  )), 'hex');

  select r.* into v_receipt
    from private.operation_receipts as r
    where r.user_id = v_uid and r.operation_id = p_operation_id;
  if found then
    if v_receipt.operation_type <> 'OPEN_LESSON' or v_receipt.payload_hash <> v_hash then
      raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT';
    end if;
    return pg_catalog.jsonb_build_object(
      'status', 'ALREADY_PROCESSED', 'operationId', p_operation_id,
      'processedAt', v_receipt.processed_at, 'resultReference', v_receipt.result_reference
    );
  end if;

  if not exists (
    select 1 from private.demo_content_registry as d
    where d.content_type = 'LESSON' and d.content_id = p_lesson_id and d.content_version = '1'
  ) then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;

  update private.user_import_state
     set status = 'EXPIRED', processed_at = v_now
   where user_id = v_uid and status = 'ELIGIBLE';

  -- Separate accesses less than one second apart share the most recent view.
  -- A replay above never refreshes last_accessed_at, regardless of timing.
  insert into platform.lesson_progress as p
    (user_id, lesson_id, started_at, last_accessed_at, updated_at)
  values (v_uid, p_lesson_id, v_now, v_now, v_now)
  on conflict (user_id, lesson_id) do update
    set last_accessed_at = excluded.last_accessed_at,
        updated_at = greatest(p.updated_at, excluded.updated_at)
    where excluded.last_accessed_at >= p.last_accessed_at + interval '1 second'
  returning p.* into v_progress;

  if not found then
    select p.* into strict v_progress from platform.lesson_progress as p
      where p.user_id = v_uid and p.lesson_id = p_lesson_id;
  end if;

  insert into private.operation_receipts
    (user_id, operation_id, operation_type, payload_hash, processed_at)
  values (v_uid, p_operation_id, 'OPEN_LESSON', v_hash, v_now);

  return pg_catalog.jsonb_build_object(
    'lessonId', v_progress.lesson_id, 'status', v_progress.status,
    'startedAt', v_progress.started_at, 'completedAt', v_progress.completed_at,
    'lastAccessedAt', v_progress.last_accessed_at, 'updatedAt', v_progress.updated_at
  );
end;
$function$;

create or replace function private.submit_quiz_impl(
  p_attempt_id uuid, p_scope_type text, p_scope_id text, p_quiz_mode text,
  p_assessment_version text, p_started_at timestamptz, p_answers jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
set lock_timeout = '3s'
as $function$
declare
  v_uid uuid := private.require_learning_actor();
  v_now timestamptz;
  v_definition jsonb;
  v_question_def jsonb;
  v_receipt private.operation_receipts%rowtype;
  v_lesson platform.lesson_progress%rowtype;
  v_lesson_data jsonb;
  v_hash text;
  v_limit integer;
  v_total integer;
  v_correct integer := 0;
  v_passed boolean;
  v_completed boolean := false;
  v_question_id text;
  v_answers jsonb;
  v_selected jsonb;
  v_expected jsonb;
  v_result jsonb;
  v_question_results jsonb := '[]'::jsonb;
  v_answer jsonb;
  v_is_correct boolean;
begin
  if p_attempt_id is null or p_scope_type is null or p_scope_type not in ('LESSON', 'PHASE')
     or p_quiz_mode is distinct from 'ALL' or p_scope_id is null or p_assessment_version is null
     or pg_catalog.char_length(p_scope_id) not between 1 and 128
     or pg_catalog.char_length(p_assessment_version) not between 1 and 128
     or p_scope_id <> pg_catalog.btrim(p_scope_id)
     or p_assessment_version <> pg_catalog.btrim(p_assessment_version)
     or p_started_at is null or not pg_catalog.isfinite(p_started_at)
     or pg_catalog.jsonb_typeof(p_answers) is distinct from 'array' then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  v_total := pg_catalog.jsonb_array_length(p_answers);
  if v_total not between 1 and 200 then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;

  -- Validate shape independent of content before canonicalizing the receipt.
  for v_answer in select value from pg_catalog.jsonb_array_elements(p_answers) loop
    if pg_catalog.jsonb_typeof(v_answer) is distinct from 'object'
       or pg_catalog.jsonb_typeof(v_answer->'questionId') is distinct from 'string'
       or pg_catalog.jsonb_typeof(v_answer->'selectedAnswerIds') is distinct from 'array' then
      raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
    end if;
    if (select pg_catalog.count(*) from pg_catalog.jsonb_object_keys(v_answer)) <> 2
       or pg_catalog.char_length(v_answer->>'questionId') not between 1 and 128
       or v_answer->>'questionId' <> pg_catalog.btrim(v_answer->>'questionId')
       or pg_catalog.jsonb_array_length(v_answer->'selectedAnswerIds') not between 1 and 200
       or exists (
         select 1 from pg_catalog.jsonb_array_elements(v_answer->'selectedAnswerIds') as choice(item)
         where pg_catalog.jsonb_typeof(item) is distinct from 'string'
           or pg_catalog.char_length(item #>> '{}') not between 1 and 128
           or item #>> '{}' <> pg_catalog.btrim(item #>> '{}')
       )
       or (select pg_catalog.count(distinct item)
           from pg_catalog.jsonb_array_elements(v_answer->'selectedAnswerIds') as choice(item))
          <> pg_catalog.jsonb_array_length(v_answer->'selectedAnswerIds') then
      raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
    end if;
  end loop;
  if (select pg_catalog.count(distinct value->>'questionId')
      from pg_catalog.jsonb_array_elements(p_answers)) <> v_total then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  select pg_catalog.jsonb_agg(
    pg_catalog.jsonb_build_object(
      'questionId', answer->>'questionId',
      'selectedAnswerIds', (
        select pg_catalog.jsonb_agg(choice order by choice collate "C")
        from pg_catalog.jsonb_array_elements_text(answer->'selectedAnswerIds') as item(choice)
      )
    ) order by (answer->>'questionId') collate "C"
  ) into v_answers from pg_catalog.jsonb_array_elements(p_answers) as input(answer);

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('testerlab:user:' || v_uid::text, 0)
  );
  v_now := pg_catalog.clock_timestamp();
  v_hash := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
    pg_catalog.jsonb_build_array('SUBMIT_QUIZ', p_scope_type, p_scope_id, p_quiz_mode,
                                p_assessment_version, p_started_at, v_answers)::text, 'UTF8'
  )), 'hex');

  select r.* into v_receipt from private.operation_receipts as r
    where r.user_id = v_uid and r.operation_id = p_attempt_id;
  if found then
    if v_receipt.operation_type <> 'SUBMIT_QUIZ' or v_receipt.payload_hash <> v_hash then
      raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT';
    end if;
    return pg_catalog.jsonb_build_object(
      'status', 'ALREADY_PROCESSED', 'operationId', p_attempt_id,
      'processedAt', v_receipt.processed_at, 'resultReference', v_receipt.result_reference
    );
  end if;
  if p_started_at > v_now then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;

  select definition into v_definition from private.demo_content_registry
    where content_type = 'ASSESSMENT' and content_id = p_scope_type || ':' || p_scope_id
      and content_version = p_assessment_version;
  if not found then
    if exists (select 1 from private.demo_content_registry where content_type = 'ASSESSMENT'
               and content_id = p_scope_type || ':' || p_scope_id) then
      raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
    end if;
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;
  if v_total <> pg_catalog.jsonb_array_length(v_definition->'questionIds') then
    raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
  end if;
  for v_answer in select value from pg_catalog.jsonb_array_elements(v_answers) loop
    v_question_id := v_answer->>'questionId';
    v_selected := v_answer->'selectedAnswerIds';
    if not (v_definition->'questionIds' ? v_question_id) then
      raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
    end if;
    select definition into v_question_def from private.demo_content_registry
      where content_type = 'QUESTION' and content_id = v_question_id and content_version = p_assessment_version;
    if not found then
      raise exception using errcode = 'P0001', message = 'INTERNAL_ERROR';
    end if;
    if (v_question_def->>'type' = 'single-choice' and pg_catalog.jsonb_array_length(v_selected) <> 1)
       or not (v_question_def->'optionIds' @> v_selected) then
      raise exception using errcode = 'P0001', message = 'VALIDATION_ERROR';
    end if;
    v_expected := v_question_def->'correctAnswerIds';
    v_is_correct := v_expected @> v_selected and v_selected @> v_expected;
    if v_is_correct then v_correct := v_correct + 1; end if;
    v_question_results := v_question_results || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object('questionId', v_question_id, 'isCorrect', v_is_correct)
    );
  end loop;
  select quiz_history_limit into v_limit from private.retention_policies where policy_key = 'DEFAULT';
  if not found or v_limit < 1 then
    raise exception using errcode = 'P0001', message = 'INTERNAL_ERROR';
  end if;

  update private.user_import_state set status = 'EXPIRED', processed_at = v_now
    where user_id = v_uid and status = 'ELIGIBLE';
  -- The UUID primary key can collide with an unrelated owner. Do not disclose
  -- whether any other account exists and roll back all writes on failure.
  insert into platform.quiz_attempts (
    id, user_id, scope_type, scope_id, quiz_mode, assessment_version, total_questions,
    correct_answers, incorrect_answers, started_at, submitted_at
  ) values (
    p_attempt_id, v_uid, p_scope_type, p_scope_id, p_quiz_mode, p_assessment_version, v_total,
    v_correct, v_total - v_correct, p_started_at, v_now
  ) on conflict (id) do nothing;
  if not found then raise exception using errcode = 'P0001', message = 'OPERATION_CONFLICT'; end if;

  for v_answer, v_result in
    select a.value, r.value
    from pg_catalog.jsonb_array_elements(v_answers) with ordinality as a(value, n)
    join pg_catalog.jsonb_array_elements(v_question_results) with ordinality as r(value, n) using (n)
  loop
    v_question_id := v_answer->>'questionId';
    v_is_correct := (v_result->>'isCorrect')::boolean;
    insert into platform.quiz_attempt_answers
      (attempt_id, question_id, question_version, selected_answer_ids, is_correct)
    values (p_attempt_id, v_question_id, p_assessment_version, v_answer->'selectedAnswerIds', v_is_correct);

    insert into platform.question_progress as q (
      user_id, question_id, last_question_version, last_result, attempt_count, correct_count,
      incorrect_count, first_answered_at, last_answered_at, updated_at
    ) values (
      v_uid, v_question_id, p_assessment_version, case when v_is_correct then 'CORRECT' else 'INCORRECT' end,
      1, v_is_correct::integer, (not v_is_correct)::integer, v_now, v_now, v_now
    ) on conflict (user_id, question_id) do update
      set last_question_version = excluded.last_question_version, last_result = excluded.last_result,
          attempt_count = q.attempt_count + 1, correct_count = q.correct_count + excluded.correct_count,
          incorrect_count = q.incorrect_count + excluded.incorrect_count,
          last_answered_at = greatest(q.last_answered_at, excluded.last_answered_at),
          updated_at = greatest(q.updated_at, excluded.updated_at);
  end loop;

  if p_scope_type = 'LESSON' then
    v_passed := 2 * v_correct >= v_total;
    if v_passed then
      insert into platform.lesson_progress as p (
        user_id, lesson_id, status, started_at, completed_at, last_accessed_at, updated_at
      ) values (v_uid, p_scope_id, 'COMPLETED', v_now, v_now, v_now, v_now)
      on conflict (user_id, lesson_id) do update
        set status = 'COMPLETED', completed_at = greatest(p.started_at, v_now),
            updated_at = greatest(p.updated_at, v_now, p.started_at)
        where p.status <> 'COMPLETED';
      v_completed := found;
    end if;
    select p.* into v_lesson from platform.lesson_progress as p
      where p.user_id = v_uid and p.lesson_id = p_scope_id;
    if found then
      v_lesson_data := pg_catalog.jsonb_build_object(
        'lessonId', v_lesson.lesson_id, 'status', v_lesson.status, 'startedAt', v_lesson.started_at,
        'completedAt', v_lesson.completed_at, 'lastAccessedAt', v_lesson.last_accessed_at,
        'updatedAt', v_lesson.updated_at
      );
    end if;
  end if;

  insert into platform.activity_daily as a
    (user_id, activity_date, lessons_completed, quiz_submissions, questions_answered)
  values (v_uid, (v_now at time zone 'UTC')::date, v_completed::integer, 1, v_total)
  on conflict (user_id, activity_date) do update
    set lessons_completed = a.lessons_completed + excluded.lessons_completed,
        quiz_submissions = a.quiz_submissions + 1,
        questions_answered = a.questions_answered + excluded.questions_answered;

  delete from platform.quiz_attempts
    where user_id = v_uid and id in (
      select id from platform.quiz_attempts where user_id = v_uid
      order by submitted_at desc, id desc offset v_limit
    );
  insert into private.operation_receipts
    (user_id, operation_id, operation_type, payload_hash, result_reference, processed_at)
  values (v_uid, p_attempt_id, 'SUBMIT_QUIZ', v_hash, p_attempt_id, v_now);
  return pg_catalog.jsonb_build_object(
    'attemptId', p_attempt_id, 'totalQuestions', v_total, 'correctAnswers', v_correct,
    'incorrectAnswers', v_total - v_correct, 'score', 100::numeric * v_correct / v_total,
    'passed', v_passed, 'submittedAt', v_now,
    'questionResults', v_question_results, 'lessonProgress', v_lesson_data
  );
end;
$function$;

revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;

-- Remove the superseded direct grant. Local fixtures or earlier self-hosted
-- installs may also have granted USAGE; managed postgres cannot grant it.
revoke select (id) on auth.users from testerlab_writer;
do $migration$
begin
  if pg_catalog.has_schema_privilege(current_user, 'auth', 'USAGE WITH GRANT OPTION') then
    revoke usage on schema auth from testerlab_writer;
  end if;
  if pg_catalog.has_function_privilege(current_user, 'auth.uid()', 'EXECUTE WITH GRANT OPTION') then
    revoke execute on function auth.uid() from testerlab_writer;
  end if;
end;
$migration$;
