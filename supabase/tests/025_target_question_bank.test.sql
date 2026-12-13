-- Target counterpart to the unchanged 011 additive provider baseline.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public, pg_catalog;
select plan(73);

select is((select count(*)::integer from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in ('platform', 'private') and c.relkind = 'r'),
  22, 'target provider has exactly 22 app tables');
select ok((select relrowsecurity and relowner = 'postgres'::regrole from pg_class
  where oid = 'platform.question_bank'::regclass), 'question bank is not owned by the reader and RLS is enabled');
select is((select count(*)::integer from pg_index where indrelid = 'platform.question_bank'::regclass),
  2, 'primary ID and lesson/status indices only');
select is((select count(*)::integer from platform.question_bank), 0, 'no question data seeded');
select is((select count(*)::integer from private.content_registry_state), 0, 'no activation state seeded');
select ok(not exists (
  select from pg_roles where rolname = 'testerlab_question_reader'
    and (rolcanlogin or rolinherit or rolbypassrls or rolsuper or rolcreatedb or rolcreaterole or rolreplication)
), 'reader has no privileged role attributes');
select ok(not exists (
  select from pg_auth_members
  where member = 'testerlab_question_reader'::regrole
    or (roleid = 'testerlab_question_reader'::regrole and
      (member <> 'postgres'::regrole or not admin_option or set_option or inherit_option))
), 'no residual reader membership outside implicit ADMIN');
select is((select count(*)::integer from pg_proc where oid in (
  'private.get_question_bank_summary_impl(jsonb,integer,text)'::regprocedure,
  'private.get_published_questions_impl(jsonb,integer,text,jsonb,integer)'::regprocedure
) and prosecdef and proowner = 'testerlab_question_reader'::regrole
  and proconfig @> array['search_path=""']
  and not exists (
    select from aclexplode(proacl) where grantee not in
      (proowner, 'anon'::regrole, 'authenticated'::regrole)
  )), 2, 'private implementations use only the restricted role and a fixed search_path');
select is((select count(*)::integer from pg_proc where oid in (
  'api.get_question_bank_summary(jsonb,integer,text)'::regprocedure,
  'api.get_published_questions(jsonb,integer,text,jsonb,integer)'::regprocedure
) and not prosecdef and proconfig @> array['search_path=""']
  and has_function_privilege('anon', oid, 'EXECUTE')
  and has_function_privilege('authenticated', oid, 'EXECUTE')
  and not has_function_privilege('service_role', oid, 'EXECUTE')
  and not exists (select from aclexplode(proacl) where grantee not in
    (proowner, 'anon'::regrole, 'authenticated'::regrole))
), 2, 'exact allowlist for public invoker entrypoints');
select ok(not has_any_column_privilege('testerlab_question_reader', 'auth.users', 'SELECT')
  and not has_any_column_privilege('testerlab_question_reader', 'platform.lesson_progress', 'SELECT')
  and not has_column_privilege('testerlab_question_reader', 'platform.question_bank', 'correct_answer_ids', 'SELECT')
  and not has_column_privilege('testerlab_question_reader', 'platform.question_bank', 'explanation', 'SELECT')
  and not has_table_privilege('testerlab_question_reader','platform.question_bank','INSERT,UPDATE,DELETE,TRUNCATE')
  and not has_schema_privilege('testerlab_question_reader','private','CREATE')
  and not has_function_privilege('testerlab_question_reader','private.lock_content_publication_exclusive()','EXECUTE'),
  'reader cannot touch Auth, User Data, answer columns, DML or exclusive publication lock');

-- Test harness only. Queries are authored below; nothing is installed in an app schema.
create function pg_temp.bank_as(p_actor text, p_query text) returns jsonb language plpgsql as $$
declare
  result jsonb;
begin
  if p_actor not in ('anon', 'authenticated', 'testerlab_question_reader') then raise exception 'fixture role'; end if;
  execute format('set local role %I', p_actor);
  execute p_query into result;
  reset role;
  return result;
exception when others then
  reset role;
  raise;
end
$$;

select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.get_question_bank_summary('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64))$$)$t$,
  'P0001', 'CONTENT_NOT_READY', 'unseeded bank has no fabricated counts');
select throws_ok($t$select pg_temp.bank_as('authenticated',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64))$$)$t$,
  'P0001', 'CONTENT_NOT_READY', 'no active state means no pages');
