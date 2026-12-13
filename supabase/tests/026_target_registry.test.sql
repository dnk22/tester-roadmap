-- Target registry counterpart to the unchanged 010 additive baseline.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public, pg_catalog;
select plan(35);

select is(
  (select count(*)::integer from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname in ('platform', 'private') and c.relkind = 'r'),
  22, 'target has 22 tables after guarded legacy registry retirement'
);
select is(
  (select count(*)::integer from pg_class c
   where c.oid in (
     'platform.content_domains'::regclass, 'platform.content_modules'::regclass,
     'platform.content_lessons'::regclass, 'platform.assessment_definitions'::regclass,
     'platform.content_practices'::regclass, 'platform.content_practice_lessons'::regclass,
     'private.content_registry_state'::regclass
   ) and c.relrowsecurity and c.relowner = 'postgres'::regrole),
  7, 'all new tables are RLS-enabled and owned by the migration role'
);
select is((
  select count(*)::integer from pg_indexes where schemaname in ('platform', 'private')
  and tablename in ('content_domains', 'content_modules', 'content_lessons',
    'assessment_definitions', 'content_practices', 'content_practice_lessons', 'content_registry_state')
), 13, 'new registry has seven primary and six approved secondary indexes');
select ok(not exists (
  select from pg_policy where polrelid in (
    'platform.content_domains'::regclass, 'platform.content_modules'::regclass,
    'platform.content_lessons'::regclass, 'platform.assessment_definitions'::regclass,
    'platform.content_practices'::regclass, 'platform.content_practice_lessons'::regclass,
    'private.content_registry_state'::regclass
  ) and not (
    (polcmd = 'r' and cardinality(polroles) > 0 and polroles <@ array[
      'testerlab_question_reader'::regrole::oid, 'testerlab_quiz_grader'::regrole::oid,
      'testerlab_writer'::regrole::oid, 'testerlab_import_reader'::regrole::oid])
    or (
      polroles = array['testerlab_publisher'::regrole::oid] and (
        (polcmd, polname::text) in (('r','publisher_read'),('a','publisher_insert'),('w','publisher_update'))
        or (polcmd = 'd' and polname = 'publisher_remove_link'
            and polrelid = 'platform.content_practice_lessons'::regclass)
      )
    )
  )
), 'registry RLS permits only reviewed metadata reads and scoped internal publication');

select ok(not exists (
  select from unnest(array['anon', 'authenticated', 'service_role', 'testerlab_registration_writer']) as actors(actor)
  cross join unnest(array[
    'platform.content_domains', 'platform.content_modules',
    'platform.content_lessons', 'platform.assessment_definitions',
    'platform.content_practices', 'platform.content_practice_lessons',
    'private.content_registry_state'
  ]) as objects(obj)
  where has_table_privilege(actor, obj, 'select,insert,update,delete,references,trigger,truncate')
    or has_any_column_privilege(actor, obj, 'select,insert,update,references')
) and not exists (
  select from unnest(array['testerlab_writer','testerlab_question_reader','testerlab_quiz_grader','testerlab_import_reader']) as actors(actor)
  cross join unnest(array[
    'platform.content_domains', 'platform.content_modules',
    'platform.content_lessons', 'platform.assessment_definitions',
    'platform.content_practices', 'platform.content_practice_lessons',
    'private.content_registry_state'
  ]) as objects(obj)
  where has_table_privilege(actor, obj, 'insert,update,delete,references,trigger,truncate')
    or has_any_column_privilege(actor, obj, 'insert,update,references')
), 'no direct client/registration grants; only publication may mutate the registry');
select ok(not exists (
  select from unnest(array['anon','authenticated','service_role','testerlab_writer',
    'testerlab_registration_writer','testerlab_question_reader','testerlab_quiz_grader',
    'testerlab_import_reader']) as actors(actor)
  where has_sequence_privilege(actor, 'platform.assessment_definitions_id_seq', 'usage,select,update')
) and has_sequence_privilege('testerlab_publisher','platform.assessment_definitions_id_seq','usage')
  and not has_sequence_privilege('testerlab_publisher','platform.assessment_definitions_id_seq','select,update'),
  'only the publisher receives the needed assessment sequence usage');
