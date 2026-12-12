-- BE-02.8: read-only owner history and analytics. The demo registry is
-- not a published curriculum and cannot contribute to formal percentages.
grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;

create function private.get_quiz_attempt_detail_impl(p_attempt_id uuid) returns jsonb
language plpgsql stable security definer
set search_path = ''
set timezone = 'UTC'
as $function$
declare
  v_actor uuid := private.require_learning_actor();
  v_attempt platform.quiz_attempts%rowtype;
  v_answers jsonb;
begin
  select a.* into v_attempt from platform.quiz_attempts a
    where a.user_id=v_actor and a.id=p_attempt_id;
  if not found then raise exception using errcode='P0001', message='NOT_FOUND'; end if;
  select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'questionId',q.question_id,'questionVersion',q.question_version,
    'selectedAnswerIds',q.selected_answer_ids,'isCorrect',q.is_correct
  ) order by q.question_id) into v_answers
    from platform.quiz_attempt_answers q where q.attempt_id=v_attempt.id;
  return pg_catalog.jsonb_build_object(
    'id',v_attempt.id,'scopeType',v_attempt.scope_type,'scopeId',v_attempt.scope_id,
    'quizMode',v_attempt.quiz_mode,'assessmentVersion',v_attempt.assessment_version,
    'totalQuestions',v_attempt.total_questions,'correctAnswers',v_attempt.correct_answers,
    'incorrectAnswers',v_attempt.incorrect_answers,'startedAt',v_attempt.started_at,
    'submittedAt',v_attempt.submitted_at,'answers',coalesce(v_answers,'[]'::jsonb)
  );
end;
$function$;

create function private.get_progress_summary_impl(p_scope_type text,p_scope_id text) returns jsonb
language plpgsql stable security definer
set search_path = ''
set timezone = 'UTC'
as $function$
declare
  v_actor uuid := private.require_learning_actor();
  v_quiz bigint;
  v_practice bigint;
begin
  if p_scope_type is null or p_scope_id is null or pg_catalog.char_length(p_scope_id) not between 1 and 128
     or p_scope_id ~ '^[[:space:]]|[[:space:]]$'
     or p_scope_type not in ('GLOBAL','PHASE','LEVEL','LESSON')
     or p_scope_type='GLOBAL' and p_scope_id<>'global'
     or p_scope_type='PHASE' and p_scope_id <> all (array['phase-01','phase-02','phase-03','phase-04','phase-05','phase-06','phase-07','phase-08','phase-09','phase-10','phase-11','phase-12'])
     or p_scope_type='LEVEL' and p_scope_id <> all (array['level-01','level-02','level-03','level-04','level-05'])
     or p_scope_type='LESSON' and not exists (
       select 1 from private.demo_content_registry d
       where d.content_type='LESSON' and d.content_version='1' and d.content_id=p_scope_id
     ) then
    raise exception using errcode='P0001', message='VALIDATION_ERROR';
  end if;

  if p_scope_type='GLOBAL' then
    select coalesce(pg_catalog.sum(d.quiz_submissions),0),coalesce(pg_catalog.sum(d.practice_submissions),0)
      into v_quiz,v_practice from platform.activity_daily d where d.user_id=v_actor;
  end if;
  -- There are no published IDs in the BE-02 scope. Do not substitute demo
  -- counts for official progress or derive historical scope totals from pruned attempts.
  return pg_catalog.jsonb_build_object(
    'completedLessons',0,'answeredQuestions',0,'completedPractices',0,'correctAnswers',0,'totalAnswers',0,
    'publishedLessons',0,'publishedQuestions',0,'publishedPractices',0,'latestCorrectQuestions',0,
    'quizSubmissions',v_quiz,'practiceSubmissions',v_practice,
    'learnPercentage',null,'reviewCoveragePercentage',null,'practicePercentage',null,
    'currentAccuracyPercentage',null,'attemptAccuracyPercentage',null
  );
end;
$function$;

create function private.get_recent_activity_impl(p_limit integer) returns jsonb
language plpgsql stable security definer
set search_path = ''
set timezone = 'UTC'
as $function$
declare
  v_actor uuid := private.require_learning_actor();
  v_limit integer;
  v_result jsonb;