select throws_ok($t$select pg_temp.bank_as('anon',
  $$select to_jsonb(id) from platform.question_bank limit 1$$)$t$,
  '42501', null, 'anon cannot read the underlying bank');
select throws_ok($t$select pg_temp.bank_as('authenticated',
  $$select to_jsonb(content) from private.eligible_question_bank limit 1$$)$t$,
  '42501', null, 'authenticated cannot read private eligible view');
select throws_ok($t$select pg_temp.bank_as('testerlab_question_reader',
  $$select to_jsonb(correct_answer_ids) from platform.question_bank limit 1$$)$t$,
  '42501', null, 'reader cannot query canonical correct answer IDs');
select throws_ok($t$select pg_temp.bank_as('testerlab_question_reader',
  $$update platform.question_bank set status = 'archived'$$)$t$,
  '42501', null, 'reader cannot change publication status');
select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.open_lesson('target-lesson', '00000000-0000-4000-8000-000000000000',1,repeat('a',64))$$)$t$,
  '42501', null, 'anon api USAGE does not authorize lesson writes');

insert into private.content_registry_state
  (schema_version, content_digest, source_revision, synced_at, question_bank_revision)
values (1, repeat('a',64), repeat('b',40), now(), 9007199254740993);
insert into platform.content_domains values
  ('scope-a','published'), ('scope-b','published'), ('scope-hidden','archived');
insert into platform.content_modules values
  ('module-a','scope-a','published'), ('module-b','scope-b','published'),
  ('module-draft','scope-a','draft'), ('module-hidden','scope-hidden','published');
insert into platform.content_lessons values
  ('lesson-a','module-a',1,'published'), ('lesson-b','module-b',1,'published'),
  ('lesson-archived','module-a',1,'archived'), ('lesson-under-draft','module-draft',1,'published'),
  ('lesson-under-hidden','module-hidden',1,'published');

create function pg_temp.seed_bank(
  p_id text, p_lesson text default 'lesson-a', p_version integer default 2,
  p_status text default 'published', p_content text default E' **Câu hỏi** \n',
  p_options jsonb default '[{"id":"yes","content":"Có"},{"id":"no","content":"Không"}]',
  p_answers jsonb default '["yes"]', p_explanation text default 'answer-marker-vi',
  p_translations jsonb default null,
  p_type text default 'SINGLE_CHOICE', p_references jsonb default null
) returns void language sql as $$
  insert into platform.question_bank
    (id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,translations,version,status,"references")
  values (p_id,p_lesson,p_type,'beginner',p_content,p_options,p_answers,p_explanation,p_translations,p_version,p_status,p_references)
$$;
select lives_ok($q$select pg_temp.seed_bank('q-b',p_translations => '{
  "en":{"translatedFromVersion":1,"content":"Stale stem","explanation":"stale-answer-marker",
  "options":[{"id":"a","content":"Old A"},{"id":"b","content":"Old B"}]}}')$q$,
  'older translation may be retained even when old option IDs changed');
select lives_ok($q$select pg_temp.seed_bank('q-a',p_translations => '{
  "en":{"translatedFromVersion":2,"content":"Current stem","explanation":"answer-marker-en",
  "options":[{"id":"no","content":"No"},{"id":"yes","content":"Yes"}]}}',
  p_references => '[{"title":"Local reference","url":"/learn/","type":"internal","provider":"TesterLab",
  "language":"vi","access":"free","importance":"optional"}]')$q$,
  'current EN and VI share stable option IDs and authored references are accepted');
select lives_ok($q$select pg_temp.seed_bank('q-c','lesson-b',2147483647,
  p_answers => '["yes","no"]',p_type => 'MULTIPLE_CHOICE')$q$,
  'multiple choice and the exact maximum int4 version are valid');
do $$
begin
  perform pg_temp.seed_bank('q-draft',p_status => 'draft');
  perform pg_temp.seed_bank('q-archived',p_status => 'archived');
  perform pg_temp.seed_bank('q-archived-ancestor','lesson-archived');
  perform pg_temp.seed_bank('q-draft-ancestor','lesson-under-draft');
  perform pg_temp.seed_bank('q-hidden-domain','lesson-under-hidden');
end
$$;

