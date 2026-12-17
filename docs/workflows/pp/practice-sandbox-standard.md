# Practice Sandbox Standard — SB-01–10

<!-- docs-graph -->
```json
{
  "id": "PP-SANDBOX",
  "kind": "standard"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-17 ICT — PP v1.0 standing standard for separately admitted Practice work. Read [PP index](README.md) and the actual approved scope. No new task, dependency, schema, engine, hosted mutation or release authority.

## Standing rules

| ID | Rule |
| --- | --- |
| SB-01 | Client-first: run exercise environment in browser by default; same learning behavior for Guest/Account. |
| SB-02 | Never execute learner queries/code against TesterLab Supabase, its database or user-data services. |
| SB-03 | Synthetic non-sensitive data only for sandbox; no real credentials or production targets. |
| SB-04 | Isolate state across exercises, owners/identities, concurrent instances and incompatible definition/engine versions as applicable. |
| SB-05 | Reset current workspace/draft to initial state only; preserve history, progress, saved artifacts and other workspaces. |
| SB-06 | Persist sandbox state only when concrete task requires it; seed reconstruction/in-memory preferred when sufficient. |
| SB-07 | Lazy load heavy engine for the needed exercise; avoid global bundle/runtime overhead. |
| SB-08 | Bound resource use and provide cancel/timeout/recovery as appropriate; evaluate Worker isolation for expensive workloads. |
| SB-09 | No library/engine/component before an actual approved use case; evaluate alternatives and get dependency approval. |
| SB-10 | Any real backend sandbox needs separately approved architecture/security/scope; none authorized by PP v1.0. |

## Execution vs persistence

FE owns exercise runtime, local data initialization, interactions and learning feedback. Guest progress and drafts use existing IndexedDB/user-data contracts; Account drafts remain local, confirmed progress/history/artifacts use existing Supabase services as applicable. No API per exercise interaction or cross-device sandbox sync by default. Account formal AUTOMATIC verification remains server-side under [Evaluation](practice-evaluation-standard.md); never run learner arbitrary SQL/code/HTTP on server to verify. No new BE service, RPC, schema, store or permissions now.

Separate sandbox namespace/lifecycle from user-data IndexedDB; scope by actual identity, practice/compatible version and workspace needs. Respect logout/cleanup, quota, incompatible draft and identity fencing rules; no cross-owner exposure, stale writes or destructive global reset. Handle unavailable storage honestly; do not promise durability on failed writes. Browser sandbox is not a security boundary against the learner; isolate untrusted execution from app-origin credentials/data, deny arbitrary network/host access and unsafe dynamic code. Use explicit synthetic environments; no arbitrary production endpoints.

## SQL practice

IndexedDB is persistence, not SQL execution. Use actual browser-local SQL engine (e.g. WebAssembly) initialized from versioned trusted schema/seed; not string matching as a substitute for running SQL. For read-only SELECT tasks, reconstruct from seed and persist query draft only if useful. For mutation, transaction or schema tasks, preserve compatible local state only if justified; reset reconstructs initial DB. Validate result/state using task semantics; allow equivalent valid SQL, inspect side effects where needed. No link to Supabase for learner queries. Limit data/query/output/time/memory, recover from cancellation or failure; consider Worker with termination/reinit where appropriate. Confirm dialect, bundle size, startup, RAM, mobile/browser support, persistence/cleanup, license and actual tests when first SQL task admitted. PGlite (PostgreSQL) and sql.js (SQLite) are candidates only, not approved dependencies or mandated implementation. A local engine's dialect/limitations must be explicit.

## Other exercises

Mock API: browser-local deterministic route/response/state model, simulate relevant status/auth/validation/pagination/CRUD/latency without real credentials or arbitrary outbound requests; label that DNS/TLS/network/server behavior is not equivalent to real infrastructure. Web sandbox: isolated synthetic UI/state with intentional defects only inside exercise; avoid access to parent app data and real endpoints. JSON/BVA/state transitions/editor: prefer local pure logic and minimal data. Reuse actual approved components and feature variants, no universal runtime or speculative BE sandbox.

## Required review

At PP-05 identify runtime/seed/isolation, persistence necessity, threat/resource bounds, failure/recovery, limitations and component/dependency approval needs. At PP-08 verify applicable actual isolation, reset, version/owner separation, no production data or network execution, responsive resource behavior and storage failure. No new engine now; incremental refinement as real exercises expose requirements.
