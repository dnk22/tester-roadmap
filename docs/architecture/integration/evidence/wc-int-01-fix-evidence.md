# WC-INT-01-FIX v1.0 — corrective evidence and handoff

Scope: the seven packages in the immutable approved specification (approval commit `85c69b06b0ca968254cdfdbdf5f520f1a453c06b`, blob `e245b34e67f7b53ce42f1de6c472d31bcab28b02`). Source baseline `9d45a112b4e4304dda127f66ba49d2cc3d048e07`; continue on [draft PR #23](https://github.com/dnk22/tester-roadmap/pull/23). The parent remains BLOCKED for cutover. None of the checks below change Hosted DEV, merge the PR, or authorize Stage E.

## FIX-01 — IndexedDB startup (F09)

- The pinned Dexie 4.4.7 native IndexedDB `blocked` event now shows a recovery notice during the pending open. It uses the same request; closing the old tab lets the original open complete with no reload. No timer, duplicate connection, different database name or deletion.
- An intentional `TargetUpgradeBlocked` rejection is distinct from other startup failures. The bilingual UI contains no row details, payloads or identifiers. An incompatible v1 database remains unmodified, the article stays readable, and the notice explains the next step rather than suggesting reload alone. No destructive disposition has been approved.
- Actual Chromium 160.0.8195.19: four built-site cases in `node tests/fixtures/wc-int-01/smoke-storage-startup.mjs`. An EN incompatible v1 draft/bookmark and its owner metadata survive exactly; closing a real old native connection in a separate VI tab resumes v2 with the same compatible bookmark and an updated generation; denied browser storage exposes only the generic safe category; fresh first open records the lesson without a notice. The first run also caught that the lesson action's flex display overrode its `hidden` attribute; the final run verifies the action and inactive notices are actually hidden.
- `pnpm exec astro build --config tests/fixtures/data-core-v2/astro.config.mjs`, matching local production preview and `node tests/fixtures/data-core-v2/smoke.mjs`: 32/32 real IndexedDB/Web Locks/owner-fence regression cases pass, including compatible upgrade, preserved incompatible records and stale generation rejection. Frozen pnpm 11.29.1 install, type check and 219 website tests pass. All evidence here is local source/package evidence; FIX-07 must rerun applicable gates against the final candidate.

Next: FIX-02, Lesson Open admission, visible retry and confirmation (F26). Preserve immutable migrations and exact previous acceptance evidence.

## FIX-02 — Lesson Open admission and confirmation (F26)

- Reproduced on the unmodified Lesson Open implementation at `b43bf48` (before this correction): one rejected native IndexedDB write leaves the Guest at NOT_STARTED; focus and online do not retry, and no recovery control exists.
- An attempt retains one ID for this page and persisted owner generation. Guest confirmation requires its atomic write/receipt; Account confirms only from the exact validated queue acknowledgement, not another lesson's status. A full queue is not admission; a durably admitted item is pending. If a peer removes the row but the exact acknowledgement cannot be observed, an owner-fenced exact-ID read gives neutral unverified feedback with explicit same-ID retry. Discard is local, not proof of what the server already committed. A same-generation owner re-resolution preserves the operation; a changed generation cannot update the prior owner's UI.
- Chromium 160.0.8195.19: `node tests/fixtures/wc-int-01/smoke-lesson-open.mjs` passed native Guest storage failure and same-ID recovery, same-generation owner re-resolution without an extra operation, full real IndexedDB Account FIFO with mocked Auth/Data API transport and held exact reply, and two-tab settlement with suppressed BroadcastChannel in the admitting tab and no duplicate send. The Account transport fixture is not real hosted or disposable GoTrue/PostgREST acceptance.
- Two independent source reviews caught ownership bootstrap and Auth guidance gaps in FIX-01, and a lost peer acknowledgement/discard ambiguity in FIX-02. Re-ran startup after correcting them: five browser cases pass, including incompatible EN login (no provider write or misleading reload instruction) and a failed initial owner metadata write with the new database preserved. Four focused tracker cases also verify asynchronous admission, queue status, peer/discard, missing-row and owner fencing. Mandatory final CI and actual normal DEV smoke remain required.

Next: FIX-03, an offline-planned, administrator-only managed publication handoff; the existing publication CLI remains loopback-only.

## FIX-03 — managed publication handoff (F23.2)

- [Operator handoff](wc-int-01-managed-initialization.md) describes the exact DEV target, role, direct TLS/CA, operator and isolated credential handling, normal clean source provenance, read-only snapshot/dry run, exact reviewed fingerprint, expected-state atomic application, verification and stop conditions. The approved hosted window is required before any hosted mutation; preparation did not run one.
- The new helper produces review artifacts and separately gated SQL files offline; it never runs psql or accepts authored records. The original loopback publisher, all 21 migrations and database permissions are unchanged.
- Three focused unit tests passed; zero Astro diagnostics and shell/Node syntax checks. A real disposable CI rehearsal is added to the existing browser lane (wrong target, read-only checks, exact empty initialization, stale expected-state rejection); awaiting actual CI results. This cannot establish Hosted DEV direct operator or maintenance permissions.

Next: FIX-04 read-only hosted verification and disposable maintenance rehearsal; live toggles and all writers still require exact authorized proof.

## FIX-04 — maintenance and migration preflight (F23.1)

- [DEV cutover runbook](wc-int-01-dev-cutover.md) records actual read-only managed evidence: 11 exact applied migrations, 13 app tables, six hash-matching Demo definitions, zero Auth users/sessions or checked user rows, ordinary managed role and known grant options. Advisors: 0 Security/Health, four Performance INFO unused indexes. Management connector read access confirmed, but no hosted maintenance toggle or writer probe was executed. Direct TLS/operator and effective provider-mode proof remain gates.
- The existing disposable browser CI lane now rehearses the same order: only PostgreSQL reachable, exact baseline 11, pinned ten-file dry run with unchanged ledger, local application and 21/21, 22 tables and security checks, then real Auth/PostgREST startup. Release steps, compatibility stop conditions, in-flight writers and safe restoration/fix-forward boundaries are documented. Syntax/diff checks pass; real run remains CI evidence pending.

Next: FIX-05 read-only Vercel capacity and exact-candidate plan; no diagnostic deployment or project changes.

## FIX-05 — Vercel preflight (F25)

- [Read-only deployment evidence](wc-int-01-dev-cutover.md#fix-05-deployment-readiness) distinguishes the actual stable DEV metadata-only build, scoped and verified DEV backend configuration, deployment records, and unverified quota/operator/staging authority. No manual deploy, settings change, feature preview, alias change or Production action.
- The exact-candidate DEV plan preserves existing branch protections and the no-feature-preview policy; unsupported/untested paths are not assumed. Final real hosted readiness is an unresolved cutover blocker, not a reason to skip independent local checks.

Next: FIX-06 mandatory journey map, missing real browser lifecycle evidence, and FIX-07 exact final CI.

## FIX-06 — full local journey gaps

- [Database CI on 424bd18](https://github.com/dnk22/tester-roadmap/actions/runs/49102239405) proved 0/11/12 SQL lanes and the [disposable browser rehearsal](https://github.com/dnk22/tester-roadmap/actions/runs/49102239405/job/151042870508): pinned exact ten-file dry run with intact 11-entry ledger, 21 migrations/22 app tables after local migration, no reachable REST/GraphQL/Auth while operator SQL remains available, read-only publication planning and wrong-connection/stale fallback refusal, exact normal empty initialization, then real Auth/PostgREST. This is scoped prior evidence until exact corrected final CI runs again.
- The old fixture only opened the Guest Chapter Quiz. The expanded native journey now checks actual scoped Custom submission has no completion effect, Chapter submission of both lesson scopes, persisted versioned pass, one incomplete/failed lesson blocks completion, exact production Guest module projection from real IndexedDB rows, current/previous pass version, displayed lesson count, and the Authoritative Account equivalent via a second real Auth session.
- The fixture also runs the explicit registration import boundaries with real Auth, browser storage and PostgREST: compact historical presentation with original confirmed progress retained; cancellation preserves Guest data and creates no account; explicit oversize no-import with no transfer or silent cleanup on cancel. Full test results are pending exact candidate CI.

Next: final gates and handoff for independent review, not cutover.

## FIX-07 — exact final gates

[Mandatory journey index and commands](wc-int-01-acceptance-index.md). The existing real disposable browser lane now runs the corrective Chromium cases and 32 actual IndexedDB/Web Locks boundary cases alongside the real local Auth/PostgREST journeys. The ordinary Website CI keeps normal artifact and no-JS/responsive smoke checks. Unchanged migrations, pinned dependencies and loopback-only publication are checked against baseline. Match final Website/Database runs to the feature head and actual merge-test trees before review handoff. An earlier green result does not cover the expanded journeys or final gate. Read-only operational blockers remain in the DEV cutover runbook.
