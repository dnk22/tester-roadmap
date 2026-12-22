# Database Erd

<!-- docs-graph -->
```json
{
  "id": "DATA-DATABASE-ERD",
  "kind": "standard"
}
```
<!-- /docs-graph -->

The relational content registry models domain → module → lesson; questions reference lessons, assessment definitions have explicit scope, practices link primary module and related lessons. Account learning records, attempts, artifacts and durable passes are owner-scoped; assignment snapshots preserve question/option versions and results independently from current bank. The [SQL migrations](../../../supabase/migrations/) define exact FK/index/constraints and current [Data architecture](data-architecture.md) details registry relations. No duplicated generic editable curriculum.

Historical baseline (for audit only): [original contract](https://github.com/dnk22/tester-roadmap/blob/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs/data/contracts/database-erd.md).
