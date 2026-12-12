-- Written against the approved BE-02 contract, not a grant added for the tests.
do $$
declare
  writers text[] := array['testerlab_writer', 'testerlab_registration_writer'];
  restricted_roles text[] := writers || array['anon', 'authenticated'];
begin
  if (select count(*) from pg_roles where rolname = any(writers)
      and not (rolcanlogin or rolinherit or rolbypassrls or rolsuper
        or rolcreatedb or rolcreaterole or rolreplication)) <> 2 then
    raise exception 'Unexpected application writer attributes';
  end if;
  if (select count(*) from pg_auth_members
      where roleid in (select oid from pg_roles where rolname = any(writers))
      and member = 'postgres'::regrole and admin_option and not set_option and not inherit_option) <> 2
    or exists (
      select from pg_auth_members m
      where m.member in (select oid from pg_roles where rolname = any(writers))
        or (m.roleid in (select oid from pg_roles where rolname = any(writers))
          and (m.member <> 'postgres'::regrole or m.set_option or m.inherit_option))
    ) then
    raise exception 'Unexpected writer membership; only postgres ADMIN-only records are allowed';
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
