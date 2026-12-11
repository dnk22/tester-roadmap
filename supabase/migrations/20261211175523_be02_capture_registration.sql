-- BE-02.6 isolated signup grant. Auth continues to own auth.users.
grant testerlab_registration_writer to current_user;
grant create on schema private to testerlab_registration_writer;
alter default privileges for role testerlab_registration_writer
  revoke execute on functions from public, anon, authenticated;

create function private.capture_registration_eligibility() returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_hash text;
begin
  -- Application metadata is provider-owned. Only the proof hash itself comes
  -- from the user, and it is captured exactly once, on the INSERT event.
  if new.email is null or new.email = '' or new.is_anonymous is distinct from false
     or new.raw_app_meta_data->>'provider' is distinct from 'email' then
    return new;
  end if;
  if pg_catalog.jsonb_typeof(new.raw_user_meta_data->'testerlab_registration_proof_hash') is distinct from 'string' then
    return new;
  end if;
  v_hash := new.raw_user_meta_data->>'testerlab_registration_proof_hash';
  if pg_catalog.char_length(v_hash) <> 64 or v_hash !~ '^[0-9a-f]{64}$' then
    return new;
  end if;

  insert into private.user_import_state (user_id, eligible_until, registration_proof_hash)
  values (new.id, pg_catalog.now() + interval '10 minutes', v_hash);
  return new;
end;
$function$;
alter function private.capture_registration_eligibility() owner to testerlab_registration_writer;
revoke all on function private.capture_registration_eligibility() from public, anon, authenticated;
revoke create on schema private from testerlab_registration_writer;

-- The migration creates only this trigger. No existing Auth rows are backfilled.
create trigger testerlab_capture_registration_eligibility
after insert on auth.users
for each row execute function private.capture_registration_eligibility();
revoke testerlab_registration_writer from current_user;
