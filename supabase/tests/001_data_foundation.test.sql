begin;

create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog, public;
select no_plan();

select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'platform.lesson_progress'::regclass and a.attnum > 0 and not a.attisdropped),
  'user_id:uuid:true:,lesson_id:text:true:,status:text:true:''IN_PROGRESS''::text,started_at:timestamp with time zone:true:now(),completed_at:timestamp with time zone:false:,last_accessed_at:timestamp with time zone:true:now(),updated_at:timestamp with time zone:true:now()', 'platform.lesson_progress: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'platform.question_progress'::regclass and a.attnum > 0 and not a.attisdropped),
  'user_id:uuid:true:,question_id:text:true:,last_question_version:text:true:,last_result:text:true:,attempt_count:integer:true:,correct_count:integer:true:,incorrect_count:integer:true:,first_answered_at:timestamp with time zone:true:now(),last_answered_at:timestamp with time zone:true:now(),updated_at:timestamp with time zone:true:now()', 'platform.question_progress: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'platform.quiz_attempts'::regclass and a.attnum > 0 and not a.attisdropped),
  'id:uuid:true:,user_id:uuid:true:,scope_type:text:true:,scope_id:text:true:,quiz_mode:text:true:,assessment_version:text:true:,total_questions:integer:true:,correct_answers:integer:true:,incorrect_answers:integer:true:,started_at:timestamp with time zone:true:,submitted_at:timestamp with time zone:true:now()', 'platform.quiz_attempts: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'platform.quiz_attempt_answers'::regclass and a.attnum > 0 and not a.attisdropped),
  'attempt_id:uuid:true:,question_id:text:true:,question_version:text:true:,selected_answer_ids:jsonb:true:,is_correct:boolean:true:', 'platform.quiz_attempt_answers: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'platform.practice_progress'::regclass and a.attnum > 0 and not a.attisdropped),
  'user_id:uuid:true:,practice_id:text:true:,completion_status:text:true:''IN_PROGRESS''::text,latest_assessment_result:text:true:''NOT_ASSESSED''::text,attempt_count:integer:true:0,passed_count:integer:true:0,failed_count:integer:true:0,started_at:timestamp with time zone:true:now(),completed_at:timestamp with time zone:false:,last_attempted_at:timestamp with time zone:false:,updated_at:timestamp with time zone:true:now()', 'platform.practice_progress: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'platform.practice_attempts'::regclass and a.attnum > 0 and not a.attisdropped),
  'id:uuid:true:,user_id:uuid:true:,practice_id:text:true:,practice_version:text:true:,completion_status:text:true:,assessment_result:text:true:,score:numeric(5,2):false:,result_summary:jsonb:true:''{}''::jsonb,started_at:timestamp with time zone:true:,submitted_at:timestamp with time zone:true:now()', 'platform.practice_attempts: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'platform.practice_artifacts'::regclass and a.attnum > 0 and not a.attisdropped),
  'id:uuid:true:,user_id:uuid:true:,practice_id:text:true:,artifact_type:text:true:,title:text:true:,content:jsonb:true:,schema_version:integer:true:1,created_at:timestamp with time zone:true:now(),updated_at:timestamp with time zone:true:now()', 'platform.practice_artifacts: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'platform.bookmarks'::regclass and a.attnum > 0 and not a.attisdropped),
  'user_id:uuid:true:,target_type:text:true:,target_id:text:true:,created_at:timestamp with time zone:true:now()', 'platform.bookmarks: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'platform.activity_daily'::regclass and a.attnum > 0 and not a.attisdropped),
  'user_id:uuid:true:,activity_date:date:true:,lessons_completed:integer:true:0,quiz_submissions:integer:true:0,questions_answered:integer:true:0,practice_submissions:integer:true:0', 'platform.activity_daily: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'private.operation_receipts'::regclass and a.attnum > 0 and not a.attisdropped),
  'user_id:uuid:true:,operation_id:uuid:true:,operation_type:text:true:,payload_hash:text:true:,result_reference:uuid:false:,processed_at:timestamp with time zone:true:now()', 'private.operation_receipts: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'private.user_import_state'::regclass and a.attnum > 0 and not a.attisdropped),
  'user_id:uuid:true:,status:text:true:''ELIGIBLE''::text,eligible_until:timestamp with time zone:true:,processed_at:timestamp with time zone:false:,import_id:uuid:false:,registration_proof_hash:text:true:', 'private.user_import_state: exact columns, order, types, nullability and defaults'
);
select is(
  (select string_agg(a.attname || ':' || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' ||
                     a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin, d.adrelid), ''), ',' order by a.attnum)
   from pg_attribute a
   left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'private.retention_policies'::regclass and a.attnum > 0 and not a.attisdropped),
  'policy_key:text:true:''DEFAULT''::text,quiz_history_limit:integer:true:100,practice_history_limit:integer:true:50,recent_activity_limit:integer:true:100,updated_at:timestamp with time zone:true:now()', 'private.retention_policies: exact columns, order, types, nullability and defaults'
);

