# N03-DEV-PUBLICATION — Execution record

Lifecycle status and dependencies: [authoritative index](../../implementation-status.md#queue). This record is not a second status store.

## Approved revision and scope

- PO selected N03 as the first DEV module and explicitly directed actual N03 publication, without a separate pilot run, on 2026-12-19 at 21:48 ICT. This does not waive exact CI, dry-run in the apply workflow, PO merge, target verification, writer and fingerprint guards, or post-apply verification.
- N03 Blueprint v1.0 exact blob `c7cad4330ce3b9cae9560e8596e42ef48369b93d`; [accepted N03 refinement and source integration](https://github.com/dnk22/tester-roadmap/blob/e10c149695c705c6d3d428b81ba3f48b276c3550/docs/workflows/development/tasks/active/N03-DEVELOPMENT.md), #67 head `daf20a5bf638c38bf357b9280af4a2938777a173`, merge `0bace63764205880ae96d5ec795f9185418f7873`. Use the [pinned DEV automation contract](https://github.com/dnk22/tester-roadmap/blob/07a9c744f9f3a2b2cc01d4a4f1046e6714efb60e/docs/publication/dev-content-publication-automation.md) and workflow #68 as admitted.
- Mít owns this scoped DEV publication task, initial verified dev base `07a9c744f9f3a2b2cc01d4a4f1046e6714efb60e`; deterministic branch `content/n03-dev-publication`. One separate PO-reviewed publication PR. Change only publication statuses of N03 overview, four lessons and 28 Question Bank rows; keep IDs, versions, answers, 5 assessments, and inline exercise unchanged. Expected DEV insert scope: 1 module, 4 lessons, 5 assessments, 28 questions; no new domain or standalone practice; no changes to other modules or learner data, schema, main, or PROD. No direct SQL writes, self-merge grant, workflow/security rule changes, automatic retry or broader automation authority inferred.

## Resume / next action

Hosted DEV apply and representative Learn/Guest Quiz availability are verified below. Hand off for PO/Architect review. No further N03 apply; no Production action. Guest quiz was started in an isolated browser, not submitted, and no Account journey was run. N04 publication is separate and must wait for its source review and acceptance.

## Checkpoints and verification

- Read-only DEV baseline confirmed on approved project `chqshdbntttxzrahlcma`: published module N01 6 lessons / 7 assessments / 78 questions, N02 4 / 5 / 44, no N03 or other newer module. Active registry revision `9383d39823b38265a7b272ba8cf25c6dcadae810`, digest `acdafb0a2c23c34f5593593f597f160717212f17618ddc14967b02adfe61300a`, bank revision 3, 122 eligible questions. No credentials or personal data read; no hosted writes.
- Protected DEV Settings reviewed in preceding handoff: named environment restricted to dev, DB secret present by name, Pooler host and CA PEM present; actual runner authentication/TLS not yet verified. Plan-only plumbing #68 merged; its original publication run skipped. This checkpoint permits source preparation, not a claim that content has been activated or imported.

- [PO merge #69](https://github.com/dnk22/tester-roadmap/pull/69), source candidate `bf52c421904d8eff1df99cb114d17c2a4976f19a` and exact dev merge `e8926b4b28e4b2be66775be06fb523f15e618fea` share tree `cf757d80b231cefc332149c0180e8c11d9907b5b`. [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/50501688464) and [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/50501688471) passed at the merge SHA, including the disposable-stack browser job. The [original publication run](https://github.com/dnk22/tester-roadmap/actions/runs/50501688468) skipped; no apply or TLS verification is inferred.
- Actual Hosted DEV alias READY on deployment `dpl_rNZ8MdJWdDHd7zCbFtFNVwYGUFK1`; live [deployment marker](https://tester-lab-dev.vercel.app/dev-publication.json) matched the same source, project ref and N03 digest `01af6c3a5f8b311cbc2c11b04a64b68e4ca5eb309bf1f2f77cb720f0ad3b8374`. A fresh read-only DEV registry check still matched bank revision 3 and the previous registry digest. Git status Published and a READY alias are not evidence of a DB import.

<!-- publication-ci-catchup {"version":1,"base":"abd794b0df6a1a44e07f3f39e01966a3cb2137a9"} -->

## Hosted DEV apply and browser verification

- [Protected Content Publication DEV run](https://github.com/dnk22/tester-roadmap/actions/runs/50502631048) on exact source `f54667c73fdeb7d188a39a5d041d86b9c7be478a`; [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/50502631079) and [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/50502731780) both succeeded at that SHA. Publish job returned `APPLIED`, target ref `chqshdbntttxzrahlcma`, lane `module`, module `newbie-n03`, sanitized plan fingerprint `ae7f5055c008ffa71c160021c4106db1ecdd309adb3bdd35447aefd365ef67df`.
- Scoped insert: 0 domains, 1 module, 4 lessons, 5 assessments, 0 standalone practices and 28 questions. Independent read-only persisted registry check matched source SHA, digest `01af6c3a5f8b311cbc2c11b04a64b68e4ca5eb309bf1f2f77cb720f0ad3b8374` and Question Bank revision 4. Published question counts by module: N01 78, N02 44, N03 28; total 150. No other published modules observed.
- On the actual Hosted DEV alias, the [N03 overview](https://tester-lab-dev.vercel.app/learn/newbie/software-application-fundamentals/) and representative lesson rendered, with PDF control visible. The [chapter quiz](https://tester-lab-dev.vercel.app/learn/newbie/software-application-fundamentals/quiz/) started in a fresh Guest session and showed question 1 of 10 with actual choices. No submission, grading or Account/Production verification claimed.
