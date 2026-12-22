# Database Schema

<!-- docs-graph -->
```json
{
  "id": "DATA-DATABASE-SCHEMA",
  "kind": "standard"
}
```
<!-- /docs-graph -->

The complete versioned [SQL migrations](../../../supabase/migrations/) define physical tables, fields, checks, defaults, indexes and RPCs. Apply in order; never edit an applied migration. Use stable content IDs, UUID operation/owner/attempt IDs, named constraints, bounded JSONB, UTC timestamps, server-owned updates; preserve account data and monotonic progress. Current relational registry, assignments, question versions, module passes and retained learning tables are in [Data architecture](data-architecture.md). Do not reconstruct schema from historical milestone tables or duplicate it in Markdown. Forward migrations require approved scope and current Database CI.

Historical baseline (for audit only): [original contract](https://github.com/dnk22/tester-roadmap/blob/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs/data/contracts/database-schema.md).