select is(
  (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname in ('platform', 'private') and c.relkind = 'r' and c.relrowsecurity
    and c.relname not in ('content_domains', 'content_modules', 'content_lessons',
      'assessment_definitions', 'content_practices', 'content_practice_lessons', 'content_registry_state', 'question_bank')),
  13::bigint, 'all 13 baseline platform/private tables have RLS'
);
select is(
  (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'api' and c.relkind = 'v' and c.reloptions @> array['security_invoker=true']),
  9::bigint, 'all 9 approved API views are security invoker'
);
select is(
  (select count(*) from pg_indexes where schemaname in ('platform', 'private')
    and tablename not in ('content_domains', 'content_modules', 'content_lessons',
      'assessment_definitions', 'content_practices', 'content_practice_lessons', 'content_registry_state', 'question_bank')),
  24::bigint, 'only the approved baseline primary and secondary indexes exist'
);
select is(
  (select count(*) from pg_constraint where contype = 'f' and confdeltype = 'c'
   and connamespace in ('platform'::regnamespace, 'private'::regnamespace)),
  11::bigint, 'all owner and quiz-answer foreign keys cascade'
);
select is(
  (select count(*) from pg_roles
   where rolname in ('testerlab_writer', 'testerlab_registration_writer')
     and not (rolcanlogin or rolinherit or rolbypassrls or rolsuper or rolcreatedb or rolcreaterole or rolreplication)),
  2::bigint, 'internal roles cannot log in, inherit or bypass RLS'
);
select ok(
  not pg_has_role('authenticated', 'testerlab_writer', 'MEMBER')
  and not pg_has_role('authenticated', 'testerlab_registration_writer', 'MEMBER')
  and not pg_has_role('anon', 'testerlab_writer', 'MEMBER')
  and not pg_has_role('anon', 'testerlab_registration_writer', 'MEMBER'),
  'client roles are not members of internal roles'
);
select ok(
  has_schema_privilege('authenticated', 'api', 'USAGE')
  and not has_schema_privilege('authenticated', 'platform', 'USAGE')
  and not has_schema_privilege('authenticated', 'private', 'CREATE')
  and has_schema_privilege('anon', 'api', 'USAGE')
  and not has_schema_privilege('anon', 'api', 'CREATE')
  and not has_schema_privilege('anon', 'platform', 'USAGE')
  and not has_schema_privilege('anon', 'private', 'USAGE'),
  'both client roles can address api, anon cannot access private schemas or create API objects'
);
select ok(
  not has_column_privilege('authenticated', 'platform.practice_artifacts', 'content', 'SELECT')
  and not has_column_privilege('authenticated', 'platform.practice_attempts', 'result_summary', 'SELECT')
  and not has_table_privilege('authenticated', 'private.demo_content_registry', 'SELECT')
  and not has_table_privilege('authenticated', 'private.operation_receipts', 'SELECT')
  and not has_table_privilege('authenticated', 'private.user_import_state', 'SELECT'),
  'no access to private objects or privileged detail fields'
);
select ok(
  not has_table_privilege('testerlab_writer', 'platform.quiz_attempts', 'UPDATE')
  and not has_table_privilege('testerlab_writer', 'private.retention_policies', 'UPDATE')
  and not has_column_privilege('testerlab_writer', 'platform.practice_artifacts', 'artifact_type', 'UPDATE')
  and not has_column_privilege('testerlab_writer', 'platform.practice_artifacts', 'practice_id', 'UPDATE')
  and not has_table_privilege('testerlab_registration_writer', 'private.user_import_state', 'SELECT')
  and has_table_privilege('testerlab_registration_writer', 'private.user_import_state', 'INSERT'),
  'writer and registration grants do not exceed their approved CRUD'
);
select is(
  (select count(*) from pg_proc
   where pronamespace = 'api'::regnamespace
     and (prosecdef or (has_function_privilege('anon', oid, 'EXECUTE')
       and oid not in ('api.get_question_bank_summary(jsonb)'::regprocedure,
                       'api.get_published_questions(jsonb,jsonb,integer)'::regprocedure)))),
  0::bigint, 'API functions remain invokers and only the two public bank reads may grant anon EXECUTE'
);
select is(
  (select concat_ws('/', quiz_history_limit, practice_history_limit, recent_activity_limit)
   from private.retention_policies where policy_key = 'DEFAULT'),
  '100/50/100', 'default retention seed'
);
select is(
  (select count(*) from private.demo_content_registry where content_version = '1' and definition->>'status' = 'demo'),
  6::bigint, 'only existing demo content seeded'
);

