begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select no_plan();

select ok(has_function_privilege('authenticated','api.import_guest_data(uuid,text,integer,jsonb)','EXECUTE')
  and not has_function_privilege('anon','api.import_guest_data(uuid,text,integer,jsonb)','EXECUTE')
  and not has_function_privilege('authenticated','private.apply_guest_snapshot(uuid,timestamptz,jsonb)','EXECUTE'),
  'only the authenticated entry is callable');

insert into auth.users(id,email,is_anonymous,raw_app_meta_data,raw_user_meta_data)
select ('00000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid, 'fixture-'||i||'@example.test',false,
 '{"provider":"email"}'::jsonb, case when i=93 then '{}'::jsonb else jsonb_build_object(
   'testerlab_registration_proof_hash',encode(sha256(convert_to(repeat('A',43),'UTF8')),'hex')) end
from generate_series(91,96) i;
update private.user_import_state set eligible_until=now()-interval '1 minute'
 where user_id='00000000-0000-4000-8000-000000000094';

do $setup$
begin
 perform set_config('testerlab.fixture.empty',
 '{"lessonProgress":[],"questionProgress":[],"quizAttempts":[],"practiceProgress":[],"practiceAttempts":[],"bookmarks":[],"artifacts":[],"dailyActivity":[]}',true);
 perform set_config('testerlab.fixture.full', $data$
{
 "lessonProgress":[{"lessonId":"demo-request-response","status":"COMPLETED","startedAt":"2026-01-01T13:00:00Z","completedAt":"2026-01-01T13:02:00Z","lastAccessedAt":"2026-01-01T13:00:00Z","updatedAt":"2026-01-01T13:02:00Z"}],
 "questionProgress":[{"questionId":"demo-request-q1","lastQuestionVersion":"1","lastResult":"CORRECT","attemptCount":1,"correctCount":1,"incorrectCount":0,"firstAnsweredAt":"2026-01-01T13:02:00Z","lastAnsweredAt":"2026-01-01T13:02:00Z","updatedAt":"2026-01-01T13:02:00Z"}],
 "quizAttempts":[{"id":"00000000-0000-4000-8000-000000000110","scopeType":"LESSON","scopeId":"demo-request-response","quizMode":"ALL","assessmentVersion":"1","totalQuestions":1,"correctAnswers":1,"incorrectAnswers":0,"startedAt":"2026-01-01T13:00:00Z","submittedAt":"2026-01-01T13:02:00Z","answers":[{"questionId":"demo-request-q1","questionVersion":"1","selectedAnswerIds":["compare-body"],"isCorrect":true}]}],
 "practiceProgress":[{"practiceId":"demo-range-p1","completionStatus":"COMPLETED","latestAssessmentResult":"SELF_ASSESSED","attemptCount":1,"passedCount":0,"failedCount":0,"startedAt":"2026-01-01T13:03:00Z","completedAt":"2026-01-01T13:04:00Z","lastAttemptedAt":"2026-01-01T13:04:00Z","updatedAt":"2026-01-01T13:04:00Z"}],
 "practiceAttempts":[{"id":"00000000-0000-4000-8000-000000000111","practiceId":"demo-range-p1","practiceVersion":"1","completionStatus":"COMPLETED","assessmentResult":"SELF_ASSESSED","score":null,"resultSummary":{"kind":"SELF_ASSESSMENT","confirmed":true},"startedAt":"2026-01-01T13:03:00Z","submittedAt":"2026-01-01T13:04:00Z"}],
 "bookmarks":[{"targetType":"PRACTICE","targetId":"demo-range-p1","createdAt":"2026-01-01T13:04:00Z"}],
 "artifacts":[{"id":"00000000-0000-4000-8000-000000000112","practiceId":"demo-range-p1","artifactType":"NOTE","title":"Practice note","content":{"text":"Demo only"},"schemaVersion":1,"createdAt":"2026-01-01T13:03:00Z","updatedAt":"2026-01-01T13:04:00Z"}],
 "dailyActivity":[{"activityDate":"2026-01-01","lessonsCompleted":1,"quizSubmissions":1,"questionsAnswered":1,"practiceSubmissions":1}]
}
$data$,true);
end;
$setup$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000091","role":"authenticated"}';
do $$
declare r jsonb; snapshot jsonb := current_setting('testerlab.fixture.full')::jsonb;
begin
  begin
    perform api.import_guest_data('00000000-0000-4000-8000-000000000101',repeat('B',43),1,snapshot);
    raise exception 'wrong proof accepted';
  exception when raise_exception then
    if sqlerrm <> 'IMPORT_NOT_ALLOWED' then raise; end if;
  end;
  r := api.import_guest_data('00000000-0000-4000-8000-000000000101',repeat('A',43),1,snapshot);
  if r->>'status' is distinct from 'IMPORTED' or r->>'importedAt' is null then
    raise exception 'valid snapshot failed: %', (r->>'errorCode');
  end if;
  if (select count(*) from api.quiz_attempt_answers) <> 1 or (select count(*) from api.practice_history) <> 1
     or (select count(*) from api.practice_artifacts) <> 1 or (select count(*) from api.bookmarks) <> 1
     or (select questions_answered from api.daily_activity) <> 1 then raise exception 'snapshot not fully persisted'; end if;
  if api.import_guest_data('00000000-0000-4000-8000-000000000101',repeat('A',43),1,'{}')->>'status'
      is distinct from 'IMPORTED' then raise exception 'successful replay not stable'; end if;
end;
$$;
reset role;
select pass('wrong proof does not consume grant; complete snapshot and replay each work');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000092","role":"authenticated"}';
do $$
declare
  r jsonb;
  payload jsonb := jsonb_set(jsonb_set(current_setting('testerlab.fixture.full')::jsonb,
    '{quizAttempts,0,id}', '"00000000-0000-4000-8000-000000000120"'), '{quizAttempts,0,answers,0,isCorrect}','false');
  empty jsonb := current_setting('testerlab.fixture.empty')::jsonb;
begin
  r := api.import_guest_data('00000000-0000-4000-8000-000000000102',repeat('A',43),1,payload);
  if r->>'status' <> 'FAILED' or r->>'errorCode' <> 'VALIDATION_ERROR'
     or exists(select from api.lesson_progress) or exists(select from api.question_progress)
     or exists(select from api.quiz_history) then raise exception 'failed snapshot did not roll back'; end if;
  if api.import_guest_data('00000000-0000-4000-8000-000000000102',repeat('A',43),1,empty)->>'status'
       is distinct from 'FAILED' then raise exception 'failed grant was reused'; end if;
  begin
    perform api.import_guest_data('00000000-0000-4000-8000-000000000122',repeat('A',43),1,empty);
    raise exception 'second import ID accepted';
  exception when raise_exception then
    if sqlerrm <> 'IMPORT_NOT_ALLOWED' then raise; end if;
  end;
end;
$$;
reset role;
select pass('late invalid grade rolls back inserted rows and records one terminal failure');

set local role authenticated;
do $$
declare empty jsonb := current_setting('testerlab.fixture.empty')::jsonb;
begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000093","role":"authenticated"}', true);
  begin
    perform api.import_guest_data('00000000-0000-4000-8000-000000000103',repeat('A',43),1,empty);
    raise exception 'no grant accepted';
  exception when raise_exception then
    if sqlerrm <> 'IMPORT_NOT_ALLOWED' then raise; end if;
  end;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000094","role":"authenticated"}', true);
  if api.import_guest_data('00000000-0000-4000-8000-000000000104',repeat('A',43),1,empty)->>'errorCode'
       is distinct from 'IMPORT_NOT_ALLOWED' then raise exception 'expired proof imported'; end if;

  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000095","role":"authenticated"}', true);
  perform api.open_lesson('demo-request-response','00000000-0000-4000-8000-000000000125');
  begin
    perform api.import_guest_data('00000000-0000-4000-8000-000000000105',repeat('A',43),1,empty);
    raise exception 'already populated account imported';
  exception when raise_exception then
    if sqlerrm <> 'IMPORT_NOT_ALLOWED' then raise; end if;
  end;

  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000096","role":"authenticated"}', true);
  if api.import_guest_data('00000000-0000-4000-8000-000000000106',repeat('A',43),1,empty)->>'status'
       is distinct from 'IMPORTED' then raise exception 'empty snapshot not imported'; end if;
end;
$$;
reset role;
select pass('existing accounts cannot import; expired grants and used grants are not reusable');
select is((select count(*) from private.user_import_state where status='EXPIRED'),2::bigint,
  'expiry and normal mutation close the grant');
select is((select count(*) from private.user_import_state where status='IMPORTED'),2::bigint,
  'full and empty snapshots consume eligibility once');
select is((select count(*) from private.operation_receipts),1::bigint,
  'Guest receipts are not copied (only the fixture open creates one)');
select * from finish();
rollback;
