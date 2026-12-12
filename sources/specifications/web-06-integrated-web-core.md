# WEB-06 — Integrated Web Core v1.1

Date: 2026-12-13 ICT. PO approves ENG-04 INT-08 WC01–WC26, 28-checkpoint roadmap (23 existing + five WEB-06). Design complete; WEB-06.1–.5 remain DRAFT, not executable. Only Stage A WEB-05.1–.4 approved under WEB-05 v1.1. No official content, hosted migrations, DEV cutover, PROD settings change or release authority. ENG-04 v1.1 is binding target architecture; existing integrated evidence/revisions immutable.

## Scope and sequence

Web Core First: accept three engines and integrated platform using isolated technical curriculum before separately approved Newbie/N01 authoring. Reuse BE-02 and integrated WEB-03.1/.3/.4/.5, WEB-04.1/.4. No reopening completed checkpoints. No new service, duplicate runtime, progress engine or speculative framework.

| Stage | Sequence |
|---|---|
| A | WEB-05.1 -> .2 -> .3 -> .4 (independently scoped PRs, APPROVED) |
| B | WEB-06.1 -> .2 (DRAFT, shared foundation preparation) |
| C | WEB-04.2 -> .3 -> .5 -> WEB-05.5 -> WEB-06.3 (DRAFT, engine data preparation) |
| D | WEB-03.2 -> WEB-04.6 -> WEB-05.6 -> WEB-04.7 -> WEB-05.7 -> WEB-03.6 -> WEB-06.4 (DRAFT, coordinated cutover) |
| E | WEB-03.7 -> WEB-04.8 -> WEB-05.8 -> WEB-06.5 (DRAFT, acceptance) |

Dependencies below express proposed execution order. Preparation dependencies may be satisfied by reviewed/tested commits in an explicitly approved atomic integration branch, NOT by calling unmerged tasks INTEGRATED or letting the existing scheduler infer eligibility. Before admission of B–D audit consumers/migrations and approve exact branch grouping, test gates, dependency/evidence handling and recovery. Default protocol remains integrated/released dependencies and independent PR; if a breaking group cannot safely merge independently, approve group-specific procedure separately, keep one active claim/group, review each constituent commit, merge only complete candidate. Do not create parallel active production runtime or expose target schema alongside legacy just for preparation. No automatic group execution from this design.

## Checkpoints and ownership

| ID | Scope | Dependencies (design) |
|---|---|---|
| WEB-06.1 | Shared Content & Database Foundation: manifest generator/validator, relational domains/modules/lessons, assessment/practice registry and junction, state including bank revision, shared SQL constraints/versions and publication lock primitives | Stage A complete; WEB-03.1, BE-02.10 |
| WEB-06.2 | Shared Data Core v2: target scope/purpose/DTOs, Dexie v2 15-store schema, owner/generation cleanup, cache/pending contracts, Guest import v2/compact consent and snapshot exception, shared progress DTO/rule helpers; local preparation | .1 prepared; BE-02.10 |
| WEB-06.3 | Progress & Publication Integration: shared aggregate/read/bootstraps, resume and invalidation, authorized manifest/bank dry-run/apply/coverage, consistency guard and bank revision, concurrency tests | .1/.2 and WEB-04.2/.3/.5, WEB-05.5 prepared |
| WEB-06.4 | Coordinated Runtime Cutover: consumer audit, replace active loaders/contracts, remove obsolete taxonomy/demo paths, activate reviewed migration and DEV data, verify exact integrated candidate | .1–.3 and WEB-03.2/.6, WEB-04.6/.7, WEB-05.6/.7 prepared |
| WEB-06.5 | Integrated Web Core Acceptance: critical journeys, CA-08 gates, exact DEV evidence and PO acceptance | .4 and WEB-03.7, WEB-04.8, WEB-05.8 INTEGRATED |

Ownership: .1 owns shared registry/lock primitives, not duplicate Question Bank or assignment business RPCs. WEB-04.2 owns bank schema/public presentation provider; .3 owns quiz assignment/grade/submit transactional SQL, receipt stage, module pass and quiz-owned history/version changes. WEB-05.5 owns practice submission/validator/engine version and artifacts. .2 owns shared DTO/storage/import/cache/identity infrastructure; engine adapters in .5 of respective engines. .3 owns combined read models and publication orchestration, reuses existing engine operations. Exact migration file decomposition, dependencies (e.g. compact import SQL referencing bank/attempt columns and practice grader) must be ordered at bounded preparation review, no circular build/apply dependency or duplicate SQL object ownership. Preparation can land independently only if existing active dev still builds and functions against existing hosted DEV; otherwise hold atomic group. No breaking hosted apply during preparation. .4 is sole coordinated activation owner; explicit authorization for hosted migrations/fixture data/cleanup and cutover plan required, not implied by task approval. Preserve Auth/preferences/real data, only authorized targeted disposable demo cleanup, immutable applied SQL migrations.

## Integration dependency graph

