begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select no_plan();

select ok(
  has_function_privilege('authenticated','api.submit_practice(uuid,text,text,timestamptz,jsonb)','EXECUTE')
  and not has_function_privilege('anon','api.submit_practice(uuid,text,text,timestamptz,jsonb)','EXECUTE')
  and not has_function_privilege('authenticated','private.begin_practice_mutation(uuid,text,jsonb)','EXECUTE')
  and not has_function_privilege('authenticated','private.require_learning_actor()','EXECUTE'),
  'public entry is authenticated-only; internal mutation helpers remain private'
);
select ok(
  not has_column_privilege('authenticated','platform.practice_artifacts','content','SELECT')
  and not has_column_privilege('authenticated','platform.practice_attempts','result_summary','SELECT'),
  'artifact and attempt detail bodies are not a base-table client grant'
);

insert into auth.users(id) values ('00000000-0000-4000-8000-000000000060'),
                                  ('00000000-0000-4000-8000-000000000061');
update private.retention_policies set practice_history_limit = 1 where policy_key = 'DEFAULT';

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000060","role":"authenticated"}';
do $$
declare
  r jsonb;
  created jsonb;
  completed jsonb;
  artifact_id uuid := '00000000-0000-4000-8000-000000000062';
begin
  r := api.open_practice('demo-range-p1','00000000-0000-4000-8000-000000000063');
  if r->>'completionStatus' <> 'IN_PROGRESS' or r->>'latestAssessmentResult' <> 'NOT_ASSESSED'
     or r->'attemptCount' <> '0'::jsonb then raise exception 'unexpected open progress'; end if;
  r := api.save_artifact('00000000-0000-4000-8000-000000000064',artifact_id,
    'demo-range-p1','TEST_CASE','Boundary', '{"steps":["Enter the upper endpoint"],"expected":"Accepted"}',1);
  if r->>'id' is distinct from artifact_id::text then raise exception 'artifact was not saved'; end if;
  begin
    perform api.save_artifact('00000000-0000-4000-8000-000000000065',artifact_id,
      'demo-range-p1','NOTE','Wrong type', '{"text":"Demo note"}',1);
    raise exception 'artifact type unexpectedly changed';
  exception when raise_exception then
    if sqlerrm <> 'VALIDATION_ERROR' then raise; end if;
  end;
  begin
    perform api.save_artifact('00000000-0000-4000-8000-000000000065',artifact_id,
      'demo-range-p1','NOTE','Invalid fields', '{"rawResponse":{"fixture":"never store"}}',1);
    raise exception 'raw response unexpectedly saved';
  exception when raise_exception then
    if sqlerrm <> 'VALIDATION_ERROR' then raise; end if;
  end;

  begin
    perform api.submit_practice('00000000-0000-4000-8000-000000000066',
      'demo-range-p1','1','2026-01-01 UTC','{"kind":"RANGE","quantity":5,"score":100}');
    raise exception 'client score unexpectedly accepted';
  exception when raise_exception then
    if sqlerrm <> 'VALIDATION_ERROR' then raise; end if;
  end;
  begin
    perform api.submit_practice('00000000-0000-4000-8000-000000000066',
      'demo-range-p1','outdated','2026-01-01 UTC','{"kind":"RANGE","quantity":5}');
    raise exception 'stale practice version unexpectedly accepted';
  exception when raise_exception then
    if sqlerrm <> 'CONTENT_VERSION_MISMATCH' then raise; end if;
  end;
  r := api.submit_practice('00000000-0000-4000-8000-000000000066',
    'demo-range-p1','1','2026-01-01 UTC','{"kind":"RANGE","quantity":0}');
  completed := r #> '{practiceProgress,completedAt}';
  if r->>'completionStatus' <> 'COMPLETED' or r->>'assessmentResult' <> 'FAILED' or r->'score' <> '0'::jsonb
     or completed is null or completed = 'null'::jsonb then raise exception 'completion depends on score'; end if;
  r := api.submit_practice('00000000-0000-4000-8000-000000000067',
    'demo-range-p1','1','2026-01-01 UTC','{"kind":"RANGE","quantity":5}');
  if r->>'assessmentResult' <> 'PASSED' or r->'score' <> '100'::jsonb
     or (r #> '{practiceProgress,completedAt}') is distinct from completed then raise exception 'invalid exact boundary grade'; end if;
  r := api.submit_practice('00000000-0000-4000-8000-000000000068',
    'demo-range-p1','1','2026-01-01 UTC','{"kind":"SELF_ASSESSMENT","confirmed":true}');
  if r->>'assessmentResult' <> 'SELF_ASSESSED' or r->'score' <> 'null'::jsonb
     or r #> '{practiceProgress,attemptCount}' <> '3'::jsonb then raise exception 'invalid self assessment'; end if;
  r := api.submit_practice('00000000-0000-4000-8000-000000000066',
    'demo-range-p1','1','2026-01-01 UTC','{"quantity":0.0,"kind":"RANGE"}');
  if r->>'status' is distinct from 'ALREADY_PROCESSED' then raise exception 'pruned replay was not acknowledged'; end if;
  if (select count(*) from api.practice_history) <> 1 or (select count(*) from api.practice_artifacts) <> 1
     or (api.get_artifact_detail(artifact_id) #>> '{content,expected}') <> 'Accepted'
     or (api.get_practice_attempt_detail('00000000-0000-4000-8000-000000000068') #>> '{resultSummary,kind}') <> 'SELF_ASSESSMENT'
     or exists(select from api.practice_artifacts where artifact_type <> 'TEST_CASE') then
    raise exception 'pruning, ownership or detail is inconsistent';
  end if;

  r := api.delete_artifact('00000000-0000-4000-8000-000000000073',artifact_id);
  if r->'deleted' <> 'true'::jsonb then raise exception 'authorized deletion did not remove artifact'; end if;
  perform api.save_artifact('00000000-0000-4000-8000-000000000074',artifact_id,
    'demo-range-p1','TEST_CASE','Restored artifact', '{"steps":["Repeat the check"],"expected":"Accepted"}',1);
  r := api.delete_artifact('00000000-0000-4000-8000-000000000073',artifact_id);
  if r->>'status' <> 'ALREADY_PROCESSED' or (api.get_artifact_detail(artifact_id)->>'title') <> 'Restored artifact' then
    raise exception 'stale delete removed recreated artifact';
  end if;

  r := api.set_bookmark('00000000-0000-4000-8000-000000000069','PRACTICE','demo-range-p1',true);
  created := r->'createdAt';
  r := api.set_bookmark('00000000-0000-4000-8000-000000000070','PRACTICE','demo-range-p1',true);
  if r->'createdAt' is distinct from created then raise exception 'idempotent add changed creation time'; end if;
  r := api.set_bookmark('00000000-0000-4000-8000-000000000071','PRACTICE','demo-range-p1',false);
  if r->'bookmarked' <> 'false'::jsonb or r->'createdAt' <> 'null'::jsonb then raise exception 'remove failed'; end if;
  r := api.set_bookmark('00000000-0000-4000-8000-000000000069','PRACTICE','demo-range-p1',true);
  if r->>'status' <> 'ALREADY_PROCESSED' or exists (select from api.bookmarks) then raise exception 'stale add replay changed desired state'; end if;
end;
$$;
reset role;
select pass('range, independent completion, label, retention, artifact and desired-state bookmark contracts');
select is((select concat_ws('/',attempt_count,passed_count,failed_count) from platform.practice_progress),
  '3/1/1','assessment counters survive pruning and same-ID retries');
select is((select practice_submissions from platform.activity_daily), 3, 'daily count includes each accepted attempt once');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000061","role":"authenticated"}';
do $$
declare aid uuid := '00000000-0000-4000-8000-000000000062';
begin
  if exists (select from api.practice_artifacts) or exists (select from api.practice_history) then
    raise exception 'other owner visible in read views';
  end if;
  begin
    perform api.get_artifact_detail(aid);
    raise exception 'other owner artifact detail exposed';
  exception when raise_exception then
    if sqlerrm <> 'NOT_FOUND' then raise; end if;
  end;
  if api.delete_artifact('00000000-0000-4000-8000-000000000072',aid)->'deleted' <> 'false'::jsonb then
    raise exception 'other owner artifact deleted';
  end if;
end;
$$;
reset role;
select pass('other owner cannot read or delete private artifact data');
select is((select count(*) from platform.practice_artifacts), 1::bigint, 'artifact survives other-owner deletion');
select * from finish();
rollback;
