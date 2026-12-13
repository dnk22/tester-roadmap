begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(40);

create function pg_temp.as_account(p_uid uuid,p_query text) returns jsonb
language plpgsql as $$
declare response jsonb;
begin
  perform set_config('request.jwt.claims',jsonb_build_object('sub',p_uid,'role','authenticated')::text,true);
  set local role authenticated;
  execute p_query into response;
  reset role;
  return response;
exception when others then
  reset role;
  raise;
end
$$;

create function pg_temp.practice(
  p_sequence integer,p_id text,p_submission jsonb,p_version integer default 2,
  p_engine integer default 1,p_digest text default repeat('a',64),
  p_actor uuid default '00000000-0000-4000-8000-000000050001'
) returns jsonb language sql as $$
  select pg_temp.as_account(p_actor,format(
    'select api.submit_practice(%L,%L,%L,%L,%L,%L,1,%L)',
    ('00000000-0000-4000-8000-' || lpad(p_sequence::text,12,'0'))::uuid,
    p_id,p_version,p_engine,'2026-01-01T00:00:00Z',p_submission,p_digest
  ));
$$;

insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000050001'),('00000000-0000-4000-8000-000000050002');
insert into private.user_import_state(user_id,eligible_until,registration_proof_hash)
values ('00000000-0000-4000-8000-000000050001',now()+interval '10 minutes',repeat('a',64));
insert into private.content_registry_state (schema_version,content_digest,source_revision,synced_at)
values (1,repeat('a',64),repeat('b',40),now());
insert into platform.content_domains values ('practice-tests','published'),('practice-hidden','draft');
insert into platform.content_modules values
 ('practice-module','practice-tests','published'),('practice-draft-module','practice-hidden','published');
insert into platform.content_practices (id,module_id,component_key,engine_version,version,assessment_method,config,status)
values
 ('fixture-observation','practice-module','system-observation',1,2,'UNASSESSED',
  '{"topics":["ram","cpu"],"offerNotes":true}','published'),
 ('fixture-boundary','practice-module','boundary-values',1,2,'AUTOMATIC',
  '{"minimum":-9007199254740989,"maximum":9007199254740989,"technique":"three-value"}','published'),
 ('fixture-report','practice-module','registration-report',1,2,'SELF_ASSESSMENT',
  '{"minimumAliasLength":3,"maximumAliasLength":12,"minimumAge":18,"maximumAge":60,"defects":["reject-upper-age","accept-short-alias"]}','published'),
 ('fixture-overlap','practice-module','boundary-values',1,2,'AUTOMATIC',
  '{"minimum":42,"maximum":42,"technique":"three-value"}','published'),
 ('fixture-hidden','practice-draft-module','system-observation',1,2,'UNASSESSED',
  '{"topics":["ram"],"offerNotes":false}','published');

select ok(to_regprocedure('api.submit_practice(uuid,text,text,timestamptz,jsonb)') is null
  and not has_function_privilege('anon','api.submit_practice(uuid,text,integer,integer,timestamptz,jsonb,integer,text)','EXECUTE')
  and has_function_privilege('authenticated','api.submit_practice(uuid,text,integer,integer,timestamptz,jsonb,integer,text)','EXECUTE')
  and not has_function_privilege('authenticated','private.assess_practice_v1(text,integer,text,jsonb,jsonb)','EXECUTE'),
  'one authenticated submit signature; pure validators are private');
select ok(not has_column_privilege('authenticated','platform.content_practices','config','SELECT')
  and not has_column_privilege('anon','platform.content_practices','config','SELECT')
  and not has_column_privilege('authenticated','platform.practice_attempts','result_summary','SELECT')
  and not has_table_privilege('authenticated','api.practice_history','INSERT')
  and not has_table_privilege('anon','api.practice_history','SELECT')
  and not has_schema_privilege('testerlab_writer','private','CREATE'),
  'contract and historical payload are not public and no temporary CREATE survives');