Stage A sequential .1–.4. B .1 -> .2. C WEB-04.2 uses shared registry foundation; .3 uses .1 quiz core + .2; .5 uses .2/.3 and shared Data Core v2; WEB-05.5 uses .4 and shared foundation/data core, follows quiz persistence preparation; WEB-06.3 after both engine persistence preparations. D WEB-03.2 prepares canonical route/overview shells and real integration slots with Stage C shared contracts, not full acceptance. WEB-04.6/WEB-05.6 prepare catalogs against those routes and their own persistence dependencies; WEB-04.7/WEB-05.7 prepare real integrations against route/slot contracts and their catalog; WEB-03.6 locale/search integration after route and quiz/practice integration preparation. WEB-06.4 activates the complete candidate. E standalone acceptance after .4, then .5. No dependency on full Learning acceptance before quiz/practice integration. Explicit exact scope and immutable revision required before each later admission.

## Fixture curriculum

One technical domain, two modules, four lessons; 40 synthetic questions (10 per lesson illustrative target), 4 Knowledge Checks, 2 Chapter Quizzes, Step Flow and Range Simulator; three reusable actual Practice features from WEB-05 (System Observation, Boundary Value Simulator, Registration Sandbox + Bug Report). Include Markdown/MDX, VI/EN and fallback, version change, draft/archive/invalid relation and >200-question edge variants via isolated tests. No canonical N01/F04/F05 IDs or official authoring. Technical fixture definitions/data isolated from official navigation/search/counts/PROD artifact; explicit test content selection and disposable/authorized DEV test context, not branch/host-specific business rules. Verify no fixture leak via public routes, bank or metrics. Do not expose fixture content on production by relying on noindex. Actual DEV acceptance requires usable representative test journey, not fake UI or CI-only claim.

## Integrated acceptance

Reuse CA-08 five quality gates, risk-based regression, existing frozen install/check/format:check/validate:content/test/build, database migration replay/pgTAP/RLS, browser/DEV evidence. Test:
- Guest Learning end-to-end, open/quiz online grade/local atomic commit, chapter pass/current module completion, reload/resume. Account equivalent with authoritative server data and second-session/device reads.
- Three quiz purposes/five custom modes, exact full set, single/multi, odd threshold, module coverage, fixed Account assignment vs stale Guest version, expiry/retry/receipt, no pre-submit answer key, no Guest offline grading, no anon user writes, old version applicability, history retention, bookmark and locale.
- Practice both layouts and three methods, independent assessment/completion, reset/draft restore, artifact save/delete and history, server/Guest parity with feature vectors.
- Progress rates/coverage/current accuracy, version/archival changes, no duplicated practice links, no zero-denominator 100%, no optimistic confirmed completion, grouped reads and targeted invalidation.
- Auth/identity: Guest registration import full/compact consent/oversize/failure, existing account login, logout, owner fencing and cross-tab, late response, pending immutable retry, atomic rollback, no forged score/completion or direct writes, A/B ownership isolation and safe errors.
- Publication: deterministic manifest, read-only dry run, expected revision conflict, transaction/coverage/ancestry/revision, concurrent grading/assignment, stale compatibility, old valid snapshot/replay, targeted recovery, isolated environments, verify staged production readiness/traffic controls as applicable without PROD release.
- Actual route/sidebar/breadcrumb/prev-next/home CTAs, remove old taxonomy/routes/runtime/search, static no-JS reading, light/dark/system, VI/EN fallback, keyboard/focus/labels, no overflow at representative 375–390/768/1280/>=1440 widths. Chromium smoke; manual Safari/WebKit on storage/auth/workspace if environment permits, document limitations rather than claim unrun tests.

Mandatory done: WEB-03/04/05 accepted, 22-table target/15-store Dexie v2 verified, critical journeys and shared rules/security/publication validated, no legacy active runtime, all applicable CI green, actual DEV deployment compatible with exact candidate and approved fixture context, fixture isolation, architect review and PO acceptance. Record SHA/PR/CI/deployment/environment/evidence/limitations/N/A and residual issues. PASS, PASS WITH CONDITIONS only noncritical explicitly accepted, FAIL for blockers; no waiver of data loss, unauthorized access, incorrect grading/progress, incompatible contract or unavailable required quiz/core journey. Acceptance does not authorize official content or main release.

PO amendment 2026-12-13 ICT: ABUSE-01 remains DRAFT and is deferred until WEB-06.5 Web Core acceptance; not an execution or acceptance dependency for Web Core. Existing security controls, hard payload/count/timeout limits and acceptance criteria remain binding. Public launch gate separately approved, including reviewed abuse controls. N01 official content only after Web Core acceptance and separate module-specific PO scope. Main release always separately authorized.

## PO operational amendment — 2026-12-13 ICT
Standing dev merge delegation per Development Workflow v1.8 and scheduled execution protocol v1.1 applies to explicitly approved Web Core checkpoints only. Mít may create and self-merge scoped PRs with required exact-candidate green checks, self-review, integrated dependencies, no blocking defects/conflicts and repository protections, verify integration and continue eligible work without per-PR PO confirmation or independent architect review. Consolidate detailed independent review after implementation and before WEB-06.5 final PO acceptance, including findings and corrective checkpoints if needed. Earlier independent per-PR review/merge confirmation language is superseded for delegated scope. B–E remain DRAFT pending separate admission; no hosted migration, destructive cleanup, cutover or PROD authority. Existing acceptance gates and ABUSE-01 deferral unchanged.