select is((
  select count(*)::integer from pg_proc
  where oid in (
    'private.validate_content_registry()'::regprocedure,
    'private.lock_content_publication_shared()'::regprocedure,
    'private.lock_content_publication_exclusive()'::regprocedure
  ) and proowner = 'postgres'::regrole and not prosecdef and proconfig @> array['search_path=""']
  and not exists (select from aclexplode(proacl) where grantee <> proowner
    and not (
      not is_grantable and (
        grantee = 'testerlab_publisher'::regrole or
        (pg_proc.oid = 'private.lock_content_publication_shared()'::regprocedure and grantee in
          ('testerlab_question_reader'::regrole,'testerlab_quiz_grader'::regrole,'testerlab_writer'::regrole))
      )
    ))
), 3, 'registry helpers remain fixed-path invokers with only scoped grantees');
select ok(not exists (
  select from unnest(array['anon','authenticated','service_role','testerlab_registration_writer','testerlab_import_reader']) as actors(actor)
  cross join unnest(array[
    'private.validate_content_registry()', 'private.lock_content_publication_shared()',
    'private.lock_content_publication_exclusive()'
  ]) as objects(obj)
  where has_function_privilege(actor, obj, 'execute')
) and has_function_privilege('testerlab_publisher','private.lock_content_publication_exclusive()','execute')
  and has_function_privilege('testerlab_writer','private.lock_content_publication_shared()','execute')
  and not has_function_privilege('testerlab_writer','private.lock_content_publication_exclusive()','execute'),
  'client roles have no helper access; ordinary writes share lock and only publication takes exclusive');
select ok(not exists (
  select from pg_namespace n join pg_class c on c.relnamespace = n.oid
  where n.nspname = 'api' and c.relname in (
    'content_domains', 'content_modules', 'content_lessons', 'content_practices',
    'assessment_definitions', 'content_practice_lessons', 'content_registry_state'
  )
) and not exists (
  select from pg_namespace n join pg_proc p on p.pronamespace = n.oid
  where n.nspname = 'api' and p.proname in (
    'validate_content_registry','lock_content_publication_shared','lock_content_publication_exclusive'
  )
) and has_function_privilege('anon','api.get_content_registry_state()','execute'),
  'only the reviewed active-state RPC is exposed, not registry relations or locks');
select is((select count(*)::integer from private.content_registry_state), 0, 'no active state seeded');
select lives_ok('select private.validate_content_registry()', 'empty prepared registry is consistent');

select throws_ok($$insert into platform.content_domains values ('Invalid-ID', 'draft')$$,
  '23514', null, 'ID must be lowercase kebab ASCII');
select throws_ok($$insert into platform.content_domains values (repeat('a', 129), 'draft')$$,
  '23514', null, 'ID is limited to 128 characters');
select throws_ok($$insert into platform.content_domains values ('no-status', 'live')$$,
  '23514', null, 'invalid lifecycle status rejected');
select throws_ok($$insert into platform.content_modules values ('orphan-module', 'absent', 'draft')$$,
  '23503', null, 'module requires an existing domain');

insert into platform.content_domains values ('foundation', 'published'), ('draft-domain', 'draft');
insert into platform.content_modules values
  ('first-module', 'foundation', 'published'),
  ('different-module', 'foundation', 'draft');
insert into platform.content_lessons values
  ('first-lesson', 'first-module', 2147483647, 'published'),
  ('other-module-lesson', 'different-module', 1, 'draft'),
  ('draft-lesson', 'first-module', 1, 'draft');
select is((select version from platform.content_lessons where id = 'first-lesson'), 2147483647, 'maximum int4 version accepted');
select throws_ok($$insert into platform.content_lessons values ('overflow', 'first-module', 2147483648, 'draft')$$,
  '22003', null, 'version above int4 maximum rejected in PostgreSQL');
select throws_ok($$insert into platform.content_lessons values ('zero', 'first-module', 0, 'draft')$$,
  '23514', null, 'versions must be positive');
select throws_ok($$insert into platform.assessment_definitions (purpose, lesson_id, module_id, question_count, version)
  values ('LESSON_QUIZ', 'first-lesson', 'first-module', 5, 1)$$, '23514', null, 'scope XOR is enforced');
select throws_ok($$insert into platform.assessment_definitions (purpose, module_id, question_count, version)
  values ('CUSTOM_QUIZ', 'first-module', 5, 1)$$, '23514', null, 'custom quizzes are not designated definitions');
