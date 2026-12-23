# Database migration

<!-- docs-graph -->
```json
{
  "id": "DATABASE-MIGRATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->
Use separately approved guarded migration operations, never routine publication or build CI. DEV target only for the existing guarded pipeline, exact trusted current merged dev revision and applicable green exact CI. Applied migrations immutable; initialized ledger must match committed ordered migration history and only reviewed pending suffix. No ledger repair, resets, direct SQL fallback without explicit authorization and proven version/transaction/recovery integrity, no implicit registry or Question Bank import. Preserve learners, assignments, progress, permissions and history.

| Change class | Policy |
| --- | --- |
| No migration | NO_CHANGE; verify actual target |
| Compatible additive | Reviewed manual plan/apply in existing protected DEV workflow, separate PO approval before write |
| Breaking, destructive, unclassified | Fail closed; separate reviewed paired frontend/backend rollout and recovery |

No automatic schema apply or PROD authority. Classify actual contract/client impact, not SQL keywords. Keep exact target identity/role/TLS, authenticated current source, immutable migration hashes, exact plan, expected ledger, safe traffic/writer boundary, demonstrated recovery, independent environment review and serialization with publication. Real PostgREST and disposable Guest/Account smoke after migration; no claim of runtime acceptance from catalog or CI alone. Do not wait for secrets on unrelated read-only CI. Use current [migration runbook](database-migration-runbook.md) and [recovery](recovery.md).

Acceptance for migration tooling: disposable replay/upgrade and exact ledger, no-op, wrong target/ref, stale source/plan, failed CI, missing credentials/permission/review, insecure TLS, concurrent writer, interrupted apply and incompatible FE/RPC pair. No live activation on PR. Existing approval boundaries for separately authorized operation remain.
