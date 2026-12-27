# F04-DEVELOPMENT — Test Analysis & Design Fundamentals

- Index: [Implementation Status](../../task-index.md#queue) (sole lifecycle status).
- Approved revision: [F04 Module Blueprint v1.0](https://github.com/dnk22/tester-roadmap/blob/9b2bac4423a1ede38c9fcba6abb3f7585720ff60/curriculum/foundation/f04-test-analysis-design.md), commit `9b2bac4423a1ede38c9fcba6abb3f7585720ff60`, blob `3cbdf01a46272c591099ca156edeb289cbd1c65e`, [PR #116](https://github.com/dnk22/tester-roadmap/pull/116). PO approved the detailed design on 2026-12-26 ICT and explicitly assigned F04 to Mít on 2026-12-27 ICT after approval/integration of the learner-language standard [PR #117](https://github.com/dnk22/tester-roadmap/pull/117). Policy pinned to `080645623f5ac3e5296e5522cd9322746cca77f7` (including [LANG-01–06](https://github.com/dnk22/tester-roadmap/blob/080645623f5ac3e5296e5522cd9322746cca77f7/docs/content-production/shared-authoring-standards.md#learner-facing-voice-and-meaning)); this separate admission and executable scope supersede only the blueprint's prior withholding of execution authority, not its curriculum or boundaries.
- Scope/acceptance: all ten F04 lessons and module Overview, standalone canonical Summaries/PDF, the fourteen CTFL objectives including all five K3 application outcomes, required representations and learner actions, reserved checks isolated from teaching, verified knowledge handoffs, QP bank/assessments and PP-01 integrated Test Design Workshop direction with Practice format autonomy. Follow blueprint, Module Delivery, CP/QP/PP, QL/LE/MP/ER, exact candidate CI and independent product/Execution Report audit. One module development parent, deterministic `content/f04` branch, one PR to dev. Authoring starts from CP-01 verification, CP-02 research, CP-03A gap decisions and CP-03B storyboard; no duplicate research or artificial activity. QP and PP consume independently verified CP handoff; no separate task per lesson or stream. Actual lesson/assessment/practice IDs and exact counts follow approved contracts.
- Language and learning experience: apply integrated LANG-01–06 across Overview, Lesson, Summary/PDF, Quiz, Practice, Interactive text/feedback and labels (including accessible text). Use natural, professional Vietnamese, address learner as “bạn” when appropriate, retain recognizable English technical terms with short natural adjacent Vietnamese explanations on first relevant introduction (e.g. Test Coverage), not literal translation or repeated glosses. CP-04 author language/meaning edit, independent EDU-02/10 and CP-QG05 verification at existing gates, QP/PP language checks, AR-08 integrated consistency. Material linguistic ambiguity or comprehension obstruction fails even if technically correct or score >=90. Use actual rendered content and precise findings, not an extra workflow or score. Retain mathematical precision, scoped denominators and simulated versus actual evidence.
- Conditional component authority: within this parent only, the PO-approved four capability families in Blueprint §6 (Partition & Boundary Explorer, Decision Table Builder, State Transition Simulator, Code Coverage Visualizer) may be reused, narrowly extended or implemented where CP-01/03A demonstrate material learning need and actual contract gap, with reviewed bounded scope, CP-03B storyboard and CP-06 feasibility before dependent integration. Actual component/API count follows evidence, not a quota; no compulsory new component or separate task. Existing Figure/semantic table/Scenario Choice/Artifact Inspector reuse first when effective. Preserve exact learning semantics, typed registry, local state, keyboard/touch, static fallback, both themes, accessible responsive layout, long label/feedback and button height/alignment; verify correct/incorrect choices, reset/reload, instances, boundary cases, coverage arithmetic and F03/N02 regression where shared changes affect them. Narrow finite models only (no arbitrary code evaluator, general optimizer, DB/graded persistence or new engine architecture). Additional useful in-scope representations/actions encouraged; materially new shared scope beyond these four families/weakened required representation requires PO decision. No unrelated dependency, schema, backend, data, grading or platform changes.
- Dependencies: F03-DEVELOPMENT and F03-DEV-PUBLICATION recorded INTEGRATED on admission baseline with [source integration record](https://github.com/dnk22/tester-roadmap/blob/21af2339ec607ad5261dc963c498bdc3eb39f287/execution/tasks/active/F03-DEVELOPMENT.md) and [verified DEV publication record](https://github.com/dnk22/tester-roadmap/blob/75bc783ca73588a8739204913a0858e172235075/execution/tasks/active/F03-DEV-PUBLICATION.md); CONTENT-PUBLICATION-SOURCE-ROOT-01 INTEGRATED; #116 and #117 merged. Exact post-merge [Website CI 51978480472](https://github.com/dnk22/tester-roadmap/actions/runs/51978480472) SUCCESS on policy baseline (documentation-only scope, not product/runtime acceptance). Actual intake must verify latest dev, dependency evidence, relevant findings, Feature First and exclusive worker/claim availability; no live worker status inferred from index or absence of open PR.
- Execution context: owner Mít, orchestration/mechanical operations only; intended branch `content/f04`; admission baseline `080645623f5ac3e5296e5522cd9322746cca77f7`. No claim, branch creation, work start, child launches, actual runtime model, candidate, product QA or PR asserted at admission. No current F04 development branch or open PR observed. Apply pinned MA-03 content model policy (GPT-6.2 Sol highest actually supported effort; sanctioned fallback and actual telemetry/limits), delegate all substantive work to actual qualified children with current routing, independence and evidence. PO review and explicit final merge required. No automatic-task-closure opt-in. No direct Hosted DB mutation, PROD, F05 or previously accepted module rewrites; no DEV publication task/activation authorization under this development task.

## Resume / next action

**Latest PO review disposition — 2026-12-27 ICT: F04-REFINEMENT-R1 REQUEST CHANGES.** [Approved three-lesson scope, acceptance and measured mobile handoff](../../refinements/F04-DEVELOPMENT.md#f04-refinement-r1--po-targeted-learning-experience-review-2026-12-27-ict) ([PO decision](https://github.com/dnk22/tester-roadmap/pull/118#issuecomment-8118026741)). Reviewed exact `51c4056bee3de3c5f425a2c815f40a7303b648d2`, product `0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8`; prior R0 product/ER and exact CI evidence [pinned here](https://github.com/dnk22/tester-roadmap/blob/51c4056bee3de3c5f425a2c815f40a7303b648d2/execution/tasks/active/F04-DEVELOPMENT.md). Existing Mít parent/claim, same `content/f04` and PR #118 returned Draft; index stays IN_REVIEW. Reconcile current dev/head/worker/CI and prior branch report before writing. Correct only approved .10/.05/.02 teaching/presentation and necessary dependent scope; independent reverify affected checkpoints and exact candidate, provide actual per-lesson before/after token counts and mobile captures. Keep all existing diagrams/tools/outcomes, R0 fixes and no new task/PR/engine/publication. Prior evidence below is historical; no R1 implementation verified yet.


**Latest F04 R0 handoff checkpoint — 2026-12-27 ICT:** PO-approved refinement and narrow Draft isolation correction implemented on same [PR #118](https://github.com/dnk22/tester-roadmap/pull/118). [Frozen complete updated report](https://github.com/dnk22/tester-roadmap/blob/04f2283f5cd3f775746f7d834706eca2f3fd945a/execution/tasks/active/F04-DEVELOPMENT.md) at exact head `04f2283f5cd3f775746f7d834706eca2f3fd945a`, tree c26b60a48ef6ab858f99e8d88be27829bccaa9d2, record blob262f88b6d8ff8690a5565e29dd29785af0a3733d and SHA256 adadff82da6d935c1ebba375c760b0359260d4f7e8fcc7ad2efce6e05f32fc4c. Exact source44a4900 and product0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8. Independent distinct AR08 final product PASS (receipt96a11f7de023ca8254aeb83115eefe8106a5e534773c76de2f09b4a43515592e), independent ER-05 audit PASS (receipt eef3d66b658c5862a8516306f8b6495e285cdd1534bda3f49a4d692f2b5ca3df) at actual frozen Website [52070102036](https://github.com/dnk22/tester-roadmap/actions/runs/52070102036) all3 SUCCESS including CP-QG10 10/10, Database [52070102022](https://github.com/dnk22/tester-roadmap/actions/runs/52070102022) all4 SUCCESS, tested merge515d6d09cbb9407f56c0db811596ff5a39b600cf exact zero product diff. Actual approved narrow Draft isolation all 8 asset +22 routes normal404 and preview/published fixture positive, all 10 renamed negatives reject. All 105 stable questions (99 revised/6 unchanged,7v2), 10 expert CP08 PASS, actual fresh-context pilot contaminated NOT_VERIFIED and other nine individual NOT_RUN, no learner empirical PASS. [Owner current Preview Pack](https://chatgpt.com/library?file_id=libfile_9f0ce92374b881918d8e0307c69687a5&account_id=personal) 65,757,002B SHA2561a2d9f127118746ea132e221c349fff8a53522f7798d7b79269eead4e952b271; 560 CRC-clean and 557 exact media, delivered, no PO acceptance asserted. Existing Task-ID, approved revision, lifecycle IN_REVIEW and exclusive same branch retained. Existing branch now needs mechanical audit receipt/metadata reconciliation and exact resulting branch checks for ER-06/Ready. Prior REQUEST CHANGES disposition/evidence below remains historical. No merge/publication/Hosted/PROD/main authority.

**Latest PO review disposition — 2026-12-27 ICT:** REQUEST CHANGES; [F04-REFINEMENT-R0 scope and acceptance](../../refinements/F04-DEVELOPMENT.md) ([PO decision and handoff](https://github.com/dnk22/tester-roadmap/pull/118#issuecomment-8112127666)). Existing parent F04-DEVELOPMENT and exclusive owner Mít resume same `content/f04` / PR #118 (returned to Draft); index remains IN_REVIEW. Verify current dev, reviewed/base/head, worker/claim and actual PR/CI first, implement bounded language/meaning, Quiz/Workshop, UI and PDF/Overview corrections, reverify affected CP/QP/PP checkpoints and exact-candidate mandatory gates, update report and return to PO. Prior report/evidence retained below as historical; no new task, duplicate PR, full CP replay, new rules, merge or publication. No R0 implementation or verification yet.

- Exclusive claim, 2026-12-27 ICT: Mít verified actual origin/dev `bb0e358a769c64ac9fe28187600569b88ae69cf0`, approved blueprint blob `3cbdf01a46272c591099ca156edeb289cbd1c65e`, policy baseline ancestry, all three integrated dependency rows and reachable evidence; exact admission [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/51979610543) SUCCESS. Actual child list contains only Mít, remote `content/f04` absent, no open PR returned. Feature First applies. Base `bb0e358a769c64ac9fe28187600569b88ae69cf0`; branch `content/f04` to be created after atomic claim verification. CAP-CP-01 route AR-01 resolved at exact base; conditional context to be read for applicable scope; CP Quick Guide checked. GPT-6.2 Sol Ultra available for explicit child selection, actual runtime model/effort unverified until launch. Next: CP-01 readiness, then scoped CP-02 after actual readiness evidence; no substantive work yet.

Mít's existing Development Intake: read verified current dev and this approved task, reconcile actual runtime/worker/PR/CI and dependencies; claim exclusively using atomic expected-head metadata-only update, then create intended branch and dispatch qualified CP-01 readiness under applicable graph routes and actual capability. No implementation until claim and required upstream gates; stop or escalate genuine blockers. Keep PR Draft until all applicable independent reviews, exact-candidate and preview evidence, ER audit and acceptance handoff are complete. Return to PO for review, not self-merge or publish. Record actual checkpoints rather than duplicate brief contents.

## Checkpoints and verification

| Checkpoint | Input revision | Output revision | Actual result | Evidence | Remaining gate / next action |
| --- | --- | --- | --- | --- | --- |
| Approved design and language policy integration | PO design/assignment and language decisions, #116/#117 | `080645623f5ac3e5296e5522cd9322746cca77f7` | Verified source design/policy integration only; post-merge docs CI success | Blueprint and policy links above, F03 integrated evidence | Mít intake/claim, all substantive F04 work NOT_RUN |

## Module Execution Report

Required under ER-01–06 and Module Delivery. Populate from actual launches, model/effort observations/UNKNOWN, assignment IDs, role/workflow/independence compliance, actual CP/QP/PP artifacts and findings/corrections, exact candidate verification, deviations and distinct independent product review and final Execution Report audit receipts. No agent dispatch, substantive verification, learner verdict or audit evidence claimed at admission. Record recurrence/prevention of language ambiguity and F03 UI findings in the existing report; no separate report.


### CP-01 R0 — actual AR-01 readiness handoff

- F04-AR01-01 / F04-CP01-R0, child `f04_cp01_ar01`, separate read-only research assignment, requested GPT-6.2 Sol Ultra with fresh conversation; actual model/effort UNKNOWN. Actual result COMPLETED, not independent product PASS. Exact blueprint blob and policy, base, claim tree checked. Resolved 17/17 required documents and 8/8 applicable conditional documents including CP Quick Guide, LANG-01–06. Structural checks: 10 briefs, 60/60 slots, 30/30 outcome/reserved links, 14/14 official CTFL v4.0.1 IDs/levels (9 K2, 5 K3) verified against [official p.38](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=38), only scoped index/mapping lookup, not CP-02 research. Three focused pure model assertions passed. No source/test/fixture edits, no full product tests/render/CI/hosted/learner review. Local exact claim-tree mirror `2ee6d4db414660ef4bcb49eccc442e033d802944`; tree `24441bff13945d81f9c996b6f97f3b322c384437`; remote claim `6dd1dd9dd6b4ec8486415ca39f9129c06317a2b9`.
- Capability findings: actual `website/src/features/learning/interactive/interactiveRegistry.ts:9–86`, `InteractiveBlock.astro:14–50` contain four v1 engines. StepFlow is linear; RangeSimulator uses hardcoded integer GiB capacity; ScenarioChoice single authored answer and ArtifactInspector literal marks, not computed stateful domain coverage. Figure/native semantic tables, static fallback and existing DecisionFrame/spacing/focus primitives are useful. None models four required mechanics: partitions/Each Choice and distinct BVA variants, feasible aligned decision table rules, state×event/path/rejected/no-state-change or valid/self-loop coverage, statement/edge trace union. CP-03A must establish each gap and bounded learning intent, CP-03B storyboard, CP-05 assets, CP-06 independent feasibility; no preselected component count or API.
- Actual Lesson Quality guard constraints: `website/scripts/content/lesson-quality/inspect.mjs:174–231,371–394` recognizes only four bundle names and corresponding SSR fallback; `browser.mjs:215–287,602–630` presumes any non-decision/non-StepFlow is RangeSimulator. `artifact.mjs:617–715,813–829` binds named states/digests; `decision-proof.mjs` specific to two decisions. New registry entry alone fails. Existing generic changed lesson/Summary/assets and Draft Overview selection works; new F04-specific proof/capture must preserve fail-closed behavior, fallback, interaction, narrow/mobile, 1440/390/320, both themes/locales, long labels, action alignment, F03/N02 regression. F02-only learner witness and F02/F03 quiz profiles are not F04 verification; downstream gate scope required.
- All 10 briefs complete; preserve reserved checks separate, 5 K3 actual derivation, F03 R1 oracle/open password question, B01–B05 synthetic cases, explicit population/model/criterion/deduplicated numerator/denominator, designed vs simulated vs measured. .04 O3 add independent probe for why extra values expose faults; .06 O1 include guard/action and valid self-loop in probe coverage without altering approved checks. .10 later pin setup/observation, inclusive threshold and no real SLA claim. LANG requires natural Vietnamese, technical English plus readable adjacent gloss at first relevant use, concrete meaning, avoid answer leakage, all surfaces including PDF, interactive/accessible strings and final independently reviewed copy.
- Artifact persistence limitation: shared path unavailable, executor went offline before saving; actual complete textual child return received, no file/hash fabricated. This checkpoint preserves the evidence and downstream routing. Readiness accepted for CP-02 dispatch only; no actual content/candidate acceptance. CP-03A/06 and all later gates NOT_RUN.


### CP-02 — research independently verified, R0/R1 (2026-12-27 ICT)

All ten briefs, 30/30 local outcomes and 14 official CTFL v4.0.1 objectives covered by actual read-only AR-01 research and independent AR-06 reviews. Source baseline, blueprint and policy unchanged. Corrected five affected lessons in bounded R1 only; five unaffected R0 gates retained and rebound. No source/product, publication or real execution claim.

| Scope | Producer and actual independent reviewer | R0/R1 disposition and actual evidence |
| --- | --- | --- |
| F04.01–.04 | F04-AR01-02 / F04-AR06-01 | R0 .01 98.45 RETRY, .02 99.65 PASS, .03 97.45 RETRY, .04 97.20 RETRY; producer 17/17 and reviewer 21/21 pure model assertions. R1 .01 explicitly traces risk/testability, password recovery and authorized finite model vs actual; .03 mandatory EP recognition continuous/discrete, finite/infinite, time/internal and three representative designed cases; .04 domain granularity, finite neighbors, sample-window distinction. Producer 22/22. Independent R1 30/30, exact 8 changes reversible to R0, .01 99.85 PASS, .02 99.65 PASS unchanged, .03/.04 99.90 PASS. Producer R0 27,329B FNV1a64 07eaaf05ff4fd4f0; R1 32,403B FNV1a64 b4ab35d9936cab10 computed by reviewer; not raw transcript checksums. |
| F04.05–.07 | F04-AR01-03 / F04-AR06-02 | R0 .05 99.30 PASS, .06 99.80 PASS, .07 96.70 RETRY mandatory recognition of switch/loop decision outcomes and condition/path distinctions. Producer 30/30, independent 35/35 pure model assertions. R1 exact two additions only, preserve five-edge convention, traces and B02 oracle. Producer 17/17, independent 16/16, .07 99.40 PASS, .05/.06 retained. R0 producer packet 28,239B readback; exact additions reviewed, no transcript checksum. |
| F04.08–.10 | F04-AR01-04 / F04-AR06-03 | R0 .08 99 PASS, .09 98 PASS, .10 98 RETRY optional C5 explicitly above threshold; timing-only C4 R4 input does not replace functional fee check. Producer 10/10, independent 22/22 + separate R4 check. R1 C5 member 501,000→0, C3 exact 500,000 nonmember retained; distinguish functional assertions vs mapped input. Producer 8/8, independent 17/17; .10 100 PASS; .08/.09 rebound to recovered original producer 36,413B readback (prior parent transcription 8,754B, no transcript checksum). |

Primary sources [ISTQB CTFL v4.0.1 §§1.4,4.1–4.5](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf), [CTAL-TA v4.0](https://istqb.org/?download_id=5745&sdm_process_download=1), [JaCoCo counters](https://www.jacoco.org/jacoco/trunk/doc/counters.html), [Wake INVEST](https://xp123.com/invest-in-good-stories-and-smart-tasks/), [Cucumber Gherkin](https://cucumber.io/docs/gherkin/reference/), [Scrum Guide](https://scrumguides.org/scrum-guide). Conditional recognition source CT-AuT v2.1 §4.2.1 and historical glossary used only to clarify term meaning, not override CTFL five-edge convention. Scope exact F03 R1 oracle; password strength, other invalid behavior and measuring resolution remain intentionally open. No unsupported rules, no timing measurement, no actual application coverage, no learner evidence. Reserved cases/keys isolated from downstream teaching excerpts, no copied teaching examples found by independent research review; rendered leak check remains NOT_RUN.

**Execution Report live ledger:** Actual CP-01 F04-AR01-01 returned COMPLETED. CP-02 F04-AR01-02/03/04 launched disjoint .01–.04/.05–.07/.08–.10 read-only research, actual results above; F04-AR06-01/02/03 independent nonauthors launched and returned R0, same assigned producer/reviewer pairs corrected and reverified only scoped R1. Requested GPT-6.2 Sol Ultra for all, runtime actual model/effort UNKNOWN, no fallback, no nested. CP01 CLI succeeded; CP02 used pinned connector/manual route after executor unavailable or exact objects missing; no CLI result claimed. Actual worker handoff returned in text and producer-persisted readback; C initial persistence turn failed runtime prompt error, original research preserved then restored by producer in R1 turn; independent reviewer explicitly rebound restored packet. A original note transiently overwritten by parent transcription then recovered at unique path with matching 27,329B and reviewer fingerprint. No source mutations, no substantive parent verification, independent gate decisions from children only. Reviewer-only reserved material removed from author-facing CP-02 handoffs by mechanical extraction; no strict isolation or learner outcome claim. CP-03A independent groups now launched F04-AR02-01/02/03, producer only; await independent educational QA before storyboard. Peak concurrency not asserted beyond actual observed three concurrent research producers; all task evidence is scoped, no F05/merge/publication authority.


### CP-03A — independent learning-need/gap decisions verified (2026-12-27 ICT)

All 30 KU/outcome decisions accepted at CP-03A only after scoped corrections; actual CP-03B storyboard, CP-05/06 feasibility and product gates remain pending. Four conditional capability families justified against actual registry/gallery and proof constraints, not a compulsory component count. Reuse Figure, native semantic tables, closed disclosures, ScenarioChoice where appropriate (.01/.02/.08–.10); no new shared scope for .08–.10. .03/.04 one bounded Partition & Boundary Explorer family with independent EP/Each Choice/BVA semantics; .05 Decision Table Builder, .06 State Transition Simulator, .07 Code Coverage Visualizer, each finite meaningful learner action, static equivalent and existing guard integration. No arbitrary code evaluator/optimizer, new dependency, storage or grading.

| Scope | Actual independent result | Local correction / evidence |
| --- | --- | --- |
| A: .01–.04 F04-AR02-01 / F04-AR06-04 | .01 100, .02 99.70, .03 100, .04 100 PASS | R0 .03 93.10 RETRY O3 required pair selection rationale vs mere count; R1 exact five line changes, other 11 KU rows identical. Hypothetical courier+member concern, choose courier/yes vs courier/no holding courier constant, alternatives increase 4/6 without addressing concern; no new oracle, Each Choice 3/3+2/2 unchanged. R0 29,983B/38 lines, R1 32,434B/38 lines; AR06 R0 19 pure design checks, R1 10/10. |
| B: .05–.07 F04-AR02-02 / F04-AR06-05 | .05 99, .06 99, .07 99.5 PASS | R0 .05 93 RETRY required explicit infeasible vs N/A visual/decision, .07 94 RETRY required internal trace despite absent oracle and complementary black-box/experience source. R1 explicit native exactly-one feasibility table separate N/A, commit merge-vs-exclude with reasoning/static fallback; T-only missing E3 choose F then B02 499/500 oracle comparison and separate experience candidate zero denominator, no new CFG or island. .06 and seven other KU unchanged. R0 26,620B/49 lines, R1 36,155B/78 lines; AR06 R0 15/15, R1 16/16 pure design checks. |
| C: .08–.10 F04-AR02-03 / F04-AR06-06 | .08 97, .09 98, .10 98.5 PASS R0 | Actual existing native Figure/tables/disclosure/ScenarioChoice v1 suffice. Exact artifact 22,005B/55 lines; producer 14, AR06 21/21 purity/fixture/source checks. CP03B must keep .08 new cart distinguishes path without proving cause; .09 clarification choice before reveal, explain semantic equivalence; .10 actual K3 draft timing case before worked C4/after-trace, both timing markers/≤2000ms, C2 amount distinct from C4 timing and C5 501000 optional full rule. |

**Execution Report live ledger:** AR02 disjoint design producers F04-AR02-01/02/03, independent AR06-04/05/06, actual reviews and bounded R1 as above. No shared author-source write, no duplicate claim, no source changes, no hosted/data, no external worker, no self PASS. Requested GPT-6.2 Sol Ultra, actual model/effort UNKNOWN. CP03B launched by the same scoped design producers after their applicable verified predecessor gates (C, A before B R1 completed; B after R1 independent verdict). Actual proof is design only, no browser/CI/product/learner claim. Exact source and policy refs retained; independent reviews manually resolved pinned route where CLI unavailable. Reserved checks remain segregated; no technical acceptance/mandatory gate waiver. 


### CP-03B — storyboard independently verified 10/10 (2026-12-27 ICT)

30/30 KU decisions have exact sequence, teaching payload, representation/learner action and feedback, scope, standalone Summary/no-JS equivalent. Independent R0 identified three answer-release sequencing issues; R1 only corrected these and a nonblocking reading-order clarification. All scope/technical feasibility gates still pending. No source lesson or product implementation at this checkpoint.

| Scope / actual roles | Independent results and actual evidence |
| --- | --- |
| .01–.04 F04-AR02-01 / F04-AR06-04 | Actual R0 51,372B/173 lines + technical detail 8,376B/20. Producer 26/26 pure assertions. R0 .01 92.75 RETRY pre-disclosed derived R02/R04 answers, .02/.03 100 PASS, .04 99.60 PASS with order clarification; 30/30 independent. R1 51,817B/173 (detail byte-identical), producer 9/9 structure, independent 13/13, all four 100 PASS; .01 visible literal premises then commit→derived owner/open/timing commentary, closed no-JS and worked Summary; .04 prediction before each scope/method result. .02/.03 unchanged, no reserved reuse. |
| .05–.07 F04-AR02-02 / F04-AR06-05 | R0 55,043B/254, 12 checks producer; independent 18/18, .05 96 RETRY partial commit could reveal unattempted action answers, .06/.07 99.5 PASS. R1 59,366B/256, producer 10/10, independent 18/18, all 99.5 PASS; only completed tuple feedback, four distinct committed predictions checked or intentional Reveal before canonical full, no fake checked flag; pending/absent/unattempted remain unknown, closed no-JS; actual UI/DOM/AX/live-state proof deferred required, not asserted. .05 O2/O3 incl R2 staging and .06/.07 exact unchanged. |
| .08–.10 F04-AR02-03 / F04-AR06-06 | Actual R0 latest main 41,758B/195, companion 25,197B/139; source producer earlier 41,708B before wording line141 corrected (review explicitly bound latest). Producer 19 checks, independent 37/37; .08 98.5 & .10 99 PASS, .09 95 RETRY timing option leaked A3 generated response. R1 main 41,817B/195, only 3 lines changed incl timing distractor asks whether speed needs clarification, no endpoints/limit clue. Companion unchanged. 19/19 producer and 19/19 independent; .08 98.5/.09 98.5/.10 99 PASS. Four blocks/six steps/18 feedback options; source bounds verified at design level only. |

**Execution Report live ledger:** Existing scoped AR02 producers and independent AR06 reviewers returned actual R0/R1 verdicts; no substantive parent review or code; no nested workers. Requested Sol Ultra, actual runtime identity/effort UNKNOWN. CP03B gates released per scope; actual CP04 AR03 launched F04-AR03-01A (.01–.02), -01B (.03–.04), -02A (.05), -02B (.06–.07), -03 (.08–.10), disjoint authoring drafts and standalone Summaries only; no source write before assigned CP07. Independent AR06-09 CP04 C assigned after actual C producer complete; CP04 C exact artifacts readback .08 24,285B/152, .09 24,459B/170, .10 33,251B/201; 14 author checks, not acceptance. CP04 other assignments pending. No product, browser, CI or learner proof inferred; no merge, publication, F05 or Hosted DB mutation.


### CP-04 — all ten actual Lesson/Summary drafts independently verified (2026-12-27 ICT)

10/10 draft pairs, 30/30 KU/outcomes and mandatory recognition rechecked; independent corrections of default-visible answers even outside islands (no reliance on JS to hide adjacent Markdown), precise coverage and natural language. CP-QG05/EDU02/10/LANG at authored artifact level, not actual render. Standalone Summaries preserve full mechanism/examples and references, not mnemonic files.

| Lesson | Actual producer/reviewer | Reviewed draft bytes/lines; independent verdict, corrections and evidence |
| --- | --- | --- |
| .01 | F04-AR03-01A / F04-AR06-07A | R0 31,570B/232, PASS 99.75. Six R1 literal premises, actual stage derived recap, F03 oracle/open questions. |
| .02 | same pair | R0 33,646B/233 → R1 34,777B/233 (FNV1a64 a9dca68a59ea7280); PASS 99.50. Three 02.4 source-reasoning scenarios distinct from worked table, nine separate reasons and exact staged fallback, other copy/Summary unchanged. |
| .03 | F04-AR03-01B / F04-AR06-07B | R0 27,949B/203 FNV1a32 c182bf48; PASS 99.50, producer12 checks. Each Choice required concern-driven pair selection and scoped denominator, .03 minor print referent/feedback placement downstream. |
| .04 | same pair | R0 25,912B/181 FNV1a32 ef58737f RETRY 95.60, R1 32,047B/213 FNV1a32 489610c3 PASS 99.70. Every unseen scope/mode prompt+confirm before answer/count, six closed scope/mode solutions and separate comparison; design coverage vs evidence. Exact model data unchanged. R0 independent 28/28 across A2; R1 independent 24/24 orders and 1,056/1,056 spec assertions +8/8 copy +8/8 invariants, not product. |
| .05 | F04-AR03-02A / F04-AR06-08A | R0 48,801B/365 FNV1a32 04f92016 RETRY97.7, 20/21 probes, C3 hint exposed R2; R1 51,470B/370 FNV1a32 33c9a612 PASS99.8, independent19/19 and unchanged20 rebound. Neutral hint before commit/intentional reveal, exact +427B scoped line and +2242B receipt; O1/O2/Summary unchanged. |
| .06 | F04-AR03-02B / F04-AR06-08B | R0 29,771B/201 RETRY94.95; R1 38,291B/243 PASS99.5. Explicit suite start/recovery and clean S-A/S-B/new invalid without forced erased results, exact closed disclosure boundaries and general event+guard/action and all-states vs edges recognition. All B03 data/geometry and Summary tables unchanged. |
| .07 | same pair | R0 25,663B/200 RETRY94.00; R1 30,617B/229 RETRY98.5 after correction of three closed disclosure boundaries, one remaining default L70 T-result spoiler; R2 31,688B/234 PASS99.5. Only learner L70 neutral question + title/receipt, all other R1 retained. Independent55 R0/94 R1/26 R2 model assertions across appropriate scope; no changed CFG/math/B02 oracle. |
| .08 | F04-AR03-03 / F04-AR06-09 | R0 24,285B/152 RETRY97.25; R1 24,710B/152 PASS99.25. Remove public answer fresh cart; neutral copy/blank proposed step, keep conditional branches and Summary unchanged. |
| .09 | same pair | R0 24,459B/170 PASS99.00. Actual ScenarioChoice v1 localized fallback label must be used at CP07; no need to reopen .09 or add schema field. |
| .10 | same pair | R0 33,251B/201 RETRY95.10; R1 34,813B/213 PASS99.20. Closed recap C2/C4/C5 answers, correct lifecycle label/caption distinguishes actual behavior evidence from static, reset/clock clarity and Summary three denominator sections. Inverse-diff restores exact R0; independent26/26 C R1 and prior R0 evidence retained. |

**Live ER ledger:** Actual five AR03 producer assignments disjoint A1/A2/B1/B2/C, separate five independent AR06 reviewers; corrective R1/R2 only targeted findings, same reviewer rebinds prior unaffected work. Actual requested GPT-6.2 Sol Ultra for every child, runtime identity/effort UNKNOWN, no fallback provider/nested; no product/metadata edits by children. R0/1/2 validations were scoped source/doc or synthetic state/model/logic, not component or browser tests. No reserved check answer reuse observed in independent draft review; fresh learner and exact rendered acceptance NOT_RUN. CP05 launched separately per verified CP04 group, preserving dependencies: F04-AR04-01A (.01–.02), -01B (.03–.04), -02A (.05), -02B (.06), -02C (.07), -03 (.08–.10). A1 CP05 independent F04-AR06-10A .01 99.50/.02 99 PASS exact 4 SVG/7 semantic table/4 configs, 16 independent rasters/83 geometry ink checks; CP06 A1 producer confirmation assigned, independent technical gate pending. Other CP05/06 still pending. No CI/product integration, publication, merge or Hosted DB claims.


### CP-05 — all selected actual visual/semantic assets independently learning-fit verified

| Scope / actual producer → independent reviewer | Exact evidence and verdict |
| --- | --- |
| .01/.02 F04-AR04-01A → F04-AR06-10A | Original four SVGs (trace wide/compact and workflow wide/compact), seven native tables/28 rows, four ScenarioChoice configs/eight prompts/25 reasons. Exact notes 38,014B +28,216B, SHA256 d58da17fd5d55a086970e00c1bf61c1ba10a650fa98242221f4574e64a2b4a14 +9252042ee9f3e94d3908f33d3c03e4e50060c6c76646d6c5aa0f0607d4f1b616. Independent 16 actual original rasters, eight visual inspections, 83 ink boxes zero clipping/overlap. .01 99.50/.02 99 PASS; actual integrated currentSrc/viewport/AX/PDF pending. |
| .03/.04 F04-AR04-01B → F04-AR06-10B | Eight exact original SVGs, main 34,379B SHA256 bc88cd68a0873530ccbab9e22c92c136c5824e83b4b199be889cd0bed24635f5, payload 13,804B SHA256 770537a7a0c882e58c374d03035d65053f236bf71be0b56cf9078e6f94e1727a, all raw source/raster hashes independently bound; 12 width-specific +8 intrinsic raster inspections and 24 reference state traces. .03 99.25/.04 98.85 PASS, retain actual reset and approved “Quanh [giá trị biên]” straddling label. Receipt SHA256 f5e042a4db1f5b1499d56efbd8af584ec42b0e5716d2b5e510a010c1976dc34f. |
| .05 F04-AR04-02A → F04-AR06-11A | Native nine tables and partial shade fixture, 114 data-cell header pointers, no SVG needed. R0 96.5 RETRY: paper fallback promised live controls; predicted numeric fee incorrectly in Boolean action group. R1 main 34,298B SHA256 2b29e2538314e469aaf26b9244608032ff6e9b4da62b7c25a9443808adff2fcf, native 27,797B SHA256 8ff7f860a77ffa5a2b4f7c64a946f41043f004ac74b4f22bec7039a267d4a7aa: actual static paper directions/closed reveal, numeric fee own tbody. 22/22 independent checks, 99.6 PASS, 203 header refs and all 9 data tables unchanged, live §3/partial/C3 exact. Browser/AX/PDF/geometry NOT_RUN; blocked local data-URL preview not retried. |
| .06 F04-AR04-02B → F04-AR06-11B | Main 29,610B SHA256 6fa1e43e038a80baf5336d988b0904ca9593a43d04b7fee3be877001687f8ecd, native 8,221B SHA256 9c0270bb4808d2909ee24f0cd7a9d496798274b5f246c36484f0c695edfedc51, SVG source sibling 11,171B. Four actual SVGs and seven independently rendered PNGs match hashes, visual inspections incl fixed compact overlap, true separate guard loop, 12-cell native model and four closed explanations; nine possible invalid routes independently verified. PASS99.10, minor one-case clear label and paper prompt both fields downstream. |
| .07 F04-AR04-02C → F04-AR06-11C | Exact design main 15,359B SHA256 d69ba8da667ff6a158afb82210ab5b35c7b91f2d313c0a66cfefcd12debcbea6, wide/compact actual original CFG source and proof, 56/56 independent checks+5/5 stored PNG decodes, independent 488/264/240 asset raster visual inspection (not webpage viewport). PASS99.0; compact D label tight but legible, and compare/clear current/attempt mode-switch retained suite proof target. Independent receipt SHA256 b5a8c0e77489918269e0dfe03d8033d87128fe39ac3bad9ede2b8894d6881b3b. |
| .08/.09/.10 F04-AR04-03 → F04-AR06-12 | Six actual original SVGs, six durable raster proofs, independent rerender all six primary hashes exact and 3 alternate sizes inspected; actual pinned ScenarioChoice/DecisionFrame SSR 4 blocks/6 steps/18 closed-only reasons, 11 native tables/6 disclosures/19 row headers; all 9 outcome mappings. PASS99.20/99.75/99.15. No new components. Integrated actual Astro/AX/browser/PDF not inferred. |

**Execution Report live ledger:** Actual six AR04 presentation assignments and six separate AR06 reviews, B1 R1 only, all exact selected learning-fit gates PASS. Actual assets rendered with in-memory librsvg/Cairo where SVG meaningful, raw hashes and independent receipts; no source edits or integrated product proof. Requested Sol Ultra, model/effort actual UNKNOWN. CP06 currently assigned per group with AR04/AR05 assistance and independent AR07; A1 technical feasibility independently PASS, 4 configs/17 invalid, 8 SSR/50 exact reasons, 27 focused existing checks; actual locked MDX+inspect synthetic fixture 0 structural issues, 9 interactions, 2 figures, 7 regions. Independent source selection 4 used SVG / 2 irrelevant controls; actual candidate currentSrc/bytes at 1343/1344 and representative widths needed. .02 316-word CP-QG05 diagnostic separately dispatched AR06 disposition, no waiver. C isolated print and synthetic density diagnostics under independent review: .10 six U+2192 glyphs absent in pinned font/render, route scoped Summary prose correction; .08 sparse tail, .09 useful continuation and 3 density flags remain for applicable CP04/07/08/09. No new dep/font/CI changes. No CP07 source writes yet. 


### CP-06 — independent technical feasibility complete; shared integration contract R2 accepted

All lesson family-scoped feasibility gates passed after bounded corrections; actual product implementation, exact candidate CSS/DOM/AX/browser/download/build/CI still required. Existing approved static asset/no-JS/typed component architecture retained. Actual children, no self-review, requested GPT-6.2 Sol Ultra; actual model/effort UNKNOWN.

| Scope / producer → independent AR07 | Actual evidence and disposition |
| --- | --- |
| .01/.02 AR04-01A → AR07-01A | Feasibility PASS exact four registry configs, 17 invalid, eight actual SSR variants/50 reasons, 27 focused baseline tests, 9 synthetic inspected interactions /2 figure/7 native regions; asset scope four used and two negatives. Source density diagnostic .02 316 words independently ruled presentational correction; CP04 R2 exact four concept list and caveat, later native h4 explicitly allowed; independent source rebind PASS, exact CP07 synthetic 0 density. Print R3 replaces solely three unsupported U+2192 trace arrows with words, independently accepted. Actual isolated pinned pdfmake 0.3.16 output 62,493B SHA256 5336d62492ba790af559e72534630454dd6abc4b61d51688d1d442db7d6faa19, 3 A4 pages/1,122 complete words, 3 references, no missing glyphs. Exact product download and currentSrc still NOT_RUN. |
| .03/.04 AR05-01B → AR07-01B | PASS; exact feasibility note SHA256 6227d6074d32040ed05b5c550b7d7daf264e3c35a8a124cb2c0a510939e37271, independent receipt SHA256 2c1980e78f564101a0b42a76ca64dbc637d9f21d92a71e1dea1530cf89d0c4d3. 64/64 exact blobs, 8 SVGs, 10+30 baseline read-only tests (2 additional EROFS, not PASS), independent 3 valid/34 malformed and 132,502 state assertions incl all 16,384 sets×4, 64 pair masks, 24 orders. Actual component still not built. |
| .05 AR05-02A → AR07-02A | PASS; independent receipt SHA256 5b7f21aeb4903339fd6885a55ce2383bd7f478bf42e27c69d91642611484e5e3. 29 pinned blobs, 18 existing tests, finite model 6,561 snapshot patterns and exact native controls; actual old ordinal drift reproduced 6→2 details/9→1 table if paper unmounted. Use scoped symmetric B1 owner-qualified pools, strict own family proof for all omitted targets, preserve paper/open/focus and explicit-only if atomic handoff unproved. |
| .06 AR05-02B → AR07-02B | R0 RETRY narrow required proof/geometry/asset clauses, 17/17 focused old source tests, exact 12 cells/9 invalids/4 SVGs and disclosures. R1 PASS, exact producer SHA256 1c5580a11e496bc40ee27eefed1547843dee505af345ad3b4bc9c26729ae96c2, independent receipt SHA256 f98511fb92dcc9a78f22714d097382a6d3809877209fe3a2b1ee4f5ea730215e. Kind-derived required 320 capture+semantic matcher+archive byte enumeration independent of optional Overview; measured ≥272px actual graph at 320 required, full-span nominal286, exact emitted `?url&no-inline` on four assets and currentSrc, no data URI or unused reference. Actual baseline/fixture checks 2/2 overview, 4/4 asset and3 negatives, 8/8 byte verifier, 6 selector. |
| .07 AR05-02C → AR07-02C | PASS exact producer SHA256 acccb036b53fc69aee4e9b5f92fa46f15a8255824a123441e0dd41d91ceddcc6. Independent9/9 source/asset binds, 16/16 baseline tests, 3,924 transitions/327 reference states. Compare→commit→clear current→request Single rejected without erasing suite. Exact required family 320 + Draft768/1024 evidence independent of optional Overview, byte and semantic receipt, actual compact D-label clearance later. |
| .08–.10 AR04-03 → AR07-03 | R0 .08/.09 PASS, .10 web PASS but print RETRY, exact seven lost glyph arrows on p1/p3 in pinned font. CP04 scoped final .08 density R2/.09 density R1/.10 density R3 independently accepted all 33/33; .10 no arrow glyphs, .08 remove duplicated summary wording and regroup fault types, .09 role bullets, .10 ordered five items same closed C4 with after-trace. Independent corrected CP06 print/density rebind all PASS: nine isolated actual A4 pages; .10 six lifecycle and one timing arrow loss closed, exact timing, .08 previous orphan teaching line removed but p3 one legible clickable ref still review on actual download; .09 substantive last page. Synthetic exact source inspector 0 issues/0 density (prior265/259/354), 18 reps/10 actions preserved. Actual integrated browser/PDF download pending. |

**Shared integration contract**: sole shared AR05 F04-AR05-SHARED and independent AR07 F04-AR07-SHARED. Actual R1 exact SHA256 bda77613258c45cf61d0e5b81ef0010c7f77ffe5f1b3df9f52fd411bd8bc81be RETRY: omission of required F04 widget could make proof vacuous; duplicate A2 native table shifts external ordinals despite hidden paper. R2 exact 49,263B/104 lines SHA256 10926bb3671e11e806a67d5d5108ca14510c59d543b02812c20c032afcabb972 PASS independent **163** read-only assertions (28 owner/pool,12 persistent table,95 profile,3 archive alias,25 width/Overview). Require exact five native F04 identities/six ordered (kind,id,variant) binds before widths, reject wholly/partly missing/reordered/substitute/foreign/duplicate, unrelated nonF04/legacy unchanged. One persistent A2 pairs table; B1 exhaustive positive-owner qualified symmetric details/representation selectors incl comparison-cards, family-specific proofs every owned target, no old guard weakening. Alias verified-last/invalidation preserved. Four family typed APIs/disjoint ownership and one shared implementation owner explicit. Source base current branch `42c48b17692fd7ea1e86eba73b7e70b5b2331665`.

### CP-07 source implementation started (not acceptance)

- Actual branch only, independent previous feasible disjoint work: A1 `c68f96ecf6b714854a099cb650bbfbe075ba81c8` eight new files (.01/.02 draft MDX+Summary, four exact SVG); C `e5a776c154bf9aab39e68b2fb1ee8e6b63cb0165` 12 new files (.08–.10 draft MDX+Summary, six SVG). Parent mechanical manifest ingestion verified all paths/content SHA or Git blob, expected-head fast-forward; no direct source on dev. Independent AR07 source readiness actual 20/20 remote bytes/git blob/SHA matching, 20/20 existing pinned tests, 5 exact MDX compiled, 5 Summary bodies exact CP04, 8 literal ScenarioChoice configs/14 steps/43 feedback and10 SVGs exact, synthetic SSR/inspect zero structure/density, 15 actual isolated A4 pages all legible/12 links/no missing glyphs; .08 refs-only tail, .01 BA/PO wrap continued table recheck actual downloads. NOT integrated CP07 acceptance.
- Overview AR03 F04-AR03-OVERVIEW independent AR06 R0 RETRY LANG and .09 signpost, R1 PASS 12,612B FNV1a32 65ed835c, learner body4,847B 95067538, five line edits only, metadata/ATDD no change. Actual one new Draft VI canonical overview `42c48b17692fd7ea1e86eba73b7e70b5b2331665`, 5,447B SHA256 297dc2c0faa7b5229dcdeedd8d6e5f11ae802d22dd9f7db03eebc203124edb80, source formatting/MDX/schema (scoped 10 actual records) producer checks; independent scoped source verification pending.
- After shared R2 independent PASS actual explicit CP07 grants: F04-AR05-SHARED sole writer shared registry/dispatcher/guard/gallery/common regression and bounded existing scope binding for .07 React-only assets; F04-AR05-01B A2 (.03/.04), F04-AR05-02A B1 (.05), -02B B2A (.06), -02C B2B (.07) own only their family leaf component/config/model/style/tests, lesson/Summary/assets paths. No overlap/shared writes, no new framework/dependency, no broad UI or publication rules. Family proof mechanical selectors coordinated against actual accessible controls, not hidden state-only proof. Read-only child executor cannot create local commits; producers return exact complete manifests, Mít checks hashes and integrates; no child remote write. Actual work in progress. Overall CP07/08/09, QP/PP/Module Preview/AR08/ER/actual CI/PO review NOT_RUN; no publication/merge/Hosted DB/PROD.

### CP-07 — complete source candidate staged; independent integrated acceptance pending

Actual feature HEAD `356a2e5c8a6d09600ac8f7c51a303d790fee5a08`, tree `4c96f219d3f3aa9af747abf847b11c75bbbfec3d`. Producer handoff and mechanical integration: A2 `137b9c4e` 17 new paths, B2A `32e5c5d4` 12, B2B `0305664a` 10, B1 `21ff11f5` 7. Verified 12 exact old/new formatter/typing deltas committed at `8ee0551be710226e93d26195a5c09704c8cf20aa`; independent AR07 corrected initial count and confirmed 67/67 actual Git objects match tree (24 SVG, 11 MDX including overview, 10 Summaries, 18 family implementation files, four unit test files). Earlier A1/C/Overview 21 paths retained exactly. Independently scoped 36/36 Node tests, five MDX compile, four scoped TS6.0.3 programs zero diagnostics, 12 isolated SSR VI/EN variants meaningful no-JS markup. One bounded fractional A2 CSS gap independently identified and corrected by original producer at `895cf38105b2d8290f32dc0af740bf9e809603b7`; independent source rebind confirms exact one-line change, actual PostCSS/Lightning CSS parse, 16 predicate cases old five gaps → zero, 679/679.5 compact and 680 wide. Browser result pending; B03 painted SVG/overlay rapid/cold resize remains unobserved risk/test target.

Sole shared producer F04-AR05-SHARED completed 18 authorized paths (seven new, 11 modified), manifest SHA256 d3da93e082b5ad0853b5587467713f2fa582e5afd2f0f470314e4c9c23e27e00: all ten full-content parts verified, actual 18 prior blobs/absences and 18 new Git blobs/SHA256 exact. No dependency, CI, schema or publication authority change. Scoped producer evidence six new tests, 11 registry tests pass; 30/32 legacy tests pass with two EROFS temporary filesystem cases NOT_VERIFIED. Isolated actual six family SSR variants pass five profile inspector checks; Astro wrapper diagnostic zero and fixture MDX compilation pass, all 18 formatted. Real browser proof helpers authored, not executed. Exact integrated CI, normal dist Draft isolation, desktop/mobile/320/intermediate width, accessibility, real assets/currentSrc, PDF downloads, rapid/cold resize, CP07 overall, CP08/09, QP/PP/Module Preview and AR08/ER06 remain pending. Actual requested GPT-6.2 Sol Ultra, actual runtime model/effort UNKNOWN. Mít only orchestrated and mechanically verified source identity/expected-head ref updates. No source on dev, no merged PR, publication, Hosted DB or PROD mutation.

### CP-07/08 — Draft PR #118, scoped actual evidence and open quality/CI gates

Draft [PR #118](https://github.com/dnk22/tester-roadmap/pull/118) head `556426970f9dbacdf627c1db7a553aaec1c9a41d`, tree `11c7acf2bfa4283b30a05c3f3ca7752ea7cbaf6e`. No merge/publication. Authorized corrective source only, no changes to CI configuration, artifact cap, schema or Hosted DEV. Exact [Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/52009384894): regression fixture PASS (BROWSER_AND_MACHINE_PIPELINE_PASS), normal build/smoke PASS, exact CP-QG10 FAIL solely missing bound independent review evidence across ten units, upload/link succeeded. Exact [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/52009384720) SUCCESS. Independent AR07 downloaded authenticated artifact 17936053768, 73,395,718 B, SHA256 59dda3e49e65be2a7d16037a42a19ead5ee74257600b839b90d8969e4461c231, 766 CRC-clean entries, exact source and product 08159cc6cf037d85d48bf1d13447482facd48fb64e49568140ebee7c4d4c93a4. All 74/74 actual candidate browser stage outcomes, overview 4/4, ten PDFs/29 A4 pages and synthetic runtime/negative proof fixture passed. Material visual findings remained despite machine checks, so no full CP07/09 PASS.

Independent actual corrections: A2 fractional CSS R2 15/15 Chromium width replay (0 mismatch), BVA exact visible ratio strict 84/84 checkpoints; B03 geometry R1 actual held/stale/cold image+overlay 288×490→900×308 and true no-JS 320; B2B R1 exact 40 scoped real dark cases, old320 parent254/image270 FAIL→new270/270 PASS, other32 unchanged; B1 geometry R1/R2 actual 12/12 scoped real contexts, 78 active geometry states/page width, paper and native keyboard/AX, and R3 shared native scroll-settlement actual regression fixture PASS. B2B R2 reused native matrix class on two tables: actual exact current Astro 20 contexts, 40 tables, 1920 real word observations zero splits, keyboard222 moves to last cell/header, no outer overflow, visual actual left/right crops; scoped CP07 PASS. B03 paper R2 restored 44rem min, actual 12 contexts show single remaining Bước header fracture; R3 only first-header nowrap source candidate prepared, independent actual rerender pending. B1 remaining actual live C suite table at 390 glyph-fractured core column headings despite native scroll: material CP-QG08 RETRY; original owner assigned final R3 only. No visual waiver or higher retry round without required authority.

Scoped CP07 independently verified F04.01–.04 and .08–.10 from actual R3 `9e31b19f34f387bf66534bb0056fdf919c73d153` real DOM/default/relevant state packets, prior actual render/source/PDF equivalence, and exact subsequent unchanged learner scopes; .07 independently verified on current 5564 actual corrected render. .05/.06 still held. Actual Fresh-context Learner assignments separately launched with fork_turns=none and full answer-hidden render/probes for eight lessons (.01–.04,.07–.10); all returned CONTAMINATED, raw preserved, learner evidence NOT_VERIFIED, answer comparison NOT_RUN, no claim of strict isolation or learner PASS. .05/.06 learner NOT_RUN pending scoped CP07. Under canonical CP08 expert fallback actual independent AR06 reviews: .01 PASS98.80, .02 PASS99.20, .03 PASS99.30, .04 PASS99.00, .07 PASS99.35, .08 PASS98.60; all verified actual renders/feedback/visual and PDF evidence, concrete probe location/transfer, zero material findings within each scope. .09 CP08 R0 RETRY95.80 material LANG-02 ambiguous nonmember threshold referent at MDX222; precise ordinary producer R1 source correction prepares explicit earlier nonmember 499k/30k→500k/free, preserves Summary and unrelated content, independent new actual render/review pending. .10 independent expert review underway. No QP/PP before verified full CP handoff.

**Operational blocker:** earlier R3 Website CI 52007484078 regression fixture PASS, candidate canceled at configured 15-minute job limit before upload. On latest completed official artifact, compressed candidate partition 59,834,601 B, regression fixture partition 13,372,949 B; combined archive exceeds unchanged 64 MiB artifact-reader cap by 6,286,854 B. Measured lossless PNG recompression/refilter sample cannot reliably meet budget; no optimizer shipped. PO asked to approve separating fixture regression job/artifact and exact candidate verification job/artifact in same Website CI, retaining both mandatory checks, each existing integrity gate, 15-minute job budget and 64 MiB verifier limit, all evidence. Waiting approval; no CI changes, no fake bound JSON/pass, no retry unchanged. Workflow path participates in product fingerprint, so approved workflow change requires exact new eligible artifact and explicit unaffected rebind. Requested GPT-6.2 Sol Ultra, actual model/effort UNKNOWN. Mít orchestration-only and mechanical provenance/metadata; independent scope verdicts belong to actual AR06/AR07. Final exact product, CP09, MP, QP/PP, AR08 execution audit, CI, PO acceptance remain pending.

### 2026-12-27 ICT — final scoped CP source and educational review; operational gate blocked

Exact Draft source [PR #118](https://github.com/dnk22/tester-roadmap/pull/118) head `906f3a46b7afbe6b4dc52c54b871d399643d35c2`, tree `8eac51375272cc2d46085e777e01e8ba21af95c8`, product fingerprint 91ebb663f76045d5b391b2eebb2ddca7f7d96905109e6d971e80584b359a9630. Normal expected-head fast-forward from 5564 via B03 header R3, .09 LANG-02 R1, B1 native C-suite R3; exact dev metadata-only b989 reconciled with both parents; independent AR07 verified only record blob changed from source parent abfe1a4d. No merge/production/publication/CI configuration/DB changes.

Independent AR07 final actual scoped technical/visual acceptance all ten lessons: actual exact authenticated prior 5564 74/74 browser-stage outcomes, all ten PDFs/29 A4, exact current real Draft route/DOM/asset/render/visual and source-equivalence per lesson, actual corrected .05/.06/.09 affected scope on current source verified, 20 actual rendered route digests and zero unresolved density diagnostics. .05 B1 final 6/6 canonical real route and 1176 word observations zero split, 46 real keyboard moves to last header/body/reset0, actual AX/no page overflow, personally inspected new current 390px C native pixels and all four actual locally generated PDF pages; .06 B03 R3 all12 real routes, 360 journal words zero split, 97 actual key moves seated native scroll/reset/AX and no overflow, graphic source/widths verified; .09 exact R1 paragraph appears in all six actual route/width cases, correct same-nonmember 499k/30k to 500k/free, original underlying visual and PDF/actual corrected pixel inspection. No unresolved material lesson visual findings in scoped independent evidence; integrated CP07/09/CP-QG10 cannot be labeled PASS.

CP08 actual outcome independent expert sufficiency (non-author children):
- .01 98.80, .02 99.20, .03 99.30, .04 99.00 by actual reviewer `/root/f04_cp08_lock_a`.
- .05 98.80, .06 99.25, .07 99.35 by actual reviewer `/root/f04_cp08_lock_b`.
- .08 98.60, .09 R1 99.35 (R0 RETRY95.80 material referent closed in actual R1), .10 99.45 by actual reviewer `/root/f04_cp08_lock_c`.
Each actual reviewer checked locked outcomes/answer support, relevant real teaching states, visual/PDF/authoring fidelity, no material educational gaps remain within scoped evidence; actual model and effort telemetry UNKNOWN, requested GPT-6.2 Sol Ultra. All ten separately launched Fresh-context Learners with `fork_turns=none` and supplied actual learner-facing render/locked answer-hidden probes, raw responses contaminated, no answers, learner evidence NOT_VERIFIED and comparison NOT_RUN. .05 original text packet omitted actual visible glyphs; preserved original invalid evidence, corrected 10 literal table rows/4 actual AX notes from real native UI (full/reduced, no-JS/live) and performed separate corrected-input fresh launch, again contaminated. No empirical learner PASS, no repeated unchanged retry. .09 R1 expert-only exact affected render retest, original contaminated R0 preserved, R1 learner NOT_RUN; no transferred learner PASS. Independent per-lesson gates/receipt details retained for subsequent eligible exact binding, not represented as evidence-binding JSON here.

Exact current [Website CI 52013535041](https://github.com/dnk22/tester-roadmap/actions/runs/52013535041), job 160821214960 **CANCELLED**: authenticated merge 3930ea35 identical to current branch product, docs53/53, unit421/421, normal build/artifact check429 and Production exclusions, PDF/Quiz/smoke all PASS; actual regression fixture step22 BROWSER_AND_MACHINE_PIPELINE_PASS at 21:56:44.5566225Z. Exact candidate step23 began 21:56:45.6060971Z and was canceled at 22:03:29.9973309Z, runner elapsed15m12s consistent configured 15-minute budget. Upload/link skipped, authenticated artifact list empty. No current exact archive SHA/size or complete candidate outcome; do not infer current remaining errors are solely missing binding. Exact [Database CI 52013534975](https://github.com/dnk22/tester-roadmap/actions/runs/52013534975) SUCCESS all four jobs. Latest complete official artifact prior 5564 73,395,718 B (SHA above) exceeds existing 64MiB reader cap by 6,286,854 B; separate compressed candidate59,834,601 and fixture13,372,949 bytes both below cap before headers. Actual repeated job timeout/oversize cannot be solved by unchanged retry. Authoritative final artifact reader requires authenticated exact eligible sourceHead/run/product archive under existing 64MiB cap; no fake fenced lesson-quality JSON, no cap/gate waiver, no prior ineligible archive promoted. CP07/09/CP-QG10 integrated WAIT/NOT_VERIFIED; no CP handoff to QP/PP, no MP/AR08/ER06 Ready.

**Resume action:** PO approval pending for separating fixture regression job/artifact and candidate verification job/artifact within existing Website CI, preserving both mandatory checks and all evidence, existing 15m/job and 64MiB cap, no gate/authority changes. Once explicitly approved, assign qualified producer and independent reviewer limited to existing workflow packaging, verify exact new product fingerprint (workflow file is part of product digest), actual both jobs/eligible candidate artifact, current per-lesson exact source/Summary/render/PDF and reviewer provenance binding, unaffected expert rebind, then complete CP-QG10 and actual CP handoff; QP/PP only after independent verified handoff. No unapproved source/CI writes, no repeated unchanged CI run or same question. PR remains Draft and branch preserved. PO notified of blocker.


### 2026-12-27 08:05 ICT — PO scoped unblock and resume

PO explicitly selected “Duyệt tách hai artifact trong #118” in reply to the documented packaging proposal (after the job timeout clarification). Scope: separate regression-fixture job/artifact and candidate verification job/artifact inside existing Website CI, preserving both mandatory checks, existing 15-minute job budgets, 64 MiB evidence cap, all checks and actual captures. No new workflow/dependency, gate waiver or change to governance. Resume same F04 v1.0, `content/f04`, Draft #118, exact prior head `906f3a46b7afbe6b4dc52c54b871d399643d35c2`. Fresh dev `411f64f32f83ba091ba1da7cd85fea98615d22db`; prior children finished. Assign distinct AR-05 producer for bounded CI partition and AR-07 technical verification; retain all previous scoped passing CP evidence and independently verify affected exact artifact/gates. No stable CP handoff until exact evidence binding; QP/PP wait. No merge/publication. Requested model GPT-6.2 Sol Ultra; actual telemetry unknown until verified.


### 2026-12-27 ICT — approved CI partition, exact independent review and evidence binding

AR-05 `/root/f04_ci_split_ar05` implemented approved bounded workflow partition and explicit NOT_APPLICABLE manifest serialization on PR #118, exact source `486dd657923daeef31c24964608a3cde5ebc41e2`, tree `33fad91c7181b35abb7f33737a9c7fe77d8472d5`, product `1cdf3c390c76fd07de5e9449a72ceec4b3c919bfbf502f8722b37148887038d8`. Actual producer 128 Bash aggregate cases, 4/4 ci-scope, 4/4 manifest and YAML/Bash checks PASS. Distinct nonauthor AR-07 `/root/f04_ci_split_ar07` independently reviewed exact two product blobs and authenticated Git objects, 353 Bash gate vectors and existing ci-scope classifier, 4/4 exact tests PASS. No changed lesson, Summary, asset, interaction, fixture or gate; existing cap, job budget and required aggregate validate semantics unchanged. Actual requested Sol Ultra, observed model/effort UNKNOWN. No remote write by children.

[Website CI 52036490535](https://github.com/dnk22/tester-roadmap/actions/runs/52036490535), exact merge `1e4731f11d600375cec5ec75f0dcc8c2ea8fc680` equivalent tree/product: regression SUCCESS; candidate FAILURE solely ten missing bound receipts; validate FAILURE as required, neither job timed out. [Database CI 52036490552](https://github.com/dnk22/tester-roadmap/actions/runs/52036490552) all four jobs SUCCESS. Independent actual authenticated candidate [artifact 17946133377](https://github.com/dnk22/tester-roadmap/actions/runs/52036490535/artifacts/17946133377) 59,853,430 B SHA256 3710d6783a466c573c7033c03dfdd967baece6c841c540da0c11fc6e5fa87b6e, 531 CRC-clean files, all 530 referenced hashes verified, 88 native clips, 74/74 browser stages, 4/4 Overview states, 20/20 source/Summary and 20/20 render match, no density issues, 10 PDFs/29 A4 pages personally inspected. Independent fixture [artifact 17946703446](https://github.com/dnk22/tester-roadmap/actions/runs/52036490535/artifacts/17946703446) 13,268,869 B SHA256 a81b508ee4c345b708199dd567d3fd9c6bb8d7e2b30de99f59b724ecbcfb745c, 235 CRC-clean files, actual BROWSER_AND_MACHINE_PIPELINE_PASS. Both under unchanged 64 MiB cap. Independent exact scoped CP07/CP09 and PDF PASS all ten, current visual rerender inspected; no material finding. Prior independent CP03–06 and expert-only CP08 unaffected, actual source/render rebind verified. All learner attempts contaminated, no learner PASS/comparison. Mít mechanically records actual child receipts below; integrated CP-QG10 and CP handoff WAIT until subsequent exact CI success.

```lesson-quality
{
  "unit": "foundation-f04-test-analysis:vi",
  "mode": "lesson",
  "source": "4a73239e8f702ee93b0b8d3477af0f6e65e37c0d1e6677ea4fc9286dfa6ac5e9",
  "summary": "21683aef40c3b4f4ca377645a464e54b8b18c86fc70acbe2ff7080f6ad434333",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/test-analysis/": "d63b9e9164a4232c6917a562dbec952a336fc6bd5c37d1e04b04fa54645ecb07",
    "/en/learn/foundation/test-analysis-design-fundamentals/test-analysis/": "d63b9e9164a4232c6917a562dbec952a336fc6bd5c37d1e04b04fa54645ecb07"
  },
  "producers": [
    "F04-AR02-01",
    "F04-AR03-01A",
    "F04-AR04-01A",
    "F04-AR05-SHARED",
    "F04-AR01-02",
    "F04-AR05-07A",
    "/root/f04_ci_split_ar05",
    "/root/f04_r0_author_a"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by F04-AR06-04, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. trace and artifact-stage distinctions. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original F04-AR06-07A; actual R0 independent cohort reviewer /root/f04_r0_review_a_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; trace and artifact-stage distinctions. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review F04-AR06-10A; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. trace and artifact-stage distinctions. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Earlier independently reviewed actual learner body, referenced learning assets and Summary resource are byte-identical to exact current candidate; current full-document stylesheet wiring changed harmlessly and current artifact reproduces the lesson scope. Prior feasibility F04-AR07-01A retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.25/100. trace and artifact-stage distinctions. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Individual current learner probe NOT_RUN; separate actual .04 pilot contaminated, no empirical learner PASS. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Actual learner assessment of artifact stage, native source/observation disclosure, rendered trace figures, native section navigation and readable representative example in both desktop/mobile shells; no page overflow. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 3,
    "sha256": "d394004c81712d5a119925569624a38af46cdf7fde8206a4726c5ac640d5e031",
    "observation": "Current exact confirmed artifact PDF SHA; all 3 A4 page pixel hashes match prior independently visually inspected actual CI browser outputs (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```

```lesson-quality
{
  "unit": "foundation-f04-test-design-test-cases:vi",
  "mode": "lesson",
  "source": "d57e23a1e9800da0043e7f4fe061f7546309bc7724af86c638a072a94f511a2c",
  "summary": "5f1bf7017948aebb7292d6da8b337133791277f0c4aa68a52b6444049e7ffd38",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/test-design-test-cases/": "55505a5a06b6be2c93be6fcaf650ad2e8b772cdde3968944d7cf054f99361bc8",
    "/en/learn/foundation/test-analysis-design-fundamentals/test-design-test-cases/": "55505a5a06b6be2c93be6fcaf650ad2e8b772cdde3968944d7cf054f99361bc8"
  },
  "producers": [
    "F04-AR02-01",
    "F04-AR03-01A",
    "F04-AR04-01A",
    "F04-AR05-SHARED",
    "F04-AR01-02",
    "F04-AR05-07A",
    "/root/f04_ci_split_ar05",
    "/root/f04_r0_author_a"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by F04-AR06-04, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. oracle and distinct planned coverage. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original F04-AR06-07A; actual R0 independent cohort reviewer /root/f04_r0_review_a_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; oracle and distinct planned coverage. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review F04-AR06-10A; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. oracle and distinct planned coverage. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Earlier independently reviewed actual learner body, referenced learning assets and Summary resource are byte-identical to exact current candidate; current full-document stylesheet wiring changed harmlessly and current artifact reproduces the lesson scope. Prior feasibility F04-AR07-01A retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.40/100. oracle and distinct planned coverage. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Individual current learner probe NOT_RUN; separate actual .04 pilot contaminated, no empirical learner PASS. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Actual early Test Case separation/trace table and multiple keyboard disclosure examples; artifact and native fallback states compare to genuine learner source and remain readable. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 3,
    "sha256": "0a08da287611a6f99c230baecd17176cd6be1812a4e2daa1f8b2a4f715d2cf8c",
    "observation": "Current exact confirmed artifact PDF SHA; all 3 A4 page pixel hashes match prior independently visually inspected actual CI browser outputs (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```

```lesson-quality
{
  "unit": "foundation-f04-equivalence-partitioning:vi",
  "mode": "lesson",
  "source": "bb523b5ffbb20cbcb35df7de56043b996254b3bb5958215f0cfaf2d8a11ea58e",
  "summary": "57c51c7627bbe60f5a32091c722efe57760a1dec999061dbd571c0b04a8901ff",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/equivalence-partitioning/": "e688a324877978d332ac61347cb625dd824349eab88aaea1ad53ece03a1fbc20",
    "/en/learn/foundation/test-analysis-design-fundamentals/equivalence-partitioning/": "e688a324877978d332ac61347cb625dd824349eab88aaea1ad53ece03a1fbc20"
  },
  "producers": [
    "F04-AR02-01",
    "F04-AR03-01B",
    "F04-AR04-01B",
    "F04-AR05-01B",
    "F04-AR05-SHARED",
    "F04-AR01-02",
    "/root/f04_ci_split_ar05",
    "/root/f04_r0_author_a",
    "/root/f04_r0_layout_ar05"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by F04-AR06-04, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. EP and Each Choice versus full pair coverage. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original F04-AR06-07B; actual R0 independent cohort reviewer /root/f04_r0_review_a_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; EP and Each Choice versus full pair coverage. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review F04-AR06-10B; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. EP and Each Choice versus full pair coverage. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Earlier independently reviewed actual learner body, referenced learning assets and Summary resource are byte-identical to exact current candidate; current full-document stylesheet wiring changed harmlessly and current artifact reproduces the lesson scope. Prior feasibility F04-AR07-01B retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.40/100. EP and Each Choice versus full pair coverage. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Individual current learner probe NOT_RUN; separate actual .04 pilot contaminated, no empirical learner PASS. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Both independent EP and Each Choice islands real; EP 2/3 to 3/3 without double-counting same group; Each Choice 3/3 method plus 2/2 member versus 3/6 pairs, then added pair; keyboard, touch, paper fallback, no page-width escape. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 2,
    "sha256": "4a001d234ee8919bda1896603b1a2bfc699cf580869c0e04df0bfa2816c5e3fe",
    "observation": "Current exact confirmed artifact PDF SHA; all 2 A4 page pixel hashes match prior independently visually inspected actual CI browser outputs (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```

```lesson-quality
{
  "unit": "foundation-f04-boundary-value-analysis:vi",
  "mode": "lesson",
  "source": "de48347cba323687d589db33cd1670a306e040079fc129be1b7981cc1b297da3",
  "summary": "502908c561409706d9063b49c85b900cc2295fb61e2c1c486e3f1d05d4e9a4b4",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/boundary-value-analysis/": "254c3d06f44a9f0b0f759ba64d39e6ec93a3825c52946e7f08005e7d600cede2",
    "/en/learn/foundation/test-analysis-design-fundamentals/boundary-value-analysis/": "254c3d06f44a9f0b0f759ba64d39e6ec93a3825c52946e7f08005e7d600cede2"
  },
  "producers": [
    "F04-AR02-01",
    "F04-AR03-01B",
    "F04-AR04-01B",
    "F04-AR05-01B",
    "F04-AR05-SHARED",
    "F04-AR01-02",
    "/root/f04_ci_split_ar05",
    "/root/f04_r0_author_a",
    "/root/f04_r0_layout_ar05"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by F04-AR06-04, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. adjacency, explicit {10,11} premise and 2/2 vs 2/4 actual feedback. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original F04-AR06-07B; actual R0 independent cohort reviewer /root/f04_r0_review_a_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; adjacency, explicit {10,11} premise and 2/2 vs 2/4 actual feedback. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review F04-AR06-10B; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. adjacency, explicit {10,11} premise and 2/2 vs 2/4 actual feedback. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Earlier independently reviewed actual learner body, referenced learning assets and Summary resource are byte-identical to exact current candidate; current full-document stylesheet wiring changed harmlessly and current artifact reproduces the lesson scope. Prior feasibility F04-AR07-01B retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.80/100. adjacency, explicit {10,11} premise and 2/2 vs 2/4 actual feedback. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Actual fresh-context pilot .04 returned outside-context contamination; learner NOT_VERIFIED, comparison NOT_RUN, raw discarded. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Real upper-only preserved {10,11}: 2-value 2/2 suppresses false missing advice, 3-value 2/4 identifies 9 and 12; default and changed choices, actual keyboard/touch/paper fallback, viewport stays in bounds. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 2,
    "sha256": "118c277eb90ea3da2b21fe0a2fc176116972812b642712eb85bd5456f844e528",
    "observation": "Current exact confirmed artifact PDF SHA; all 2 A4 page pixel hashes match prior independently visually inspected actual CI browser outputs (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```

```lesson-quality
{
  "unit": "foundation-f04-decision-table-testing:vi",
  "mode": "lesson",
  "source": "5d2638f15ac0b14f84d36c5ea03296c92c37e7d78e921e93ba77f59401bc88f7",
  "summary": "a6a4367e42c69ec813305dc767ded6b6f1829e30bdcce9d61757ed5ae35fc44b",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/decision-table-testing/": "835ad015460581de07bdd172c4f25de6ee46240f61148abb2da17a726d661b01",
    "/en/learn/foundation/test-analysis-design-fundamentals/decision-table-testing/": "835ad015460581de07bdd172c4f25de6ee46240f61148abb2da17a726d661b01"
  },
  "producers": [
    "F04-AR02-02",
    "F04-AR03-02A",
    "F04-AR04-02A",
    "F04-AR05-02A",
    "F04-AR05-SHARED",
    "F04-AR01-03",
    "/root/f04_ci_split_ar05",
    "/root/f04_r0_author_b",
    "/root/f04_r0_layout_ar05"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by F04-AR06-05, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. full/reduced decision rules and duplicate replay. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original F04-AR06-08A; actual R0 independent cohort reviewer /root/f04_r0_review_b_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; full/reduced decision rules and duplicate replay. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review F04-AR06-11A; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. full/reduced decision rules and duplicate replay. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Earlier independently reviewed actual learner body, referenced learning assets and Summary resource are byte-identical to exact current candidate; current full-document stylesheet wiring changed harmlessly and current artifact reproduces the lesson scope. Prior feasibility F04-AR07-02A retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.45/100. full/reduced decision rules and duplicate replay. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Individual current learner probe NOT_RUN; separate actual .04 pilot contaminated, no empirical learner PASS. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Actual incomplete/wrong and corrected feedback, full/reduced tables, duplicate replay, 4/4 full versus 3/3 reduced independently; five native headers, named locally scrollable suite, distinct removal focus and no page overflow. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 3,
    "sha256": "457b4bae323e87defdb302162e50abdd902923376099c1f3d8d53d5428164820",
    "observation": "Current exact confirmed artifact PDF SHA; all 3 A4 page pixel hashes match prior independently visually inspected actual CI browser outputs (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```

```lesson-quality
{
  "unit": "foundation-f04-state-transition-testing:vi",
  "mode": "lesson",
  "source": "f03c658b60a86dd96b39b45f7f4dde0ba33869e45741191a4e04ef2e26cd854c",
  "summary": "f82f18f103fa023c6fa84447cf1bfa54ae8b8f5f2b7c847d8f5119e9fbc68b0f",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/state-transition-testing/": "882d11f1450c812dbbcffd2a23fdb5d7585bab5869e7f1c9558b279ebe2d974b",
    "/en/learn/foundation/test-analysis-design-fundamentals/state-transition-testing/": "882d11f1450c812dbbcffd2a23fdb5d7585bab5869e7f1c9558b279ebe2d974b"
  },
  "producers": [
    "F04-AR02-02",
    "F04-AR03-02B",
    "F04-AR04-02B",
    "F04-AR05-02B",
    "F04-AR05-SHARED",
    "F04-AR01-03",
    "/root/f04_ci_split_ar05",
    "/root/f04_r0_author_b",
    "/root/f04_r0_layout_ar05"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by F04-AR06-05, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. current trace versus aggregate coverage, reset modes, meaningful grouping. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original F04-AR06-08B; actual R0 independent cohort reviewer /root/f04_r0_review_b_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; current trace versus aggregate coverage, reset modes, meaningful grouping. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review F04-AR06-11B; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. current trace versus aggregate coverage, reset modes, meaningful grouping. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Changed body retested exactly; .06 main plus editor SVG variants accepted with explicit asset-pin rebind and unchanged geometry/semantics. No density diagnostics for either shell. Prior feasibility F04-AR07-02B retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.65/100. current trace versus aggregate coverage, reset modes, meaningful grouping. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Individual current learner probe NOT_RUN; separate actual .04 pilot contaminated, no empirical learner PASS. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Fresh exact R2 definition/mode/journal and three-step learner action visually distinguished in both shells. Live map asset binds exact dim/hash and matching overlays; wrong/valid/reject, New Test Case clears current journal preserving aggregate, Clear All returns to Single, accessible paper fallback. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 3,
    "sha256": "5ce54f00183ae95810fd0ffe99c71a2caa95f2e753bd676ce4d6173f7157a3b4",
    "observation": "Current exact confirmed artifact PDF SHA; all 3 A4 page pixel hashes match prior independently visually inspected actual browser downloads (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```

```lesson-quality
{
  "unit": "foundation-f04-white-box-test-techniques:vi",
  "mode": "lesson",
  "source": "9e96e4a3b16487e34f2583a345d4668e625e426b8dd95baf7da71f699a9d6ce5",
  "summary": "b64557c0f0eb4922b3f9451858244fbd1f1692d2ab4d9289d38f743e3038e48d",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/white-box-test-techniques/": "692bf2d01d10b6765c06b05068aaeec9dae4dedb30e4be6845305ce84c117cc7",
    "/en/learn/foundation/test-analysis-design-fundamentals/white-box-test-techniques/": "692bf2d01d10b6765c06b05068aaeec9dae4dedb30e4be6845305ce84c117cc7"
  },
  "producers": [
    "F04-AR02-02",
    "F04-AR03-02B",
    "F04-AR04-02C",
    "F04-AR05-02C",
    "F04-AR05-SHARED",
    "F04-AR01-03",
    "/root/f04_ci_split_ar05",
    "/root/f04_r0_author_b",
    "/root/f04_r0_layout_ar05"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by F04-AR06-05, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. statement and branch coverage and CFG currentSrc. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original F04-AR06-08B; actual R0 independent cohort reviewer /root/f04_r0_review_b_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; statement and branch coverage and CFG currentSrc. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review F04-AR06-11C; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. statement and branch coverage and CFG currentSrc. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Earlier independently reviewed actual learner body, referenced learning assets and Summary resource are byte-identical to exact current candidate; current full-document stylesheet wiring changed harmlessly and current artifact reproduces the lesson scope. Prior feasibility F04-AR07-02C retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.50/100. statement and branch coverage and CFG currentSrc. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Individual current learner probe NOT_RUN; separate actual .04 pilot contaminated, no empirical learner PASS. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Actual code/diagram alignment and runtime comparison: wrong prediction keeps actual outcomes, T/F individual/aggregate, 5/5 branch union after both, current clear retains aggregate, both graph tiers and paper fallback exercised. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 3,
    "sha256": "c50837875df1dde46785e2e05c789cc59b9a335066507047b31552cfa3990400",
    "observation": "Current exact confirmed artifact PDF SHA; all 3 A4 page pixel hashes match prior independently visually inspected actual CI browser outputs (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```

```lesson-quality
{
  "unit": "foundation-f04-experience-based-testing:vi",
  "mode": "lesson",
  "source": "b86c3abd3f73be8db118c76b237dda1bb18e79518bbf7f5fc4eae39f0d4c0f0a",
  "summary": "4244cd83fe886361c3a23dd0c79fa304480229d4de08a0dbe35c728912530138",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/experience-based-testing/": "65353483a459896510a89fbf3c16640bf1d670df7e3a6a2ce3d201c3dd8cf7ae",
    "/en/learn/foundation/test-analysis-design-fundamentals/experience-based-testing/": "65353483a459896510a89fbf3c16640bf1d670df7e3a6a2ce3d201c3dd8cf7ae"
  },
  "producers": [
    "F04-AR02-03",
    "F04-AR03-03",
    "F04-AR04-03",
    "F04-AR05-SHARED",
    "F04-AR01-04",
    "F04-AR05-07C",
    "/root/f04_ci_split_ar05",
    "/root/f04_r0_author_c"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by F04-AR06-06, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. hypothesis, observed evidence, checklist and explicit QP oracle. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original F04-AR06-09; actual R0 independent cohort reviewer /root/f04_r0_review_c_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; hypothesis, observed evidence, checklist and explicit QP oracle. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review F04-AR06-12; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. hypothesis, observed evidence, checklist and explicit QP oracle. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Earlier independently reviewed actual learner body, referenced learning assets and Summary resource are byte-identical to exact current candidate; current full-document stylesheet wiring changed harmlessly and current artifact reproduces the lesson scope. Prior feasibility F04-AR07-03 retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.45/100. hypothesis, observed evidence, checklist and explicit QP oracle. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Individual current learner probe NOT_RUN; separate actual .04 pilot contaminated, no empirical learner PASS. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Actual visual distinctions among experience-based techniques, native wrong/correct reasoning prompt, readable completion and evidence/oracle example; default and reveal inspected with headings and keyboard focus. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 2,
    "sha256": "587c78ea8c4907c6bdaae1ddb00f3a2f8102cd05f9453dcedf74513191d5a65e",
    "observation": "Current exact confirmed artifact PDF SHA; all 2 A4 page pixel hashes match prior independently visually inspected actual CI browser outputs (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```

```lesson-quality
{
  "unit": "foundation-f04-collaborative-test-design:vi",
  "mode": "lesson",
  "source": "9f35aa049b3a278aa49af092cd5ead0c34acaa856d1b5ba8b90edd5fcc881b9f",
  "summary": "9c293c7897d98307b29e741428b2761f0e3451f6f7742cde1c27a7edcff8cec8",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/collaborative-test-design/": "ddcfd4aa410126ca9216b22ed56a5b2f945758919606f7c88c98894dea54561f",
    "/en/learn/foundation/test-analysis-design-fundamentals/collaborative-test-design/": "ddcfd4aa410126ca9216b22ed56a5b2f945758919606f7c88c98894dea54561f"
  },
  "producers": [
    "F04-AR02-03",
    "F04-AR03-03",
    "F04-AR04-03",
    "F04-AR05-SHARED",
    "F04-AR01-04",
    "F04-AR05-07C",
    "/root/f04_ci_split_ar05",
    "/root/f04_r0_author_c"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by F04-AR06-06, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. collaboration, acceptance criteria and DoD. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original F04-AR06-09; actual R0 independent cohort reviewer /root/f04_r0_review_c_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; collaboration, acceptance criteria and DoD. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review F04-AR06-12; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. collaboration, acceptance criteria and DoD. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Earlier independently reviewed actual learner body, referenced learning assets and Summary resource are byte-identical to exact current candidate; current full-document stylesheet wiring changed harmlessly and current artifact reproduces the lesson scope. Prior feasibility F04-AR07-03 retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.60/100. collaboration, acceptance criteria and DoD. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Individual current learner probe NOT_RUN; separate actual .04 pilot contaminated, no empirical learner PASS. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Actual 3Cs/INVEST semantic figures and criterion versus Test Case progression, keyboard native answer conceal/reveal, boundary distinction preserved and both fallback/VI default layouts. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 2,
    "sha256": "86f1bc7106f7b0df38baf51badd93b226f921a4a0e9f3e334e9cbba9008c9c30",
    "observation": "Current exact confirmed artifact PDF SHA; all 2 A4 page pixel hashes match prior independently visually inspected actual CI browser outputs (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```

```lesson-quality
{
  "unit": "foundation-f04-acceptance-test-driven-development:vi",
  "mode": "lesson",
  "source": "5ce74c986a43de60c2f5f4bb5e239b9744ca421ef5234d139a16c4bf732a0267",
  "summary": "a37576d7271d50b3cf267cfdca472ee485850ca15798371a1d96c53b16088b09",
  "candidate": "44a4900b44c9f59c4b896dd357d4db17e4f7fd92",
  "product": "0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8",
  "artifact": "https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948",
  "rendered": {
    "/learn/foundation/test-analysis-design-fundamentals/acceptance-test-driven-development/": "ad227b41aa95610e9de9169152f37562a17fec46613988ee7d85883c5cccd27d",
    "/en/learn/foundation/test-analysis-design-fundamentals/acceptance-test-driven-development/": "ad227b41aa95610e9de9169152f37562a17fec46613988ee7d85883c5cccd27d"
  },
  "producers": [
    "F04-AR02-03",
    "F04-AR03-03",
    "F04-AR04-03",
    "F04-AR05-SHARED",
    "F04-AR01-04",
    "F04-AR05-07C",
    "/root/f04_ci_split_ar05",
    "/root/f04_pp01_ar01",
    "/root/f04_pp02_ar02",
    "/root/f04_inline_cp04_ar03",
    "/root/f04_inline_cp05_ar04",
    "/root/f04_inline_cp07_ar05",
    "/root/f04_r0_author_c"
  ],
  "reviews": {
    "CP-03": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior independently verified design by /root/f04_pp_ar06, preserved in immutable ba3/e878 evidence. Current exact scoped AR06 applicability review: approved storyboards, concepts and learning intent preserved; five owner imports change no authored bodies or tasks, all 20 actual canonical bodies and 90 teaching assets matched prior reviewed content. R0/QP changes do not add outcomes. ATDD B02 rule terminology, exact Workshop and three real feedback states. Independent final R3 product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a."
    },
    "CP-04": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior original /root/f04_pp_ar06; actual R0 independent cohort reviewer /root/f04_r0_review_c_ar06 and scoped corrective retests. Exact current AR06 confirms revised text, rendered body, all standalone Summary inputs and protected outcomes/checks; ATDD B02 rule terminology, exact Workshop and three real feedback states. Current 44a only explicitly clarified .08 Quiz premise, no lesson source change. Expert receipts 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 and df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5."
    },
    "CP-05": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Prior scoped representation review /root/f04_pp_ar06; independent R0/R1 source and real render rebind affirm representation by learning intent, figure captions/labels, current feedback and Summary. ATDD B02 rule terminology, exact Workshop and three real feedback states. Actual 20 canonical bodies/90 linked teaching refs and all ten Summary resources equivalent across isolation, with complete five actual renewed learner packets equal; new exact official sample inspected by independent AR07. Scope unchanged, no new representation quota."
    },
    "CP-06": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Actual independent current scope: Changed body/PDF retested exactly; three real steps and native Workshop answer separation preserved; Summary regenerated. Prior feasibility /root/f04_inline_cp06_ar07 retained where unchanged. Current final official 44a artifact authenticated, all affected native widths actual; F04 owner boundary separate independent AR07 scoped isolation PASS, no engine/logic change."
    },
    "CP-08": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp08_lock_ar06",
      "observation": "Independent exact-product expert educational rebind 99.65/100. ATDD B02 rule terminology, exact Workshop and three real feedback states. Actual bodies, teaching assets, rendered controls/reveal and Summary/PDF evidence reverified; current R3 bank premise aligns existing .08 taught distinction and does not alter authored lesson. Current product applicability receipt d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a. Individual current learner probe NOT_RUN; separate actual .04 pilot contaminated, no empirical learner PASS. Prior successful expert/Workshop evidence retained only for demonstrated applicable source. Strict isolation and actual model telemetry UNKNOWN."
    },
    "CP-09": {
      "result": "PASS",
      "reviewer": "/root/f04_r0_cp_render_ar07",
      "observation": "Current exact authenticated 44a artifact 17959687948: actual VI/EN fallback 1440 light/390 dark PASS, applicable family-width 320 PASS and full visible/asset checks; zero density/technical render issues. Fresh exact terms in B02 rules, learning table and .10 Summary. Actual ScenarioChoice all three before/feedback steps function; closed Workshop hides reserved solution and native keyboard opens/recloses, actual published reviewer-only feedback text byte-equal to prior source. All 534 artifact refs verified, 88 family clips, 26 actual A4 pages. Current official candidate machine FAIL only old review binding; this is independently observed technical scope, not aggregate CI PASS."
    }
  },
  "pdf": {
    "result": "PASS",
    "pages": 3,
    "sha256": "92bd5608c5336df95bcb5c8f525059e7d1d183ab8a03f53510fc4dacf3c75d00",
    "observation": "Current exact confirmed artifact PDF SHA; all 3 A4 page pixel hashes match prior independently visually inspected actual browser downloads (110dpi RGB), preserving heading, example/table labels, links and visible footer. No clipping, broken glyphs or references-only page."
  }
}
```


### 2026-12-27 08:36–08:44 ICT — CP stable handoff, QP/PP intake

PO-approved CI partition exact `486dd657923daeef31c24964608a3cde5ebc41e2`, independent AR07 scoped review PASS, actual prior both archives below cap and aggregate fail-closed until ten independent bindings added. [Exact CP binding record at 5608628](https://github.com/dnk22/tester-roadmap/blob/5608628c59264bc16b8cf31e5955e501242d82b3/execution/tasks/active/F04-DEVELOPMENT.md) contains exact per-lesson evidence; current CP source head `5608628c59264bc16b8cf31e5955e501242d82b3` tree `85f835d2a8268f6464d7f09c2e751cf689633eb7`, product `1cdf3c390c76fd07de5e9449a72ceec4b3c919bfbf502f8722b37148887038d8`. Independent `/root/f04_ci_split_ar07` stable CP01–09/CP-QG01–10 handoff PASS; [Website CI 52037920088](https://github.com/dnk22/tester-roadmap/actions/runs/52037920088) all three jobs SUCCESS (53 docs/421 unit, 10/10 bound gate, 74/74 browser, 4 overview); [Database CI 52037920075](https://github.com/dnk22/tester-roadmap/actions/runs/52037920075) all four jobs SUCCESS; authenticated candidate17947114239 59,865,660B and fixture17946344280 13,261,029B, independent CRC/hash/content validation both under existing cap. CP08 expert-only PASS, actual learner contaminated/NOT_VERIFIED/comparison NOT_RUN. No material remaining CP finding. PR #118 Draft remains, no publication/merge.

QP01 producer `/root/f04_qp01_ar01` brief SHA256 516c163553cc35951d533f7308ee7b6a66c1cc25ba2ec7a5b4da25b51c2b6645; exactly independent AR06 `/root/f04_qp_ar06` baseline locked and receipt 21cd83585383610df4b2efb21d45dd655e71db77c798cd17eec612949e97df16 PASS (30 local/14 CTFL/five K3, no material findings; .05 N/A stock-status precision P3). QP02 actual AR02 `/root/f04_qp02_ar02` assigned. PP01 producer `/root/f04_pp01_ar01` brief SHA256 6b2f009c12652f056834bd7628da94a4be126d60d7a867231d512a24a75882b0; independent `/root/f04_pp_ar06` PASS98.8, selected one inline integrated Workshop (not standalone/external/none), verified current registry cannot provide generic artifact engine; no additional architecture. PP02 actual `/root/f04_pp02_ar02` design SHA256 fe753dcdf5728c271c5d86b137092d51d9ee3726a5ef49da16fe90fd52942c0e returned, independent review pending; scenario/evaluation scoped to selected inline CP-owned route after verified design. Actual separate children, requested Sol Ultra and telemetry UNKNOWN. No QP/PP product source yet; current exact CP anchor retained, combined product fingerprint/affected CP and all mandatory gates to reverify. No new task/PR, no merge or hosted mutation.


### 2026-12-27 ICT — QP/PP source checkpoint, combined exact verification pending

QP01 and QP02 independent stage PASS (QP02 R1 independent SHA256 8fe80895f3441379832c2be1f2707f7b002d418aeb4a52b786a7b03e676114f0). 105 Draft v1 authored questions, 10 lesson bank files and 11 designated configs (five per lesson, ten for module; not an artificial quota). Actual separate AR03 authors A/B/C/D and config-only, independent AR06 A/B/C/D answer-hidden R0 locks before reveal (all105 intended keys matched but material flags corrected); exact R0 prepared source `3fd6edc6cf74528d97a114a1c0fd4bd5eb31539e` tree `6e9ec18ac71a224f0be9f215e18d936e8d1fc04f`. R1 scoped 16 affected items in five files only: A seven state/display, cross-item cue, missing pairs, exact transition; B q07 state-count discrimination; C eight (two ambiguity fixes and six actual ordered Guest ALL cue permutations). Independent fresh answer-hidden R1 A/B 8/8 and C 8/8 exact match; final affected receipts SHA256 a95ff4508e5ff4e4c082b2f15e6ee885cbe081115b6f8c048a4546d5218c8e5d and fa3aeb06eef690510320e30b1ada61894d2953d9d40fb787fd99d636fa6127e9, prior unaffected rows byte-identical; all ten independent QP04 PASS. No observed answer-key exposure; not empirical learner or enforced isolation. Exact prepared QP R1 `784c2cc8325886330b3a9612ac914386235eca0a` tree `979e219b1bcaaae4c1096b12050d683c5ff13014`, actual distinct nonauthor QP05 `/root/f04_qp05_ar07` PASS scoped technical receipt SHA256 fe1bc75b10b3105d099de4ad3b54997b6ee15d67cbb8c5c47a3edfd9c9e1c0c8: frozen install, questions:validate 700, format21/21, 421 unit, normal build188 HTML/19,899 links and artifact429, 495 output files incl104 gzip plus315 sentinels no leak, all595 prior untouched, unchanged release manifest and no-network import NO_CHANGE,33 sampler+2 negatives, 100+5 presentation; 4/4 actual isolated Quiz browser VI/EN desktop/mobile with synthetic local RPC only, no tracked fixture edit or Hosted/DB changes. QP06 AR08 independently reviewing; final combined validation remains pending.

PP01 PASS98.8 and PP02 PASS99.2 selected one inline integrated Test Design Workshop appended F04.10, standalone/external/none not selected; standalone PP03–08 branch N/A per actual conditional route, affected CP gates required. Actual independent CP03A/B 99.35 with locked expert 12/12 scenario solve before reveal, CP04 99.6, CP05 99.55 and independent AR07 CP06 technical PASS receipt SHA256 18bcc8f6018871084d4d6453fda795005d2d7a637243378060607f2d0f3dd61f. Exact reviewed append 130 lines, 12,033B SHA256 e0e471bb6c13fc24baca2592bf8b2c7779cbd5fd48eda68415d53c55590e7b3c, original full prefix and standalone Summary retained. CP06 actual 24/24 Chromium contexts and 20/20 existing whole lesson interactions, PDF actual three pages, no material feasibility issue. Actual AR05 source producer `/root/f04_inline_cp07_ar05` completed exact same append blob b680bd9adecf5ea1e8dd96f0d7b73c05ff305ae4 (source SHA56eaec91f07b82df56f2691cbcbec49b86304fed916f39c526cbf827d8e68548); actual compiler/format/diff/pass and noindex. CP07/08/09 final exact affected review and all 10 artifact fingerprint rebind pending. Previous binding records remain historical and stale for changed product until new actual eligible artifact and independent rebind; do not treat prior CP clearance as full combined PASS. Requested Sol Ultra, runtime telemetry UNKNOWN. No merge/publication/Hosted mutation.


### 2026-12-27 ICT — combined exact candidate rebind and Module Execution Report snapshot (pre-final audit)

Exact combined feature source [8e3cef9](https://github.com/dnk22/tester-roadmap/commit/8e3cef9ecfcd1fd2954669602490aef631cb16a7), tree b73840224c2ae8575d1443ba3d948a6cd323c87b, product 1db14a366f26667a37c8ee2306bdc2df16fbfc239cd157b539452db234cb09f3. Current 10 receipt blocks above replace prior stale product bindings; immutable historical [5608628 CP binding record](https://github.com/dnk22/tester-roadmap/blob/5608628c59264bc16b8cf31e5955e501242d82b3/execution/tasks/active/F04-DEVELOPMENT.md) preserves prior exact values and evidence. Actual [Website CI 52043462843](https://github.com/dnk22/tester-roadmap/actions/runs/52043462843), tested merge 5a47746d3f1ec90476fdcb99774a1f40243bc6f1, regression SUCCESS / candidate FAIL only old product bindings (10, plus .10 source/render) / validate FAIL correctly. Actual [Database CI 52043462883](https://github.com/dnk22/tester-roadmap/actions/runs/52043462883) all four SUCCESS. Independent actual authenticated [candidate artifact 17950260049](https://github.com/dnk22/tester-roadmap/actions/runs/52043462843/artifacts/17950260049) 62,244,463 B SHA256 843a4ba5a20d7b4d024702c485ff10008c1f42b9bd3e889b3a5cad541044d03c, CRC535 entries (524 PNG,10 PDF,1 JSON), 534/534 hashes,88 native clips and 10/10 actual route binding checks; 74/74 browser stages and 4 Overview states, zero density/inspection per actual artifact. Independent reviewer personally inspected current desktop/mobile VI/EN Workshop reveal, both tables and all headings/control states, no material finding. Nine unchanged lessons' 18 rendered routes identical, all10 Summary unchanged, 29/29 A4 PDF text and rendered pixels identical prior personally reviewed official artifact. .10 original 28,783B prefix exact; existing four canonical interactive/six representation descriptors preserved and one native Workshop disclosure appended; actual affected CP07 4/4 full locale/viewport views,20/20 interactions,4/4 narrow no-JS/touch, same 3 PDF pages. Independent current scoped CP09 and PDF PASS; actual pinned production readReceipts/checkReceipt/matchesArtifact/evaluateUnit verified all10 proposed current receipts MACHINE_PASS in memory, real official CI still required.

QP06 independent actual AR08 PASS at 784c2cc (receipt SHA256 ff4cad3565baebca995f20d55b7cc05443999167fd8e44842de89074172de1ca), no P0–P2, exact 21 paths,105/105 R0 +16/16 R1 locked keys,89 unchanged; 30 local/14 CTFL/39 model items across all five K3, no cross-bank or Workshop/reserved collision. Actual combined exact AR07 QP05/browser receipt SHA256 bfcc2e7dbee188b04f4ad8715192e62b344376ad7b276cfcb40260368bbec99d: 700 actual questions validate,421/421 unit,21/21 formatting, normal build188/19,899 links, actual 495-file inc104 gzip and315 sentinel anti-leak, no F04 routes/questions/explanations on normal output, actual importer NO_CHANGE 595 preserved and no hosted write, 105/105 source-specific Guest ALL order plus negative and stock browser regression, all four real synthetic isolated Quiz journeys VI/EN ×1440 light/390 dark PASS, actual taking/result/review 12 images, no outside network or real account. Preview Pack Quiz component TesterLab-F04-Quiz-Isolated-8e3cef9.zip 1,469,992 B SHA256 807c2c41149f2054279e6fc7409e92a9207a5268436ca9605754347ac37f0c88, actual CRC15 entries and exact 12 image hashes. Delivered owner as downloadable ChatGPT attachment at 09:36 ICT; no private data. Official lesson/overview/Workshop/PDF component linked above with actual route/state manifest. Organized pack completion and final exact product/audit acceptance remain pending; do not infer PO acceptance from delivery.

#### Agent Registry
Actual prior CP assignment identities, scoped owners, model requests and returned evidence are recorded in this same Task Record's earlier live ledger and immutable prior CP handoff; retain all stages and revisions. Subsequent actual registry (requested GPT-6.2 Sol Ultra, actual runtime model/effort UNKNOWN across all because no telemetry; no Work/Codex fallback):
- CI: AR05 /root/f04_ci_split_ar05 producer, AR07 /root/f04_ci_split_ar07 independent technical/rebind; scope workflow and tiny no-applicable manifest only, no child remote writes.
- QP01 AR01 /root/f04_qp01_ar01; QP02 AR02 /root/f04_qp02_ar02; AR06 independent /root/f04_qp_ar06, both pre-reveal design baselines and stage reviews.
- QP03 exclusive AR03 /root/f04_qp03_a_ar03 (.01–03), /root/f04_qp03_b_ar03 (.06–08), /root/f04_qp03_c_ar03 (.04–05), /root/f04_qp03_d_ar03 (.09–10), /root/f04_qp03_assessment_ar03 (11 configs only); independent R0 AR06 /root/f04_qp04_a_ar06, /root/f04_qp04_b_ar06, /root/f04_qp04_c_ar06, /root/f04_qp04_d_ar06; R1 fresh separate /root/f04_qp04_r1_ab_ar06 and /root/f04_qp04_r1_c_ar06. AR07 /root/f04_qp05_ar07 independent technical, AR08 /root/f04_qp06_ar08 independent QP final source review.
- PP01 AR01 /root/f04_pp01_ar01; PP02/affected CP03 AR02 /root/f04_pp02_ar02; AR06 /root/f04_pp_ar06 independent PP01/02 and affected CP03/04/05/08; CP04 AR03 /root/f04_inline_cp04_ar03; CP05 AR04 /root/f04_inline_cp05_ar04; CP06/CP07 independent AR07 /root/f04_inline_cp06_ar07; CP07 source AR05 /root/f04_inline_cp07_ar05; distinct actual learner /root/f04_workshop_learner (fork_turns=none, learner only), no producer/reviewer authority. All source-writing children provided exact manifests, no authoritative metadata/remote writes.

#### Assignment Log
Actual dispatches/returns in 08:05–09:36 ICT resumed same F04 parent after PO approval and stable CP; exact seconds only when observed, no invented timestamps. CI AR05/AR07 R0 producer 128 vectors, independent353, exact branch486dd65, both 15m and 64MiB unchanged; current prior run actual QA then CP handoff5608628 (immutable link). QP01/02 after CP verified, independent QP01 PASS and QP02 R0 two material findings corrected only 4 slots R1, 101 preserved; actual final R1 design SHA256 1aedc6aada02a0ec638fb6df31b4561d782038769fc0421ead7594c7b5435f40 and independent receipt above. QP03 separate actual manifest paths and response identities frozen; bank R0, QP04 independent answer-hidden before reveal, material A .01/.03, B .06, C .04/.05; D, .02/.07/.08 PASS. R1 16 items, exact same 105 IDs/version1/keys, independent new locks and closure; archive source R0/R1 Git SHAs above. AR07 actual technical exact R0/R1 and combined rebind, AR08 QP06 PASS. PP01/02 after CP verified independent; inline conditional selected, prior standalone path N/A not a waiver, affected CP03 exact separate 12/12 locked expert solve, no CP/PP circular dependency. CP04/05 AR03/04 producer and separate AR06 independent gates, CP06 actual technical feasibility 24/24, CP07 exact append only AR05 and independent AR07 technical; actual affected CP08 learner and expert; current AR07 official CP09 artifact. Earlier CP record contains all exact prior phase attempts and scoped correction receipts; no restarts. All launched assignments and terminal/current outcomes as recorded; attempted additional QP03 assessment launch denied by actual runtime thread limit, no worker created; after prior worker returned, actual launch successful. Additional QP04 C launch initially denied at capacity, waited for worker return then actual successful; no quota probing or substituted review.

#### Role Compliance
Mít performed only orchestration, exact approved scope/pinned Git readers, actual expected-head index/record and feature refs, mechanical manifests/blob compare/tree assembly, CI polling and evidence transfer/attachment. No substantive Mít design/coding/test/review/PASS. AR01/02/03/04/05 outputs bounded and independently verified, no overlapping source paths, source branch normal FF only; no force, no main/PROD/Hosted DB, no new dependency/engine or new task/scheduler. Actual producer and reviewer role separation tracked; local isolated build and synthetic Quiz profile test-process only, no committed fixture/normal output change; no hidden authority from graph. Explicit actual PO approval 08:05 for CI packaging; no quality gate or cap waiver.

#### Workflow Compliance
Existing CP01–09 scope verified at 5608628; QP/PP parallel only after actual prior stable CP gate. QP01–06 all actual independent scoped gates, R0/R1 recorded; applicable final combined rebind checked. PP01/02 independent, selected inline scope follows affected CP03–09; standalone PP03–08 branch genuinely N/A, not skipping actual scenario/evaluation, authoring, presentation/technical/learner evidence. All applicable current learner journeys, normal Draft exclusion and exact CI gates required; current stale-bound CI FAIL preserved, final official rerun pending. MP-01 exact representative Overview/ten full-pages/meaningful changed inline and actual local synthetic quiz taking/result/review, 10 PDFs; mark organized pack/accessibility and exact final source rebind when finished. AR08 final product and distinct audit verdicts pending.

#### Independence Audit
All substantive producer/reviewer pairs distinct actual children, independent QP04 R0 locks before actual keys, new nonauthor R1 solvers only affected packets before reveal. Exact 105/105 and 16/16 intended key match does not equal gate by itself; material findings actually corrected independently. CP08 original ten learners contaminated and rejected, expert-only PASS separately. Affected Workshop actual separate /root/f04_workshop_learner fork-none returned substantive WP01–05: 5/5 independent supported comparison, no observed external lookup/contamination, strict isolation/model/effort UNKNOWN. Actual unedited raw SHA256 b134b0254d2cb8362cb1381df14faea38815b66db7f7e04c8b3df359babff097, locked probes SHA256 975d06535cb889942364fc74c9156605b19355b21ccbd799c4c88e569117ba9d and sealed key SHA d2e1d30c6c162213e1532c7e6e336a5ab62910601559ccbafe0d8fa9bd8f19fe, actual compact render SHA a1c74e2380c4bbea54f734d327755e8fb309039f5fe8467eed2997d85ef090f4, reversible full render independently verified. Affected expert PASS99.75 receipt SHA c49c8dd580b4259e434bb20263f38cb8f2db3d47be47945a9bbf7da44ec36014. Original ATDD contaminated result stays NOT_VERIFIED/comparison NOT_RUN. Reviewers' exact sources and output evidence in prior/above bindings. No empirical novice study or enforced isolation claim.

#### Deviations
Earlier timeout/oversize blocker resolved by authorized CI split; prior failed/contaminated/stale gates retained explicitly. Temporary R0 Chromium shim missing binary, no capture/NOT_RUN; changed actual runtime Chrome for Testing successfully ran four R1/combined isolated real journeys. Official current fixture allowlist remains F02/F03; F04 Quiz verified with MP01-authorized local isolated exact-copy preview, in-memory test profile and synthetic RPC, tracked source/normal build untouched; no Hosted/real mutation. No unresolved material content defect observed by independent reviewers. Final actual exact combined machine CI, organized Preview Pack, independent integrated AR08 product/ER05 audit and ER06 handoff remain pending; no Ready/merge/publication. PO approval still required.


### Final frozen Module Execution Report addendum — 2026-12-27 ICT (ER-05 input)

**Actual exact CI and MP:** [Website CI 52045470268](https://github.com/dnk22/tester-roadmap/actions/runs/52045470268) all three jobs SUCCESS, actual checkout merge 56029b1a22f32f0a38b30aa75984121ad10efeb3 into e12cf327 (compare zero changed paths versus a5d09ed6); 53 docs,421 unit, normal build/exclusion, actual fixture pipeline and 10/10 CP-QG10 MACHINE_PASS. [Database CI 52045470321](https://github.com/dnk22/tester-roadmap/actions/runs/52045470321) all four jobs SUCCESS. AR07 independently downloaded [candidate artifact 17950850685](https://github.com/dnk22/tester-roadmap/actions/runs/52045470268/artifacts/17950850685) 62,213,890 B SHA256 569005e8f31b335a88eee936ea1b35bd5bce3cc12dd6a2e47ee5a2a85c3e05a4, CRC535 unique entries/all534 refs verified, all ten current receipts bound to prior official17950260049, zero issues, 74/74 actual browser stages and four Overview states. Current ten sources/Summaries, all20 rendered route hashes and 29 A4 PDF page text/pixel exact compared reviewed pack; 445/524 PNG exact byte equal, other79 actual machine-verified regenerated captures (do not claim all identical); actual all four Workshop captures identical. [Fixture artifact 17949743409](https://github.com/dnk22/tester-roadmap/actions/runs/52045470268/artifacts/17949743409) 13,263,121 B SHA256 c1af08cfc48c025ccd10ec35e6bcead0ef3aa015ce9ea926dc0ba7382ff1bb79 CRC235, seven isolated fixture units exact. Both under unchanged 64MiB. Current product 1db14a366f26667a37c8ee2306bdc2df16fbfc239cd157b539452db234cb09f3.

**One organized MP02 Preview Pack:** [Download TesterLab-F04-Preview-Pack-8e3cef9.zip (PO private Library)](https://chatgpt.com/library?file_id=libfile_3c0b26af219c81919cb4c185cab08473&account_id=personal) — 63,803,671 B SHA256 5f6754166ae405f16e32e8ade04e2f68cce37f3fa9b6ed8c024a87492f264b0e, actual 552 unique CRC-clean entries, 550 upstream byte-identical raw files plus README and organized manifest. Exact source 8e3cef9 is product-identical with a5d09ed6; all Overview/10 lesson captures desktop1440/mobile390 and representative 320, VI/EN fallback, light/dark, meaningful native/interactive states and Workshop, ten Summary PDFs/29 A4 pages, 12 taking/result/review Quiz captures from four isolated synthetic local actual journeys. Coverage/limitation manifest SHA256 f7d2f84fc23fe7c64fe7ebe6e406b80bb9356f37235105ef3df2746b944ceca8; README SHA256 baabf26d26b3360a7c063408ffe30320c774e8d4262c5448473660575800ce2b. Actual source comparison/pack verification by independent AR07; owner Library saved (actual size and ID verified) and private download link delivered 09:39 ICT. Independent AR08 personally reopened exact pack and checked 550 hashes/552 CRC, 536 PNG signatures and dimensions, 12 Quiz captures and all29 A4 pages. No claim PO has opened/accepted. Hosted/production not affected. Public CI upstream source evidence remains linked; no private access token or learner data in package.

**Current independent Overview educational re-verification:** original historical Overview producer F04-AR03-OVERVIEW, actual recorded R0 RETRY LANG/.09 signpost and R1 PASS, R1 note 12,612B FNV1a32 65ed835c; original verifier unique identity UNKNOWN in retained historical ledger (do not invent or imply retroactive identity). Current distinct nonauthor /root/f04_pp_ar06 actual scoped independent PASS on a5d, receipt SHA256 a42c4f2a63a0a07ea6488c606e2c0d08d25e752449acaad889af676f05faf5e4: actual original/current Overview blob34a5533607d764b35dbf0a00d252d256bc9aada2 and source SHA297dc2c0faa7b5229dcdeedd8d6e5f11ae802d22dd9f7db03eebc203124edb80 identical, all ten ordered actual signposts and .09 precise corrected wording, four actual VI/EN desktop/mobile inspected, 40/40 actual lesson-link HTTP200, no material issue. This resolves current Overview evidence, not historical missing identity. Nonblocking P3: Draft-only Overview 0 published lessons header while ten Draft links visible, explicit Draft warning, source unchanged; not an approved shared UI change.

**Original CP08 actual distinct learner registry** (verified from individual independent per-lesson receipts; exact times UNKNOWN; all actual fork_turns=none, requested Sol Ultra, actual model/effort UNKNOWN; source/packet/key identities and educational receipts in earlier CP ledger):
- .01 /root/f04_learner01; .02 /root/f04_learner02; .03 /root/f04_learner03; .04 /root/f04_learner04; .05 /root/f04_learner05; .06 /root/f04_learner06; .07 /root/f04_learner07; .08 /root/f04_learner08; .10 /root/f04_learner10 — actual sole raw CONTAMINATED 12B each SHA256 972db1b7ce21f5ec244e5c9fed95efbf568f11edced769950d904210feab969f, no answers, comparison NOT_RUN and learner NOT_VERIFIED. .05 initial actual packet incomplete visible X/dash plus parallel AX; corrected actual distinct /root/f04_learner05r1 full input, same raw contamination, no learner PASS.
- .09 /root/f04_learner09 R0 raw163B explicitly extra relevant context/no answers, NOT_VERIFIED, comparison NOT_RUN; scoped expert R1 corrected actual source/review, no unchanged learner retry. Actual Workshop /root/f04_workshop_learner separate affected scope returned substantive 5/5 supported comparison (raw and locked hashes above), no observed lookup/contamination, strict isolation UNKNOWN. Not retroactive original learner PASS. No novice empirical claim.

**QP04 individual locked answer identity mapping** (original lock then actual key reveal, not raw keys):
- A R0 /root/f04_qp04_a_ar06 31 items SHA256 58cea9bd0c12772f9d785c859ea367f565a4298f3c3eabfc5b6fa5f569fb00be, review b60e3c648f1d7c1cf19fcc9a2e12be1076b21faffede3f07891178588e53e164.
- B R0 /root/f04_qp04_b_ar06 31 items bc80a747775b217cf6370d3eed578421f92bed0e1fc59852c52380aa0a43baa5, review 213ee8f45dac315421d9481453e91e4c2fa43ed55bf65008a5ca1362f81919af.
- C R0 /root/f04_qp04_c_ar06 22 items 44db806d9289fb83032b232e265cc2966b69bf9855caeb98509522739bda74cf, review 9d4be3ca350ec994884dd7cfe506bddaafce74dba786809dbb865bb3943fa654.
- D R0 /root/f04_qp04_d_ar06 21 items 3fc902f35ecc5a1b3e86e0774539599b847a3af3c1a66fb8fe10daefa00b6e28, review 786e70181410173d222fb169a6957f6e8c590227433c519a1ece2cc30244facd.
- A/B R1 fresh /root/f04_qp04_r1_ab_ar06 8 items dbcf6c54b0df2005fe7dd86505cd7ca5748b44ee636f9c5ab9104afe2885feb5, review a95ff4508e5ff4e4c082b2f15e6ee885cbe081115b6f8c048a4546d5218c8e5d.
- C R1 fresh /root/f04_qp04_r1_c_ar06 8 items 1443a57fc5589b9a6774b618480b91ad351a982cec9d045a9e144feb5f9a202f, review fa3aeb06eef690510320e30b1ada61894d2953d9d40fb787fd99d636fa6127e9.
Actual independent QP04 R0 105/105 key match but material findings, targeted R1 16/16 key match and exact closure; QP06 independent source/audit actual evidence corroborates; no strict isolation or empirical learner claim.

**Actual PP handoff:** selected inline only; verified affected CP03–09, actual Workshop main states in pack, exact optional learner-owned case + native comparison, no new practice engine or separate tracked standalone exercise, no artificial standalone PP03–08. Actual PP01/02 plus affected CP and separate real Quiz/normal exclusion all independently validated at product-identical a5d. CAP-MODULE-QA applicable CP/QP/PP and exact current actual CI covered; no unresolved material issue observed.

**Actual final AR08 assignments:** distinct nonauthor /root/f04_final_product_ar08 (final product review, dispatched 09:38 ICT, read exact actual product, no production authorship, scope product/MP/CI); /root/f04_final_audit_ar08 (ER-05 execution audit distinct, dispatched 09:38 ICT preflight while CI in progress; final frozen snapshot provided after actual CI and MP). Requested Sol Ultra, observed model/effort UNKNOWN. Neither source/metadata writer. Current Overview independent additional scoped re-verification /root/f04_pp_ar06 dispatched after audit preflight and returned exact receipt above; no product change. **Actual AR08 independent integrated product PASS** on a5d/product1db14… receipt SHA256 8efb8936b1277c02c12257e2a3fd88220f300a9e8db0e23b0d7fbd2f2283d1dc, all 14 objectives actual,24 independent semantic Quiz key checks across ten, actual full 29 A4 pages and relevant screenshot/Quiz/Workshop reviewed, all exact CI gates observed, no unresolved P0–P2. P3 only Draft Overview count and minor sparse PDF tail pages .05/.08/.09, no material missing content. No scope extension. ER-05 distinct audit verdict pending on this snapshot, final receipt append and exact current CI required; no PO acceptance, merge or publication.


### Independent Execution Audit receipt — 2026-12-27 ICT

Actual distinct nonauthor AR08 `/root/f04_final_audit_ar08` issued **ER-05 PASS** on immutable [f12c6c5c frozen report](https://github.com/dnk22/tester-roadmap/blob/f12c6c5cb027051c00ae0d7915efcd8c0743f039/execution/tasks/active/F04-DEVELOPMENT.md), tree 0e08c4459aa60c23de7023eaefead911c44dd6c9, report blob 75ce453761ba9c8dd95d11e00fb86ea6ce5c177e, report byte SHA256 039b2e8720c0607f308817300ea3a1671b0c510257c954b5690786fec8aa510d, product 1db14a366f26667a37c8ee2306bdc2df16fbfc239cd157b539452db234cb09f3 unchanged from fully CI-passed source. Actual independent receipt SHA256 246aab952ed4c4ddc10ea8c92df46ac8c85b03e586fbf13f9868fdf1e7fd1d78 (10,640 B). ER-01–04 accounted, actual assignments/roles/CP/QP/PP and scoped R0/R1 corrections, independent learner/answer-hidden locks, exact evidence and pack verified; no unresolved material execution deviation. Historical original Overview verifier UNKNOWN retained; actual current independent re-review closes current gate. Independently verified exact Git freeze/a5d parent and tree, record prefix and ten fences, actual three Website/four Database jobs, raw artifact identities, pack 552 CRC/550 evidence hashes, owner Library access item, independent product verdict separately. No fabricated identity, learner or telemetry; no merge/publication authority. The final mechanical receipt append preserves product and frozen reviewed record; ER-06/IN_REVIEW-ready remain contingent on exact current branch CI, safe ES transition/reconciliation and actual protections. Mít will wait before Ready; no PO acceptance yet.


### 2026-12-27 ICT — independent final review handoff, no merge approval

Actual [PR #118](https://github.com/dnk22/tester-roadmap/pull/118) open Draft, exact reviewed feature [39dd413e](https://github.com/dnk22/tester-roadmap/commit/39dd413e2b04663a7d39eeb6408324218e64625f) tree e8c3fab08dd0365ef41ae34ce938c68a8dbab810, product 1db14a366f26667a37c8ee2306bdc2df16fbfc239cd157b539452db234cb09f3. [Complete reachable Module Execution Report and independent receipts](https://github.com/dnk22/tester-roadmap/blob/39dd413e2b04663a7d39eeb6408324218e64625f/execution/tasks/active/F04-DEVELOPMENT.md) preserve all ten bound review objects, PO scoped CI decision, six ER sections, distinct product PASS and ER-05 audit PASS on frozen f12c6c5 with receipt SHA256 246aab952ed4c4ddc10ea8c92df46ac8c85b03e586fbf13f9868fdf1e7fd1d78. Exact [Website CI 52047097200](https://github.com/dnk22/tester-roadmap/actions/runs/52047097200) all three SUCCESS, tested merge 885f4db9e76400aa034050f645943e3a989695d8 tree equal; 53/53 docs,421/421 unit,10/10 MACHINE_PASS. Exact [Database CI 52047097235](https://github.com/dnk22/tester-roadmap/actions/runs/52047097235) all4 SUCCESS. Independent AR07 verified actual current logs, artifact metadata and same product; current raw not re-downloaded, prior same-product actual artifacts independently inspected. [Actual candidate artifact 17950159396](https://github.com/dnk22/tester-roadmap/actions/runs/52047097200/artifacts/17950159396) 62,283,283 B and [fixture 17950813887](https://github.com/dnk22/tester-roadmap/actions/runs/52047097200/artifacts/17950813887) 13,281,785 B under cap. [PO Preview Pack (owner Library)](https://chatgpt.com/library?file_id=libfile_3c0b26af219c81919cb4c185cab08473&account_id=personal) 63,803,671 B SHA256 5f6754166ae405f16e32e8ade04e2f68cce37f3fa9b6ed8c024a87492f264b0e, actual 552 CRC-clean, current product-equivalent source, independently inspected and delivered. Ten Draft lessons/Summaries,105 Draft question rows,11 assessment configs and one inline Workshop. No unresolved material finding, P3 preview-only count/spacing retained, model actual UNKNOWN. Canonical index IN_REVIEW pending final expected-head metadata reconciliation, PR remains Draft until latest exact reconciled CI and ER-06 readiness verified. No PO merge, publication, Hosted DB or PROD authority.


### 2026-12-27 ICT — F04-REFINEMENT-R0 execution intake

Verified actual dev `57d0f1c88d0ea47f5ef3067ee2a28a2bf657765f`, approved [phase refinement record at exact dev](https://github.com/dnk22/tester-roadmap/blob/57d0f1c88d0ea47f5ef3067ee2a28a2bf657765f/execution/refinements/F04-DEVELOPMENT.md), original candidate `ba3c6e29bad9835d3d4227f4f35c3c115645ed25`, same PR #118 Draft and exclusive existing owner, queue remains IN_REVIEW pending the corrections. Prior review evidence is historical; no new PASS. Actual live list only parent before launches. Five actual disjoint assignments launched after pinned bootstrap/role/approval read: F04-R0-A AR-03 `f04_r0_author_a` .01–.04 lesson/Summary/owned visuals; F04-R0-B AR-03 `f04_r0_author_b` .05–.07; F04-R0-C AR-03 `f04_r0_author_c` .08–.10 including inline Workshop; F04-R0-UI AR-05 `f04_r0_layout_ar05` four interactive families and shared preview count; F04-R0-OV/QP-PREP AR-03 `f04_r0_overview_qp_prep` Overview copy and read-only preliminary Quiz audit. Each requested GPT-6.2 Sol Ultra, fresh conversation, actual runtime telemetry UNKNOWN; no remote child writes or nested delegation. QP writes await verified CP handoff; independent AR-06/07 and distinct AR-08 product and audit reviewers pending. Actual cloud attachment succeeded but older checkout lacks candidate, children isolated or connector-based; no unsupported local evidence claimed. No final source correction or independent gate yet. Preserve prior full report and scoped seven-point authority, no merge/publication/Hosted DB.


### F04-REFINEMENT-R0 — source checkpoint (2026-12-27 ICT)

- Independent AR-06 `f04_r0_review_overview_ar06` R0 RETRY two lines and exact R1 PASS (Overview blob 2c36ff2adfc56d613e00dcc092b4c625c96f5a34; SHA256 b9c0daf662f8ddc73dd688197a7b54543e8a4caaf32bb143b5ce5f27458c17f8); actual render separately performed under AR07 scoped preview count. `f04_r0_review_a_ar06` separate R0 .01/.03 PASS and .02/.04 RETRY (oracle, white-box caveat, BVA premise/disclosure); R1 all four source PASS, 17/20 unchanged, 46/46 checks, full 171039B manifest SHA256 94cd24f2b05c32f3a821c5c3f4f463f5595f72482bda7917957a69b09fb588eb. `f04_r0_review_b_ar06` R0 .07 PASS, .05/.06 RETRY explicit merge scope, state/target/event and journal reset; exact R1 three changes, all three scoped source/SVG/PDF PASS, 9 actual A4 pages; .05 4→3 pages, third substantive 1436 body chars/2 refs. `f04_r0_review_c_ar06` scoped R0 .10 wide SVG overflow; R1 actual 270.1875px/289 budget vs 314.06, all three PASS exact final 12-path binding 9e6f062aede270e184672d8ed3243419346683943552ed8dcf48f6bc808daa45, 7 actual A4 pages (.08/.09 3→2, .10 3), Workshop task and expected evidence unchanged. All are scoped source/actual producer-relevant PDF results, not complete combined CP-08/09 acceptance.
- AR-05 `f04_r0_layout_ar05` exact R0 patch SHA256 74e7834f400f61807322385d3476bc080efef631ddc3401a81782d6cc3debceb, child bf4932355bb7468e9deb67629cbf4a7f79bbc710, independent `f04_r0_review_ui_ar06` PASS .03/.05/.07/count, RETRY .04 complete prompt and .06 current journal vs aggregate trace. R1 overlay SHA256 027ade9d0808c261bfa7190a3f802000f40330ff0d705319ff14d90b90ca32c5, exact Explorer blob 8b222fe92eea6c687060dedca4b9f1546b044d5b, State blob 26b6167e529afa71f175f4da8d83bcbf9a7abe44 + two bounded regression proof scripts, AR06 source retest PASS, actual independent AR07 `f04_r0_review_ui_ar07` real .05 390-dark baseline reproduced 277/221/199/202px → R0/R1 measured corrected 209/157/157/134, local scroll 704→576px, no page overflow; 30 geometry states, 12 F03/N02 pair regressions and Gallery. R1 real BVA complete 2/2 no corrective prompt, incomplete 2/4 prompt retained; State new-case clears current journal and preserves aggregate coverage only, clear returns single; independent actual 320/390/1440 retest. All 43 content and 12 UI/test exact blobs verified against independent handoffs via Git blob identity; intended source checkpoint only.
- **New material blocker: Draft asset exclusion (R0-06).** Independent AR07 confirmed pinned policy environment-configuration.md line 29 (normal output excludes Draft routes/bodies/metadata/assets), exact old ba3 and new bf493 normal builds both 188 HTML, no F04 normal HTML/search/route discovery (direct VI/EN route 404), but four Draft-only public JS chunks and four SVG assets return HTTP 200 by direct asset URL on both local static servers. Orphaned from normal HTML/scripts/68-entry reachability; text and asset bytes still present. Mechanism is preexisting static imports, not UI badge regression; changed source plugs updated text into emitted JS. Scope-specific PO decision requested 12:34 ICT: isolate F04-only rendering import edges, bind affected CFG assets in lesson-quality scope, strengthen normal/draft/published fixture guard, preserve shared layout and engines, no Hosted/PROD. Await approval; no fix begun. Draft gate remains FAIL, do not claim candidate readiness or publication. Prior CP/Quiz/CI evidence historical and exact newly affected combined gates remain pending.
- QP preparation (existing producer `f04_r0_overview_qp_prep`) on verified previous CP knowledge + source-reviewed outcomes, no bank write before new exact integration. Author 99 changed rows/6 retained from 105, 94 editorial remain v1, five scoped semantic v2 (.01-q03,.02-q01,.06-q06,.09-q05,.10-q04), keys/IDs/configs retained. Independent fresh answer-hidden QP cohorts A37/B31/C31 actually launched `f04_r0_qp_blind_a`, `f04_r0_qp_blind_b`, `f04_r0_qp_blind_c`, lock before keys. No verdict or integrated QP yet. Requested GPT-6.2 Sol Ultra all actual workers, actual telemetry UNKNOWN; no solo/new parent/PR. No merge or publication.


### F04-REFINEMENT-R0 — integrated candidate corrections and QP scope checkpoint (2026-12-27 ICT)

- Prior exact source checkpoint `20e8be63de656e51ddf611b6937f5f91e22517a2` tree d44032e6608bf671d8f231db2c8aec178bc598e6; [Website CI 52063830032](https://github.com/dnk22/tester-roadmap/actions/runs/52063830032) regression failure exact job160982765929, stale approved SVG hash pins; actual candidate artifact 17956834372 62,605,008 B SHA256 7466cc0ec7422f7958473ce0c1f439e094dc8849b9e275081c9e395ef3cd57dd downloaded by independent AR07. Manifest FAIL, exact nine lesson regular browser/PDF, .06 stale asset pin six lanes and two actual CP-QG05 density diagnostics; not an overall PASS. AR05 separately corrected only eight exact hash literal substitutions in two existing maps, independent AR07 reconstructed patch b028c040cc33e0b3205f4ec59a2746bcd581a6702a2e603a8211279593fec8e8 exact and 17/17 unit, 4 regular+2 required 320 exact local native .06 browser runs (20 actual interactions/disclosures, zero issues), actual PDF, unchanged all SVG geometry/drawn pixels and four exact fetched hashes; no guard weakening. New exact contract blob 8818801f05fd3471251cbdad00bcf67659f32c54 and test blob 9c3fa6e7380a94bd2397a2bb469a09f8be7a2411. Source B R2 .06 exact semantic heading+bullets+three-step learner action grouping, no behavioral change, independent AR06 source PASS blob 97fb5743973b9a92326370fac19b88e0664cdc73; repeat actual both-shell density/browser at new candidate. Actual independent AR06 full source-stage inspection discovered .10 B02 rules presented as columns in .05 but named as rows in .10; C bounded correction exactly revised named rule references, unchanged values/mapping/key/Workshop suffix, AR06 source PASS new .10 MDX 576e63fb8fbddd87db3be87f1574dbf54dd8d1e8 and Summary e01d0a8d657ba82efc507bbb0f8175d4aba07ad0, independent QP exact .10 bank 0/11 affected. New .10 actual PDF/render/ScenarioChoice rebind pending.
- AR07 actual complete ten scoped browser learner packets, nine exact CI PDFs + .06 local browser PDF, 26 A4 pages total. Independent AR06 `f04_r0_cp08_lock_ar06` physically inspected all 26 PDF pages: .05/.08/.09 target tails substantive, 3/2/2 pages; no clipping or refs-only tails. Actual local combined .03–.07 100 touch state records, zero errors; exact evidence for .04 upper-only 2/2 no advice and 2/4 missing, .06 trace/current reset and aggregate, .05 local scroll. CP08 15 locked probes across ten, actual fresh-context pilot `f04_r0_learner_pilot_04` fork_turns=none, requested Sol Ultra/actual UNKNOWN. Directly supplied complete visible .04 article, actual revealed states plus five actual activity states with repeated controls grouped (source browser packet SHA256 926d5e7fb4a6d9967bddce4fc49526239ceca7c4bd3f0d569a5e95e518759409), locked P04A/B, no reviewer key/source path; actual unedited response only “CÓ NGỮ CẢNH NGOÀI GÓI”. Contaminated: learner NOT_VERIFIED, comparison NOT_RUN, other nine individual learner probes NOT_RUN; not empirical novice proof or inferred capability. Prior contaminated attempts retained; independent actual expert review all ten ongoing, new .06 and .10 actual rebind needed, no learner PASS claimed. Strict isolation and actual model telemetry UNKNOWN.
- QP independent answer-hidden R0 three fresh lock cohorts A37/B31/C31 each exact answer set matched 99/99; no author key seen before lock. Material findings .01-q03 new history event, .07-q05 pre-answer cue, .10-q08 exact line maximum. Same scoped author returned ten precise R1 edits across seven files, including implied root/oracle corrections, preserve all 105 IDs/keys/configs, exactly 7 semantic v2 (original five plus .08-q02 identity and .10-q08 per-line limit) and 98 v1; no assessor/API/engine changes. New distinct `f04_r0_qp_blind_r1` 10/10 locked vs key, 95 other R0 rows byte-identical; still one material .07-q05 goal ambiguity (evaluate vs attain full Branch Coverage). R1 .06-q11 nonblocking since warning explicit in stem and feedback, target sequence. Author exact R2 one-string change to specify reach 100% without answer cue; fresh independent `f04_r0_qp_blind_r2` 1/1 locked before reveal, exact blob19718617eeeee12e26c34dcf5213765baa923e97 SHA2565c751aaf498d9be7d33b12fabfb97b1b79ada97e1a2d07cf031ef428bbac5939, old/new inverse proof other bytes and option c/version1/explanation unchanged. 99 edited/6 retained from original 105. Separate reviewer after lock verified .10 named B02 correction does not affect any of 11 Quiz items. QP source independently verified, derived bank candidate exact blobs checked; integrate solely into Draft for combined technical validation, not a complete QP/CP or runtime acceptance. Prior verified CP knowledge outcomes unchanged; actual updated CP presentation handoff review and exact CP/QP/PP, browser/PDF/CI and separate final product/ER reviews pending.
- **Draft asset exclusion FAIL still waiting PO scope decision**, direct 8 orphaned JS/SVG assets emitted on both baseline+actual R1 normal output; no new correction or waiver. All latest source changes are approved R0 and scoped correction of existing fixtures (not that pending new asset-boundary scope). PR stays Draft, no Hosted data, main/PROD, merge or publication. Actual independent agents requested Sol Ultra, actual model/effort UNKNOWN.


### 2026-12-27 13:02 ICT — PO-approved Draft isolation correction within R0-06

Châu explicitly selected “Duyệt sửa Draft isolation trên #118” in response to the prior bounded proposal (authenticated owner message Sentinel_4c6b50ce32b08191b3feee8f1eb5bfb1, replied to Sentinel_62f5d4671dc88191b3837d8f304282c8; 13:02:25 ICT). Approved exact scope: isolate F04-only import edges by lesson in same #118, reuse existing shared frame/card/registry/IDs, update exact .07 CFG asset binding and strengthen existing normal/Draft/eligible Published fixture checks, preserve engine/schema/UX/authority; no post-build stripping, hardcoded environment, new dependency or production/Hosted action. Same approved parent, branch, no new task. Actual isolated AR05 `f04_r0_layout_ar05` reactivated as writer, independent AR07 `f04_r0_review_ui_ar07` prepped and executed exact independent controls, distinct AR07 `f04_r0_cp_render_ar07` verifies affected actual lesson renders and current exact CI. No Mít substantive approval.

- AR06 independent combined CP08 expert PASS e878 product b8acb406abf967740d7733e6af4a243727858a0816d00d870eeb4485b2022edd, receipt SHA256 3e85e70e238c297ea07c88954980bd44a4854a3f0969cd3a62247fd798abea83 (42,268 B), per lesson .01 99.25 .02 99.40 .03 99.40 .04 99.80 .05 99.45 .06 99.65 .07 99.50 .08 99.45 .09 99.60 .10 99.65. Revalidated exact .06/.10 corrections on actual render; all 26 A4 pages including changed .10 checked, no clipping; .05/08/09 3/2/2 pages substantive. Actual .04 learner report contamination NOT_VERIFIED and comparison NOT_RUN, other nine individual probes NOT_RUN, no learner PASS. Actual unchanged Workshop closed/open text and mapped knowledge preserved; current exact isolation rebind needs actual byte/CI evidence.
- Exact e878 Website CI 52065360784 regression SUCCESS, candidate lane FAIL stale independent binding only, authenticated archive 17958521645 SHA256 72248a17c4830a0e8bacddbf1297f603e3817b4d3801389cbf2c34a17b5a1837 63,676,531 B, 535 CRC-clean entries, 534 refs, 40/40 regular +14/14 native, 4 overview, 10/10 actual PDFs/26 pages. Database CI 52065360787 all SUCCESS. Distinct independent QP05 AR07 `f04_r0_qp05_ar07` actual e878 700 validation, 422 units, normal 188 HTML/19,899 links, unchanged 595 Published, 105 F04 Draft; actual importer NO_CHANGE, 0 writes, 4/4 isolated Guest Quiz runs and all105 Guest ALL actual visible pre-submit/options and post-submit explanations, 104/105 exact-set scoring with deliberate partial v2 multi rejected, exact fixture SHA256 7bbdf3e2d02681705dfbbf3f2569e5b5c010b4941f47f47d206f8506ade1d9ca 2,034,613 B, 22 PNGs. Exact bank keys/IDs/11 assessments unchanged. Owner evidence Library libfile_58ee836b8f1c8191a2212a31f208ce02. No Hosted or production change; rebind exact new candidate runtime as applicable.
- Actual isolated R0 source freeze 3d4e8a55e71ff1272dcfdbbb0b9cd0da81df4706 tree1a11a02a1fd3d8b4ae36cb3eb457ae3e5fd02ac5, parent e878, patch SHA256 e0929a0833a4fa874ae52584298f88ab5c2bd0cf75c48bcc919fdcbb81ff3de8. New narrow F04 renderer import path and shared InteractiveFrame; generic wrapper remains for existing components (including the one .03 ScenarioChoice). Five lesson MDX changed only actual import/owner tags; independent AR07 reverted one added import/six changed owner tags, every other authored byte matches previous accepted source. Actual all 20 VI/EN canonical learner-body digests, all 90 per-route teaching asset refs, all 10 Summary source/resource bytes equal, and five actual refreshed lesson text/state packets byte-identical (64 actual records, no errors). Exact .07 scope AST tests 6/6. Independent UI AR07 actual R0 normal 486 files raw scanned incl decompressed content, all 8 known baseline resources and 22 F04 routes direct HTTP404; 44 preview/published fixture route responses200, exact eight actual assets HTTP200 byte-equal to baseline; 6/6 actual Draft/Published responsive variant runs across six family instances including no-JS, 12 F03/N02 pairs identical, Gallery smoke. Positive local promoted fixture precisely 11 status lines only and mixed 2 status lines, no release. Actual mixed ineligible family negative failed as expected; four renamed JS negatives rejected; independently found all four renamed SVG injections passed wrongly, despite actual clean normal.
- R1 guard-only correction approved within this existing PO scope (not a new rule): frozen child c76f6191f0bf865c4c864085fc82f48c6a741734 tree823f4438d1dc57755eef84923277aaa928661d94 parent3d4e8, patch SHA256 66a9dfc53f479ec9e77f700daf4adead9ba5ba074a326a0ae6017eb278126ad5. Actual producer checks canonical hidden-family SVG bytes under changed names and strengthens existing visibility smoke four deliberate renamed SVG negatives (cleans only injected test resources). Only verify-target-artifact.mjs and content-visibility/smoke.mjs change; no renderer or lesson body/asset change; product fingerprint recalculated bd64d10af071435165b9f94f3a393e8925165b305dabbfe77a0d8b60817045a9. Producer actual 4/4 renamed SVG rejected, clean normal and published controls PASS, existing full smoke, 422/422 and Astro check 551 files/0 errors/0 warnings. All 14 exact final approved source/guard blobs independently identity-checked against producer handoff. Independent final R1 negative/controls retest and exact combined official CI still pending; no product/ER-ready or release claim. Requested Sol Ultra actual telemetry UNKNOWN. No merge/publication/Hosted/PROD.

- Independent final R1 AR07 scoped PASS: exact c76f6191/tree823f4438/parent3d4e8/patch66a9dfc5 verified by independent reconstruction; clean normal424 and eligible Published477 guard PASS, mixed actual owner negative rejects unowned Decision, all four renamed JS + four renamed SVG reject, two extra canonical Draft preview SVG even arbitrary .opaque reject; restored copy clean guard PASS. 10/10 negatives, actual independent receipt SHA prefix cae57f1d. Existing 8 direct emitted assets and 22 route404, 44 positive route checks, 36/36 real family roots, 12/12 paired F03/N02 and Gallery/CFG scope PASS. R0-06 scoped defect closed on exact isolated product subject to new combined official exact CI and independent final product/ER approval, no source readiness yet.


### Independent exact product checkpoint and QP R3 (2026-12-27 13:25 ICT)

- Final isolation product source b18ff7b8c231b319fd3e2d93473ecfc4013bd9d0, exact tree823f4438d1dc57755eef84923277aaa928661d94, metadata head e70f716b916d163c42fe46f966d740bc321199e9 product bd64d10af071435165b9f94f3a393e8925165b305dabbfe77a0d8b60817045a9. Independent AR06 expert exact product rebind receipt SHA256 df72a83f35c5272d2ce610c1e7ec31ef20d202523b8347c37d43b53824aee5c5, independently reran actual official helper (20/20 canonical body,90/90 assets,10/10 Summary resources, zero diagnostics/issues; raw shell differs). Five actual packet bytes same; actual 13 affected PDF page text/pixels same to exact e878. All ten expert PASS scores retained, .04 learner contaminated NOT_VERIFIED/comparison NOT_RUN, nine NOT_RUN. Independent actual AR07 current 20/20 affected regular,14/14 family-width,84 interactions, 5 PDFs zero issues; current intermediate official candidate e70 actual authenticated [archive17958704928](https://github.com/dnk22/tester-roadmap/actions/runs/52067842389/artifacts/17958704928) 63,676,158 B SHA256 362b7f6c0bfc8f51df6224323a59300eaed17b8f006111ece4310ac457d92f19; 535 CRC,534 verified captures including88 family clips, zero density, 10 PDFs/26 A4 RGB match inspected versions. Some regenerated PNG pixels differ with same dimensions, independently inspected current .04/.05/.06. CI tested merge3088fe78; machine FAIL only stale old three binding messages, Database CI 52067842386 all4 SUCCESS. No exact latest rebind from stale product.
- Independent QP05 technical rebind on e70: 19 source trees/blobs identical to e878, 29/29 normal Quiz closure and 33/35 disposable fixture closure, changed fixture-only bootstrap title stub. Normal 188 HTML/19,899/486 files, 104 gzip, 315 bank sentinels absent, eight identified Draft assets absent, strengthened guard PASS424, 700 validation,422/422 unit, in-memory importer NO_CHANGE/595 unchanged. Actual full 4/4 Guest runs and all105/105 before+review, 104/105 deliberate partial v2 multi, 22 refreshed current PNGs (only 5 same raw/pixel as e878) exact current pack CRC34 2,055,270 B SHA256 234bee203853eb58a807a963f63166644b36bd3f584c6d294a64c26fe1e3c957, owner private Library libfile_be9acc2fbb0881919d25135b3d3dd379 superseded for one subsequently refined stem, no Hosted writes. Current product exact CP source and actual isolation unchanged.
- Distinct final product reviewer `f04_r0_final_product_ar08` actually launched and found P2 exact current f04-08-q02: prior stem “xuất mọi thiết bị được chọn” did not establish exactly one row for each selected device while v2 keyed c and feedback required uniqueness. This conflicts with .08 lesson that suspected duplication alone does not set expected outcome. Bounded R3 existing authored fictional premise repair only, no actual business/engine/schema/lesson change. Same QP producer `f04_r0_overview_qp_prep` single literal replacement “xuất đúng một hàng cho mỗi thiết bị được chọn”. Exact fresh independent `f04_r0_qp_blind_r3` locked U-01 label3 before key, 1/1 matches c, uniqueness now explicitly stated; scoped PASS, all other bytes including version2, key/options/feedback, 9 other rows unchanged verified. Base blob6ad554f67fd96d91ef29502635eea36555e6bcf6/24420 B, new e1f9add4cf964e6131541ff5baf066ae0ae01255/24443 B SHA256 c793ad81b10d89d03d6c01354b4ad59d2195cba1c4e3f40be7e47a2abb84d741, actual prior R0/R1/R2 receipts preserved. Exactly 105 stable questions, 99 revised/6 unchanged from original, 7 v2/98 v1. R3 actual Quiz recheck and current exact CI/CP binding/artifacts pending; final product review held until independent evidence. No further material findings reported so far, no final approval or merge. Scope limit: complete-module Published fully supported; mixed single-family promotion deliberately fails closed; not additional partial-release contract. No Hosted/PROD/main/merge/publication. Actual model/effort UNKNOWN.

## F04 R0 Module Execution Report — final candidate scope (2026-12-27 ICT)

**Scope and provenance.** Existing parent F04-DEVELOPMENT, approved Blueprint v1.0 and 2026-12-27 PO-approved [refinement record](https://github.com/dnk22/tester-roadmap/blob/57d0f1c88d0ea47f5ef3067ee2a28a2bf657765f/execution/refinements/F04-DEVELOPMENT.md), additional exact PO isolation approval recorded above. Same #118 Draft, no new parent or release scope. Exact final source [44a4900](https://github.com/dnk22/tester-roadmap/commit/44a4900b44c9f59c4b896dd357d4db17e4f7fd92), tree a0e2cf33a3c222d95b1b1343d59710e25c0e0b06, product 0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8; prior reviewed original [ba3c6e29 record](https://github.com/dnk22/tester-roadmap/blob/ba3c6e29bad9835d3d4227f4f35c3c115645ed25/execution/tasks/active/F04-DEVELOPMENT.md) immutable retains earlier human binding objects and complete CP/QP/PP/ER historical evidence, which the new exact current fences replace for machine parsing only. All source material remains Draft. No PO acceptance/merge/publication/Hosted/PROD. Prior gate outcomes retained only with explicit current independent applicability and checked affected correction. Actual product review separate from this process report.

### Agent Registry (ER-01)
All listed instance paths are actual runtime local child identifiers, not claimed external model telemetry. Parent Mít solely orchestrator/Git/metadata writer. Each launched child requested GPT-6.2 Sol Ultra, actual model/effort UNKNOWN because actual invocation telemetry not exposed; no alternative Work/Codex, no nested delegation. Actual fresh-context requested for independent assignments as relevant. Observable launch/return sequence and actual checkpoint evidence recorded throughout; precise wall-clock for every child not exposed, no fabricated minute or identity. User notifications at initial admission 12:13, scoped milestones, new material QA decision 12:34, direct approval 13:02, correction and preview updates. Actual peak concurrent six children plus parent, observed via live registry at initial and review waves.

| Actual assignment / instance | Role and allocated scope | Outcome and current evidence |
| --- | --- | --- |
| R0-A / f04_r0_author_a | AR03 .01–.04 lesson/Summary/owned asset writer; no shared UI or bank | Returned R0 20 exact files; bounded R1 three files; independent review below |
| R0-B / f04_r0_author_b | AR03 .05–.07 author, prose/owned assets only | Returned R0 ten, R1 three source files, R2 .06 semantic grouping only |
| R0-C / f04_r0_author_c | AR03 .08–.10 including existing inline Workshop, Summary/owned assets | Returned 12, width R1 one SVG, later .10 B02 two files; unchanged Workshop activity |
| R0-UI / f04_r0_layout_ar05 | AR05 four interactive family copy/local layout, count, scoped proof scripts | Actual R0/R1 local freeze, 12 final UI/proof blobs; after actual CI stale-pin failure same writer two exact maps; subsequently PO-authorized isolation 14 exact source paths with R1 guard-only correction; no engine/backend/DB change |
| R0-OV/QP / f04_r0_overview_qp_prep | AR03 Overview then preliminary question audit, scoped QP output | Overview R0/R1 two-line correction; 105 audit; R0 99 changed, six unchanged, R1 ten, R2 one, R3 one, final exact 105/7v2/98v1, keys/IDs/config unchanged |
| R0-OV-EDU / f04_r0_review_overview_ar06 | Independent AR06 Overview review | R0 RETRY two lines, R1 source PASS, rendered count separately AR07 |
| R0-A-EDU / f04_r0_review_a_ar06 | Independent AR06 A review exact 20 | R0 .01/.03 PASS .02/.04 RETRY; all scoped R1 PASS 46 focused checks, 17 unchanged, manifest94cd24f2… |
| R0-B-EDU / f04_r0_review_b_ar06 | Independent AR06 B review | .07 PASS, .05/.06 RETRY; R1 actual 9 A4 pages and source PASS, later .06 R2 reviewed by actual integrated CP08 AR06 |
| R0-C-EDU / f04_r0_review_c_ar06 | Independent AR06 C review | .10 wide SVG overflow RETRY, R1 actual raster 270.1875/289 PASS; all C scoped source/PDF PASS |
| R0-UI-EDU / f04_r0_review_ui_ar06 | Independent AR06 shared learning UI | R0 .04 complete feedback and .06 trace wording RETRY, actual R1 rechecked source/model and B reset alignment PASS |
| R0-UI-TECH / f04_r0_review_ui_ar07 | Independent AR07 actual shared UI + later approved isolation | R0/R1 actual responsive/focus/no-JS and paired neighbors PASS; direct asset material FAIL identified and escalated; approved isolation R0 positive with renamed SVG negative RETRY; R1 exact guard/actual controls PASS (10/10 negatives, 8 direct assets +22 Draft routes 404, 44 positives, 36 family roots, 12 neighbor pairs) |
| QP04-A/B/C / f04_r0_qp_blind_a, _b, _c | Independent AR06 answer-hidden expert review, disjoint 37/31/31 packets | Actual 99/99 locked before key; scope ambiguity/cue/oracle findings routed back, not a blanket gate |
| QP04-R1/R2/R3 / f04_r0_qp_blind_r1, _r2, _r3 | Three distinct fresh answer-hidden AR06 instances for respective affected items | R1 10/10 but one new goal wording issue; R2 1/1 exact goal resolved; R3 1/1 exact oracle repaired after final AR08 P2. Raw independent locks before reveal preserved; no authored key consulted before lock |
| CP08 / f04_r0_cp08_lock_ar06 | Independent AR06 actual education, locked 15 probes | 10/10 expert evaluation final scores 99.25–99.80; exact scoped source/render corrections .06/.10, final isolated and R3 applicability. Actual learner witness separate |
| Learner pilot / f04_r0_learner_pilot_04 | Separate actual fresh-context learner witness under CP08, not AR reviewer | Actual launched fork_turns none with learner-visible .04 text/states only, contaminated response discarded, NOT_VERIFIED/NOT_RUN (not PASS) |
| CP09 / f04_r0_cp_render_ar07 | Independent AR07 actual session/render/PDF/native/source-binding and Preview mechanical packaging | Current exact 44a archive verified, 40 regular/14 native/4 Overview, 534 exact files/88 family clips, 10 PDFs/26 pages; scoped CP06/09 evidence. Intermediate failed receipts and exact authoritative artifact separate |
| QP05 / f04_r0_qp05_ar07 | Independent AR07 Quiz actual fixture/validation | Actual e878, e70 and 44a runs, final current exact 4/4 + ALL105, 7v2/98v1, 104/105 deliberate incomplete multi, current explicit .08 target pre/post actual and 23 PNG. Actual importer NO_CHANGE 595, no Hosted/DB writes |
| Product / f04_r0_final_product_ar08 | Independent AR08 integrated product, non-author and separate from ER auditor | Actual initial P2 material .08 premise HOLD, R3 exact source and actual runtime retest corrected; final distinct PRODUCT PASS exact 44a product, no unresolved P0–P2 or approved P3 polish; actual owner pack verified |
| ER audit / f04_r0_final_audit_ar08 | Separate actual AR08 process review, no producer/research/technical authorship | Launched read-only preparatory assignment, awaiting frozen bound report and actual CI. ER05/06 not yet PASS |

### Assignment Log (ER-01)
Each wave used pinned dev57d0f1c and relevant current source. Actual independent returns and retries recorded above at their exact candidate scope; production sources are the 43 content and 12 initial UI/test blobs in 20e8be6; actual A/B/C/Overview and shared review returns before source staging. Exact e878 subsequent correction included only two test/contract rebind maps, .06 scoped heading grouping, .10 B02 rule language/standalone Summary and 10 banks. Prior CP03–09 and PP inline reviewed evidence preserved by the existing per-unit records and current independent applicability checks. PO R0 and subsequent explicit 13:02 approval pinned above; isolated source b18ff7b exact independent author tree c76f6191 plus metadata e70 then only one QP R3 stem source 44a. All root Git writes normal expected-head FF; no direct feature writes to dev. Current source and ten machine bindings correspond to exact 44a CI-authenticated artifact; pending machine revalidation only metadata, not a new authored product. Current report records the actual independent audit launch, not a planned fake verdict. Actual prior failures not removed: original stale SVG fixture tests, .06 density, stale independent review bindings, .04 contamination, Draft asset exposure and renamed SVG guard gap, QP successive material corrections; current source observations and approval above.

### Role Compliance (ER-02)
Mít allocated disjoint mutable sources to AR03/05, used actual independent AR06/07/08 children for substantive source, expert, browser, technical and product checks. No child assigned remote Git, queue, approvals or Hosted mutation; returned source blob/patch data and receipts, parent mechanics compared exact blob identities (43+12, later correction 5, 10 bank, 14 isolation including two new paths, one R3 bank) and integrated via expected-head/normal FF. Actual private isolated fixtures only, no real learner state or admin. Producer tests not independent verdict; rows in registry distinguish producer from reviewer. Source boundaries respected (lesson authors no shared/Quiz until separate assigned stage, UI author no bank, independent children read-only). Workshop inline no extra Practice engine; original conditional selection and prior PP design remain applicable, new R0 Workshop wording verified through affected source/actual closed/open states, no standalone/external PP path. No new scope beyond explicit PO-approved asset-boundary correction, no governance/CI gate relaxation.

### Workflow Compliance (ER-02)
Existing approved prior CP/PP basis and all 14 CTFL objectives/five K3 retained; R0 scoped re-verification of changed language/render, not restart. All ten CP03/04/05 current independent applicability and CP08 expert verdicts, actual CP06/09 current exact technical render and PDF, authoritative current 44a artifact with ten updated recorded human bindings. QP author preparation kept separate from actual independently reviewed prior CP knowledge and new scoped source handoff; no new question or lesson outcome, exact QP04 R0/R1/R2/R3 independent separate lock, QP05 final current actual 4+ALL105 and importer unchanged. Quiz actual before/post R3 explicit premise verified by independent product reviewer. Actual normal Draft isolation scoped guard and all eligible complete-module Published positive/negative evidence independent; mixed subset not supported and fails closed, not silently permitted. Existing MP actual source preview includes exact 4 Overview,520 lesson PNG,10 actual PDFs (26 A4),23 exact current Quiz PNG; no raw logs, fixture files or real data. All earlier red candidate-lane failures preserved, final exact current 44a regression lane160998531453 success, candidate160998531046 and validate161001222956 fail solely stale persisted binds, DB52068779683 all4 success; post-binding full exact CI required, not inferred. Current product verdict below remains separate from machine and audit.

### Independence Audit (ER-03)
Actual producer/reviewer disjoint: cohort author A/B/C and separate AR06 each; AR05 technical producer, separate AR06 and AR07 actual verification; distinct AR06 QP locks before author keys, new separate reviewer each R1/R2/R3; no producer QP self-review as approval. Current independent CP08 expert reviewer /root/f04_r0_cp08_lock_ar06, current full product /root/f04_r0_final_product_ar08, independent technical /root/f04_r0_cp_render_ar07 /root/f04_r0_qp05_ar07, separate independent ER auditor /root/f04_r0_final_audit_ar08 not a producer. Actual post-reveal adjudication retained separately from raw locks. Actual independent product reviewer authenticated exact official 44a ZIP, 534 refs, actual lesson bodies/PDF/targeted Quiz pre/post and final combined pack (557 media byte equality); product P2 originally held and now closed. Actual mixed partial-release scope fails closed, not approved support. Exact product verdict PASS no unresolved P0–P2 or approved P3, no PO acceptance.

### Deviations and limitations (ER-03)
- 44a current official [CP artifact 17959687948](https://github.com/dnk22/tester-roadmap/actions/runs/52068779707/artifacts/17959687948) 63,670,499 B SHA256 2749c757624562c2027bb1f6b742fdef718876f879a4403b5806cf453c9baf78 manifest200c2f6aca3cdb1f03c0d72407ff1610274821dc55878788fb4481c94e0efa45, tested checkout79b97bdad02473d07e4868df568b28af1d6638b3, 535 CRC-clean/534 exact references including88 family clips, 40 regular/14 narrow/4 Overview,10 PDFs26 A4. Actual source review bindings initially stale; current ten new fences use exact authenticated product/source/Summary/route/PDF and separate independent observers. Until actual latest full CI, no aggregate PASS. Exact previous old ten fences available in immutable ba3 record, not erased history or duplicate current fence format.
- Real .04 fresh-context pilot reported outside context; response discarded, learner NOT_VERIFIED, comparison NOT_RUN; nine individual probes NOT_RUN. The direct task payload reproduced visible content and separate observed states with consolidated repeated controls/whitespace; actual composed task bytes not separately hashed, browser packet hash preserved. No strict isolation or empirical novice learning assurance. Actual expert ten independent CP08 PASS (R3 educational rebind SHA256 d52b6be65f39cfc607f3eb37996f55a741596503b7c04793cd6655b7c368325a); actual model telemetry unavailable UNKNOWN. Native desktop/mobile/AX are not physical device/screen-reader claims. No extra worker/API/Codex.
- Actual product exact archive/pack: [owner Preview Pack](https://chatgpt.com/library?file_id=libfile_9f0ce92374b881918d8e0307c69687a5&account_id=personal), 65,757,002 B SHA256 1a2d9f127118746ea132e221c349fff8a53522f7798d7b79269eead4e952b271, manifest SHA256 ea8218aec269d816b9a6f646b99b2b46017f66cdd8cfff214b23dfca45174db7, 560 unique CRC entries, 557 verified exact media entries; current actual QP source archive libfile_e040b2e5763c81918a90c5bca4f61284 2,200,302 B SHA256 25be953c25d50f82cd5d8180972465d255e3234b4d24317646f99b81a85f416e. Owner link delivered 13:37 ICT, no owner download/acceptance claim. Independent final product review receipt SHA256 96a11f7de023ca8254aeb83115eefe8106a5e534773c76de2f09b4a43515592e, 18,226 UTF-8 B, actual reviewer independent product PASS; no unresolved P0/P1/P2, complete-module Draft/Published fixture valid, mixed prior path fails closed and explicitly outside scope.
- No product scope expansion after explicit isolation decision; all QP fixes through R3 bounded existing authoring scope with final independent P2 closure. No unresolved applicable material product finding; final protected source CI and distinct ER05/06 are pending, no Ready or PO acceptance. Current record frozen by root for actual independent audit after exact CI, no self-audit or release.


### Independent ER-05 audit receipt and exact binding CI — 2026-12-27 ICT

Actual distinct AR08 `f04_r0_final_audit_ar08` independent Execution Report PASS at 06:49:24 UTC, canonical receipt 2,082 B single UTF-8 JSON SHA256 eef3d66b658c5862a8516306f8b6495e285cdd1534bda3f49a4d692f2b5ca3df. Exact immutable audited [report](https://github.com/dnk22/tester-roadmap/blob/04f2283f5cd3f775746f7d834706eca2f3fd945a/execution/tasks/active/F04-DEVELOPMENT.md) head04f2283f5cd3f775746f7d834706eca2f3fd945a treec26b60a48ef6ab858f99e8d88be27829bccaa9d2 report blob262f88b6d8ff8690a5565e29dd29785af0a3733d, 180,584 UTF-8 B SHA256 adadff82da6d935c1ebba375c760b0359260d4f7e8fcc7ad2efce6e05f32fc4c. Source44a4900b44c9f59c4b896dd357d4db17e4f7fd92, product0d2afb5add4ec435b65a438c49cef21bf2b8a008b321daa7afc7af856794bab8 unchanged, tested merge515d6d09cbb9407f56c0db811596ff5a39b600cf into dev57d0f1c (zero file diff vs audited freeze). Actual [Website CI 52070102036](https://github.com/dnk22/tester-roadmap/actions/runs/52070102036) jobs161002739293/161002739488/161005659381 all SUCCESS; actual CP-QG10 MACHINE_PASS 10/10, full 422 tests, regression fixture and aggregate success. [Database CI 52070102022](https://github.com/dnk22/tester-roadmap/actions/runs/52070102022) jobs161002738797/161002739023/161002739102/161002739178 all SUCCESS.

Independent auditor actually downloaded authenticated [bound candidate artifact17960900075](https://github.com/dnk22/tester-roadmap/actions/runs/52070102036/artifacts/17960900075), 63,676,731 B SHA2565b8226ba0bb5cf2d7bfb1d064d213021591a12ff8ca0a0fb06403a6e22e48086, manifest254f73a945e94a9d531ea78a1869d85763b5cc2d50228c7fa5c0fd595b6362e7; 535 CRC, 534 exact raw media references, all 20 canonical lesson bodies and 10 source/Summary resources exact 44a. 344/534 raw files identical vs reviewed current archive; other files not asserted byte-identical, current exact verified. [Regression fixture17960148566](https://github.com/dnk22/tester-roadmap/actions/runs/52070102036/artifacts/17960148566), 13,380,955 B SHA256951db0f21cc3719282ab5d39533fe1280372b5ae0e7f006c182e076422f31f62 from authenticated logs/metadata. Actual owner Pack 560 unique CRC, 557 upstream media equality, 26 A4 pages and delivery verified, product PASS exact receipt96a11f7de023ca8254aeb83115eefe8106a5e534773c76de2f09b4a43515592e distinct and verified. ER01–04 actual assignment identities/roles, PO scope, failures+remediation and R0–R3 lock sequence, independence and evidence provenance accounted; no material execution deviation outstanding. Actual telemetry UNKNOWN, .04 learner NOT_VERIFIED/comparison NOT_RUN, other nine NOT_RUN, no learner PASS. The auditor explicitly did not authorize ER06/PO acceptance/merge/publication/Hosted/PROD.

Mechanical receipt append and metadata-only reconciliation with canonical dev checkpoint e1b06ef27c508e771d697ee50be0a8976812dffc preserves all approved source and product bytes, the independently audited frozen snapshot and owner pack. Final exact resulting CI checks/bases/protection and ER06 readiness verification remain pending until actually observed; PR remains Draft. No self merge or publication. 