select throws_ok($q$select pg_temp.seed_bank('UpperCase')$q$,'23514',null,'ID syntax constrained');
select throws_ok($q$select pg_temp.seed_bank('q-a')$q$,'23505',null,'existing IDs cannot be reused');
select throws_ok($q$select pg_temp.seed_bank('q-orphan','not-a-lesson')$q$,'23503',null,'lesson FK required');
select throws_ok($q$delete from platform.content_lessons where id = 'lesson-a'$q$,'23503',null,'parent deletion restricted');
select throws_ok($q$select pg_temp.seed_bank('q-zero','lesson-a',0)$q$,'23514',null,'version must be positive');
select throws_ok($q$select pg_temp.seed_bank('q-state',p_status=>'demo')$q$,'23514',null,'unknown publication status rejected');
select throws_ok($q$select pg_temp.seed_bank('q-type',p_type=>'TRUE_FALSE')$q$,'23514',null,'true/false uses single choice');
select throws_ok($q$select pg_temp.seed_bank('q-blank',p_content=>U&'\00A0\2003')$q$,'23514',null,'Unicode whitespace is blank');
select throws_ok($q$select pg_temp.seed_bank('q-option-object',p_options=>'{"id":"no"}')$q$,'23514',null,'options must be an array');
select throws_ok($q$select pg_temp.seed_bank('q-only-one',p_options=>'[{"id":"yes","content":"Có"}]')$q$,
  '23514',null,'at least two options required');
select throws_ok($q$select pg_temp.seed_bank('q-dup-options',p_options=>
  '[{"id":"yes","content":"Có"},{"id":"yes","content":"No"}]')$q$,'23514',null,'option IDs must be unique');
select throws_ok($q$select pg_temp.seed_bank('q-private-option',p_options=>
  '[{"id":"yes","content":"Có","isCorrect":true},{"id":"no","content":"No"}]')$q$,
  '23514',null,'unknown private fields are rejected in option storage');
select throws_ok($q$select pg_temp.seed_bank('q-dup-answers',p_answers=>'["yes","yes"]',p_type=>'MULTIPLE_CHOICE')$q$,
  '23514',null,'answers must be distinct');
select throws_ok($q$select pg_temp.seed_bank('q-empty-answers',p_answers=>'[]')$q$,'23514',null,'answers cannot be empty');
select throws_ok($q$select pg_temp.seed_bank('q-outside-answer',p_answers=>'["unknown"]')$q$,
  '23514',null,'answer IDs must be from the authored options');
select throws_ok($q$select pg_temp.seed_bank('q-single-cardinality',p_answers=>'["yes","no"]')$q$,
  '23514',null,'single choice has exactly one answer');
select throws_ok($q$select pg_temp.seed_bank('q-malformed-translation',p_translations=>'{"en":{"translatedFromVersion":2}}')$q$,
  '23514',null,'a current EN unit cannot be partially translated');
select throws_ok($q$select pg_temp.seed_bank('q-bad-parity',p_translations=>'{
  "en":{"translatedFromVersion":2,"content":"Current","explanation":"Hidden",
  "options":[{"id":"yes","content":"Yes"},{"id":"other","content":"Other"}]}}')$q$,
  '23514',null,'current EN option IDs must match VI');
select throws_ok($q$select pg_temp.seed_bank('q-bad-en-version',p_translations=>'{
  "en":{"translatedFromVersion":2.1,"content":"Not current","explanation":"Hidden",
  "options":[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}]}}')$q$,
  '23514',null,'translatedFromVersion must be an integer');
select throws_ok($q$select pg_temp.seed_bank('q-bad-references',p_references=>'[42]')$q$,
  '23514',null,'reference entries are structured objects');
select throws_ok($q$select pg_temp.seed_bank('q-unsafe-reference',p_references=>'[{
  "title":"Non-web URI","url":"data:text/plain,fixture","type":"article","provider":"Fixture",
  "language":"vi","access":"free","importance":"optional"}]')$q$,
  '23514',null,'references allow only supported URL schemes');

