begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select no_plan();

select ok(
  has_function_privilege('authenticated','api.get_quiz_attempt_detail(uuid)','EXECUTE') and
  has_function_privilege('authenticated','api.get_progress_summary(text,text)','EXECUTE') and
  not has_function_privilege('anon','api.get_quiz_attempt_detail(uuid)','EXECUTE') and
  not has_function_privilege('anon','api.get_recent_activity(integer)','EXECUTE'),
  'history RPC reads require an authenticated account'
);
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000350'),
                                  ('00000000-0000-4000-8000-000000000351');
update private.retention_policies set quiz_history_limit=1 where policy_key='DEFAULT';

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000350","role":"authenticated"}';
do $$
declare q jsonb; g jsonb; s jsonb; feed jsonb;
begin
  perform api.submit_quiz('00000000-0000-4000-8000-000000000352','LESSON','demo-request-response','ALL','1',
    '2026-01-01 UTC','[{"questionId":"demo-request-q1","selectedAnswerIds":["compare-body"]}]');
  perform api.submit_quiz('00000000-0000-4000-8000-000000000353','PHASE','phase-01','ALL','1',
    '2026-01-01 UTC','[{"questionId":"demo-request-q1","selectedAnswerIds":["status-only"]}]');
  perform api.submit_practice('00000000-0000-4000-8000-000000000354','demo-range-p1','1',
    '2026-01-01 UTC','{"kind":"RANGE","quantity":5}');
  perform api.set_bookmark('00000000-0000-4000-8000-000000000355','QUESTION','demo-request-q1',true);
  perform api.save_artifact('00000000-0000-4000-8000-000000000356','00000000-0000-4000-8000-000000000357',
    'demo-range-p1','NOTE','Demo history note','{"text":"private content omitted from recent summary"}',1);
  begin
    perform api.get_quiz_attempt_detail('00000000-0000-4000-8000-000000000352');
    raise exception 'expired quiz returned';
  exception when raise_exception then
    if sqlerrm <> 'NOT_FOUND' then raise; end if;
  end;
  q := api.get_quiz_attempt_detail('00000000-0000-4000-8000-000000000353');
  if q->'correctAnswers' is distinct from '0'::jsonb or q#>>'{answers,0,questionId}' is distinct from 'demo-request-q1'
     or q#>>'{answers,0,selectedAnswerIds,0}' is distinct from 'status-only'
     or q#>'{answers,0,isCorrect}' is distinct from 'false'::jsonb then raise exception 'inconsistent history detail'; end if;
  g := api.get_progress_summary();
  s := api.get_progress_summary('PHASE','phase-01');
  if g->'quizSubmissions' is distinct from '2'::jsonb or g->'practiceSubmissions' is distinct from '1'::jsonb
     or g->'learnPercentage' is distinct from 'null'::jsonb
     or g->'completedLessons' is distinct from '0'::jsonb or g->'publishedQuestions' is distinct from '0'::jsonb
     or s->'quizSubmissions' is distinct from 'null'::jsonb or s->'practiceSubmissions' is distinct from 'null'::jsonb then
    raise exception 'official progress mixed demo totals or fabricated scoped submission counts';
  end if;
  begin
    perform api.get_progress_summary('PHASE','phase-99');
    raise exception 'unknown phase was accepted';
  exception when raise_exception then
    if sqlerrm <> 'VALIDATION_ERROR' then raise; end if;
  end;
  feed := api.get_recent_activity();
  if jsonb_array_length(feed)<>5 or jsonb_array_length(api.get_recent_activity(3))<>3
     or exists (select 1 from jsonb_array_elements(feed) e(item) where item->'summary' ? 'content')
     or exists (select 1 from jsonb_array_elements(feed) e(item)
                where item->>'id'='00000000-0000-4000-8000-000000000352') then
    raise exception 'timeline was unbounded, exposed private bodies or returned pruned events';
  end if;
  if (select quiz_submissions from api.daily_activity where activity_date=(clock_timestamp() at time zone 'UTC')::date) <> 2 then
    raise exception 'UTC activity lost independent submission counts';
  end if;
  begin
    perform api.get_recent_activity(101);
    raise exception 'timeline limit was not enforced';
  exception when raise_exception then
    if sqlerrm <> 'VALIDATION_ERROR' then raise; end if;
  end;
end;
$$;
reset role;
select pass('retained quiz detail, separate formal/demo totals, UTC accounts and bounded timeline work');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000351","role":"authenticated"}';
do $$
begin
  begin
    perform api.get_quiz_attempt_detail('00000000-0000-4000-8000-000000000353');
    raise exception 'other owner history visible';
  exception when raise_exception then
    if sqlerrm <> 'NOT_FOUND' then raise; end if;
  end;
  if api.get_recent_activity() is distinct from '[]'::jsonb
     or api.get_progress_summary()->'quizSubmissions' is distinct from '0'::jsonb
     or exists (select from api.daily_activity) then raise exception 'other owner analytics visible'; end if;
end;
$$;
reset role;
select pass('other owner sees neither history nor activity');
select is((select count(*) from private.operation_receipts),5::bigint,'history and progress reads do not create receipts');
select is((select count(*) from platform.quiz_attempts),1::bigint,'quiz history cap is independent of lifetime totals');
select * from finish();
rollback;
