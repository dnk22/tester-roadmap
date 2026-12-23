# Recovery and coordinated cutover

<!-- docs-graph -->
```json
{
  "id": "DELIVERY-RECOVERY",
  "kind": "standard"
}
```
<!-- /docs-graph -->
Vercel and Supabase cannot be atomically committed together. For compatible additive content, prepare data safely and coordinate availability/cutover so released navigation, eligibility, assignment and progress agree; do not make new DB content publicly eligible before matching FE is available or expose a published FE lesson without available quiz. For incompatible changes, separately approve safe cutover or maintenance and recovery plan; do not invent simultaneous deployment or require universal legacy runtime. The approved data contract establishes staged production-target artifact, explicit short controlled cutover, compatibility checks and shared/exclusive publication locks; exact traffic controls and per-release activation/recovery plan require review. A browser compatibility guard alone cannot hide static HTML. Verify real deployment (not CI alone), correct project/manifest/eligible bank, representative routes, assessment/practice/progress and no unintended draft/user-data exposure. Main release and hosted writes require separate explicit authorization. Sync main back to dev under existing workflow.

Rollback: compatible FE redeploy only if DB/contracts match; otherwise targeted content correction, registry reconciliation, explicit archive or reviewed forward corrective migration. Do not overwrite live user data with an old whole DB snapshot as routine rollback. Preserve historical quiz results, artifacts and durable counters. For actual incidents requiring recovery or data-loss decisions obtain explicit review.


If a write returns unknown outcome, inspect actual target, ledger/registry/bank and prior receipt before any fresh reviewed plan. Do not replay old SQL or downgrade versions. Keep writer/traffic restrictions if partially applied or ambiguous; no automatic alias rollback against incompatible DB. Verify real matching deployment and API, representative Guest/Account progress, Quiz/Practice and no unintended writes before restoring access. Escalate unresolved scope, privilege or recovery to PO. No direct DB repair or destructive restore without explicit reviewed authorization.