select throws_ok($$insert into platform.assessment_definitions (purpose, lesson_id, question_count, version)
  values ('LESSON_QUIZ', 'first-lesson', 201, 1)$$, '23514', null, 'configured count cannot exceed 200');

select throws_ok('select private.validate_content_registry()', '23514',
  'Published lessons and modules require designated assessments', 'final state requires assessments for published content');
insert into platform.assessment_definitions (purpose, lesson_id, question_count, version)
  values ('LESSON_QUIZ', 'first-lesson', 5, 1);
insert into platform.assessment_definitions (purpose, module_id, question_count, version)
  values ('MODULE_QUIZ', 'first-module', 10, 1);
select throws_ok($$insert into platform.assessment_definitions (purpose, lesson_id, question_count, version)
  values ('LESSON_QUIZ', 'first-lesson', 10, 2)$$, '23505', null, 'one current assessment per scope');

insert into platform.content_practices
  values ('first-practice', 'first-module', 'system-observation', 1, 1, 'UNASSESSED', '{}', 'published');
select throws_ok($$insert into platform.content_practices
  values ('bad-config', 'first-module', 'system-observation', 1, 1, 'UNASSESSED', '[]', 'draft')$$,
  '23514', null, 'practice config must be a JSON object');
insert into platform.content_practice_lessons values ('first-practice', 'first-lesson');
select lives_ok('select private.validate_content_registry()', 'valid published tree and same-module junction admitted');
select throws_ok($$delete from platform.content_domains where id = 'foundation'$$, '23503', null, 'parent deletes are restrictive');

insert into platform.content_practice_lessons values ('first-practice', 'other-module-lesson');
select throws_ok('select private.validate_content_registry()', '23514',
  'Practice lessons must be in the same module and published when the practice is published', 'cross-module relationship rejected in final state');
delete from platform.content_practice_lessons where lesson_id = 'other-module-lesson';
insert into platform.content_practice_lessons values ('first-practice', 'draft-lesson');
select throws_ok('select private.validate_content_registry()', '23514',
  'Practice lessons must be in the same module and published when the practice is published', 'published practice cannot point to unavailable lesson');
delete from platform.content_practice_lessons where lesson_id = 'draft-lesson';
update platform.content_modules set domain_id = 'draft-domain' where id = 'first-module';
select throws_ok('select private.validate_content_registry()', '23514',
  'Published content requires published ancestry', 'published ancestry validated after complete writes');
update platform.content_modules set domain_id = 'foundation' where id = 'first-module';

select throws_ok($$insert into private.content_registry_state (registry_key, schema_version, content_digest, source_revision, synced_at)
  values ('secondary', 1, repeat('a', 64), repeat('b', 40), current_timestamp)$$,
  '23514', null, 'state must be a singleton');
select throws_ok($$insert into private.content_registry_state (schema_version, content_digest, source_revision, synced_at)
  values (1, 'not-a-hash', 'not-a-sha', current_timestamp)$$,
  '23514', null, 'state requires digest and Git provenance');

insert into platform.content_modules values ('size-test-module', 'foundation', 'published');
insert into platform.assessment_definitions (purpose, module_id, question_count, version)
  values ('MODULE_QUIZ', 'size-test-module', 10, 1);
select throws_ok('select private.validate_content_registry()', '23514',
  'Published modules require 1 to 200 published lessons', 'published module cannot be empty');

insert into platform.content_lessons (id, module_id, version, status)
  select 'size-test-lesson-' || id, 'size-test-module', 1, 'published' from generate_series(1, 201) id;
insert into platform.assessment_definitions (purpose, lesson_id, question_count, version)
  select 'LESSON_QUIZ', id, 5, 1 from platform.content_lessons where module_id = 'size-test-module';
select throws_ok('select private.validate_content_registry()', '23514',
  'Published modules require 1 to 200 published lessons', 'effective count cannot exceed 200');

insert into private.content_registry_state (schema_version, content_digest, source_revision, synced_at)
  values (1, repeat('a', 64), repeat('b', 40), current_timestamp);
select is((select question_bank_revision from private.content_registry_state), 0::bigint, 'bank revision starts separately at zero');
select throws_ok('update private.content_registry_state set question_bank_revision = -1',
  '23514', null, 'bank revision cannot be negative');

select * from finish();
rollback;
