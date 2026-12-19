# N03-DEVELOPMENT — Execution record

- Index: [Implementation Status](../../implementation-status.md#queue) (sole lifecycle status).
- Approved revision: [N03 Blueprint v1.0](../../../../curriculum/newbie/n03-software-application-fundamentals.md), immutable blob `c7cad4330ce3b9cae9560e8596e42ef48369b93d`; PO accepted the four-lesson proposal and requested Git update in TesterLab conversation on 2026-12-18 ICT. Module Delivery v2.0 immutable approved blob `1082239a8c950e6969c184d23ebbd7b70126af2c` and current applicable governance. One source-only final PR, explicit PO merge, automatic closure under ATC-01; no operational or publication acceptance inferred.
- Scope/acceptance: four lessons and summaries/PDFs, module overview, Question Bank and lesson/module assessments, and PP-01-selected practice (or documented rationale for none); verified CP shared knowledge, CP-R13, independent review, learner journey, Draft isolation, exact applicable Website/Database CI and PO review/merge. No shared engine/schema/CI/Hosted/DB/publication/PROD authority. Reconcile applicable Review Findings and actual dependencies before claim; unresolved material findings or contract gaps gate affected work. Preserve N01/N02 evidence and do not reopen integrated content.
- Dependencies: N02-DEVELOPMENT source INTEGRATED and integrated Learning/PDF/Quiz/Practice foundations. N02-DEV-PUBLICATION remains prior approved operational work; reconcile its existing claim/gates first and do not execute overlapping parents. Publication is not a technical prerequisite for isolated N03 Draft authoring; if prior work is blocked or parked, apply existing scheduler gates without bypassing its acceptance or authorization.
- Execution context: Mít (sole owner as indexed); deterministic branch content/n03. Claimed for the approved scope by Mít after N02 DEV acceptance. Confirm actual dev SHA, existing branches/PRs/worker, approved revision, findings, scope and dependencies before claiming.

<!-- automatic-task-closure
{"version":1,"mode":"source-only-final-pr","pr":null,"requiredCi":["website-ci.yml","database-ci.yml"]}
-->

## Resume / next action

Source-only scope merged by PO via [#67](https://github.com/dnk22/tester-roadmap/pull/67). Exact merge `0bace63764205880ae96d5ec795f9185418f7873` verified with both required post-merge CI runs. N03 remains Draft. No publication task has been claimed; protected DEV setup and authorization for publish are independent gates.

## Checkpoints and verification

Admission only (2026-12-18 ICT). No implementation, test, CI, deployment, import or acceptance evidence asserted. Record actual input/output revisions, results, independent QA and remaining gates under the existing verification loop.

### Draft source and visual checkpoint

Content checkpoint `cf322c5bdccd4dea44eaaab303477b9d6d683d7a`: verified-source instructional plan, overview, four canonical VI lessons, four Summaries, inline Bài 3 practice. Candidate `99f033950e0eb891f5676a9bd43551b2e3c762df`: four Draft banks with 28 questions, four lesson quizzes and one chapter quiz. No engine, DB, CI, hosting or other module changes.

Actual local evidence: frozen install; content and 150 authored questions validated; 292/292 unit tests; format and type check (0 errors, 0 warnings, 1 unrelated existing hint); release 50 pages/1,743 links, 158 public artifacts and no N03 route/ID. Local Draft preview 60 pages/2,381 links; Chromium confirmed expected H1, noindex, no overflow or page error across 11 desktop/mobile/dark views. Four real A4 single-page VI PDFs. Private preview checkpoint `N03-preview-checkpoint-99f0339.zip` is saved in the owner's [ChatGPT Library](https://chatgpt.com/library), carrying 12 screenshots, 4 PDFs and a coverage manifest; not committed to Git. No screenshot of answer keys or real accounts.

### Candidate Preview Pack and Draft PR

Final local capture for candidate `99f033950e0eb891f5676a9bd43551b2e3c762df`: `N03-preview-99f0339.zip` in the owner's [ChatGPT Library](https://chatgpt.com/library), with 15 PNGs, four PDFs and capture manifest. Contents: full-page overview/all four lessons desktop 1440×900 and mobile 390×844; Bài 3 dark 1280×820 and inline exercise; synthetic chapter quiz taking/result/review desktop. Quiz verified in an isolated disposable copy of this candidate where only Draft visibility was enabled for N03 and the test bootstrap provided the synthetic Guest bank: 10 questions, result 9/10, review visible, exactly one grade request, no hosted calls. This is browser/contract evidence, not real Supabase or independent review. N03 has no separate Practice catalog entry; inline practice only.

[Draft PR #58](https://github.com/dnk22/tester-roadmap/pull/58) is the existing single source PR and is not ready to merge. Independent educational, technical and integrated review and exact CI remain pending; do not claim final acceptance or integrated state.

### Final source refinement and verification (2026-12-19 ICT)

- [PR #67](https://github.com/dnk22/tester-roadmap/pull/67), exact candidate `daf20a5bf638c38bf357b9280af4a2938777a173`, tree `a70aebbf81bb9132af260d6ebb00b3dc9f2f4544`: 8 N03-only files. Independent review of the merged Draft found uncontrolled initial state across web/mobile and an unsupported inference from when a form shows an error; also a systematic option-length giveaway. Bài 1 and Bài 2 plus matching summaries now teach equivalent unsent fixtures and observation vs inference, version 2. 23 questions revised to v2; 5 unchanged, all IDs/types/answer keys, assessment scope/versions and inline exercise unchanged. No release registry version or status change.
- Non-author CP/QP/PP retest on exact GitHub SHA via selected GPT-6.2 Sol High (Astra failed to launch): 28/28 blind answer agreement, no additional valid key or unresolved material finding. Key was uniquely longest 22/28 before, 4/28 after; uniquely shortest 2/28 after. This is quality evidence, not a mandatory numeric grading threshold.
- Exact local evidence: frozen lock install, check/format, 293/293 tests, `questions:validate` 378, `pdf:validate` 38, 4 A4 PDFs, production build 50 pages/1743 links and images, artifact verifier 158 artifacts, release manifest/site excludes N03, docs guard 0 errors and 0 link debt, diff check. [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/50496268050) and [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/50496267991) both PASS on exact PR head.
- Private Preview Pack `N03-preview-daf20a5-full.zip` available in PO's [ChatGPT Library](https://chatgpt.com/library), SHA-256 `f78e6909795a05d7ea144f06711d47285af54129f64492d4f6de4a107d65193f`: four PDFs, four full-page captures of the two changed lesson pages (Chromium 158, desktop 1440 and narrow 390, VI, no overflow, Draft noindex), and two mobile quiz state captures. Quiz smoke used a disposable synthetic copy only: Bài 1 subset of five exact-candidate questions including q06, 5/5 and one simulated grade call, no hosted data. Original #58 evidence remains applicable for unaffected Overview, Bài 3/4 bodies and Practice design; two unchanged summaries regenerated as v1. No hosted DEV quiz, production or device acceptance inferred.

### Verified source integration

- PO merged final refinement [PR #67](https://github.com/dnk22/tester-roadmap/pull/67) at 21:08 ICT on 2026-12-19, head `daf20a5bf638c38bf357b9280af4a2938777a173`, merge `0bace63764205880ae96d5ec795f9185418f7873`; identical source tree `a70aebbf81bb9132af260d6ebb00b3dc9f2f4544`. Historical Draft #58 did not itself satisfy independent review. The merge happened before the index/PR binding; [ATC workflow run](https://github.com/dnk22/tester-roadmap/actions/runs/50496988243) did not close the index. This is manual source-only evidence reconciliation; no retroactive ATC binding.
- [Exact post-merge Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/50496988305) and [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/50496988398) passed. [Content Publication DEV](https://github.com/dnk22/tester-roadmap/actions/runs/50496988248) skipped. N03's canonical module, lessons and Question Bank remain Draft; no hosted mutation, publication or Production acceptance.
