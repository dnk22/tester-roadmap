-- WC-INT-01 M4 source candidate. Retire only the immutable BE-02 seed
-- registry, never user rows. Hosted apply/cleanup requires separate approval.
do $retire_demo$
declare
  row_count integer;
  seed_digest text;
begin
  -- Match the bounded current-content RPCs and abort rather than keeping a
  -- cutover transaction waiting on stale readers indefinitely.
  perform pg_catalog.set_config('lock_timeout', '3s', true);
  perform private.lock_content_publication_exclusive();
  lock table private.demo_content_registry in access exclusive mode nowait;

  select count(*), pg_catalog.encode(
    pg_catalog.sha256(pg_catalog.convert_to(
      pg_catalog.jsonb_agg(
        pg_catalog.jsonb_build_array(content_type, content_id, content_version, definition)
        order by content_type collate "C", content_id collate "C", content_version collate "C"
      )::text, 'UTF8'
    )), 'hex'
  )
  into row_count, seed_digest
  from private.demo_content_registry;

  -- SHA-256 of the canonical ordered JSONB rows of the six disposable
  -- definitions in 20261211171705_be02_demo_registry.sql. An already empty
  -- registry is safe; any changed/missing/extra nonempty set needs review.
  if row_count <> 0 and (
    row_count <> 6 or seed_digest is distinct from
      'ae63841a83ed6f53ff70b5784bd01c556ff94a775a154b1386dae93ef1e7a48f'
  ) then
    raise exception using errcode = 'P0001', message = 'DEMO_REGISTRY_RETIREMENT_BLOCKED',
      detail = 'Legacy registry differs from the immutable disposable seed. Nothing was dropped.';
  end if;

  -- PostgreSQL tracks view/declarative dependencies for RESTRICT. Also fail
  -- closed on remaining procedural references that are not tracked as deps.
  if exists (
    select from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('api', 'platform', 'private')
      and p.prosrc ~* '\mdemo_content_registry\M'
  ) then
    raise exception using errcode = 'P0001', message = 'DEMO_REGISTRY_CONSUMER_REMAINS',
      detail = 'An application function still references the legacy registry. Nothing was dropped.';
  end if;

  drop table private.demo_content_registry restrict;
end
$retire_demo$;
