# Api Contract

<!-- docs-graph -->
```json
{
  "id": "DATA-API-CONTRACT",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Use typed Supabase SDK clients with api schema; verified UID from request, never caller-supplied owner. SQL snake_case, TS camelCase DTOs. Validate runtime inputs, map UTC timestamps, bounded keyset pagination, explicit errors and idempotent retries. Read operations do not mutate data. Published Quiz summary/provider/assignment/grade RPCs use DB eligibility and actual requested assessment only; no global manifest expectation args. Account submit/restore retain fixed snapshot contract. Exact signatures and grants are defined in [migrations](../../../supabase/migrations/) and [runtime data core](../../../website/src/features/data-core/). Detailed current transport/authorization and read models are in [Data architecture](data-architecture.md).

Historical baseline (for audit only): [original contract](https://github.com/dnk22/tester-roadmap/blob/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs/data/contracts/api-contract.md).
