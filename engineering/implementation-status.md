# TesterLab — Implementation Status

This file on origin/dev is the authoritative execution queue. It is not a substitute for approved specifications. Read AGENTS.md and engineering/prompts/mit-scheduled-execution.md before taking work.

## Status vocabulary

| Status | Execution rule |
| --- | --- |
| DRAFT | Discussion only; no implementation. |
| APPROVED | Eligible only for the explicitly approved revision, with integrated dependencies and no existing active claim. |
| IN_PROGRESS | Resume the recorded branch/checkpoint; never start again from scratch. |
| BLOCKED | Wait for a documented resolution/PO decision; do not repeat the same failed action or question. |
| IN_REVIEW | Inspect the existing PR, review and CI; fix scoped feedback on the same branch; do not open a duplicate PR. |
| INTEGRATED | Merged into dev or already present in its verified baseline. Do not reimplement. |
| RELEASED | Included in a verified production release. Do not reimplement. |

Approval belongs to the PO; ChatGPT records approved scope/revision. Mít can change execution status and evidence, not approve its own work. Explicit approval and spec revision are required even if a task name appears in architecture or roadmap. If a task is already integrated/released, register a new follow-up task ID rather than resetting the old task.

## Queue

| ID | Status | Spec / revision | Depends on | Evidence / next action |
| --- | --- | --- | --- | --- |
| WEB-01 | RELEASED | sources/web-01-implementation-spec.md v1.0 | — | PR #1 merged main 2026-12-11; inherited by WEB-02 release. No further implementation. |
| WEB-02 | RELEASED | sources/web-02-implementation-spec.md v1.0 including amendments 14–15 | WEB-01 | PR #2 merged main 2026-12-11; main 935e9043fb019fd15f1a71603e64ad1abecf4549; CI 48786947733; Vercel success. Includes WEB-02.12 and WEB-02.13. |
| WEB-02.11 | INTEGRATED | engineering/development-workflow.md v1.0 (superseded by v1.1 policy) | WEB-02 | dev 2203fb4cd05df8d8bc89124152216e27a714281b; CI 48787485249; Vercel success. No repeat setup. |
| BE-01 | INTEGRATED | sources/specifications/be-01-auth-foundation.md v1.0; blob 08a34a303fb60e7081fb72283bc31a5b6f63273f | WEB-02.11 | PO approved 2026-12-11: Supabase foundation, normal email/password registration/login, no SMTP; auth first, user data later. PR #3 merged into dev at c962281 by the maintainer; Hosted DEV Live Auth verified via BE-02; Production acceptance unverified. |
| BE-02 | INTEGRATED | sources/specifications/be-02-user-data-foundation.md v1.2; blob 55d66f878d2349e215cf06fabbf249a5dcb9865d (5 immutable appendix refs in spec) | BE-01 | PO approved full detailed contracts 2026-12-11; HOLD lifted. Completed .1–.8. Architect passed and PO approved hosted DEV for candidate 8d20a0a subject to exact preflight. PO completed pinned CLI dry run and applied 11/11 to Hosted DEV only on 2026-12-12; Mít independently matched the ledger. Isolated Preview candidate 6967fa4 built; local UI and legacy fixture tests passed. Data API exposure verified; hosted SDK and isolated loopback browser with actual DEV passed, fixtures removed. Checkpoint e8e0c14. Exact protected Vercel-origin checks passed on final candidate c72482e. Handoff checkpoint b8173a5; Architect PASS WITH CONDITIONS and PO authorized PR preparation/opening into dev on 2026-12-12. [PR #5](https://github.com/dnk22/tester-roadmap/pull/5), final feature HEAD ee5c482, was merged by GitHub account `dnk22` into dev at 4248186. Merge recorded, not performed by Mít. Website CI and Preview passed; Database CI remains red and is an open QA gate. Do not rerun or repair migrations. .2–.9 authorized; live DEV acceptance, final review and explicit PO merge authority required. No PROD changes. |
| BE-02-CI | IN_REVIEW | sources/specifications/be-02-ci-database-correction.md v1.0; blob 9de74379a4ae90fc928df0c2f57526637c16d2e6 | BE-02 | PO approved 2026-12-12; [PR #6](https://github.com/dnk22/tester-roadmap/pull/6) into dev; candidate `ad8beb5`. Checks pending. CI-only correction; all 96 original pgTAP assertions and Advisors must pass on a disposable stack. No edits to applied migrations or hosted permissions. PR into dev; independent review and separate PO merge approval required. |
| BE-02.10 | APPROVED | sources/specifications/be-02.10-data-runtime-finalization.md v1.0; blob a3baf0a808dc01aec66f52df157d8dfe801e1df6 | BE-02, BE-02-CI | PO approved 2026-12-12: default BE-02 Data Core, remove disposable legacy browser migration and origin/branch gates, keep stable DEV URL, environment parity. Mít claims fix/be-02-data-runtime-finalization only after BE-02-CI INTEGRATED. No DB changes, no PROD or merge authority. |
| CONTENT-ARCH | DRAFT | Content Architecture — discussion pending | TBD for implementation; BE-02 contracts baseline | Content providers, stable IDs, Lesson/Question/Practice format, assessment publication and future CMS; no implementation yet. |
| WEB-03 | DRAFT | Pending approved Master Specification and milestone spec | TBD in Master Specification | No implementation. |
| WEB-04 | DRAFT | Pending approved Master Specification and milestone spec | TBD in Master Specification | No implementation. |
| WEB-05 | DRAFT | Pending approved Master Specification and milestone spec | TBD in Master Specification | No implementation. |
| WEB-06 | DRAFT | Pending approved Master Specification and milestone spec | TBD in Master Specification | No implementation. |

Future milestone names and dependency order are provisional until approved. No official curriculum tasks are authorized. WEB-02.12 and WEB-02.13 are part of the released WEB-02 baseline, not separate eligible tasks.

## Active execution records

### BE-01 — v1.0

- Approved spec: `sources/specifications/be-01-auth-foundation.md`, blob `08a34a303fb60e7081fb72283bc31a5b6f63273f`.
- Dependency: WEB-02.11 INTEGRATED at `2203fb4cd05df8d8bc89124152216e27a714281b`, ancestor of base dev; CI #48787485249 passed.
- Owner: Mít. Branch: `feat/be-01-auth-foundation`. Base dev before claim: `a891ac3185ec3809e9191f4e1364a81b2b870eed`.
- Status: INTEGRATED at `c96228106af08ffc8445b4f20d73f2ca8ccc884d`. Candidate `a0f9a0a1f37f26fd1691953af077717d11075c33`; static Astro auth, guest-isolation guards, scoped logout and setup guide implemented.
- Integration: [PR #3](https://github.com/dnk22/tester-roadmap/pull/3) merged into `dev` on 2026-12-11; candidate is an ancestor and `website/` and `supabase/` trees match. [Website CI #48803277314](https://github.com/dnk22/tester-roadmap/actions/runs/48803277314) passed on candidate. [Feature Preview redeploy](https://vercel.com/nguyn-khnh-duys-projects/tester-lab/BZjBpSodh9cacZDrFmgcfprWtE1M) Ready; this is not a live Auth pass.
- Evidence: frozen install, Astro check, format, content validation, 25/25 tests, 14-page static build, no-config desktop/mobile/no-JS smoke and SDK browser smoke with intercepted transport passed. See `engineering/be-01-implementation-report.md` on the feature branch.
- Live Auth evidence (verified later through BE-02): [Hosted DEV Auth/SDK](https://github.com/dnk22/tester-roadmap/blob/e8e0c147c658f2f175dde14c373709233beea875/engineering/be-02.9-live-dev-acceptance.md) passed disposable-account email/password signup, login, token refresh and logout. [Exact isolated Preview acceptance](https://github.com/dnk22/tester-roadmap/blob/b8173a5f547da20aad960293af5fb4977b7377b1/engineering/be-02.9-vercel-preview-acceptance.md) also passed browser signup, logout and re-login. This supersedes the earlier live-Auth blocker; the historical BE-01 standalone Preview smoke was not a live pass. BE-01 stays INTEGRATED. The stable DEV alias and Production are not accepted for the BE-02 cutover.
- Next: no BE-01 implementation remains. Production acceptance and any production release still require a separate decision.

### BE-02 — v1.2

- Owner: Mít. Branch: `feat/be-02-user-data`. Base dev before claim: `ce6bef6e3b52928d2061a5ab78806f66b73753ba`.
- Approved spec: `sources/specifications/be-02-user-data-foundation.md` v1.2, blob `55d66f878d2349e215cf06fabbf249a5dcb9865d`; PO approved complete physical contracts and released v1.1 hold 2026-12-11. Five immutable appendix blobs listed in spec. Preserve previous revision history.
- Dependency: BE-01 integrated at `c96228106af08ffc8445b4f20d73f2ca8ccc884d`, [PR #3](https://github.com/dnk22/tester-roadmap/pull/3), successful candidate CI [#48803277314](https://github.com/dnk22/tester-roadmap/actions/runs/48803277314); live Auth remains unverified and does not block the .1-only implementation.
- Status: INTEGRATED in dev at `4248186852de29fa9a3fb693bc9789a416eea774` via [PR #5](https://github.com/dnk22/tester-roadmap/pull/5), feature HEAD `ee5c482d6d3b25285c1f06629eaf316af2ddfe45`; GitHub records `dnk22` as merger on 2026-12-12. Verified exact website, Supabase, migration, CI and spec content. Architect: PASS WITH CONDITIONS. INTEGRATED records the repository state only, not Database CI clearance or permission for stable DEV activation or Production. Hosted DEV integration and exact isolated Preview acceptance passed; no migration work remains. BE-02.1 checkpoint `511ecd50d7e218aefb08fb5e395c6b94831fafcd` preserved. BE-02.2 checkpoint `851e94855634f9162594f58f1e902bc4a98b0a2a` preserved. BE-02.3 checkpoint `111bb65f45cdeca44f7b924df48c929caaa2912b` preserved. BE-02.4 checkpoint `0a0491e623a216c05b628d3bc55c2f88b29f0b02` preserved. BE-02.5 checkpoint `8147dbf658f243412021641ed277af4fc71c0708` preserved. BE-02.6 checkpoint `6ab7d1b01d6b75fbf18cc6b2fb550ed2426d4e1a` preserved. BE-02.7 admission checkpoint `eba4ae65f7738cc66816fc4bd7929034a3e2742d` preserved. BE-02.7 account sync checkpoint `af89218baa1db4d96436659026c9d779ab7f33dd` preserved. BE-02.8 history checkpoint `e9c9cead73ee77d89929a7f0e992ebfddd87a194` pushed to `feat/be-02-user-data`. No Production release.
- Evidence: frozen install, Astro check, format, content validation, 30/30 unit tests, static build (14 pages), Chromium Data Core fixture and desktop/mobile/320px/no-JS regression passed. [Checkpoint report](https://github.com/dnk22/tester-roadmap/blob/511ecd50d7e218aefb08fb5e395c6b94831fafcd/engineering/be-02.1-data-core-checkpoint.md).
- BE-02.2 evidence: [checkpoint report](https://github.com/dnk22/tester-roadmap/blob/851e94855634f9162594f58f1e902bc4a98b0a2a/engineering/be-02.2-database-checkpoint.md). Website validation 30/30 unit tests; Chromium real IndexedDB 15 stores and desktop/mobile/no-JS smoke. Three migrations and 33/33 pgTAP on local PostgreSQL 17.12 with disposable Auth fixture. Full Supabase/PostgREST, advisors and Database CI not yet verified; no hosted writes.
- BE-02.3 evidence: [checkpoint report](https://github.com/dnk22/tester-roadmap/blob/111bb65f45cdeca44f7b924df48c929caaa2912b/engineering/be-02.3-learning-checkpoint.md). 36/36 website tests, Chromium IndexedDB migration recovery and preview including mock SDK Auth, 42/42 local PostgreSQL pgTAP with Auth fixture, concurrent same-ID open wrote one receipt.
- BE-02.4 evidence: [checkpoint report](https://github.com/dnk22/tester-roadmap/blob/0a0491e623a216c05b628d3bc55c2f88b29f0b02/engineering/be-02.4-quiz-checkpoint.md). 38/38 website tests and Chromium Dexie/UI smoke, 51/51 local PostgreSQL pgTAP with disposable Auth fixture. Atomic quiz grading, correct-once concurrent counters, and retention/replay verified.
- BE-02.5 evidence: [checkpoint report](https://github.com/dnk22/tester-roadmap/blob/8147dbf658f243412021641ed277af4fc71c0708/engineering/be-02.5-practice-checkpoint.md). 43/43 website tests, Chromium IndexedDB / preview smoke, 58/58 pgTAP on PostgreSQL 17.12 with disposable Auth fixture. Practice grading, desired-state bookmarks, artifact ownership, paging and replay verified.
- BE-02.6 evidence: [checkpoint report](https://github.com/dnk22/tester-roadmap/blob/6ab7d1b01d6b75fbf18cc6b2fb550ed2426d4e1a/engineering/be-02.6-auth-transition-checkpoint.md). 48/48 website tests, Chromium cross-tab/Dexie transitions and mock SDK Auth, 71/71 local PostgreSQL pgTAP with disposable Auth fixture. One-shot import, terminal rollback/replay, cleanup and owner fences verified.
- BE-02.7 partial evidence: [admission checkpoint](https://github.com/dnk22/tester-roadmap/blob/eba4ae65f7738cc66816fc4bd7929034a3e2742d/engineering/be-02.7-queue-admission-checkpoint.md). 51/51 website tests and real IndexedDB smoke; immutable payloads, UID/generation scope, FIFO admission, 100 / 4 MiB bounds and readable `Retry-After` policy. No network worker, cache or SDK hook yet.
- BE-02.7 evidence: [account sync checkpoint](https://github.com/dnk22/tester-roadmap/blob/af89218baa1db4d96436659026c9d779ab7f33dd/engineering/be-02.7-account-sync-checkpoint.md). 53/53 website tests, Chromium Web Locks/Dexie/TanStack L1 and L2 tests, preview and mocked SDK Auth. 75/75 PostgreSQL pgTAP with disposable Auth fixture; owner-scoped read-only bootstrap. Live header exposure is unverified.
- BE-02.8 evidence: [history checkpoint](https://github.com/dnk22/tester-roadmap/blob/e9c9cead73ee77d89929a7f0e992ebfddd87a194/engineering/be-02.8-history-checkpoint.md). 57/57 website tests, Chromium IndexedDB and preview smoke, 80/80 pgTAP on local PostgreSQL with a disposable Auth fixture. UTC activity, cursor paging and Demo separation verified.
- BE-02.9 partial evidence: [integration checkpoint](https://github.com/dnk22/tester-roadmap/blob/53ef27745bbca5259400fcf479e620e6fad0f5f0/engineering/be-02.9-integration-checkpoint.md). 57/57 website tests, static preview and real IndexedDB/browser-host smoke passed. All ten migrations loaded on disposable PostgreSQL with actual Auth and PostgREST; signup/login/refresh/logout passed. Account bootstrap returned UNAUTHENTICATED: Auth RLS hides the verified user's row from the internal writer despite SELECT (id). Full pgTAP against actual Auth failed; CLI stack/advisors not verified. No policy or production changes.
- BE-02.9: Architect/PO approved the private Auth helper and the controlled correction to one unreleased migration. [Candidate 8d20a0a](https://github.com/dnk22/tester-roadmap/commit/8d20a0ad61fe908b157ba123c8de7d3bbf6665c2): clean replay 11/11, 96/96 pgTAP, real local Auth/PostgREST and Advisors, 57/57 site tests and Chromium. Two historical GRANT warnings are accepted only if hosted final privileges match local evidence. PO explicitly authorized Hosted DEV only, conditioned on a successful pinned CLI dry run of the exact candidate.
- Hosted DEV: [historical preflight checkpoint](https://github.com/dnk22/tester-roadmap/blob/9746323a0902334d46b8e3873de45ac1f2243754/engineering/be-02.9-hosted-dev-preflight.md) is superseded for execution: PO ran CLI 3.6.0 dry run and applied the exact 11 migrations on Mac, project `chqshdbntttxzrahlcma`. Mít independently verified the 11 ledger entries, all 13 RLS-enabled app tables, API/definer counts, helper grant and ADMIN-only owner membership. Initial Advisors: security 0, health 0, performance 11 unused-index INFO. Do not rerun or repair migration history.
- Hosted integration: [verified checkpoint](https://github.com/dnk22/tester-roadmap/blob/4795910f77861a83433fd8178620386106e45117/engineering/be-02.9-hosted-dev-integration.md). [Candidate 6967fa4](https://github.com/dnk22/tester-roadmap/commit/6967fa459b5fa99ddeb5b8d72ef15fb0c9fbf317) wires representative Demo routes/identity on the immutable [Vercel Preview](https://tester-grbl93ili-nguyn-khnh-duys-projects.vercel.app/learn/demo/) (Ready, protected by Vercel sign-in). Two Preview branches have the approved public DEV env. No cutover on the stable DEV alias. Frozen install, 59/59 unit tests, build 14 routes, desktop/mobile/320px/no-JS regressions and isolated Chromium Guest/legacy tests passed.
- Managed schema exposure resolved: [Live acceptance checkpoint e8e0c14](https://github.com/dnk22/tester-roadmap/blob/e8e0c147c658f2f175dde14c373709233beea875/engineering/be-02.9-live-dev-acceptance.md). Rechecked only `api`, ledger 11/11, security/health 0 and performance 11 INFO. Real Hosted DEV Auth/PostgREST: CRUD/read models, grading and replay, A/B isolation, anonymous/helper/mutation denial and deleted-user JWT passed. Candidate browser on isolated loopback with real DEV: Guest import, quiz/practice, notes, offline sync exactly once, logout/cross-tab and re-login passed. All disposable users cleaned.
- Exact Vercel-origin acceptance: [final checkpoint b8173a5](https://github.com/dnk22/tester-roadmap/blob/b8173a5f547da20aad960293af5fb4977b7377b1/engineering/be-02.9-vercel-preview-acceptance.md). [Final website candidate c72482e](https://github.com/dnk22/tester-roadmap/commit/c72482e1eb22ad7ed1a30df9b4a1ec994d5e183c), [immutable Preview](https://tester-ah1gqyjy3-nguyn-khnh-duys-projects.vercel.app/learn/demo/) READY. Protected browser signup/import, Learn and Review behavior, Practice, note, bookmark and Progress counts, logout and re-login passed. After correcting register copy on isolated Preview only, revalidated the same real import flow and 59/59 website tests, 14-route build, isolated and default browser smoke. Test identities removed. Final Hosted Advisors: security 0, health 0, performance 4 unused-index INFO.
- PR reconciliation: merged dev `8143dd65af06a242a8b7ab2e96c5f9dbca76f698` into the feature branch without conflicts. Website, Supabase, migrations, approved specs and CI match the reviewed content. [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/48937587347) passed on the exact PR HEAD. The [immutable PR Preview](https://tester-loe619omq-nguyn-khnh-duys-projects.vercel.app/learn/demo/) was Ready; Guest Learn and the corrected registration disclosure were verified in a browser, with no new signup.
- Database CI is not green. [PR Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/48937587446) failed starting its disposable Docker database because runner port `54322` was already in use; pgTAP did not run. [Post-merge dev Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/48937635944) started its disposable stack and applied all 11 migrations, but pgTAP stopped at 83 executed assertions: tests `001` line 254 and `009` line 53 could not `SET ROLE testerlab_writer`. The earlier 96/96 replay used an admin only for disposable test execution, not for migrations. The dev CI run did not reach Advisors. Neither run accessed a hosted database.
- Next: BE-02-CI v1.0 APPROVED as a separate CI-only follow-up to make the disposable pgTAP runner compatible with the intended role restrictions (do not widen deployed grants or edit applied migrations). BE-02.10 v1.0 is now separately APPROVED, eligible only after BE-02-CI INTEGRATED; CONTENT-ARCH stays DRAFT. No hosted migration reruns or PROD.

### BE-02-CI — v1.0

- Status: IN_REVIEW; PO authorized assignment to Mít on 2026-12-12. Claimed by Mít; base dev before claim: `a4923b839f3d4dc00eceeb365bfe9458bc92257c`.
- Approved spec: `sources/specifications/be-02-ci-database-correction.md`, blob `9de74379a4ae90fc928df0c2f57526637c16d2e6`, approval commit `fcc1948ed0d753d50abd7198b63f7fa909862bed`.
- Dependency: BE-02 INTEGRATED via PR #5. Owner: Mít; deterministic branch `fix/be-02-database-ci` from latest origin/dev. Confirmed PR #5 merged and no existing correction branch/PR. [PR #6](https://github.com/dnk22/tester-roadmap/pull/6) opened into dev; candidate `ad8beb553e51d3130e680a6a6cac2ca5ced569da`. Bash syntax, YAML and demo parity passed; exact eleven migration files and nine pgTAP files unchanged. GitHub Database CI, Website CI, and Vercel Preview pending; no local Docker.
- Scope: disposable Database CI runner, port isolation, test-only role setup, all 96 original pgTAP assertions and Advisors. Preserve all 11 applied migrations and hosted security invariants.
- Merge authorization: none; PR into dev, independent architecture review, green checks and explicit PO approval. BE-02.10 is separately APPROVED but must wait for this task to be INTEGRATED; CONTENT-ARCH remains DRAFT.

### BE-02.10 — v1.0

- Status: APPROVED; no active claim. PO approved simplified target-architecture scope on 2026-12-12, replacing the DRAFT Stable DEV Activation & Legacy Cutover proposal.
- Approved spec: `sources/specifications/be-02.10-data-runtime-finalization.md`, blob `a3baf0a808dc01aec66f52df157d8dfe801e1df6`, approval commit `edd0eafb4972f669396156dd697907e12bb94fdb`.
- Owner: Mít; deterministic branch `fix/be-02-data-runtime-finalization`. Dependencies: BE-02 INTEGRATED and BE-02-CI INTEGRATED. Do not overlap the active CI task.
- Scope: default new Data Core across environments; remove obsolete localStorage learning path/migration and activation gate; retain current database, account contracts, preferences, and security. No extra domain, activation ENV or dependencies. Stable DEV acceptance after authorized merge.
- Merge authorization: none; scoped PR into dev, green checks, independent review and explicit PO approval. No PROD/main release. CONTENT-ARCH remains DRAFT.

## Approval template (architect/PO only)

- ID: unique stable task ID
- Status: APPROVED
- Spec: repository-relative path, explicit revision, approved source blob/commit SHA
- Approval evidence: PO decision reference/date
- Dependencies: task IDs (each INTEGRATED or RELEASED before execution)
- Scope / acceptance: reference to approved spec sections
- Required review: self-review or architect/PO gate
- Merge authorization: explicit standing or task-specific authority, otherwise request approval

Changing a spec without recording an approved revision does not authorize execution. A new revision during active work requires impact review and reconciliation; never reset completed substeps or discard work automatically. An integrated/released task cannot be re-opened merely by changing its spec. Create a separately approved follow-up ID.

## Baseline evidence

- [WEB-01 PR #1](https://github.com/dnk22/tester-roadmap/pull/1)
- [WEB-02 PR #2](https://github.com/dnk22/tester-roadmap/pull/2)
- [Production CI](https://github.com/dnk22/tester-roadmap/actions/runs/48786947733)
- [Production deployment](https://vercel.com/nguyn-khnh-duys-projects/tester-lab/5oBFBG9Hpq6AC4qxXxjJKjNGS48r)
- [DEV setup CI](https://github.com/dnk22/tester-roadmap/actions/runs/48787485249)
- [DEV setup deployment](https://vercel.com/nguyn-khnh-duys-projects/tester-lab/A6zFKxVXo8JQZ6rUqSQpBoQBPadn)

A later main-only PDF export is documentation maintenance, not a new task.
