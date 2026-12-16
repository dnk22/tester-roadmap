# QB-RUNTIME-01: DEV rollout and recovery

This is a handoff for a separately approved Hosted DEV operation, not permission to run it. This PR does not deploy to Hosted DEV, publish questions, change Production, or merge itself.

## Contract pair

Deploy the website artifact and forward database migration from the same reviewed candidate. The Quiz RPCs no longer accept `p_expected_schema_version` or `p_expected_content_digest`:

| RPC | New inputs |
| --- | --- |
| `get_question_bank_summary` | Scope; response includes actual counts and nullable scoped assessment metadata |
| `get_published_questions` | Scope, optional cursor and page limit; cursors are bound to a DB bank revision |
| `create_quiz_assignment` | Attempt ID and request; a new designated assessment includes its own `assessmentVersion` |
| `grade_quiz` | Answer selections and pinned question versions; optional scoped designated assessment |

Fixed Account assignments still restore and submit against their original snapshots. Custom Quiz ignores unrelated curriculum and Practice versions. Questions authored in Git but not published will not appear until the separately approved publication workflow runs. Other features retain their existing registry contracts.

## Coordinated DEV cutover

1. Verify the approved commit, exact Website and Database CI, clean DEV migration ledger, expected project `chqshdbntttxzrahlcma`, prior deployment SHA and full pending migration list using the pinned CLI dry-run. Stop if a prerequisite migration is missing or a migration unrelated to this rollout would be applied without its own approval. Take an approved recovery checkpoint; do not run a reset, ledger repair, or question import.
2. Stage the exact matching static website artifact without making it active for ordinary users. Arrange a DEV-only maintenance window or equivalent traffic barrier for Quiz consumers, including old tabs and automated clients. The old and new RPC signatures are deliberately not kept in parallel; changing one side while the other is live will break Quiz. Keep the public DEV alias out of the transition until both sides are verified.
3. Apply the reviewed forward migration with the approved DEV migration role, verify ledger and privileges, and confirm PostgREST has loaded the new signatures. Test a real anonymous scope summary and a disposable authenticated assignment on an isolated origin; verify omitted answer keys, exact scopes, and old fixed assignment recovery. Do not replay historical migrations.
4. Activate the matching DEV website artifact and verify its exact SHA, Guest and Account Start/Submit and actual DB-only counts. Reopen traffic after validation; ask open DEV clients to reload onto the new artifact. Verify Practice and Learning without changing their behavior, and record migration, artifact, timing and test evidence. Stop on any failed gate; keep Production untouched.

## Recovery

Before DB cutover, keep or reselect the previous website artifact. After DB cutover, avoid website-only rollback: the legacy website cannot call the new signatures. Keep the DEV traffic barrier in place and prefer fixing forward with a matching tested artifact. If restoration of the previous contract is unavoidable, use a separately approved, rehearsed forward repair to restore compatible RPC signatures and permissions, then reselect the previous matching website. Preserve assignment, history and progress data throughout. Do not reset the database or rewrite the ledger.

## PO authorization update (2026-12-16 ICT)

[DB-DEV-01](../sources/specifications/dev-database-migration-pipeline.md) approved blob `6464f5b863139c3b5c559cf095cd5d61c23b04c3` now authorizes Mít's scoped DEV-only recovery of the two identified integrated migrations. Existing alias already serves the new frontend on `7068c7b474c2cf15463d34de691b54b683814a6f`; live ledger at audit contains only 21 prior migrations. Follow the newer task for exact scope, pinned CLI IPv4 Session Pooler, safety gates and reporting; original recovery/traffic barrier requirements remain. No claim that this document itself applies migration. Do not import bank or change PROD. DB-DEV-02 separate source-only pipeline.
