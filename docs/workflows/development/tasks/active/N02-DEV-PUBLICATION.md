# N02-DEV-PUBLICATION — Execution record

Lifecycle status, owner, priority and dependency selection: [authoritative index](../../implementation-status.md#queue). This record is not a second status store and grants no new authority.

## Approved revision and scope

Blueprint v1.1 `4cb4987651e74dcd42424f4ea21a2410d5a96cab`; Module Delivery v2.0 `1082239a8c950e6969c184d23ebbd7b70126af2c` and current guarded publication contracts

- [Original row and approval identity](https://github.com/dnk22/tester-roadmap/blob/7678ccb6c4b3b67a39e87aae4efbdd6426987e42/docs/workflows/development/implementation-status.md#L425).
- [Original task decision and surrounding evidence](https://github.com/dnk22/tester-roadmap/blob/7678ccb6c4b3b67a39e87aae4efbdd6426987e42/docs/workflows/development/implementation-status.md#L418-L426). Consult only for applicable scoped authorization; older instructions in that snapshot may be superseded.

## Resume / next action

PO accepted the described Hosted DEV smoke and closed this task on 2026-12-18 at 23:49 ICT. Do not run publication again. This is DEV acceptance only; no Production release or additional test coverage is implied.


## Migrated execution evidence

The following is the pre-HE-03 execution record (chronological approval, claims, checkpoints, observed results and limitations); historical status/next-action statements below are evidence, not current state. Preserve valid checkpoints and apply only the latest explicitly approved scoped amendment.

Mít sole operator; N02-only coordinated DEV publication and registry/bank sync using existing validated planner, guarded dry-run/apply/verify, target/traffic/writer safeguards, versioning and idempotency. If source activation requires a PR, minimal reviewed publication PR under existing authority, otherwise no empty PR. No automatic pipeline activation, raw writes, self-merge grant, unrelated mutation or PROD/main. Verify actual DEV Learning/Quiz/selected Practice (or N/A with rationale), handoff evidence IN_REVIEW or precise blocker.

## New checkpoints

Append only meaningful verified evidence with input/output revision, actual result, remaining gates and next action; maintain the resume section above. Follow [record rules](../README.md).

### 2026-12-18 ICT — parent dependency satisfied

PO confirmed merge of PR #50 and requested task closure. [N02-DEVELOPMENT verified integration evidence](https://github.com/dnk22/tester-roadmap/blob/489c7278de3fde61f5ef9ce7120f2058b774bfdb/docs/workflows/development/tasks/active/N02-DEVELOPMENT.md#2026-12-18-ict--po-acceptance-and-source-integration). Existing approval, owner (Mít), scope, and publication gates unchanged. No publication task claim, activation, DEV runtime verification or DB write has occurred through this handoff; verify actual trusted dev CI and applicable source activation/registry compatibility before work or writes as specified by the existing rules.

### 2026-12-18 ICT — source-activation preparation claim

Mít owns the existing N02-DEV-PUBLICATION task and the deterministic branch `content/n02-dev-publication`. Verified base `603472b9e99c392576557e3d78530b038b3c9826`, approved Blueprint v1.1 blob `4cb4987651e74dcd42424f4ea21a2410d5a96cab`, Module Delivery v2.0 blob `1082239a8c950e6969c184d23ebbd7b70126af2c`, and accepted N02-DEVELOPMENT PR #50. [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/50297976981) and [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/50298168506) passed on that exact base; no existing activation branch/PR found. This claim authorizes preparation only at this checkpoint: current hosted deployment still serves Draft from a source-equivalent prior revision. Verify activation-candidate CI, actual registry/traffic compatibility and operator safeguards before any gated hosted action. This checkpoint does not assert dry-run, merge, deployment, registry activation or import.

### 2026-12-18 ICT — source live; hosted incremental publication blocked

PR #54 candidate `46b78958e4f55b4735607c75ae37798a671e1bda` merged to `caee27d7279945dfd06eaae4baaba57561437c95`; [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/50312241680) and [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/50312241258) passed on the merge. Hosted DEV alias was observed READY on that merge. Supabase DEV read-only preflight found bank revision 2, 78 published questions overall and 0 N02 modules, lessons or questions. No hosted apply, migration, rollout retry or PROD change.

The managed publication helper is initialization-only and rejects a nonempty manifest/active registry. The local content sync is IPv4-loopback-only; the existing hosted workflow and importer are question-only and refuse to create taxonomy. Recommend review/approval for narrowly scoped incremental operator support using the existing planner and atomic DB transaction, not a separate publisher. Require expected target/source/fingerprint, N02-only delta (1 module, 4 lessons, 5 assessments, 44 questions), no unrelated or user-data mutation, stale/no-op handling and actual DEV smoke. Keep source/CI evidence distinct from publication acceptance.

### 2026-12-18 ICT — approved tooling prepared and rehearsed

PO accepted the narrow tooling proposal at 22:05 ICT. [PR #55](https://github.com/dnk22/tester-roadmap/pull/55) on `feat/n02-managed-publication` reuses the existing planner and private locked transaction. Exact candidate `8f136859d81d05b55b2b55836f696ed9760f63b2`: 282/282 unit tests, format, typecheck (483 files, zero diagnostics), 122 authored questions validated. Disposable PostgreSQL 17.12, 23 migrations, synthetic Auth stubs: generated SQL run through pg with the connection and transaction checks; dry run left snapshot unchanged, apply inserted 54 rows with questions 78→122, prior questions preserved, new plan NO_CHANGE, replay of old SQL refused as stale. Real psql wrapper and hosted direct TLS not exercised. [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/50323561053) and [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/50323560991) initiated; need final CI and independent review. No Hosted DEV dry-run, apply or PROD mutation.

### 2026-12-18/19 ICT — verified Hosted DEV handoff

Tooling PR #55 and standard CLI PR #56 are integrated. Read-only target verification at DEV ref `chqshdbntttxzrahlcma`: 1 N02 module, 4 lessons, 5 assessments, 44 published N02 questions; 122 published overall, bank revision 3. Active registry source `9383d39823b38265a7b272ba8cf25c6dcadae810`, digest `acdafb0a2c23c34f5593593f597f160717212f17618ddc14967b02adfe61300a`, matching the checked source release manifest. Stable Vercel DEV alias READY on same source; exact [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/50339819568) and [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/50339819884) passed. Operator apply/dry-run receipt not independently observed; this is after-state evidence, not an apply authorization or a claim that Mít executed the import.

Hosted DEV Chromium smoke: N02 overview displayed 4 lessons; Bài 4 rendered its inline practice prompt; chapter quiz started and displayed 10 questions in the browser. N02 has no separate Practice catalog item. Did not submit quiz, validate grading, perform disposable Account journey or test a physical device. No further database/hosted setting changes and no Production changes performed by Mít. PO acceptance remains pending.

### PO acceptance

On 2026-12-18 at 23:49 ICT the PO confirmed acceptance of the reported N02 Hosted DEV scope and directed N03 next. Accepted observed Learning/inline Practice presence and Guest Quiz loading, not an assertion of grading or Account coverage. No additional import or configuration changes.

<!-- publication-ci-catchup {"version":1,"base":"15e273f404f3d8a30d24171070ac35841d9bbc89"} -->
