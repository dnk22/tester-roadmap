-- Verify the provider fixture before the CLI sees any application migration.
do $$
begin
  if session_user <> 'postgres' or current_user <> 'postgres'
    or not exists (
      select from pg_roles where rolname = current_user and not rolsuper
        and rolcreaterole and rolbypassrls
    )
    or pg_has_role(current_user, 'supabase_admin', 'SET')
    or pg_has_role(current_user, 'supabase_admin', 'USAGE')
    or row_security_active('auth.users'::regclass)
    or not has_schema_privilege(current_user, 'auth', 'USAGE')
    or has_schema_privilege(current_user, 'auth', 'USAGE WITH GRANT OPTION')
    or has_function_privilege(current_user, 'auth.uid()', 'EXECUTE WITH GRANT OPTION')
    or not has_column_privilege(current_user, 'auth.users', 'id', 'SELECT WITH GRANT OPTION')
  then
    raise exception 'Disposable postgres role does not match managed DEV migration prerequisites';
  end if;
  if exists (select from pg_namespace where nspname in ('api','platform','private'))
    or exists (select from pg_roles where rolname in ('testerlab_writer','testerlab_registration_writer'))
  then
    raise exception 'Disposable database is not empty of BE-02 objects';
  end if;
end
$$;
select current_user, session_user, rolsuper, rolcreaterole, rolbypassrls
  from pg_roles where rolname = current_user;
