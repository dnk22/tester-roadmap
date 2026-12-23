# CONTENT-PUBLICATION-SOURCE-ROOT-01 — Publication Tooling Correction

- Index: [Implementation Status](../../task-index.md#queue) (sole lifecycle status).
- Approved revision: v1.0, this Task Record as first admitted on dev; PO Châu explicit approval 2026-12-23 16:16 ICT, confirmed in the Architect admission handoff. Pinned source/contract baseline: [302fa42d2af3073118ed838067d3e8325246518e](https://github.com/dnk22/tester-roadmap/commit/302fa42d2af3073118ed838067d3e8325246518e), including merged [PR #100](https://github.com/dnk22/tester-roadmap/pull/100). Scope is M01 only from the post-refactor audit at [3de72cb98eff73d7b1235871c24c84e1581cddc4](https://github.com/dnk22/tester-roadmap/commit/3de72cb98eff73d7b1235871c24c84e1581cddc4).
- Authority: PO-approved separate engineering task/PR; Architect records admission and acceptance; Mít accountable orchestration-only owner. Follow [ES](../../../docs/governance/execution-state.md), [Development Workflow](../../../docs/delivery/development-workflow.md), [Automatic DEV publication](../../../docs/delivery/publication/automatic-dev-publication.md) and [Publication Standard](../../../docs/delivery/publication/publication-standard.md) at the pinned baseline; current governance remains binding at intake. PO retains merge/final acceptance; no automatic merge or automatic task closure.
- Dependencies: existing CONTENT-PUBLISH-CLI-01, CONTENT-PUBLISH-AUTO-01 and CONTENT-PUBLISH-AUTO-UPDATE-01 source INTEGRATED (see index/pinned closure evidence); #100 merged. Reconcile actual dev HEAD, claims, workers, open PRs and exclusive resource ownership before claim. No dependency on M02–M10 implementation.

## Approved scope and acceptance (v1.0)

- M01: repair repository-root/pathspec handling in publication tooling, with bounded regression tests. Audit evidence: [run 51284367555](https://github.com/dnk22/tester-roadmap/actions/runs/51284367555), [publish job](https://github.com/dnk22/tester-roadmap/actions/runs/51284367555/job/158422282198), reported pre-planner `UNVERIFIED_CONTENT_SOURCE`; inspect `supabase/ci/content-publication-auto.mjs` and `supabase/ci/content-publication-auto-github.mjs` at the pinned baseline. Reproduce the issue; use repository-root CWD or equivalent top-anchored pathspec without broadening eligible provenance or publication scope.
- Actual regression evidence for root and website/subdirectory invocation, docs-only changes, content changes, catch-up and publication scope (including published content cases). Preserve fail-closed behavior, exact fingerprint, source verification, target-state checks and existing DB authority. Do not let tooling-only/unrelated changes authorize pending content.
- No failed workflow replay, catch-up dispatch as an operational action, Hosted DB apply, direct DB write, PROD change, or expansion of publication permissions. Test with isolated/synthetic fixtures and safe source verification, not live publication.
- Separate scoped source PR to dev, independent non-author technical verification and AR-08 exact-candidate review/audit (ER-01–06), applicable exact-candidate CI and architecture re-validation. Report actual evidence, limits and outstanding runtime publication finding; source repair does not prove a successful live publication. PO review/merge under existing rules.

## Execution context

Owner Mít as indexed. Admission baseline above is not an execution claim. Claim: PO-admitted v1.0 at [12266f5a2123184e268a84f32081318789f7a1e3](https://github.com/dnk22/tester-roadmap/commit/12266f5a2123184e268a84f32081318789f7a1e3); verified current dev is that SHA. Base SHA 12266f5a2123184e268a84f32081318789f7a1e3; branch `fix/content-publication-source-root` (reserved, creation after atomic claim); PR #101, exact candidate 863bfecce24c8d0b737592759bf0e16d2ea5ee31. Live state: no existing open PR or matching remote branch, no active competing parent/implementation worker; M01 isolated read-only preflight child preparing, no source write. #100 integrated at 302fa42d2af3073118ed838067d3e8325246518e, three named publication dependencies terminal INTEGRATED. M02–M10 stays APPROVED, both schedules PAUSED. Single owner Mít, AR-05 implementation then distinct AR-07 and AR-08 review. Sequential handoff; no operational publication or closure.

## Resume / next action

Await PO review/merge on exact [PR #101](https://github.com/dnk22/tester-roadmap/pull/101). No active worker. Preserve original runtime publication finding as NOT_RUN; do not replay. Both schedules remain PAUSED; do not claim F02.

## Checkpoints and verification

| Checkpoint | Input revision | Output revision | Actual result | Evidence | Remaining gate / next action |
| --- | --- | --- | --- | --- | --- |
| M01 reproduction and bounded correction | 48068b3 | 863bfecce24c8d0b737592759bf0e16d2ea5ee31 | Independent technical/review PASS, exact CI SUCCESS | [PR #101](https://github.com/dnk22/tester-roadmap/pull/101), ER below | PO acceptance/merge; live publication NOT_RUN |

## Execution Report — M01-ER-R0

### Agent Registry

M01-AR05-01 publication tooling producer (resumed prior read-only worker); M01-AR07-01 nonauthor technical verifier (separate clone, froze independent probes before candidate); M01-AR08-01 nonauthor final reviewer/audit, separate assignment. Requested GPT‑6.2 Sol Ultra, actual runtime model/effort UNKNOWN; general MA-03 fallback from prior confirmed Astra unsupported launch. All actual children returned start/terminal or active review messages; peak 2 active in producer/QA then QA/reviewer; precise times not available. 

### Assignment Log

AR05 read fresh admission/claim, isolated source writer limited two adjacent publication helper and tests, real-Git red/green; returned 8518914, clean. 75/75 targeted tests, 12/12 real revision comparisons and 12/12 admission checks, docs validate/guard 0 errors/link debt, six existing warnings. AR07 froze probe SHA256 5240bf6c34803364db13abe88cde202630d610de52e83cd60ab8293e37c66315; baseline 6/21 15 expected fails; exact candidate 21/21 plus 21/21 with diff.relative=true, historical revision probes 3x4/4, combined suite 75/75; candidate TAP hash c2c040148a1a736b62423427e1d07cda9d579baae73251ff86eb3ec3262c90eb, combined 39b1122a29e6a1270e973ae83909004fc70abe23e84131e48feb71b01cd11a5a. No new material QA findings; actual QA checks attributed to AR07. AR08 assigned independent exact content and ER audit; receipt pending.

### Role Compliance

parent Mít verified dev/admission dependencies, atomic metadata claim and reserved isolated branch, mechanically captured exact producer diff path/patch/tree and created identical remote tree, created Draft PR, collects CI and receipts. No Mít specialized research/code/test/review. AR05 sole writer, AR07/08 nonauthor read-only source and isolated fixtures; no worker remote writes. 

### Workflow Compliance

dependencies integrated and #100 merged; M02–M10 not claimed, schedule PAUSED. M01 first-parent source semantics, synthetic published lesson/bank, nested root paths, docs/tooling/metadata-only exclusions, valid marker catch-up and mixed/invalid refusal, stale canonical guard, invalid ancestry/event, fingerprint/target/authorization test suites. No DB, dispatch, replay, prod or live acceptance. Architecture docs validate/guard 110 nodes, 109 IDs, 9 execution nodes, no errors/link debt; publication plan/apply/verify relation unchanged. Draft #101 exact-head CI pending, will be recorded as actual mechanically observed receipt before IN_REVIEW-ready, no acceptance until both applicable suites green.

### Independence Audit

producer not reviewer; AR07 frozen probe baseline pre-receipt, independent candidate tests and read-only source check; AR08 separate actual final review/audit nonauthor, exact remote equivalence and final receipt pending. 

### Deviations

initial unsupported docs flag corrected documented command; actual independent gates unchanged. Actual runtime model telemetry UNKNOWN; no Mít fallback. Source-only repair does not verify actual publication; original operational finding remains unresolved until separate authorized live gate. No closure/merge, no F02.

### Independent audit receipt and exact CI

AR08 independent product review PASS, no in-scope material findings: exact remote 863bfecce24c8d0b737592759bf0e16d2ea5ee31, checked parent/tree and both blobs, 24/24 real-history independent probes. ER-05 PASS on frozen assignment/return report snapshot SHA256 `b408f2fb426f275e7641fdcb54128eff2551d0692c97cf2f12221e6a8d3a2032` (in-thread immutable audit input, not a Git file digest); confirmed raw independent probe and TAP receipts, actual scope and role separation, no material deviations. AR07 freeze at 16:25:44 ICT before producer commit 16:25:57 as verified by AR08. Both schedule IDs unchanged disabled at audit. Report durable here and [PR #101](https://github.com/dnk22/tester-roadmap/pull/101). Actual exact-head [Website CI 51297837323](https://github.com/dnk22/tester-roadmap/actions/runs/51297837323) SUCCESS full checks/build/browser/guard; [Database CI 51297837227](https://github.com/dnk22/tester-roadmap/actions/runs/51297837227) SUCCESS browser and verify 0/11/12 isolated. CI was pending at audit and subsequently observed complete, not waived. PR open and mergeable at exact head. No active child remains. No Hosted acceptance, no workflow replay, no merge or automatic closure. Await PO review/merge.