-- Disposable identities in the test transaction; not managed or real accounts.
insert into auth.users (id) values ('00000000-0000-4000-8000-000000000001'), ('00000000-0000-4000-8000-000000000002');
insert into platform.lesson_progress (user_id, lesson_id) values
  ('00000000-0000-4000-8000-000000000001', 'demo-request-response'),
  ('00000000-0000-4000-8000-000000000002', 'demo-markdown');
insert into platform.quiz_attempts
  (id, user_id, scope_type, scope_id, quiz_mode, assessment_version, total_questions, correct_answers, incorrect_answers, started_at)
values ('00000000-0000-4000-8000-000000000020', '00000000-0000-4000-8000-000000000002',
        'PHASE', 'phase-01', 'ALL', '1', 1, 1, 0, now());
insert into platform.quiz_attempt_answers
  (attempt_id, question_id, question_version, selected_answer_ids, is_correct)
values ('00000000-0000-4000-8000-000000000020', 'demo-request-q1', '1', '["compare-body"]', true);

select throws_ok($$update platform.lesson_progress set status = 'COMPLETED'$$,
  '23514', null, 'completed status requires a completion timestamp');
select throws_ok($$insert into platform.question_progress
  (user_id, question_id, last_question_version, last_result, attempt_count, correct_count, incorrect_count)
  values ('00000000-0000-4000-8000-000000000001', 'demo-request-q1', '1', 'CORRECT', 1, 0, 1)$$,
  '23514', null, 'latest result must have a corresponding count');
select throws_ok($$update platform.quiz_attempt_answers set selected_answer_ids = '{}'$$,
  '23514', null, 'quiz answers require a nonempty root array');

set local role anon;
do $$
begin
  begin
    perform lesson_id from api.lesson_progress;
    raise exception 'anon unexpectedly read API views';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;
reset role;
select pass('anon cannot read API views');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$
begin
  if (select array_agg(lesson_id) from api.lesson_progress) is distinct from array['demo-request-response'] then
    raise exception 'A could not read own lessons or could see another owner';
  end if;
  if exists (select from api.quiz_attempt_answers) then
    raise exception 'A unexpectedly read B quiz answers';
  end if;
  begin
    update api.lesson_progress set status = 'COMPLETED';
    raise exception 'view unexpectedly allowed a client status write';
  exception when insufficient_privilege then
    null;
  end;
  begin
    perform payload_hash from private.operation_receipts;
    raise exception 'client unexpectedly read private receipt data';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;
reset role;
select pass('A sees only own progress and cannot write scores or access private data');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated"}';
do $$
begin
  if (select array_agg(lesson_id) from api.lesson_progress) is distinct from array['demo-markdown'] then
    raise exception 'B could not read own lessons or could see another owner';
  end if;
  if (select count(*) from api.quiz_attempt_answers) <> 1 then
    raise exception 'B could not read own quiz answers';
  end if;
end;
$$;
reset role;
select pass('B sees only own lesson and own attempt answers');

set local role testerlab_writer;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$
begin
  if (select array_agg(lesson_id) from platform.lesson_progress) is distinct from array['demo-request-response'] then
    raise exception 'internal writer is not owner-filtered';
  end if;
  begin
    insert into platform.lesson_progress (user_id, lesson_id)
    values ('00000000-0000-4000-8000-000000000002', 'demo-request-response');
    raise exception 'internal writer unexpectedly wrote a different owner';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;
reset role;
select pass('internal writer can only affect rows for the caller UID');

delete from auth.users where id = '00000000-0000-4000-8000-000000000002';
select is((select count(*) from platform.quiz_attempt_answers), 0::bigint, 'owner deletion cascades to quiz answers');
select is((select count(*) from platform.lesson_progress), 1::bigint, 'owner cascade preserves other user');

select * from finish();
rollback;
