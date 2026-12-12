-- BE-02.7: compact, read-only owner bootstrap. Demo state is navigable,
-- but it does not contribute to official curriculum summary counts.
grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;
create function private.get_bootstrap_impl() returns jsonb
language plpgsql stable security definer
set search_path = ''
set timezone = 'UTC'
as $function$
declare
  v_actor uuid := private.require_learning_actor();
  v_map jsonb;
  v_last text;
  v_updated timestamptz;
begin
  select pg_catalog.jsonb_object_agg(p.lesson_id,p.status)
    into v_map from platform.lesson_progress p
    where p.user_id=v_actor and exists (
      select 1 from private.demo_content_registry d
      where d.content_type='LESSON' and d.content_id=p.lesson_id and d.content_version='1');
  select p.lesson_id into v_last from platform.lesson_progress p
    where p.user_id=v_actor and exists (
      select 1 from private.demo_content_registry d
      where d.content_type='LESSON' and d.content_id=p.lesson_id and d.content_version='1')
    order by p.last_accessed_at desc,p.lesson_id asc limit 1;
  select pg_catalog.max(a.updated_at) into v_updated from (
    select p.updated_at from platform.lesson_progress p where p.user_id=v_actor
    union all select q.updated_at from platform.question_progress q where q.user_id=v_actor
    union all select p.updated_at from platform.practice_progress p where p.user_id=v_actor
  ) a;
  return pg_catalog.jsonb_build_object(
    'lessonStatusMap',coalesce(v_map,'{}'::jsonb),
    'summary',pg_catalog.jsonb_build_object(
      'completedLessons',0,'answeredQuestions',0,'completedPractices',0,'correctAnswers',0,'totalAnswers',0
    ),
    'lastAccessedLessonId',v_last,'updatedAt',coalesce(v_updated,pg_catalog.now())
  );
end;
$function$;
alter function private.get_bootstrap_impl() owner to testerlab_writer;
revoke all on function private.get_bootstrap_impl() from public, anon, authenticated;
grant execute on function private.get_bootstrap_impl() to authenticated;
revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;

create function api.get_bootstrap() returns jsonb
language sql stable security invoker set search_path = ''
as $function$
  select private.get_bootstrap_impl();
$function$;
revoke all on function api.get_bootstrap() from public, anon, authenticated;
grant execute on function api.get_bootstrap() to authenticated;
