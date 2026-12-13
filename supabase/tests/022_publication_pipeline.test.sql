begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(9);

select is((select proowner::regrole::text from pg_proc where oid='private.publication_apply_v2(text,jsonb,jsonb,jsonb,jsonb)'::regprocedure),
  'testerlab_publisher','administrative publication runs inside its own bounded role');
select ok(not has_function_privilege('anon','private.publication_snapshot_v2()','EXECUTE')
  and not has_function_privilege('authenticated','private.publication_snapshot_v2()','EXECUTE')
  and not has_function_privilege('service_role','private.publication_apply_v2(text,jsonb,jsonb,jsonb,jsonb)','EXECUTE'),
  'no application or service role gets publication or authoring-key access');
select ok(not has_function_privilege('postgres','private.publication_write_bank_v2(jsonb)','EXECUTE')
  and not has_function_privilege('postgres','private.publication_write_manifest_v2(jsonb)','EXECUTE'),
  'non-provider migration role cannot directly invoke the unguarded write helpers');
select ok(not has_any_column_privilege('testerlab_publisher','auth.users','SELECT')
  and not has_any_column_privilege('testerlab_publisher','platform.quiz_attempts','SELECT')
  and not has_table_privilege('testerlab_publisher','private.operation_receipts','INSERT')
  and not has_table_privilege('testerlab_publisher','platform.question_bank','DELETE'),
  'publisher has no Auth or User Data capability and cannot delete stable bank rows');
select ok(not has_schema_privilege('testerlab_publisher','private','CREATE')
  and not pg_has_role('postgres','testerlab_publisher','SET'),
  'temporary CREATE and SET privileges are removed');
select is(private.publication_snapshot_v2()->'state','null'::jsonb,'schema migration does not activate content');
select throws_ok($$select private.publication_apply_v2(repeat('0',64),'null','{}','{}','[]')$$,
  '40001','PUBLICATION_STALE_PLAN','an unreviewed before fingerprint cannot activate the empty registry');
select throws_ok($$select private.publication_dry_run_v2(
  private.publication_snapshot_v2()->>'fingerprint','null',
  '{"schemaVersion":1,"contentDigest":"invalid","sourceRevision":"1111111111111111111111111111111111111111","questionBankRevision":"0"}',
  '{"manifest":{"schemaVersion":1,"domains":[],"modules":[],"lessons":[],"practices":[],"assessments":[]},"questions":[]}',
  '[]'
)$$,'23514','PUBLICATION_INCORRECT_FINAL_STATE','dry-run independently checks canonical final digest');
select is(private.publication_snapshot_v2()->'state','null'::jsonb,'denied checksum and long-lived grants cannot activate content');
select * from finish();
rollback;
