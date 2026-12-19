# N03-DEV-PUBLICATION — Execution record

Lifecycle status and dependencies: [authoritative index](../../implementation-status.md#queue). This record is not a second status store.

## Approved revision and scope

- PO selected N03 as the first DEV module and explicitly directed actual N03 publication, without a separate pilot run, on 2026-12-19 at 21:48 ICT. This does not waive exact CI, dry-run in the apply workflow, PO merge, target verification, writer and fingerprint guards, or post-apply verification.
- N03 Blueprint v1.0 exact blob `c7cad4330ce3b9cae9560e8596e42ef48369b93d`; [accepted N03 refinement and source integration](https://github.com/dnk22/tester-roadmap/blob/e10c149695c705c6d3d428b81ba3f48b276c3550/docs/workflows/development/tasks/active/N03-DEVELOPMENT.md), #67 head `daf20a5bf638c38bf357b9280af4a2938777a173`, merge `0bace63764205880ae96d5ec795f9185418f7873`. Use the [pinned DEV automation contract](https://github.com/dnk22/tester-roadmap/blob/07a9c744f9f3a2b2cc01d4a4f1046e6714efb60e/docs/publication/dev-content-publication-automation.md) and workflow #68 as admitted.
- Mít owns this scoped DEV publication task, initial verified dev base `07a9c744f9f3a2b2cc01d4a4f1046e6714efb60e`; deterministic branch `content/n03-dev-publication`. One separate PO-reviewed publication PR. Change only publication statuses of N03 overview, four lessons and 28 Question Bank rows; keep IDs, versions, answers, 5 assessments, and inline exercise unchanged. Expected DEV insert scope: 1 module, 4 lessons, 5 assessments, 28 questions; no new domain or standalone practice; no changes to other modules or learner data, schema, main, or PROD. No direct SQL writes, self-merge grant, workflow/security rule changes, automatic retry or broader automation authority inferred.

## Resume / next action

Prepare and independently verify the exact status-only candidate and release-manifest delta, then open one PR to dev. Keep DEV write dispatch off until the candidate, environment, target baseline and scoped handoff are ready. For the real publication, PO merges the approved N03 PR; the protected workflow must observe exact Website and Database CI, actual READY compatible DEV website and registry proof, fresh TLS/target/plan plus same-fingerprint apply. Stop on any unexpected delta or unverified write. Verify actual persisted N03 coverage and representative Hosted DEV Learning and Guest Quiz after apply; inline practice is in Bài 3, no standalone catalog entry. Do not claim acceptance from Git merge or skipped workflow.

## Checkpoints and verification

- Read-only DEV baseline confirmed on approved project `chqshdbntttxzrahlcma`: published module N01 6 lessons / 7 assessments / 78 questions, N02 4 / 5 / 44, no N03 or other newer module. Active registry revision `9383d39823b38265a7b272ba8cf25c6dcadae810`, digest `acdafb0a2c23c34f5593593f597f160717212f17618ddc14967b02adfe61300a`, bank revision 3, 122 eligible questions. No credentials or personal data read; no hosted writes.
- Protected DEV Settings reviewed in preceding handoff: named environment restricted to dev, DB secret present by name, Pooler host and CA PEM present; actual runner authentication/TLS not yet verified. Plan-only plumbing #68 merged; its original publication run skipped. This checkpoint permits source preparation, not a claim that content has been activated or imported.