select is(pg_temp.bank_as('anon', $$select api.get_question_bank_summary('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64))$$),
  '{"questionBankRevision":"9007199254740993","total":3,"groups":[{"scopeId":"scope-a","count":2},{"scopeId":"scope-b","count":1}]}'::jsonb,
  'global summary groups only fully eligible items; bigint revision is lossless');
select is(pg_temp.bank_as('anon', $$select api.get_question_bank_summary('{"scopeType":"DOMAIN","scopeId":"scope-a"}',1,repeat('a',64))->'groups'$$),
  '[{"scopeId":"module-a","count":2}]'::jsonb,'domain summary groups modules in one request');
select is(pg_temp.bank_as('anon', $$select api.get_question_bank_summary('{"scopeType":"MODULE","scopeId":"module-a"}',1,repeat('a',64))->'groups'$$),
  '[{"scopeId":"lesson-a","count":2}]'::jsonb,'module summary groups lessons');
select is(pg_temp.bank_as('anon', $$select api.get_question_bank_summary('{"scopeType":"LESSON","scopeId":"lesson-a"}',1,repeat('a',64))-'questionBankRevision'$$),
  '{"total":2,"groups":[]}'::jsonb,'lesson summary gives a total without child groups');
select is(pg_temp.bank_as('anon', $$select api.get_question_bank_summary('{"scopeType":"DOMAIN","scopeId":"scope-hidden"}',1,repeat('a',64))->'total'$$),
  '0'::jsonb,'archived domain does not reveal published-looking child questions');
select is(pg_temp.bank_as('testerlab_question_reader', $$select to_jsonb(count(id)) from platform.question_bank$$),
  '3'::jsonb,'RLS itself restricts visible question rows, independent of the view');

create temp table bank_page_evidence as
select p, pg_temp.bank_as('authenticated',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64))$$) as a
from (select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64))$$) as p) queries;
select ok((select p = a from bank_page_evidence), 'anon and authenticated get identical presentation');
select is((select p #>> '{questions,0,id}' from bank_page_evidence),'q-a','stable ID ordering, not insertion order');
select is((select p #>> '{questions,0,content}' from bank_page_evidence),E' **Câu hỏi** \n','Markdown whitespace is preserved');
select is((select p #>> '{questions,0,translations,en,content}' from bank_page_evidence),
  'Current stem','legal current EN presentation visible');
select is((select p #> '{questions,0,translations,en,options,0}' from bank_page_evidence),
  '{"id":"yes","content":"Yes"}'::jsonb,'translated option projection is a strict allowlist in canonical order');
select is((select p #> '{questions,1,translations}' from bank_page_evidence),'null'::jsonb,
  'stale EN is fully absent, so fallback uses VI only');
select ok((select p::text !~ 'correctAnswerIds|correct_answer_ids|explanation|answer-marker|Stale stem|Local reference' from bank_page_evidence),
  'no grading fields, stale content, or unneeded reference metadata in public response');

select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"wrong"}',1,repeat('a',64))$$)$t$,
  '22023','VALIDATION_ERROR','GLOBAL cannot be paired with another ID');
select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"LEVEL","scopeId":"global"}',1,repeat('a',64))$$)$t$,
  '22023','VALIDATION_ERROR','legacy scope rejected');
select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global","narrow":true}',1,repeat('a',64))$$)$t$,
  '22023','VALIDATION_ERROR','extra scope fields cannot broaden a query');
select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64),null,0)$$)$t$,
  '22023','VALIDATION_ERROR','zero page size rejected');
select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64),null,101)$$)$t$,
  '22023','VALIDATION_ERROR','size above 100 rejected');
select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64),'[1]')$$)$t$,
  '22023','VALIDATION_ERROR','malformed cursor rejected');
select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64),
  '{"scope":{"scopeType":"GLOBAL","scopeId":"global"},"afterId":"q-a","questionBankRevision":"9223372036854775808"}')$$)$t$,
  '22023','VALIDATION_ERROR','out-of-range bigint cursor rejected');
select throws_ok($t$select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"DOMAIN","scopeId":"scope-a"}',1,repeat('a',64),
  '{"scope":{"scopeType":"GLOBAL","scopeId":"global"},"afterId":"q-a","questionBankRevision":"9007199254740993"}')$$)$t$,
  '22023','VALIDATION_ERROR','cursor cannot be used with a different validated scope');

