begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(12);

create function pg_temp.as_owner(p_query text,p_uid uuid default '00000000-0000-4000-8000-000000060101') returns jsonb
language plpgsql as $$
declare r jsonb;
begin
  perform set_config('request.jwt.claims',jsonb_build_object('sub',p_uid,'role','authenticated')::text,true);
  set local role authenticated;
  execute p_query into r;
  reset role;
  return r;
exception when others then reset role; raise;
end
$$;

insert into auth.users(id) values('00000000-0000-4000-8000-000000060101'),('00000000-0000-4000-8000-000000060102');
insert into private.user_import_state(user_id,eligible_until,registration_proof_hash)
values('00000000-0000-4000-8000-000000060101',now()+interval '10 minutes',repeat('b',64));
insert into private.content_registry_state(schema_version,content_digest,source_revision,synced_at)
values(1,repeat('d',64),repeat('e',40),now());
insert into platform.content_domains values('registry-domain','published');
insert into platform.content_modules values('registry-module','registry-domain','published');
insert into platform.content_lessons values('registry-lesson','registry-module',1,'published');
insert into platform.content_practices(id,module_id,component_key,engine_version,version,assessment_method,config,status)
values('registry-practice','registry-module','system-observation',1,1,'UNASSESSED','{"topics":["cpu"],"offerNotes":true}','published');

select ok(to_regprocedure('api.open_lesson(text,uuid)') is null and to_regprocedure('api.open_practice(text,uuid)') is null
  and to_regprocedure('api.set_bookmark(uuid,text,text,boolean)') is null
  and to_regprocedure('api.save_artifact(uuid,uuid,text,text,text,jsonb,integer)') is null
  and to_regprocedure('api.delete_artifact(uuid,uuid)') is not null
  and not has_function_privilege('anon','api.open_lesson(text,uuid,integer,text)','EXECUTE'),
  'new scopes replace legacy signatures and do not gate explicit owned delete');
select throws_ok($q$select pg_temp.as_owner($x$select api.open_lesson('registry-lesson','00000000-0000-4000-8000-000000060120',1,repeat('b',64))$x$)$q$,
  'P0001','CONTENT_NOT_READY','lesson open preflights current expected state');
select ok(not exists(select from private.operation_receipts) and exists(select from private.user_import_state where status='ELIGIBLE'),
  'failed expectation records no receipt or grant closure');
select is(pg_temp.as_owner($x$select api.open_lesson('registry-lesson','00000000-0000-4000-8000-000000060120',1,repeat('d',64))$x$)->>'status',
  'IN_PROGRESS','published lesson open records but does not complete');
select is(pg_temp.as_owner($x$select api.open_practice('registry-practice','00000000-0000-4000-8000-000000060121',1,repeat('d',64))$x$)->>'completionStatus',
  'IN_PROGRESS','published Practice open has owner-projected state');
select is(pg_temp.as_owner($x$select api.set_bookmark('00000000-0000-4000-8000-000000060122','LESSON','registry-lesson',true,1,repeat('d',64))$x$)->'bookmarked',
  'true'::jsonb,'fresh bookmark on eligible item');
select is(pg_temp.as_owner($x$select api.save_artifact('00000000-0000-4000-8000-000000060123',
  '00000000-0000-4000-8000-000000060130','registry-practice','NOTE','Fixture note','{"text":"Synthetic"}',1,1,repeat('d',64))$x$)->>'id',
  '00000000-0000-4000-8000-000000060130','explicit owner artifact save is independent of practice grade');

update platform.content_domains set status='archived' where id='registry-domain';
update private.content_registry_state set content_digest=repeat('f',64);
select is(pg_temp.as_owner($x$select api.open_lesson('registry-lesson','00000000-0000-4000-8000-000000060120',1,repeat('d',64))$x$)->>'status',
  'ALREADY_PROCESSED','exact replay wins before changed registry/archival');
select throws_ok($q$select pg_temp.as_owner($x$select api.set_bookmark('00000000-0000-4000-8000-000000060125','LESSON','registry-lesson',true,1,repeat('f',64))$x$)$q$,
  'P0001','CONTENT_NOT_FOUND','fresh desired-on operation cannot mutate archived bookmark target');
select is(pg_temp.as_owner($x$select api.set_bookmark('00000000-0000-4000-8000-000000060126','LESSON','registry-lesson',false,null,null)$x$)->'bookmarked',
  'false'::jsonb,'owner can remove archived bookmark even when content expectation is absent');
select throws_ok($q$select pg_temp.as_owner($x$select api.get_artifact_detail('00000000-0000-4000-8000-000000060130')$x$,
  '00000000-0000-4000-8000-000000060102')$q$,'P0001','NOT_FOUND','another actor cannot read historical artifact');
select is(pg_temp.as_owner($x$select api.delete_artifact('00000000-0000-4000-8000-000000060127',
  '00000000-0000-4000-8000-000000060130')$x$)->'deleted','true'::jsonb,'explicit artifact removal persists regardless of current publication');
select * from finish();
rollback;
