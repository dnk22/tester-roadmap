-- The v2 private validators must coexist with retained v1 requests and history.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(12);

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

select * from finish();
rollback;
