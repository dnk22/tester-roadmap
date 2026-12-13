-- WC-INT-01 M3b: current owner progress projections. No aggregate tables or new runtime.
grant select (practice_id,lesson_id) on platform.content_practice_lessons to testerlab_writer;
create policy progress_writer_available_practice_link on platform.content_practice_lessons
  for select to testerlab_writer using (
    exists (select from platform.content_practices p where p.id=practice_id)
    and exists (select from platform.content_lessons l where l.id=lesson_id)
  );

create function private.progress_ratio_v2(p_count bigint,p_total bigint)
returns numeric language sql immutable security invoker set search_path = ''
return 100.0 * p_count / nullif(p_total,0);

-- Outer caller holds publication lock and has resolved the real owner. One
-- read-only statement aggregates independent facts, without fan-out joins.
create function private.current_progress_summary_v2(p_actor uuid,p_type text,p_id text)
returns jsonb language sql stable security invoker set search_path = ''
return (
  with scoped_modules as (
    select m.id from platform.content_modules m
    where m.status='published' and (
      p_type='GLOBAL' or (p_type='DOMAIN' and m.domain_id=p_id)
      or (p_type='MODULE' and m.id=p_id)
      or (p_type='LESSON' and exists (
        select from platform.content_lessons l where l.id=p_id and l.module_id=m.id
      ))
    )
  ), scoped_lessons as (
    select l.id,l.module_id from platform.content_lessons l join scoped_modules m on m.id=l.module_id
    where l.status='published' and (p_type<>'LESSON' or l.id=p_id)
  ), lesson_facts as (
    select l.id,l.module_id,p.status
    from scoped_lessons l left join platform.lesson_progress p on p.user_id=p_actor and p.lesson_id=l.id
  ), lesson_counts as (
    select count(*) as published,
      count(*) filter(where status='COMPLETED') as completed,
      count(*) filter(where status='IN_PROGRESS') as active
    from lesson_facts
  ), module_lessons as (
    select module_id,count(*) as lessons,count(*) filter(where status='COMPLETED') as completed
    from lesson_facts group by module_id
  ), module_facts as (
    select m.lessons,m.completed,
      pass.module_id is not null as current_pass
    from module_lessons m
    join platform.assessment_definitions d on d.purpose='MODULE_QUIZ' and d.module_id=m.module_id
    left join platform.module_quiz_passes pass
      on pass.user_id=p_actor and pass.module_id=m.module_id and pass.assessment_version=d.version
    where p_type<>'LESSON' and m.lessons>0
  ), module_counts as (
    select count(*) as published,count(*) filter(where current_pass) as passed,
      count(*) filter(where current_pass and lessons=completed) as completed
    from module_facts
  ), question_facts as (
    select q.id,q.version,p.last_question_version,p.last_result,p.correct_count,p.incorrect_count
    from platform.question_bank q join scoped_lessons l on l.id=q.lesson_id
    left join platform.question_progress p on p.user_id=p_actor and p.question_id=q.id
    where q.status='published'
  ), question_counts as (
    select count(*) as published,count(last_result) as answered,
      count(*) filter(where last_question_version=version and last_result='CORRECT') as current_correct,
      count(*) filter(where last_question_version=version and last_result='INCORRECT') as current_incorrect,
      count(*) filter(where last_result is not null and last_question_version<>version) as needs_review,
      coalesce(sum(correct_count),0) as correct,coalesce(sum(incorrect_count),0) as incorrect
    from question_facts
  ), scoped_practices as (
    select p.id from platform.content_practices p join scoped_modules m on m.id=p.module_id
    where p.status='published' and (p_type<>'LESSON' or exists (
      select from platform.content_practice_lessons link where link.practice_id=p.id and link.lesson_id=p_id
    ))
  ), practice_counts as (
    select count(*) as published,
      count(*) filter(where r.completion_status='COMPLETED') as completed,
      count(*) filter(where r.completion_status='IN_PROGRESS') as active
    from scoped_practices p
    left join platform.practice_progress r on r.user_id=p_actor and r.practice_id=p.id
  ), daily_counts as (
    select case when p_type='GLOBAL' then coalesce(sum(quiz_submissions),0) end as quiz,
      case when p_type='GLOBAL' then coalesce(sum(practice_submissions),0) end as practice
    from platform.activity_daily where p_type='GLOBAL' and user_id=p_actor
  )
  select jsonb_build_object(
    'scope',jsonb_build_object('scopeType',p_type,'scopeId',p_id),
    'learning',jsonb_build_object(
      'publishedLessons',l.published,'completedLessons',l.completed,'inProgressLessons',l.active,
      'publishedModules',case when p_type<>'LESSON' then m.published end,
      'completedModules',case when p_type<>'LESSON' then m.completed end,
      'passedModuleQuizzes',case when p_type<>'LESSON' then m.passed end,
      'lessonCompletionPercentage',private.progress_ratio_v2(l.completed,l.published),
      'moduleCompletionPercentage',case when p_type<>'LESSON' then private.progress_ratio_v2(m.completed,m.published) end
    ),
    'quiz',jsonb_build_object(
      'publishedQuestions',q.published,'answeredQuestions',q.answered,'unansweredQuestions',q.published-q.answered,
      'currentVersionAnsweredQuestions',q.current_correct+q.current_incorrect,
      'currentCorrectQuestions',q.current_correct,'currentIncorrectQuestions',q.current_incorrect,
      'needsReviewQuestions',q.needs_review,'totalAnswers',q.correct+q.incorrect,
      'correctAnswers',q.correct,'incorrectAnswers',q.incorrect,
      'coveragePercentage',private.progress_ratio_v2(q.answered,q.published),
      'currentAccuracyPercentage',private.progress_ratio_v2(q.current_correct,q.current_correct+q.current_incorrect),
      'attemptAccuracyPercentage',private.progress_ratio_v2(q.correct,q.correct+q.incorrect)
    ),
    'practice',jsonb_build_object(
      'publishedPractices',p.published,'completedPractices',p.completed,'inProgressPractices',p.active,
      'completionPercentage',private.progress_ratio_v2(p.completed,p.published)
    ),
    'activity',jsonb_build_object('quizSubmissions',a.quiz,'practiceSubmissions',a.practice)
  )
  from lesson_counts l cross join module_counts m cross join question_counts q
  cross join practice_counts p cross join daily_counts a
);

grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;
drop function api.get_bootstrap();
drop function private.get_bootstrap_impl();
drop function api.get_progress_summary(text,text);
drop function private.get_progress_summary_impl(text,text);

create function private.get_progress_summary_impl(
  p_scope_type text,p_scope_id text,p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language plpgsql volatile security definer
set search_path = '' set timezone = 'UTC' set lock_timeout = '3s'
as $$
declare v_actor uuid := private.require_learning_actor();
begin
  perform private.validate_question_bank_scope(jsonb_build_object('scopeType',p_scope_type,'scopeId',p_scope_id));
  perform private.lock_content_publication_shared();
  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
  if (p_scope_type='DOMAIN' and not exists (select from platform.content_domains where id=p_scope_id))
    or (p_scope_type='MODULE' and not exists (select from platform.content_modules where id=p_scope_id))
    or (p_scope_type='LESSON' and not exists (select from platform.content_lessons where id=p_scope_id)) then
    raise exception using errcode='P0001',message='CONTENT_NOT_FOUND';
  end if;
  return private.current_progress_summary_v2(v_actor,p_scope_type,p_scope_id);
end
$$;

create function private.current_lesson_status_v2(p_actor uuid,p_ids text[])
returns jsonb language sql stable security invoker set search_path = ''
return (
  select coalesce(jsonb_object_agg(p.lesson_id,p.status),'{}'::jsonb)
  from platform.lesson_progress p join platform.content_lessons l on l.id=p.lesson_id
  where p.user_id=p_actor and (p_ids is null or p.lesson_id=any(p_ids))
);

create function private.get_lesson_status_map_impl(
  p_lesson_ids text[],p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language plpgsql volatile security definer
set search_path = '' set timezone = 'UTC' set lock_timeout = '3s'
as $$
declare v_actor uuid := private.require_learning_actor();
begin
  if p_lesson_ids is null or cardinality(p_lesson_ids)>200
    or exists(select from unnest(p_lesson_ids) as item(id)
      where id is null or not private.is_question_bank_id(id))
    or (select count(distinct id) from unnest(p_lesson_ids) as item(id))<>cardinality(p_lesson_ids) then
    raise exception using errcode='22023',message='VALIDATION_ERROR';
  end if;
  perform private.lock_content_publication_shared();
  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
  return private.current_lesson_status_v2(v_actor,p_lesson_ids);
end
$$;

create function private.get_bootstrap_impl(p_expected_schema_version integer,p_expected_content_digest text)
returns jsonb language plpgsql volatile security definer
set search_path = '' set timezone = 'UTC' set lock_timeout = '3s'
as $$
declare v_actor uuid := private.require_learning_actor();
begin
  perform private.lock_content_publication_shared();
  perform private.require_current_content_v2(p_expected_schema_version,p_expected_content_digest);
  return (
    with visible_progress as (
      select p.lesson_id,p.last_accessed_at,p.updated_at
      from platform.lesson_progress p join platform.content_lessons l on l.id=p.lesson_id
      where p.user_id=v_actor
    ), updated as (
      select p.updated_at from visible_progress p union all
      select q.updated_at from platform.question_progress q
        join platform.question_bank b on b.id=q.question_id where q.user_id=v_actor
      union all select p.updated_at from platform.practice_progress p
        join platform.content_practices d on d.id=p.practice_id where p.user_id=v_actor
    )
    select jsonb_build_object(
      'lessonStatusMap',private.current_lesson_status_v2(v_actor,null),
      'summary',private.current_progress_summary_v2(v_actor,'GLOBAL','global'),
      'lastAccessedLessonId',(select lesson_id from visible_progress
        order by last_accessed_at desc,lesson_id collate "C" asc limit 1),
      'updatedAt',coalesce((select max(updated_at) from updated),statement_timestamp())
    )
  );
end
$$;

create function api.get_bootstrap(p_expected_schema_version integer,p_expected_content_digest text)
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_bootstrap_impl(p_expected_schema_version,p_expected_content_digest);

create function api.get_lesson_status_map(
  p_lesson_ids text[],p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_lesson_status_map_impl(p_lesson_ids,p_expected_schema_version,p_expected_content_digest);

create function api.get_progress_summary(
  p_scope_type text,p_scope_id text,p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_progress_summary_impl(p_scope_type,p_scope_id,p_expected_schema_version,p_expected_content_digest);

revoke all on function private.progress_ratio_v2(bigint,bigint),
  private.current_progress_summary_v2(uuid,text,text),private.current_lesson_status_v2(uuid,text[]),
  private.get_progress_summary_impl(text,text,integer,text),private.get_lesson_status_map_impl(text[],integer,text),
  private.get_bootstrap_impl(integer,text),api.get_progress_summary(text,text,integer,text),
  api.get_lesson_status_map(text[],integer,text),api.get_bootstrap(integer,text)
from public,anon,authenticated,service_role,testerlab_registration_writer,testerlab_question_reader,testerlab_quiz_grader;
grant execute on function private.progress_ratio_v2(bigint,bigint),
  private.current_progress_summary_v2(uuid,text,text),private.current_lesson_status_v2(uuid,text[]),
  private.is_question_bank_id(text) to testerlab_writer;
grant execute on function private.get_progress_summary_impl(text,text,integer,text),
  private.get_lesson_status_map_impl(text[],integer,text),private.get_bootstrap_impl(integer,text),
  api.get_progress_summary(text,text,integer,text),api.get_lesson_status_map(text[],integer,text),
  api.get_bootstrap(integer,text) to authenticated;
alter function private.get_progress_summary_impl(text,text,integer,text) owner to testerlab_writer;
alter function private.get_lesson_status_map_impl(text[],integer,text) owner to testerlab_writer;
alter function private.get_bootstrap_impl(integer,text) owner to testerlab_writer;
revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;