create temp table bank_first as
select pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64),null,2)$$) as page;
select is((select page #>> '{nextCursor,afterId}' from bank_first),'q-b','next cursor anchors last displayed ID');
select is((select pg_temp.bank_as('anon', format(
  'select api.get_published_questions(%L,1,repeat(''a'',64),%L,2)', '{"scopeType":"GLOBAL","scopeId":"global"}', page->'nextCursor'
)) #>> '{questions,0,id}' from bank_first),'q-c','after cursor visits trailing eligible question without a duplicate');
select is((select pg_temp.bank_as('anon', format(
  'select api.get_published_questions(%L,1,repeat(''a'',64),%L,2)', '{"scopeType":"GLOBAL","scopeId":"global"}', page->'nextCursor'
)) -> 'nextCursor' from bank_first),'null'::jsonb,'last page has no next cursor');
update private.content_registry_state set question_bank_revision = question_bank_revision + 1;
select throws_ok($q$select pg_temp.bank_as('anon',format(
  'select api.get_published_questions(%L,1,repeat(''a'',64),%L,2)', '{"scopeType":"GLOBAL","scopeId":"global"}', page->'nextCursor'
)) from bank_first$q$,'P0001','CONTENT_VERSION_MISMATCH','old cursor cannot mix revisions after publication');
select is(pg_temp.bank_as('anon',
  $$select api.get_published_questions('{"scopeType":"GLOBAL","scopeId":"global"}',1,repeat('a',64))->'questionBankRevision'$$),
  '"9007199254740994"'::jsonb,'restart returns a fresh revision');

do $$
begin
  for i in 1..101 loop
    perform pg_temp.seed_bank('x-' || lpad(i::text,3,'0'),'lesson-b');
  end loop;
end
$$;
select is(pg_temp.bank_as('anon',
  $$select to_jsonb(jsonb_array_length(api.get_published_questions('{"scopeType":"LESSON","scopeId":"lesson-b"}',1,repeat('a',64))->'questions'))$$),
  '20'::jsonb,'default page returns at most 20');
select is(pg_temp.bank_as('anon',
  $$select to_jsonb(jsonb_array_length(api.get_published_questions('{"scopeType":"LESSON","scopeId":"lesson-b"}',1,repeat('a',64),null,100)->'questions'))$$),
  '100'::jsonb,'maximum page returns at most 100');

-- SQL JSONB text is deliberately conservative relative to compact JSON transport.
create temp table bank_bytes as
select 16384 - octet_length(convert_to(jsonb_build_object(
  'id','q-size','lessonId','lesson-a','type','SINGLE_CHOICE','difficulty','beginner',
  'version',2,'content','','options','[{"id":"yes","content":"Có"},{"id":"no","content":"Không"}]'::jsonb,
  'correctAnswerIds','["yes"]'::jsonb,'explanation','answer-marker-vi','references',null::text,'translations',null::text
)::text,'UTF8')) as available;
select lives_ok(format('select pg_temp.seed_bank(%L,p_content=>%L)','q-size',
  repeat('ệ',available/3)||repeat('x',available%3)), 'exact 16 KiB canonical full UTF-8 question admitted')
from bank_bytes;
select throws_ok($q$update platform.question_bank set content = content || 'x' where id = 'q-size'$q$,
  '23514',null,'16 KiB plus one byte rejected without truncation');
select ok((
  select octet_length(convert_to(jsonb_agg(p #> '{questions,0}')::text,'UTF8')) < 2097152
  from bank_page_evidence cross join generate_series(1,200)
), 'representative 200-question localized presentation fits the 2 MiB target');
select ok((
  select octet_length(convert_to(jsonb_agg(to_jsonb(q.content))::text,'UTF8')) > 2097152
  from platform.question_bank q cross join generate_series(1,200) where q.id = 'q-size'
), 'worst-case 200 question bodies alone exceed 2 MiB; assignment must enforce its own cap');

select diag(format('Conservative UTF-8: 200 localized presentation entries = %s bytes; '
  '200 boundary-sized bodies alone = %s bytes; full per-question boundary = 16384 bytes',
  (select octet_length(convert_to(jsonb_agg(p #> '{questions,0}')::text,'UTF8'))
   from bank_page_evidence cross join generate_series(1,200)),
  (select octet_length(convert_to(jsonb_agg(to_jsonb(q.content))::text,'UTF8'))
   from platform.question_bank q cross join generate_series(1,200) where q.id = 'q-size')
));
select * from finish();
rollback;
