# WC-INT-01 database validation map

WEB-06.4 source preparation only. No hosted migration, production action, or cutover authorization.

## Replay and retained baseline

The CLI is pinned to 3.6.0. Each database lane starts an unlinked, disposable local stack. The ordinary nonsuperuser migration login applies the migrations. The fixture administrator only provides test sessions, not the migration permissions. Preserve the SHA-256 checksums of the first 11 and integrated additive migrations 12–13.

- Clean lane: apply all 21 from a blank stack.
- 11-prefix lane: apply exactly 11; execute historical 001–009 at Git `31df9a6c8b73b0f0d1f98b2bd91dae37cdcf5494` (96 assertions); validate the full ordered dry-run suffix and unchanged ledger before applying it.
- 12-prefix lane: apply exactly 12; execute historical 010 at `1a20d67347a97971809fc022da9353c8ea27d883` (35 assertions); dry-run the complete suffix at ledger 12. Apply #13 to run its original 011 at `954ff9708c5ed01df7bb3b9362fb8af6addcda3c` (73 assertions), then apply the remaining validated suffix.
- Every lane asserts the exact 21-entry final ledger and no-op dry run, runs the target suites with pre/post ACL/RLS invariants, real two-session publication tests, and Database Advisors. CI retains and requires target test files 005 and 012–027. Structured dry-run evidence checks exact filenames in order, no seeds/roles, and a local target.

## Behavior coverage on the final contract

| Retained baseline | Final target proof |
| --- | --- |
| 001 physical schema, security/owners, counters | 013 and 023 exact 22-table/10-view/21-RPC inventory, new versions/receipt stage, owner/cascade and write denial; unchanged security fingerprint and 026 access matrix. The six immutable demo definitions are not seeded into the final registry. |
| 002 lesson open | 020/027 registry freshness, stable operation ID/timestamps, conflicting payload denial, A/B isolation and never downgrading completion on later open. |
| 003 Quiz mutation, grading and history | 012–016 and 027 exact-set and assigned snapshots, role boundaries, rollback, owner replay, exact half and odd threshold, pruning plus answer cascade, durable pass and independent lifetime counts. Removed PHASE/LEVEL and public browser-side demo grading are not target behavior. |
| 004 Practice, bookmarks, artifacts | 017/020/027 validated bounded content, computed results and retention, independent artifacts, owner detail/delete, idempotent bookmark timestamps and stale receipt cannot resurrect a bookmark or remove a recreated artifact. |
| 005 signup eligibility | The same suite runs on the historical and final contracts. No broadening of grant, UID or metadata acceptance. |
| 006 atomic import | 005/021 one-shot/expiry/proof, stale-state hold, bounded UTF-8 snapshot, roles, rollback and exact replay; copied module passes, artifacts, bookmarks, Practice and UTC activity; compact missing feedback is explicit and never reconstructed. |
| 007 owner bootstrap | 019/024 exact compatible state, true empty owner results, scoped data and no cross-account reads. |
| 008 history/analytics | 016/017/019/027 stable retained and redacted data under owner checks, cap, UTC lifetime summaries and bounded recent activity. No demo totals or artificial legacy taxonomy. |
| 009 private Auth existence helper | 024 repeats fixed path, direct Auth table/helper denials, stale/deleted-UID and A/B defenses with active RPC names and exact current arguments. |
| 010 additive registry invariants | 026 retains the original domain, module, policy, lock and referential gates at the target. New internal read/publisher authority is explicitly bounded. |
| 011 public bank | 025 keeps all 73 vectors, including bilingual projection, pagination and hidden ancestry; target expected-state arguments and exclusive explicit role grants. |
| F16 concurrent publication | Two real backends verify the lock modes and independent UID namespace, competing actual publication apply and stale reads/Guest grade/Account create/Practice/import/summary/bootstrap after lock release, with no mutation/eligibility side effects. Fixed history/receipt behavior remains separately checked in 016/017/020/021/027. |

## Scoped implementation evidence

A managed-style PostgreSQL 17 bootstrap (local synthetic provider) replayed the clean/11/12 lanes as the ordinary migration role. Each final lane passed 377 target pgTAP assertions and 14 real lock scenarios; the prefix lanes also passed the exact historical suites above. Purpose-built M4 negative replays leave the entire prior 20-entry ledger and six seed rows intact when a changed seed, a procedural dependency (including SQL identifier case folding), or lock contention is present. No SQL applies to Hosted DEV here. Database Advisors and official Docker-runner results are separate evidence, not implied by the synthetic bootstrap; the genuine local Supabase Auth/REST/browser journey and normal Hosted DEV smoke remain distinct gates.