select is((select format_type(atttypid,atttypmod) from pg_attribute
  where attrelid='platform.practice_attempts'::regclass and attname='engine_version'),
  'integer','typed engine version lives on the attempt');

select throws_ok($q$ select pg_temp.practice(511,'fixture-observation','{"observed":["ram","cpu"],"confirmed":true}',
  2,1,repeat('b',64)) $q$, 'P0001','CONTENT_NOT_READY','fresh submit requires the exact build tuple');
select throws_ok($q$ select pg_temp.practice(512,'fixture-observation','{"observed":["ram","cpu"],"confirmed":true}',1)
  $q$, 'P0001','CONTENT_VERSION_MISMATCH','stale practice version rejected');
select throws_ok($q$ select pg_temp.practice(513,'fixture-observation','{"observed":["ram","cpu"],"confirmed":true}',2,2)
  $q$, 'P0001','CONTENT_VERSION_MISMATCH','unknown engine version rejected');
select throws_ok($q$ select pg_temp.practice(514,'fixture-hidden','{"observed":["ram"],"confirmed":true}')
  $q$, 'P0001','CONTENT_NOT_FOUND','published descendant of draft domain is not accessible');
select throws_ok($q$ select pg_temp.practice(515,'fixture-observation','{"observed":["ram","cpu"],"confirmed":true}',2,1,
  repeat('a',64),'00000000-0000-4000-8000-000000059999') $q$,'P0001','UNAUTHENTICATED',
  'a signed claim without a current Auth user cannot submit');
select throws_ok($q$ select pg_temp.practice(516,'fixture-observation','{"observed":["ram","cpu"],"confirmed":true,"score":100}')
  $q$, '22023','VALIDATION_ERROR','caller cannot forge a result');
select throws_ok($q$ select pg_temp.practice(517,'fixture-observation','{"observed":["ram","os"],"confirmed":true}')
  $q$, '22023','VALIDATION_ERROR','exact configured observation set required');
select throws_ok($q$ select pg_temp.practice(518,'fixture-overlap','{"values":[41,41,42]}')
  $q$, '22023','VALIDATION_ERROR','duplicate boundary values cannot pass');
select throws_ok($q$ select pg_temp.practice(519,'fixture-boundary','{"values":[9007199254740992]}')
  $q$, '22023','VALIDATION_ERROR','out-of-safe-range numeric values rejected');
select throws_ok($q$ select pg_temp.practice(520,'fixture-report','{"ranScenario":true,"acknowledged":["steps","expected","actual"]}')
  $q$, '22023','VALIDATION_ERROR','a trusted boolean cannot replace structured scenario and evidence');
select throws_ok($q$ select private.practice_report_field_v1(to_jsonb(repeat('😀',61)),120)
  $q$, '22023','VALIDATION_ERROR','astral report title uses UTF-16-unit limit');
select is(private.practice_report_field_v1(to_jsonb(U&'\00a0Tiếng Việt' || repeat('😀',55) || U&'\feff'),120),
  'Tiếng Việt' || repeat('😀',55),'Unicode whitespace and title units agree with the JS form');

select ok(private.normalize_practice_submission_v1(
  '{"scenario":{"alias":"ab","age":20},"report":{"title":"Synthetic","steps":"authorization:\nBearer fixture","expected":"Reject","actual":"Accept"},"acknowledged":["actual","steps","expected"]}'
  ) ? 'report','separate report-step lines do not form one unsafe field');
select throws_ok($q$ select private.normalize_practice_submission_v1(
  '{"scenario":{"alias":"ab","age":20},"report":{"title":"Synthetic","steps":"authorization:\u00a0Bearer fixture","expected":"Reject","actual":"Accept"},"acknowledged":["actual","steps","expected"]}') $q$,
  '22023','VALIDATION_ERROR','interior JS whitespace participates in safe-text matching');

create function pg_temp.reject_practice_activity() returns trigger language plpgsql as $$
begin
  raise exception 'PRACTICE_ACTIVITY_FIXTURE_FAILURE';
