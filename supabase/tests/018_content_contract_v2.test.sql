begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,public,pg_catalog;
select plan(9);
select ok(to_regprocedure('api.get_question_bank_summary(jsonb,integer,text)') is null
  and to_regprocedure('api.get_published_questions(jsonb,integer,text,jsonb,integer)') is null
  and to_regprocedure('private.question_bank_revision()') is null,
  'exact target read signatures replace legacy methods rather than overloading');
select ok(has_function_privilege('anon','api.get_content_registry_state()','EXECUTE')
  and has_function_privilege('authenticated','api.get_published_questions(jsonb,jsonb,integer)','EXECUTE')
  and not has_function_privilege('anon','private.read_content_state_v2()','EXECUTE')
  and not has_function_privilege('authenticated','private.require_current_content_v2(integer,text)','EXECUTE')
  and not has_schema_privilege('anon','private','USAGE')
  and not has_schema_privilege('testerlab_question_reader','private','CREATE'),
  'only exact public projections are available and temporary role DDL is gone');
select throws_ok('select api.get_content_registry_state()', 'P0001','CONTENT_NOT_READY','unseeded state is not invented');
insert into private.content_registry_state (schema_version,content_digest,source_revision,synced_at,question_bank_revision)
values(1,repeat('a',64),repeat('b',40),now(),9007199254740993);
set local role anon;
select is(api.get_content_registry_state(),
  jsonb_build_object('schemaVersion',1,'contentDigest',repeat('a',64),'questionBankRevision','9007199254740993'),
  'anon gets only exact state; bank revision never narrows to JS Number');
select ok(to_regprocedure('api.grade_quiz(jsonb,integer,text)') is null
  and to_regprocedure('api.create_quiz_assignment(uuid,jsonb,integer,text)') is null,
  'obsolete global manifest arguments removed from both submit-time Guest and Account create calls');
reset role;
select ok(to_regprocedure('private.get_question_bank_summary_impl(jsonb,integer,text)') is null
  and to_regprocedure('private.get_published_questions_impl(jsonb,integer,text,jsonb,integer)') is null
  and to_regprocedure('private.grade_guest_quiz_impl(jsonb,integer,text)') is null
  and to_regprocedure('private.create_account_quiz_assignment_impl(uuid,jsonb,integer,text)') is null,
  'no old private implementation is left behind');
set local role anon;
select is(api.get_question_bank_summary('{"scopeType":"GLOBAL","scopeId":"global"}'),
  '{"questionBankRevision":"9007199254740993","assessment":null,"total":0,"groups":[]}'::jsonb,'summary returns an honest empty bank');
select throws_ok($$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',
  '{"scope":{"scopeType":"GLOBAL","scopeId":"global"},"afterId":"sample","questionBankRevision":"9007199254740992"}')$$,
  'P0001','CONTENT_VERSION_MISMATCH','paging rejects a prior bank-only cursor revision');
select is(api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}'),
  '{"questionBankRevision":"9007199254740993","questions":[],"nextCursor":null}'::jsonb,'current page remains presentation-only and bounded');
reset role;
select * from finish();
rollback;
