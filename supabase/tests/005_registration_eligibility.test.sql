begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select no_plan();

select is(
  (select r.rolname from pg_proc p join pg_roles r on r.oid = p.proowner
   where p.oid = 'private.capture_registration_eligibility()'::regprocedure and p.prosecdef
     and p.proconfig @> array['search_path=""']),
  'testerlab_registration_writer'::name, 'signup trigger uses the restricted registration role'
);
select ok(not has_function_privilege('authenticated','private.capture_registration_eligibility()','EXECUTE')
          and not has_function_privilege('anon','private.capture_registration_eligibility()','EXECUTE')
          and not has_table_privilege('testerlab_registration_writer','private.user_import_state','SELECT'),
          'no normal role can run the trigger or read registration state');
select is((select count(*) from pg_trigger where tgrelid = 'auth.users'::regclass
            and tgname = 'testerlab_capture_registration_eligibility'
            and pg_get_triggerdef(oid) like '%AFTER INSERT ON auth.users%'),
          1::bigint,'proof is only captured on account insert');

insert into auth.users(id,email,is_anonymous,raw_app_meta_data,raw_user_meta_data)
values
  ('00000000-0000-4000-8000-000000000080','new-a@example.test',false,'{"provider":"email"}',
   jsonb_build_object('testerlab_registration_proof_hash',repeat('a',64))),
  ('00000000-0000-4000-8000-000000000081','new-b@example.test',false,'{"provider":"email"}','{}'),
  ('00000000-0000-4000-8000-000000000082','new-c@example.test',false,'{"provider":"email"}',
   jsonb_build_object('testerlab_registration_proof_hash', repeat('A',64))),
  ('00000000-0000-4000-8000-000000000083','new-d@example.test',false,'{"provider":"github"}',
   jsonb_build_object('testerlab_registration_proof_hash', repeat('a',64))),
  ('00000000-0000-4000-8000-000000000084',null,true,'{"provider":"anonymous"}',
   jsonb_build_object('testerlab_registration_proof_hash', repeat('a',64)));

select is((select count(*) from private.user_import_state),1::bigint,
  'only a nonanonymous new email account with valid proof format is eligible');
select ok((select status='ELIGIBLE' and eligible_until=now()+interval '10 minutes'
              and registration_proof_hash=repeat('a',64) from private.user_import_state),
  'eligibility lasts ten minutes and only stores the hash');

update auth.users set raw_user_meta_data=jsonb_build_object('testerlab_registration_proof_hash',repeat('b',64))
where id in ('00000000-0000-4000-8000-000000000080','00000000-0000-4000-8000-000000000081');
select ok((select count(*)=1 and min(registration_proof_hash)=repeat('a',64) from private.user_import_state),
  'later metadata edits neither mint nor change a proof grant');

select * from finish();
rollback;
