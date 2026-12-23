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

Owner Mít as indexed. Admission baseline above is not an execution claim. Claim: PO-admitted v1.0 at [12266f5a2123184e268a84f32081318789f7a1e3](https://github.com/dnk22/tester-roadmap/commit/12266f5a2123184e268a84f32081318789f7a1e3); verified current dev is that SHA. Base SHA 12266f5a2123184e268a84f32081318789f7a1e3; branch `fix/content-publication-source-root` (reserved, creation after atomic claim); PR/candidate NOT_RUN. Live state: no existing open PR or matching remote branch, no active competing parent/implementation worker; M01 isolated read-only preflight child preparing, no source write. #100 integrated at 302fa42d2af3073118ed838067d3e8325246518e, three named publication dependencies terminal INTEGRATED. M02–M10 stays APPROVED, both schedules PAUSED. Single owner Mít, AR-05 implementation then distinct AR-07 and AR-08 review. Sequential handoff; no operational publication or closure.

## Resume / next action

Resume the claimed isolated branch after verifying atomic claim. AR-05 bounded reproduction and implementation, then independent AR-07 technical tests and AR-08 review/audit; applicable exact CI. No source write before verified claim. Both schedules remain PAUSED; do not claim F02.

## Checkpoints and verification

| Checkpoint | Input revision | Output revision | Actual result | Evidence | Remaining gate / next action |
| --- | --- | --- | --- | --- | --- |
| M01 reproduction and bounded correction | Pinned approval baseline | — | NOT_RUN | Audit finding/run linked above; not candidate evidence | Reproduce, test exact candidate, independent review and applicable CI |

## Execution Report

NOT_RUN at admission. Populate actual [ER-01–06](../../../docs/governance/harness/execution-audit.md#execution-report-gate) evidence and independent audit receipt before review-ready handoff. No completion or runtime acceptance asserted.
