# Indexeddb Schema

<!-- docs-graph -->
```json
{
  "id": "DATA-INDEXEDDB-SCHEMA",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Guest IndexedDB is authoritative; Account cache/drafts/queued operations UID-scoped. Use the actual [Dexie schema and records](../../../website/src/features/data-core/local/) and [Data architecture](data-architecture.md) for v2 store contracts, draft compatibility, retention, identity transition, queue and import. No legacy guest localStorage writer or migration/dual-write. Preserve preferences and SDK sessions. Reset workspace clears compatible draft only, not saved history/progress/artifacts. Validate and bound stored payloads; no credentials in data.

Historical baseline (for audit only): [original contract](https://github.com/dnk22/tester-roadmap/blob/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs/data/contracts/indexeddb-schema.md).
