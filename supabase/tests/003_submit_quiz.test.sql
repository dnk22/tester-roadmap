begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select no_plan();

select ok(
  has_function_privilege('authenticated','api.submit_quiz(uuid,text,text,text,text,timestamptz,jsonb)','EXECUTE')
  and not has_function_privilege('anon','api.submit_quiz(uuid,text,text,text,text,timestamptz,jsonb)','EXECUTE'),
  'only authenticated role can call quiz RPC'
);

insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000000040'),
  ('00000000-0000-4000-8000-000000000041');
insert into private.demo_content_registry(content_type,content_id,content_version,definition) values
  ('LESSON','test-demo-two','1','{"status":"demo","phaseId":"phase-01"}'),
  ('LESSON','test-demo-three','1','{"status":"demo","phaseId":"phase-01"}'),
  ('ASSESSMENT','LESSON:test-demo-two','1','{"questionIds":["test-q1","test-q2"]}'),
  ('ASSESSMENT','LESSON:test-demo-three','1','{"questionIds":["test-q1","test-q2","test-q3"]}'),
  ('QUESTION','test-q1','1','{"type":"single-choice","optionIds":["right","wrong"],"correctAnswerIds":["right"]}'),
  ('QUESTION','test-q2','1','{"type":"single-choice","optionIds":["right","wrong"],"correctAnswerIds":["right"]}'),
  ('QUESTION','test-q3','1','{"type":"multi-choice","optionIds":["left","right","wrong"],"correctAnswerIds":["left","right"]}');

-- Short retention is local to this test and makes pruning observable.
update private.retention_policies set quiz_history_limit = 1 where policy_key = 'DEFAULT';

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000040","role":"authenticated"}';
do $$
declare
  result jsonb;
  initial_completion jsonb;
  both_questions jsonb := '[{"questionId":"test-q1","selectedAnswerIds":["right"]},{"questionId":"test-q2","selectedAnswerIds":["wrong"]}]';