end
$$;
create trigger reject_practice_activity before insert on platform.activity_daily
for each row execute function pg_temp.reject_practice_activity();
select throws_ok($q$ select pg_temp.practice(521,'fixture-observation','{"observed":["ram","cpu"],"confirmed":true}')
  $q$, 'P0001','PRACTICE_ACTIVITY_FIXTURE_FAILURE','late persistence failure aborts the whole submit');
drop trigger reject_practice_activity on platform.activity_daily;
select ok(not exists(select from platform.practice_attempts)
  and not exists(select from platform.practice_progress) and not exists(select from private.operation_receipts)
  and exists(select from private.user_import_state where status='ELIGIBLE' and processed_at is null),
  'failed transactions left no attempt, progress, receipt or import transition');

create temp table done_observation as select pg_temp.practice(521,'fixture-observation','{"observed":["ram","cpu"],"confirmed":true}') as body;
select ok((select body->>'assessmentResult'='NOT_ASSESSED' and body->'score'='null'::jsonb
  and body->>'completionStatus'='COMPLETED' and body#>'{resultSummary,observed}'='["cpu","ram"]' from done_observation),
  'observation is unscored completion with canonical exact topics');
select ok((select processed_at=(select (body->>'submittedAt')::timestamptz from done_observation)
  and status='EXPIRED' from private.user_import_state where user_id='00000000-0000-4000-8000-000000050001'),
  'accepted attempt closes the grant at the actual processing timestamp');

create temp table pass_extreme as select pg_temp.practice(522,'fixture-boundary',
  '{"values":[9007199254740990,9007199254740989,9007199254740988,-9007199254740988,-9007199254740989,-9007199254740990]}') as body;
select ok((select body->>'assessmentResult'='PASSED' and body->'score'='null'::jsonb
  and body#>'{resultSummary,expected}'='[-9007199254740990,-9007199254740989,-9007199254740988,9007199254740988,9007199254740989,9007199254740990]' from pass_extreme),
  'boundary validator grades full JS-safe extremes without int4 coercion');
select is(pg_temp.practice(523,'fixture-overlap','{"values":[43.0,41,42]}')#>'{resultSummary,expected}',
  '[41,42,43]'::jsonb,'canonical numeric payload and overlapping targets are exact');
create temp table fail_extreme as select pg_temp.practice(524,'fixture-boundary','{"values":[9007199254740991]}') as body;
select ok((select body->>'assessmentResult'='FAILED' and body->>'completionStatus'='COMPLETED'
  and body#>>'{practiceProgress,attemptCount}'='2' and body#>>'{practiceProgress,passedCount}'='1'
  and body#>>'{practiceProgress,failedCount}'='1' and body#>>'{practiceProgress,completedAt}'=
    (select body#>>'{practiceProgress,completedAt}' from pass_extreme) from fail_extreme),
  'latest failure preserves completion and adds lifetime facts');

create temp table done_report as select pg_temp.practice(525,'fixture-report',
  '{"scenario":{"alias":"ab","age":20},"report":{"title":"Synthetic finding","steps":"Enter alias\nSubmit","expected":"Rejected","actual":"Accepted"},"acknowledged":["steps","actual","expected"]}') as body;
select ok((select body->>'assessmentResult'='SELF_ASSESSED'
  and body->'resultSummary'='{"componentKey":"registration-report","engineVersion":1,"expectedDecision":"alias-length","actualDecision":"accepted"}'
  and body->'score'='null'::jsonb from done_report),
  'server recomputes scenario decisions and does not retain report or alias');
select is(pg_temp.practice(526,'fixture-report',
  '{"scenario":{"alias":"fixture","age":60},"report":{"title":"Synthetic finding","steps":"Enter alias\nSubmit","expected":"Accepted","actual":"Rejected"},"acknowledged":["actual","expected","steps"]}')#>>'{resultSummary,actualDecision}',
  'age-range','upper-bound defect is independently recomputed');

select throws_ok($q$select pg_temp.as_account('00000000-0000-4000-8000-000000050002',
  $$select api.get_practice_attempt_detail('00000000-0000-4000-8000-000000000525')$$)$q$,
  'P0001','NOT_FOUND','foreign Account cannot read practice detail');
select is(pg_temp.as_account('00000000-0000-4000-8000-000000050002',
  $$select to_jsonb(count(*)) from api.practice_history$$), '0'::jsonb,
  'invoker view exposes only the current owner');
select is(pg_temp.as_account('00000000-0000-4000-8000-000000050001',
  $$select api.get_practice_attempt_detail('00000000-0000-4000-8000-000000000525')$$)->'engineVersion',
  '1'::jsonb,'owner detail returns the retained typed projection');

-- Previously saved evidence is independent of attempt retention.
insert into platform.practice_artifacts (id,user_id,practice_id,artifact_type,title,content)
values ('00000000-0000-4000-8000-000000050090','00000000-0000-4000-8000-000000050001',
  'fixture-boundary','NOTE','Learner note','{"text":"Retained separately"}');
do $fixture$
begin
  for i in 551..600 loop
    perform pg_temp.practice(i,'fixture-overlap','{"values":[41,42,43]}');
  end loop;
end
$fixture$;
select is((select count(*) from platform.practice_attempts),50::bigint,'history retention is 50 for this owner');
select is((select sum(attempt_count) from platform.practice_progress),56::bigint,
  'history pruning retains lifetime counts');
select is((select sum(practice_submissions) from platform.activity_daily),56::bigint,
  'history pruning retains UTC activity facts');
select ok(exists(select from platform.practice_artifacts where title='Learner note'),
  'explicitly saved artifact survives history pruning');
select throws_ok($q$select pg_temp.as_account('00000000-0000-4000-8000-000000050001',
  $$select api.get_practice_attempt_detail('00000000-0000-4000-8000-000000000521')$$)$q$,
  'P0001','NOT_FOUND','pruned feedback is not fabricated');

update private.content_registry_state set content_digest=repeat('c',64);
update platform.content_practices set status='archived',version=3 where id='fixture-overlap';
select is(pg_temp.practice(523,'fixture-overlap','{"values":[42,41,43]}')->>'status',
  'ALREADY_PROCESSED','normalized exact receipt wins after pruning, version change and digest drift');
select throws_ok($q$ select pg_temp.practice(523,'fixture-overlap','{"values":[43]}')
  $q$, 'P0001','OPERATION_CONFLICT','different payload cannot replay the processed mutation');
select is((select count(*) from private.operation_receipts where operation_type='SUBMIT_PRACTICE' and operation_stage='MUTATION'),
  56::bigint,'all accepted attempts leave one staged receipt, none added by replay');

select is(pg_temp.as_account('00000000-0000-4000-8000-000000050001',
  $$select api.get_artifact_detail('00000000-0000-4000-8000-000000050090')$$)#>>'{content,text}',
  'Retained separately','owner may still read previously saved artifact after version change');
select throws_ok($q$select pg_temp.as_account('00000000-0000-4000-8000-000000050002',
  $$select api.get_artifact_detail('00000000-0000-4000-8000-000000050090')$$)$q$,
  'P0001','NOT_FOUND','foreign Account cannot see an artifact body after retention');
create temp table deleted_practice_artifact as select pg_temp.as_account('00000000-0000-4000-8000-000000050001',
  $$select api.delete_artifact('00000000-0000-4000-8000-000000050091','00000000-0000-4000-8000-000000050090')$$) as body;
select ok((select body->'deleted'='true'::jsonb from deleted_practice_artifact)
  and not exists(select from platform.practice_artifacts where id='00000000-0000-4000-8000-000000050090'),
  'explicit owner delete works independently of current registry and retained attempts');
select * from finish();
rollback;
