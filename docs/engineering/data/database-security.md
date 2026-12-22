# Database Security

<!-- docs-graph -->
```json
{
  "id": "DATA-DATABASE-SECURITY",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Use private platform storage and explicit api views/RPC grants. Verify UID from request, owner RLS, security-invoker reads and least-privilege functions with safe search path and explicit grants. Validate all payloads, reject cross-owner access, confidential pre-submit answer keys, invalid scope/versions/limits and caller-supplied scores or completion. Transactions preserve immutable assignment/attempt identity and idempotent receipt; bound retries, validate payload identity, serialize conflicting operations where required. Registration import one shot, no existing-account merge. Preserve retained history and aggregates/artifacts; no blanket deletes or arbitrary server SQL. Use [Data architecture](data-architecture.md) for detailed security limits and transaction/identity contracts and [migrations](../../../supabase/migrations/) for exact RLS, grants, constraints and current RPC validation. Database CI tests Guest/A/B isolation, grants, invalid inputs, concurrency, idempotency, persistence and regression against disposable DB; no hosted writes in CI.

Historical baseline (for audit only): [original contract](https://github.com/dnk22/tester-roadmap/blob/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs/data/contracts/database-security.md).