begin
  begin
    perform api.submit_quiz('00000000-0000-4000-8000-000000000050', 'LESSON','test-demo-two','ALL','1',
      '2026-01-01 00:00 UTC', '[{"questionId":"test-q1","selectedAnswerIds":["right"]}]');
    raise exception 'partial quiz unexpectedly accepted';
  exception when raise_exception then
    if sqlerrm <> 'VALIDATION_ERROR' then raise; end if;
  end;
  begin
    perform api.submit_quiz('00000000-0000-4000-8000-000000000050', 'LESSON','test-demo-two','ALL','outdated',
      '2026-01-01 00:00 UTC', both_questions);
    raise exception 'version mismatch unexpectedly accepted';
  exception when raise_exception then
    if sqlerrm <> 'CONTENT_VERSION_MISMATCH' then raise; end if;
  end;
  begin
    perform api.submit_quiz('00000000-0000-4000-8000-000000000050', 'LESSON','test-demo-two','ALL','1',
      '2026-01-01 00:00 UTC', '[{"questionId":"test-q1","selectedAnswerIds":["right","right"]},{"questionId":"test-q2","selectedAnswerIds":["wrong"]}]');
    raise exception 'duplicate option unexpectedly accepted';
  exception when raise_exception then
    if sqlerrm <> 'VALIDATION_ERROR' then raise; end if;
  end;
  if exists (select from api.question_progress) or exists (select from api.quiz_history) then
    raise exception 'rejected quiz left effects';
  end if;

  result := api.submit_quiz('00000000-0000-4000-8000-000000000050','LESSON','test-demo-two','ALL','1',
    '2026-01-01 00:00 UTC', both_questions);
  initial_completion := result #> '{lessonProgress,completedAt}';
  if result->'passed' is distinct from 'true'::jsonb or result->'score' is distinct from '50'::jsonb
     or result #>> '{lessonProgress,status}' is distinct from 'COMPLETED'
     or initial_completion is null or initial_completion = 'null'::jsonb then
    raise exception '50 percent did not complete the lesson';
  end if;
  result := api.submit_quiz('00000000-0000-4000-8000-000000000051','LESSON','test-demo-two','ALL','1',
    '2026-01-01 00:00 UTC', '[{"questionId":"test-q1","selectedAnswerIds":["wrong"]},{"questionId":"test-q2","selectedAnswerIds":["wrong"]}]');
  if result->'passed' is distinct from 'false'::jsonb or result->'score' is distinct from '0'::jsonb
     or result #>> '{lessonProgress,status}' is distinct from 'COMPLETED'
     or result #> '{lessonProgress,completedAt}' is distinct from initial_completion then
    raise exception 'zero-score quiz changed previous completion';
  end if;

  -- Old detail has been pruned; reversing the exact question order is still the same payload.
  result := api.submit_quiz('00000000-0000-4000-8000-000000000050','LESSON','test-demo-two','ALL','1',
    '2026-01-01 00:00 UTC', pg_catalog.jsonb_build_array(both_questions->1,both_questions->0));
  if result->>'status' is distinct from 'ALREADY_PROCESSED'
     or result->>'resultReference' is distinct from '00000000-0000-4000-8000-000000000050' then
    raise exception 'canonical replay after retention failed';
  end if;
  begin
    perform api.submit_quiz('00000000-0000-4000-8000-000000000050','LESSON','test-demo-two','ALL','1',
      '2026-01-01 00:00 UTC', '[{"questionId":"test-q1","selectedAnswerIds":["wrong"]},{"questionId":"test-q2","selectedAnswerIds":["wrong"]}]');
    raise exception 'same ID with different answers unexpectedly accepted';
  exception when raise_exception then
    if sqlerrm <> 'OPERATION_CONFLICT' then raise; end if;
  end;
  if (select attempt_count from api.question_progress where question_id = 'test-q1') <> 2
     or (select count(*) from api.quiz_history) <> 1
     or (select count(*) from api.quiz_attempt_answers) <> 2 then
    raise exception 'pruning/replay changed counters or did not prune answers';
  end if;

  result := api.submit_quiz('00000000-0000-4000-8000-000000000052','LESSON','test-demo-three','ALL','1',
    '2026-01-01 00:00 UTC', '[{"questionId":"test-q1","selectedAnswerIds":["right"]},{"questionId":"test-q2","selectedAnswerIds":["wrong"]},{"questionId":"test-q3","selectedAnswerIds":["right"]}]');
  if result->'passed' is distinct from 'false'::jsonb or result->'correctAnswers' is distinct from '1'::jsonb
     or result->'lessonProgress' is distinct from 'null'::jsonb then
    raise exception 'one of three or a partial multi-selection cannot pass';
  end if;
  result := api.submit_quiz('00000000-0000-4000-8000-000000000053','LESSON','test-demo-three','ALL','1',
    '2026-01-01 00:00 UTC', '[{"questionId":"test-q1","selectedAnswerIds":["right"]},{"questionId":"test-q2","selectedAnswerIds":["wrong"]},{"questionId":"test-q3","selectedAnswerIds":["right","left"]}]');
  if result->'passed' is distinct from 'true'::jsonb or result->'correctAnswers' is distinct from '2'::jsonb then
    raise exception 'two of three and exact selected set should pass';
  end if;

  result := api.submit_quiz('00000000-0000-4000-8000-000000000054','PHASE','phase-01','ALL','1',
    '2026-01-01 00:00 UTC', '[{"questionId":"demo-request-q1","selectedAnswerIds":["compare-body"]}]');
  if result->'passed' is distinct from 'null'::jsonb or result->'lessonProgress' is distinct from 'null'::jsonb
     or exists (select from api.lesson_progress where lesson_id = 'demo-request-response') then
    raise exception 'standalone review affected lesson completion';
  end if;
end;
$$;
reset role;

select pass('rejects partial, duplicate and stale versions; grades threshold and exact sets without downgrade');
select is((select count(*) from private.operation_receipts), 5::bigint, 'retention preserves all accepted receipts');
select is((select concat_ws('/', lessons_completed, quiz_submissions, questions_answered) from platform.activity_daily),
  '2/5/11', 'daily totals are calculated once per accepted submission');
select is((select count(*) from platform.quiz_attempts), 1::bigint, 'history retains one quiz as configured');
select is((select count(*) from platform.quiz_attempt_answers), 1::bigint, 'expired answers cascade');
select is((select attempt_count from platform.question_progress where question_id = 'test-q1'), 4,
  'question totals survive pruning');

-- Overflow at the late daily-update step forces the entire transaction back.
insert into platform.activity_daily(user_id, activity_date, questions_answered)
values ('00000000-0000-4000-8000-000000000041', (clock_timestamp() at time zone 'UTC')::date, 2147483647);
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000041","role":"authenticated"}';
do $$
begin
  begin
    perform api.submit_quiz('00000000-0000-4000-8000-000000000055','LESSON','test-demo-two','ALL','1',
      '2026-01-01 00:00 UTC', '[{"questionId":"test-q1","selectedAnswerIds":["right"]},{"questionId":"test-q2","selectedAnswerIds":["right"]}]');
    raise exception 'overflow did not abort submit';
  exception when numeric_value_out_of_range then
    null;
  end;
  if exists (select from api.question_progress) or exists (select from api.quiz_history)
     or exists (select from api.lesson_progress) then
    raise exception 'late failure did not roll back all writes';
  end if;
end;
$$;
reset role;
select pass('late counter failure rolls back progress, grade and quiz history');
select is((select count(*) from private.operation_receipts where user_id='00000000-0000-4000-8000-000000000041'),
  0::bigint,'late failure cannot produce a successful receipt');

select * from finish();
rollback;
