-- The v2 private validators must coexist with retained v1 requests and history.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(18);

create function pg_temp.observation_report() returns jsonb
language sql immutable set search_path = ''
return '{"source":"sample","confirmed":true,"report":{
 "os":"  Windows 11  ","cpuPercent":0.00,"cpuContext":"  Lúc mở tệp  ",
 "ramUsed":0,"ramTotal":8.25,"ramUnit":"GB","storageFree":0,"storageUnit":"MB",
 "action":"Mở tệp mẫu","expected":"Hiển thị ảnh","actual":"Ảnh hiện sau ba giây",
 "hypothesis":"Chưa đủ bằng chứng","evidenceNeeded":"Thử lại cùng tệp"
}}'::jsonb;

select is(private.normalize_practice_submission_v1('{"observed":["ram","cpu"],"confirmed":true}')::text,
  '{"observed": ["cpu", "ram"], "confirmed": true}', 'v1 canonical wire bytes remain the same');
select is(private.normalize_practice_submission_v1(pg_temp.observation_report())->'report'->>'os',
  'Windows 11', 'v2 removes edge whitespace without altering the report');
select is(private.normalize_practice_submission_v1(pg_temp.observation_report())->'report'->>'cpuPercent',
  '0', 'zero is valid and decimal scale is canonical');
select throws_ok($q$select private.normalize_practice_submission_v1(jsonb_set(pg_temp.observation_report(),'{report,ramTotal}','0'))$q$,
  '22023','VALIDATION_ERROR','zero total RAM is invalid');
select throws_ok($q$select private.normalize_practice_submission_v1(jsonb_set(pg_temp.observation_report(),'{report,cpuPercent}','0.001'))$q$,
  '22023','VALIDATION_ERROR','more than two decimals are invalid');
select throws_ok($q$select private.normalize_practice_submission_v1(jsonb_set(pg_temp.observation_report(),'{report,os}',to_jsonb(repeat('😀',41))))$q$,
  '22023','VALIDATION_ERROR','astral characters count as two UTF-16 units');
select throws_ok($q$select private.normalize_practice_submission_v1(jsonb_set(pg_temp.observation_report(),'{report,actual}','"Authorization: Bearer fixture-only"'))$q$,
  '22023','VALIDATION_ERROR','rejects recognized unsafe content');
select throws_ok($q$select private.normalize_practice_submission_v1(jsonb_set(pg_temp.observation_report(),'{report,subject}','"extra"'))$q$,
  '22023','VALIDATION_ERROR','rejects unknown fields');
select is((select result_summary from private.assess_practice_v1('system-observation',2,'UNASSESSED',
  '{"topics":["os","cpu","ram","storage"],"offerNotes":true}',pg_temp.observation_report())),
  '{"componentKey":"system-observation","engineVersion":2,"source":"sample","completedFields":9}'::jsonb,
  'only compact structural completion reaches attempt history');
select throws_ok($q$select * from private.assess_practice_v1('system-observation',2,'UNASSESSED',
  '{"topics":["os","cpu","ram","storage"],"offerNotes":true}','{"observed":["os"],"confirmed":true}')$q$,
  '22023','VALIDATION_ERROR','v1 checked topics do not satisfy v2 report');
select lives_ok($q$select private.validate_guest_practice_summary_v2(
  '{"componentKey":"system-observation","engineVersion":2,"source":"device","completedFields":9}',
  'NOT_ASSESSED',2,2,'{"version":2,"engineVersion":2,"componentKey":"system-observation","assessmentMethod":"UNASSESSED"}')$q$,
  'v2 Guest import accepts self-reported compact summary');
select throws_ok($q$select private.validate_guest_practice_summary_v2(
  '{"componentKey":"system-observation","engineVersion":2,"source":"sample","completedFields":9}',
  'NOT_ASSESSED',2,2,'{"version":1,"engineVersion":1,"componentKey":"system-observation","assessmentMethod":"UNASSESSED"}')$q$,
  'P0200','VALIDATION_ERROR','does not import v2 before registry activation');


-- An account can still submit with the old registry after the validator migration.
-- Publishing the v2 tuple rejects new v1 work but not an exact retained receipt.
create function pg_temp.submit_observation(
  operation_id uuid, requested_version integer, body jsonb, digest text
) returns jsonb language plpgsql as $fixture$
declare result jsonb;
begin
  perform set_config('request.jwt.claims',
    '{"sub":"00000000-0000-4000-8000-000000064201","role":"authenticated"}',true);
  set local role authenticated;
  select api.submit_practice(operation_id,'n01-system-observation',requested_version,requested_version,
    now() - interval '1 minute',body,1,digest) into result;
  reset role;
  return result;
exception when others then reset role; raise;
end
$fixture$;

insert into auth.users(id) values ('00000000-0000-4000-8000-000000064201');
insert into private.content_registry_state(schema_version,content_digest,source_revision,synced_at,question_bank_revision)
values(1,repeat('a',64),repeat('f',40),now(),0);
insert into platform.content_domains values('observation-domain','published');
insert into platform.content_modules values('observation-module','observation-domain','published');
insert into platform.content_practices(id,module_id,component_key,engine_version,version,assessment_method,config,status)
values ('n01-system-observation','observation-module','system-observation',1,1,'UNASSESSED',
  '{"topics":["os","cpu","ram","storage"],"offerNotes":true}','published');

select is(pg_temp.submit_observation('00000000-0000-4000-8000-000000064211',1,
  '{"observed":["os","cpu","ram","storage"],"confirmed":true}',repeat('a',64))->>'assessmentResult',
  'NOT_ASSESSED','v1 account work remains writable before registry activation');
select throws_ok($q$select pg_temp.submit_observation(
  '00000000-0000-4000-8000-000000064212',2,pg_temp.observation_report(),repeat('a',64))$q$,
  'P0001','CONTENT_VERSION_MISMATCH','v2 cannot submit against registry v1');

update platform.content_practices set version=2, engine_version=2 where id='n01-system-observation';
update private.content_registry_state set content_digest=repeat('b',64);
select is(pg_temp.submit_observation('00000000-0000-4000-8000-000000064211',1,
  '{"observed":["os","cpu","ram","storage"],"confirmed":true}',repeat('a',64))->>'status',
  'ALREADY_PROCESSED','the exact v1 fingerprint still replays after registry changes');
select throws_ok($q$select pg_temp.submit_observation('00000000-0000-4000-8000-000000064213',1,
  '{"observed":["os","cpu","ram","storage"],"confirmed":true}',repeat('b',64))$q$,
  'P0001','CONTENT_VERSION_MISMATCH','new v1 attempt is rejected on the v2 registry');
select is(pg_temp.submit_observation('00000000-0000-4000-8000-000000064214',2,
  pg_temp.observation_report(),repeat('b',64))->'resultSummary',
  '{"componentKey":"system-observation","engineVersion":2,"source":"sample","completedFields":9}'::jsonb,
  'v2 Account stores only the compact unassessed summary');
select is((select attempt_count from platform.practice_progress where practice_id='n01-system-observation'),
  2,'v2 advances lifetime attempts without resetting the v1 completion');

select * from finish();
rollback;