begin
  if p_limit is null or p_limit not between 1 and 100 then
    raise exception using errcode='P0001', message='VALIDATION_ERROR';
  end if;
  select least(p_limit,r.recent_activity_limit) into v_limit from private.retention_policies r where r.policy_key='DEFAULT';
  if not found then raise exception using errcode='P0001', message='INTERNAL_ERROR'; end if;

  select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'type',r.kind,'id',r.item_id,'contentId',r.content_id,'occurredAt',r.occurred_at,'summary',r.summary
  ) order by r.occurred_at desc,r.kind,r.item_id desc) into v_result
  from (
    select a.kind,a.item_id,a.content_id,a.occurred_at,a.summary
    from (
      (select 'LESSON_COMPLETED'::text as kind,p.lesson_id as item_id,p.lesson_id as content_id,
        p.completed_at as occurred_at,pg_catalog.jsonb_build_object('status','COMPLETED') as summary
       from platform.lesson_progress p where p.user_id=v_actor and p.completed_at is not null
       order by p.completed_at desc,p.lesson_id desc limit v_limit)
      union all
      (select 'QUIZ_SUBMITTED',q.id::text,q.scope_id,q.submitted_at,pg_catalog.jsonb_build_object(
        'scopeType',q.scope_type,'totalQuestions',q.total_questions,'correctAnswers',q.correct_answers)
       from platform.quiz_attempts q where q.user_id=v_actor
       order by q.submitted_at desc,q.id desc limit v_limit)
      union all
      (select 'PRACTICE_SUBMITTED',p.id::text,p.practice_id,p.submitted_at,pg_catalog.jsonb_build_object(
        'completionStatus',p.completion_status,'assessmentResult',p.assessment_result,'score',p.score)
       from platform.practice_attempts p where p.user_id=v_actor
       order by p.submitted_at desc,p.id desc limit v_limit)
      union all
      (select 'BOOKMARK_SAVED',b.target_type || ':' || pg_catalog.to_jsonb(b.target_id)::text,
        b.target_id,b.created_at,pg_catalog.jsonb_build_object('targetType',b.target_type)
       from platform.bookmarks b where b.user_id=v_actor
       order by b.created_at desc,b.target_type || ':' || pg_catalog.to_jsonb(b.target_id)::text desc limit v_limit)
      union all
      (select 'ARTIFACT_SAVED',a.id::text,a.practice_id,a.updated_at,
        pg_catalog.jsonb_build_object('artifactType',a.artifact_type)
       from platform.practice_artifacts a where a.user_id=v_actor
       order by a.updated_at desc,a.id desc limit v_limit)
    ) a order by a.occurred_at desc,a.kind,a.item_id desc limit v_limit
  ) r;
  return coalesce(v_result,'[]'::jsonb);
end;
$function$;

alter function private.get_quiz_attempt_detail_impl(uuid) owner to testerlab_writer;
alter function private.get_progress_summary_impl(text,text) owner to testerlab_writer;
alter function private.get_recent_activity_impl(integer) owner to testerlab_writer;
revoke all on function private.get_quiz_attempt_detail_impl(uuid) from public,anon,authenticated;
revoke all on function private.get_progress_summary_impl(text,text) from public,anon,authenticated;
revoke all on function private.get_recent_activity_impl(integer) from public,anon,authenticated;
grant execute on function private.get_quiz_attempt_detail_impl(uuid) to authenticated;
grant execute on function private.get_progress_summary_impl(text,text) to authenticated;
grant execute on function private.get_recent_activity_impl(integer) to authenticated;
revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;

create function api.get_quiz_attempt_detail(p_attempt_id uuid) returns jsonb
language sql stable security invoker set search_path=''
as $function$ select private.get_quiz_attempt_detail_impl(p_attempt_id); $function$;
create function api.get_progress_summary(p_scope_type text default 'GLOBAL',p_scope_id text default 'global') returns jsonb
language sql stable security invoker set search_path=''
as $function$ select private.get_progress_summary_impl(p_scope_type,p_scope_id); $function$;
create function api.get_recent_activity(p_limit integer default 100) returns jsonb
language sql stable security invoker set search_path=''
as $function$ select private.get_recent_activity_impl(p_limit); $function$;

revoke all on function api.get_quiz_attempt_detail(uuid) from public,anon,authenticated;
revoke all on function api.get_progress_summary(text,text) from public,anon,authenticated;
revoke all on function api.get_recent_activity(integer) from public,anon,authenticated;
grant execute on function api.get_quiz_attempt_detail(uuid) to authenticated;
grant execute on function api.get_progress_summary(text,text) to authenticated;
grant execute on function api.get_recent_activity(integer) to authenticated;
