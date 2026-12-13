-- Written against the approved BE-02 contract, not a grant added for the tests.
do $$
declare
  writers text[] := array['testerlab_writer', 'testerlab_registration_writer'];
  scoped_roles text[] := writers || array['testerlab_question_reader', 'testerlab_quiz_grader', 'testerlab_import_reader', 'testerlab_publisher'];
  restricted_roles text[] := scoped_roles || array['anon', 'authenticated'];
begin
  if (select count(*) from pg_roles where rolname = any(scoped_roles)
      and not (rolcanlogin or rolinherit or rolbypassrls or rolsuper
        or rolcreatedb or rolcreaterole or rolreplication)) <> cardinality(scoped_roles) then
    raise exception 'Unexpected application reader/writer attributes';
  end if;
  if (select count(*) from pg_auth_members
      where roleid in (select oid from pg_roles where rolname = any(scoped_roles))
      and member = 'postgres'::regrole and admin_option and not set_option and not inherit_option) <> cardinality(scoped_roles)
    or exists (
      select from pg_auth_members m
      where m.member in (select oid from pg_roles where rolname = any(scoped_roles))
        or (m.roleid in (select oid from pg_roles where rolname = any(scoped_roles))
          and (m.member <> 'postgres'::regrole or m.set_option or m.inherit_option))
    ) then
    raise exception 'Unexpected scoped role membership; only postgres ADMIN-only records are allowed';
  end if;
  if exists (
    select from unnest(restricted_roles) as actor(name)
    where has_any_column_privilege(actor.name, 'auth.users', 'SELECT')
      or has_schema_privilege(actor.name, 'private', 'CREATE')
      or has_schema_privilege(actor.name, 'platform', 'CREATE')
      or has_schema_privilege(actor.name, 'api', 'CREATE')
  ) then
    raise exception 'Unexpected Auth read or app schema CREATE access';
  end if;
  if exists (
    select from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('api','platform','private') and c.relkind in ('r','p') and not c.relrowsecurity
  ) then
    raise exception 'RLS is disabled on an application table';
  end if;
  if exists (
    select from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('platform','private','api') and c.relkind in ('r','p','v')
      and (
        has_table_privilege('testerlab_question_reader', c.oid, 'insert,update,delete,references,trigger,truncate')
        or has_any_column_privilege('testerlab_question_reader', c.oid, 'insert,update,references')
        or (c.oid not in (
          'platform.content_domains'::regclass, 'platform.content_modules'::regclass,
          'platform.content_lessons'::regclass, 'platform.question_bank'::regclass,
          'private.content_registry_state'::regclass, 'private.eligible_question_bank'::regclass
        ) and has_any_column_privilege('testerlab_question_reader', c.oid, 'select'))
      )
  ) or has_column_privilege('testerlab_question_reader', 'platform.question_bank', 'correct_answer_ids', 'select')
    or has_column_privilege('testerlab_question_reader', 'platform.question_bank', 'explanation', 'select')
    or has_function_privilege('testerlab_question_reader', 'private.lock_content_publication_exclusive()', 'execute')
  then
    raise exception 'Unapproved data, mutation, grading, or exclusive publication access for the question reader';
  end if;
  if exists (
    select from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('platform','private','api') and c.relkind in ('r','p','v')
      and (
        has_table_privilege('testerlab_quiz_grader', c.oid, 'insert,update,delete,references,trigger,truncate')
        or has_any_column_privilege('testerlab_quiz_grader', c.oid, 'insert,update,references')
        or (c.oid not in (
          'platform.content_domains'::regclass, 'platform.content_modules'::regclass,
          'platform.content_lessons'::regclass, 'platform.question_bank'::regclass,
          'private.content_registry_state'::regclass
        ) and has_any_column_privilege('testerlab_quiz_grader', c.oid, 'select'))
      )
  ) or has_function_privilege('testerlab_quiz_grader', 'private.lock_content_publication_exclusive()', 'execute')
  then
    raise exception 'Unapproved User Data, mutation or exclusive lock access for the read-only grader';
  end if;
  if exists (
    select from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('platform','private','api','auth') and c.relkind in ('r','p','v')
      and (
        has_table_privilege('testerlab_import_reader',c.oid,'insert,update,delete,references,trigger,truncate')
        or has_any_column_privilege('testerlab_import_reader',c.oid,'insert,update,references')
        or (c.oid not in (
          'platform.content_domains'::regclass,'platform.content_modules'::regclass,
          'platform.content_lessons'::regclass,'platform.content_practices'::regclass,
          'platform.assessment_definitions'::regclass,'platform.question_bank'::regclass
        ) and has_any_column_privilege('testerlab_import_reader',c.oid,'select'))
      )
  ) or has_column_privilege('testerlab_import_reader','platform.question_bank','correct_answer_ids','select')
    or has_column_privilege('testerlab_import_reader','platform.question_bank','content','select')
    or has_function_privilege('authenticated','private.import_known_content_v2(text,text,integer)','execute')
    or has_function_privilege('testerlab_import_reader','private.lock_content_publication_exclusive()','execute')
  then
    raise exception 'Historical import reader exceeded its metadata-only authority';
  end if;
  if exists (
    select from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname in ('platform','private','api','auth') and c.relkind in ('r','p','v')
      and (
        has_table_privilege('testerlab_publisher',c.oid,'truncate,references,trigger')
        or has_any_column_privilege('testerlab_publisher',c.oid,'references')
        or (c.oid<>'platform.content_practice_lessons'::regclass
          and has_table_privilege('testerlab_publisher',c.oid,'delete'))
        or (c.oid not in (
          'platform.content_domains'::regclass,'platform.content_modules'::regclass,
          'platform.content_lessons'::regclass,'platform.assessment_definitions'::regclass,
          'platform.content_practices'::regclass,'platform.content_practice_lessons'::regclass,
          'platform.question_bank'::regclass,'private.content_registry_state'::regclass
        ) and has_any_column_privilege('testerlab_publisher',c.oid,'select,insert,update'))
      )
  ) or (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
      where n.nspname='private' and p.proname like 'publication\_%\_v2' escape '\'
        and p.proowner='testerlab_publisher'::regrole and p.proconfig @> array['search_path=""'])<>12
    or exists (
      select from pg_proc p join pg_namespace n on n.oid=p.pronamespace
      where n.nspname='private' and p.proname like 'publication\_%\_v2' escape '\'
        and (p.prosecdef is distinct from (p.proname in ('publication_snapshot_v2','publication_dry_run_v2','publication_apply_v2'))
          or has_function_privilege('postgres',p.oid,'execute') is distinct from p.prosecdef
          or exists (select from aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) acl
            where acl.grantee not in (p.proowner,'postgres'::regrole) or (acl.is_grantable and acl.grantee<>p.proowner)))
    ) then
    raise exception 'Publication role, scoped relations or admin function ACL exceeds the approved contract';
  end if;
  if not exists (
    select from pg_proc
    where oid = 'private.current_auth_user_exists()'::regprocedure
      and proowner = 'postgres'::regrole and prosecdef and prorettype = 'boolean'::regtype
      and proconfig @> array['search_path=""']
      and has_function_privilege('testerlab_writer', oid, 'EXECUTE')
      and not exists (select from aclexplode(proacl) a
        where a.grantee not in (proowner, 'testerlab_writer'::regrole))
  ) then
    raise exception 'Private Auth helper ownership, fixed path, or EXECUTE ACL differs';
  end if;
end
$$;

-- Fingerprint ownership, ACLs, function settings and RLS metadata across both boundaries.
select 'app schema ACL', nspname, nspowner::regrole, coalesce(nspacl::text, '')
  from pg_namespace where nspname in ('api', 'platform', 'private') order by nspname;
select 'functions', count(*), md5(string_agg(
  json_build_array(p.oid::regprocedure, p.proowner::regrole, p.proacl, p.prosecdef, p.proconfig)::text,
  E'\n' order by p.oid))
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname in ('api', 'platform', 'private');
select 'relations', count(*), md5(string_agg(
  json_build_array(c.oid::regclass, c.relowner::regrole, c.relacl, c.relrowsecurity, c.relforcerowsecurity)::text,
  E'\n' order by c.oid))
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in ('api', 'platform', 'private') and c.relkind in ('r', 'p', 'v');
select 'RLS policies', count(*), md5(string_agg(to_jsonb(p)::text, E'\n' order by p.oid))
  from pg_policy p join pg_class c on c.oid = p.polrelid join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in ('api', 'platform', 'private');
