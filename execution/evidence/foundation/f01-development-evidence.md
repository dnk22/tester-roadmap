# F01-DEVELOPMENT — Checkpoint evidence

This is internal execution evidence, not a learner source or policy. [PO blueprint](https://github.com/dnk22/tester-roadmap/blob/05b836f5d65bfc3ac33969d6c784a7e75d554d30/docs/curriculum/foundation/f01-fundamentals-of-testing.md), approved blob `593c08ec5571af91cb33772c51f0bfab8d96960b`. Admission `59f3726037f4de86f875a38284e22ebebbb39ade`, claim `ad16b5e522a71422f1c262a7143b794c83178c1d`. Accountable writer Mít. Evidence is not source acceptance, DEV publication or PROD authority.

## CP-01 — Scope, source and component playbook

- Inputs pinned to admission dev, immutable blueprint and QL-01–06. [ISTQB official CTFL v4.0.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) PDF available, version/date 2024-09-15. Ch.1 pp.14–23 is the primary scope; official glossary entries are supplemental, not a different curriculum or claim of accreditation. Original teaching and scenarios rather than copied syllabus or sample exams.
- Static registry and independent non-author AR-07 `f01_cp01_contract_review`, GPT‑6.2 Sol Ultra: only one canonical domain currently exists (`newbie`), 9 modules and 38 lessons. No existing Foundation IDs, route or asset. Existing registry requires explicit domain → module → lesson relationships and unique sibling orders. Use only minimal VI Draft Foundation parent (`foundation` ID/slug, `foundational-knowledge` group, order 2), one Draft F01 module (`foundation-f01`, `fundamentals-of-testing`, under Foundation order 1), and seven ordered VI Draft v1 lessons under exact approved IDs/slugs. Parent envelope is required metadata to mount F01, not a second module or work on F02–F07.
- Source routes use VI canonical/frontmatter and unchanged EN shell/fallback conventions. Module and lessons in `website/src/content/docs/learn/foundation/fundamentals-of-testing/`; seven Summaries `website/src/content/summaries/foundation/f01/<slug>.vi.md`, exact matching keys `lessonId,domainId,moduleId,slug,title,locale,version`. Generate PDFs from canonical Markdown; do not commit generated binaries. Source reference objects use existing type/provider/URL/language/access/importance and date where verified; prefer linked specific official page or anchored PDF section.
- Keep existing shared outer page layout, header and envelope, body follows each knowledge need. Use native Markdown prose/tables and existing `LearningBlock` (required unique stable `id` for heading linkage), `LearningCallout` or `Figure` only where useful and correctly typed. Preserve meaningful alt/captions and source/representation fidelity; do not reuse unlabelled legacy example patterns, add components, hardcode lesson counts or force same section sequence. Existing shared responsive behavior must be verified later, not assumed.
- Draft lesson/module/parent remain outside normal runtime pages, search/index, PDF artifact payload and release projection under existing visibility and relationship rules. DEV-shaped private draft preview supports PDF/lesson navigation and noindex/no Pagefind; do not claim real Guest quiz, completion or published-only CTA in this draft shape. No hosted database seed/write or public exposure. Later browser/PDF/MP need exact candidate, authorized runner and evidence, not static reasoning.
- CP-01 status: source/contract readiness independently verified PASS; no implementation/render/PDF/CI claim. Next: freeze AR-06 blind CP-02 baseline before disclosing AR-01 research, then evaluate R0 per lesson; CP-03 locked until applicable review gates PASS. No scope change.


## CP-02 — Frozen independent baseline, before any R0 access (2026-12-20)

AR-06 `f01_independent_cp02`, separate no-history read-only context, selected GPT‑6.2 Sol Ultra (worker has no independent runtime-identification display). No producer material, branches/candidate output, question key or other agent outputs seen. Baseline complete; **R0 NOT_RUN as of this freeze**. Normative [CTFL v4.0.1 Chapter 1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=14), verified pp.14–23; §3.1.2 p.33 clarifies static V&V, §2.2.3 p.30 confirmation vs regression at recognition depth only. Official supplementary indexed definitions include test basis, test case, QA and independence; deep links sometimes returned no readable lines, no full glossary-history audit. Core facts must be resolved from exact official sections, not marketplace/exam materials. 180 minutes is an accredited-course reference only; no quota, badge or accreditation inference. No actual runtime access, code, external paid tools or hidden prerequisite for learners.

### Per-lesson evidence and challenge anchors

| Lesson, source, LO | Independent expectation and probe |
| --- | --- |
| F01.01 pp.15–17, FL-1.1.1 K1 and 1.2.1 K2 | Distinguish activities/object/objective, non-executable work products, typical inspection/evaluation/coverage/needs/obligations/risk/decision objectives with limits, V&V by question rather than static/dynamic. Probe: email confirmation matches spec but intended people cannot access email on site; identify evidence for each and remaining decision risk. Conflicting expiration rules are a valid static review finding without runtime proof. |
| F01.02 p.17, FL-1.2.2 K1 | Quality is multi-dimensional; QA process/prevent/improve and QC checks work products; testing important but not all QC. Same-named review can be product assessment or process change, titles no formal rule, feedback flows back; no guarantee or universal release responsibility. Probe: review a specific overlapping refund rule then change checklist after recurrence. No formal ISO quality model. |
| F01.03 pp.16–17, FL-1.1.2 and 1.2.3 K2 | Error (human) vs defect (artifact) vs observed failure vs verified root cause with conditional triggering and environment contribution; separate expected basis, mismatch, hypothesis, confirmed finding. Compare dynamic debug sequence and static directly identified defect, optional later confirmation by original tester vs strict requirement; regression looks for adverse change effects. Probe: 100k−20%=80k, observed 90k; don't invent hardcoded percentage without later verified facts; no developer debugging walkthrough or detailed RCA. |
| F01.04 pp.17–18, FL-1.3.1 K2 | All seven principles with mechanism, limitations and novel application. Presence vs absence; exhaustive scope/combinations (2×3×4=24 candidates only if feasible, no fixed test quota); start/fix early to limit propagation; clustering as context, not Pareto law; tests wear out but keep useful regression; methods/rigor depend on context; correct-to-spec can still miss real needs. Compare first and seventh explicitly. No formula/risk scoring or techniques module. |
| F01.05 pp.18–20, FL-1.4.1 and 1.4.2 K2 | Seven groups (monitoring/control is counted jointly but observing vs intervening distinct). Planning goals/scope; analysis what/testability/condition; design how/expected/data-env requirements; implementation actual data/procedure/suite/preparation; execution compare/log; completion near meaningful milestone with open risk, preserved artifacts, environment restoration as appropriate and learning. Iterative/parallel, not rigid STLC. Probe: full class booking, aligned design/fixtures; detect blocked environment vs alter order; revised AC loops back. Explain consequential context factors, not a list only. |
| F01.06 pp.20–21, FL-1.4.3 and 1.4.4 K2 | Test basis as input vs object/condition/case/data/procedure/result/suite; testware across all groups with usable examples, including analysis finding basis defects and design specifying vs implementation preparing environment. Version-relevant many-to-many trace links basis/risk ↔ condition/case ↔ result/defect, impact and remaining risk without compliance guarantee. Probe: two requirements mapped, one case run failed (2/2 mapped, 1/2 run, 0/1 passed on that snapshot), unrun not failed, case rate not item coverage; changed basis requires reassessing artifact validity. |
| F01.07 pp.21–23, FL-1.4.5 K2, 1.5.1 K2, 1.5.2 K1, 1.5.3 K2 | Technical vs management duties are roles, not rigid titles; six skills clusters with authentic behaviors; whole-team communication, skills sharing and accountability plus contexts needing independence. Four qualitative degrees: self, peer same team, other team same organization, external. Explain bias/assumptions benefits and isolation/access/bottleneck/ownership risks; coexistence and context, no release power, percent or rigid level mapping. Probe: use shift-handoff testing to compare roles and write observed vs expected/caveat rather than blame. |

Verified official 30 keywords by owner: F01.01 testing, test object, test objective, verification, validation; .02 quality, quality assurance; .03 debugging, defect, error, failure, root cause; .05 test process, test planning, test monitoring, test control, test analysis, test design, test implementation, test execution, test completion; .06 coverage, test basis, test condition, test case, test data, test procedure, test result, testware, traceability. .04/.07 remain Core LO owners but have no additional entries in p.14. QC, suite, charter, evidence, confirmation/regression and other supporting concepts are not extra official keywords. **14 LOs (3 K1, 11 K2)**; no assigned K3. Keep Newbie knowledge recommended, no F02+ scope; distinguish Examples and Supporting/Advanced/Gap from Core. Cases must preserve facts, known vs unknown, purpose and limits, transfer/evidence accessible to novices.

### Frozen scoring

Per lesson: Accuracy 25 (verified conditions/terms/consistent arithmetic), Core coverage 25 (explicit map including keywords/evidence and gaps), Mechanisms/depth 20 (why/how, distinction, caveats, probe), Sources 15 (edition/primary section, traceable verified claims, limits), Examples/tester relevance 10 (realistic fixture/access and transferable observation), Audience 5 (natural VI, explained EN terms, no hidden prerequisites/deferred scope). Fulfillment anchors 0/25/50/75/100 for absent/major deficit/partial/mostly/full; intermediate evidence justified. No aggregate on a required NOT_RUN. Any material factual/core/safety/accessibility/version/gate gap blocks irrespective of score. 90+ **per lesson**, all hard gates PASS and no material unresolved finding; preserve disjoint pass. R0 + at most R1–R3; no CP-03 for failed units. Actual MDX/Summary/PDF/browser/CI and PO acceptance are separate, not inferred from baseline.

## CP-02 — R0 independent gate

Exact candidate `3ab7d3c5a46fed2fd9ade9fda45cceaab5b1a180` / blob `fceefd6bdf3f032cd207bdbf9e86a2f09d14e83a`, reviewed only after blind baseline `ace0a78b2e76e7b5bee05b186ec605254bf65b32` from non-author AR-06 `f01_independent_cp02` (selected GPT‑6.2 Sol Ultra; no worker telemetry). All 14 LO owners and levels, 30/30 official keywords, all 7 principles/activity groups and 4 independence degrees checked. No hidden required tool or access.

| Lesson | Accuracy/25 | Core/25 | Depth/20 | Sources/15 | Examples/10 | Audience/5 | Total | Decision |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| L01 | 23 | 21 | 18 | 14.5 | 9.5 | 4.5 | 90.5 | REFINE, F01 |
| L02 | 22 | 24 | 18.5 | 15 | 7.5 | 4.5 | 91.5 | REFINE, F02 |
| L03 | 24 | 24.5 | 19 | 14.5 | 9.5 | 4.5 | 96 | PASS |
| L04 | 24.5 | 25 | 19 | 15 | 9.5 | 4.5 | 97.5 | PASS |
| L05 | 24 | 24 | 18.5 | 15 | 9.5 | 4.5 | 95.5 | PASS |
| L06 | 24.5 | 24.5 | 19 | 14 | 10 | 4.5 | 96.5 | PASS |
| L07 | 24.5 | 25 | 19 | 15 | 9.5 | 4.5 | 97.5 | PASS |

- **CP02-R0-F01 (material, L01):** replace scope-only coverage objective with evidence about exercise relative to a needed level, and distinguish uncertainty from actual risk arising from inadequate quality; test evidence informs fixes/mitigation/limited exposure, does not itself remove risk. Preserve V&V/CAN-v1. Reference CTFL §1.1.1 and §3.1.2 for static V&V. Retest confusion “in scope = exercised / run eliminates risk”.
- **CP02-R0-F02 (material, L02):** separate assessing a specific story or build (work product), repairing/clarifying that one work product, and changing the repeatable review process (QA). Keep booking ≤3 s / 8 s and scoped conclusion, no universal SLA/causation. Retest classification by actual purpose rather than named role or activity.
- Evidence retained for five PASS units: L03 matched 180k/190k and causal/evidence fence; L04 16/15/240 under explicit assumptions and independent #1/#7 reasoning; L05 dependency/iteration, missing fixture vs changed AC and context-specific decisions; L06 2/2 map, 1/2 run, 0/1 pass independently, stale evidence after 15% revision; L07 actual skill evidence and four relative independence levels. Minor CP-03/04 guardrails, not R1 scope: natural VI for F01.03 root cause, independent formation of expected when test examples are expanded; mention dynamic as early as feasible; risk-ranked conditions/testability and open risk at completion; use “ba tập tham chiếu”, not “ba mẫu số” if equal counts; add short role-collaboration transfer.

R1 submitted by AR-01 limited to L01/L02, preserves L03–L07 byte-for-byte. R1 independently retested and accepted below.

### CP-02 R1 gate PASS — freeze for CP-03

Exact `df3adbbf7f4dffce50b11e0afeaac163928f32bd`, research blob `ef572d6331f902bd14a17a9e4f6782f52b7ad0bc`. Independent AR-06 `f01_independent_cp02` (Sol Ultra selected) verified byte-identical L03–L07; retained 96 / 97.5 / 95.5 / 96.5 / 97.5. R1 scores L01 **96.5** (24/24/19/15/10/4.5), L02 **99** (25/25/19.5/15/10/4.5). Both material findings closed: needed coverage distinct from scope; evidence vs measures reducing inadequate-quality risk; precise example classifies product test/review, one-story specification edit, and general QA process improvement separately. All 14 LO, 30 keywords and scenario data preserved, all applicable research hard gates PASS. Later prose should prefer “chưa đủ bằng chứng để kết luận” for outside-sample outcomes and retain useful bounded confidence. This unlocks CP-03 design and its distinct blind baseline/independent review only. It is not acceptance of learner copy, PDFs, quizzes, Practice or publication.

## CP-03 — Frozen blind design review baseline

AR-06 `f01_independent_cp02` (selected Sol Ultra, no self-verifiable runtime readout) reviewed predecessor but did not author research or design. Input only pinned PO blueprint, independently accepted CP-02 research and CP/QL; no producer plan access; CP-03 NOT_RUN as of freeze. CP-R13 design from novice/Tes­ter perspective: introduce no hidden tool/access/prerequisite; each lesson must build a distinct mental model and explain why the learner can infer the conclusion from the supplied evidence. No mandated template/visual/count, optional visuals need a static/equivalent reading path. No user-side publication.

| Lesson / outcomes | Expected progression, challenge and boundary |
| --- | --- |
| L01 FL-1.1.1 K1, 1.2.1 K2 | From checking requirements before runnable code → object/purpose/method/evidence/decision → verification vs validation and bounded evidence. If email delivered at 45s with ≤60s rule but intended users cannot access their mail at the counter, separate verdicts; if vendor down is also in scope, one success does not cover it. Test informs risk actions, does not directly remove risk. Bridge quality and principles. |
| L02 FL-1.2.2 K1 | Functional success is one dimension; split evaluating a product, correcting that product, and improving a repeated practice. 09:00 saved correctly, 8s exceeds ≤3s under established conditions; change one story ≠ process QA, applying a repeatable evidence rule is. No job-title classification/ISO taxonomy. Bridge team shared quality. |
| L03 FL-1.1.2/1.2.3 K2 | Observed vs plausible vs proven, from tested expectation to four causal layers with trigger/uncertainty; static can directly find defect, dynamic can manifest failure, then distinguish debugging/confirmation/regression. Probe 160k at 25%=120k expected, 144k observed compatible with 10% but not diagnostic; only supplied timestamps/config and history justify labels. If using accepted B24 fixture in actual plan, preserve 180k/190k and revision. Bridge observation/log/trace. |
| L04 FL-1.3.1 K2 | From desire to test all into seven distinct mechanisms with contextual decisions; #1 bounds hidden defect inference, #7 fit-to-need. 2×3×4=24 candidates or 22 if exactly two impossible, not mandatory case count. Clustering sample effort, regression retained while adding new condition, early work/parallel readiness and context examples. No formal techniques/quotas. |
| L05 FL-1.4.1/2 K2 | Goal → analysis what → design how/expected/data requirement → actual setup → execution → completion including open risk, with monitoring/control distinction threaded across all. Vague “báo ngay” resolved to a measurable rule; environment not ready is not fail; change 10→15min loops back, independent flow can continue. Tie stakeholder/people/architecture/risk/project/SDLC/tools to specific decisions. Bridge L06 artifacts, not rigid STLC. |
| L06 FL-1.4.3/4 K2 | B24 case/condition/basis/object/data/procedure/suite/result and testware roles. Prior map, exercise, execution and pass are different; 2/2 mapped, 1/2 run, 0/1 pass; 1/2 exercise only for specified item choice. Fails may exercise; unrun is not result. Rule to 15% yields 170k, keep v1 evidence as history; link helps change impact/remaining risk, not compliance. Keep static readable trace and all meaningful scope/version assumptions. |
| L07 FL-1.4.5/1.5.1/1.5.3 K2; 1.5.2 K1 | Shift from job titles to management and testing roles, six skill groups in observable behaviors, then shared quality and independence as compatible. Different non-author perspectives whose value depends on object/relationship; co-author changes independence classification. B24 report communicates facts and gap, no blame; provide business/tester and dev/tester interaction, benefits/trade-offs in context. No fixed authority/test-level assignment. |

Frozen per-lesson weights: outcome coverage 25, progression 25, mental model 20, prerequisites 10, worked example/representation 15, cross-lesson continuity 5. Same QL fulfillment anchors and ≥90 with all applicable hard gates; no scope expansion, material misconceptions, missing LO or hidden prerequisite. Unverified gates cannot be scored away. R0 grading starts only when exact candidate is pinned and researcher not shown this baseline.

## CP-03 R0 review and local R1

AR-02 design `f01_design_cp03`, independent non-author reviewer `f01_independent_cp02`; both selected GPT‑6.2 Sol Ultra, without worker-side runtime display. Exact R0 `a147c99fc66a3727de1f443006c8c7bab974845b` blob `5e116bb9935a660970a95182e00a460b05d3ede6`, blind baseline `f2bdd3361ac9b2f48babf588909e376706c896f2`. 14 correct LO/K owners, 30 keyword scope from Research unchanged. No forced template or hidden tooling.

| Unit | Coverage /25 | Progression /25 | Mental model /20 | Prereq /10 | Example /15 | Continuity /5 | Total | Gate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| L01 | 25 | 24 | 19.5 | 9.5 | 14 | 5 | 97 | PASS |
| L02 | 25 | 24.5 | 20 | 10 | 14.5 | 5 | 99 | PASS |
| L03 | 25 | 24.5 | 19.5 | 9.5 | 15 | 5 | 98.5 | PASS |
| L04 | 24 | 24 | 17 | 9.5 | 11.5 | 4.5 | 90.5 | REFINE |
| L05 | 24.5 | 24.5 | 19.5 | 9.5 | 14 | 5 | 97 | PASS |
| L06 | 23 | 23.5 | 18 | 9.5 | 11.5 | 5 | 90.5 | REFINE |
| L07 | 24.5 | 24.5 | 19.5 | 10 | 14 | 5 | 97.5 | PASS |

- **CP03-R0-F01 (material, L04):** “evidence confirms scope” conflates scope with observations; name dimensions and one exact impossible tuple, distinguish model candidates from cases/evidence. R1 only clarification, keeps all seven principles and #1 vs #7.
- **CP03-R0-F02 (material, L06):** trace probe satisfied FL-1.4.4, but descriptions alone did not let novices classify testware for FL-1.4.3. R1 adds actual B24 test data requirement vs available fixture, procedure vs suite, log/result/report and separate transfer classification, preserves trace and all exact data.
- Prior PASS evidence: L01 decision→V&V and adjusted scope/coverage retained; L02 timing and differentiated QA/QC; L03 temporal evidence reveal/fence; L05 iterative process and status/action distinction; L07 role vs level, skills with a concrete observation. Preserve byte-identical units and reviewer notes. R1 exact `2a9dc39d3864c75395fb1390ab054520bcdbf812` independently retested below.

### CP-03 R1 PASS — freeze for CP-04

Exact plan `2a9dc39d3864c75395fb1390ab054520bcdbf812`, blob `f413b675e5b5c10b149dd45b8d6bd2e1a01cc305`. AR-06 verified only L04 and L06 plus round title changed; previously-PASS L01/02/03/05/07 byte-identical, retained 97 / 99 / 98.5 / 97 / 97.5. L04 **98** (25/24.5/19.5/9.5/14.5/5), correctly classified scoped observation and enumerated model 16→15, contrasted #1 and #7. L06 **97.5** (25/24/19.5/9.5/14.5/5), actual data vs requirement, procedure/suite and log/result/report now distinguished in worked B24 and transfer P07, original numeric trace unchanged. Both material findings closed; no Research/LO drift. This unlocks actual author prose and standalone Summary (CP-04), not presentation/implementation, QP/PP authoring, PDF, preview or publication. Independently freeze CP-04 review baseline before opening drafts.

## CP-04 — Frozen independent prose/Summary baseline

AR-06 `f01_independent_cp02` (selected Sol Ultra, no worker-side runtime display) reviewed accepted predecessor without authoring it. Separate identity, read-only, no author prose/Summary seen at freeze. Approved Blueprint `593c08e…`; research `df3adbb…`; accepted plan `2a9dc39…`, prior freeze `c531d8a…`. CP-04 NOT_RUN before candidate. Seven real detailed lesson narratives plus seven concise, separately intelligible Markdown Summaries. Read each Summary independently before comparison: no missing setup, core relationship, case or conditions necessary to solve the probe; no dependency on illustration, link, website or interaction. VI clear and consistent EN gloss at use; strong primary refs, prefer 2–3 where warranted, ≤5 reference URLs each, no imposed pages, count or template.

| Lesson | Narrative depth + standalone Summary/independent probe |
| --- | --- |
| L01 | Explain object→objective→activity→evidence→decision, static/dynamic evidence, required coverage vs scope, checking obligations only as applies, actual risk measures vs evidence, V&V. Narrative and Summary give CAN-v1 rule/conditions before 10:10/10:35 and quầy in phiếu; reader distinguishes V&V findings and no conclusion outside sample, not “30 phút sai”. |
| L02 | Quality has more than one criterion, testing as QC, QA process vs specific review/evaluation, one-artifact edit and repeatable process improvement. Booking 09:00 correct, 8s > ≤3s in defined conditions; classify measure, review, edit and common process, no unconfirmed cause or department/role shortcut. Summary preserves work product/process pair and limits. |
| L03 | Conditional human error/defect/failure/verified cause, static vs dynamic, environment, triage vs diagnosis, confirmation/regression. Summary must preserve before/after evidence: AC-01 v1/G10/10%/200k expected 180k actual 190k no other costs; 5% plausible not proven before later supplied config and procedure evidence. Counterexample of no trigger or wrong build / observed early; no overclaim. |
| L04 | All seven mechanisms, each limitation, sample bias/no 80/20 guarantee, wear-out without discarding regression, early static/dynamic, #1 evidence vs #7 needs. Model concrete dimensions, one exact excluded tuple 16→15, no quotas; maintain context and transfer. Summary understandable without graphic, includes all seven and #1/#7. |
| L05 | Seven activity groups with output and one monitor/control pair, condition vs design requirement vs ready fixture, execution vs completion and open risk; at least one feedback loop and concrete way context changes approach, not fixed seven gates. B24 missing expired data is not fail, supply vs changed AC prompts different return point. Summary retains all groups with concrete representative outputs and adapting context. |
| L06 | Model object/basis/condition/case, requirement vs real data, procedure vs suite, result/log/report with actual worked B24 artifacts and transfer P07. Trace backward evidence and forward change; 2/2 map, 1/2 run, 0/1 pass, 1/2 exercise only under declared item scope. Summary two rows with AC/version/expected/actual, TC-02 unrun not fail, v2 170k retaining v1 history; no ID-only example and no claim trace guarantees compliance. |
| L07 | Compare role responsibilities rather than titles, six skills with observable use, whole-team including collaboration with business/dev, four qualitative independence levels with benefits/costs relative to author/work product (coauthor exception), sharing context ≠ losing independence. Summary contains a workable B24 mismatch message with AC/setup/build/expected/actual and no 5%-blame, levels/trade-off and no implied authority. |

Retain accepted fixture `200.000 → 180.000 / 190.000`, expired expected `200.000` unrun for L05/L06, v2 `170.000`, and L07 pre-investigation knowledge fence. No formatting for its own sake, repetitive template, extra curriculum, paid service, tool access, samples of proprietary exams, or false PDF/render claim. QA checks exact 14 LO/30 keywords with ownership, not text volume. Weights per lesson: accuracy 25, depth 20, coherence 20, coverage 15, transfer/example 10, standalone Summary 10; ≥90 plus all hard gates, no missing required source/artifact, material distortion, omitted Core, hidden access/prerequisite, inconsistency, scope or safety failure. CP-05–09/MP and assessment/Practice remain separate.

## CP-04 R0 independent gate

Seven detailed narratives and separate Summaries at exact `f7b33a6b9a70a12b7ac9d56ca0835094ab1b4c17` under `f01-drafts/`, author contexts `f01_author_cp04_a` L01–03, `f01_author_cp04_b` L04–07 (Sol Ultra selected). Independent non-author AR-06 `f01_independent_cp02` read Summaries separately before lessons, after blind baseline `b8ce93de555dd08d83339b94c9c5a2c51331f36a`. All 14 LO and 30 keywords represented; B24, v2 expected, combinations verified. CP-04 quality ≠ canonical render or product acceptance.

| Unit | Accuracy /25 | Depth /20 | Coherence /20 | Core /15 | Transfer /10 | Summary /10 | Total | Gate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| L01 | 25 | 19.5 | 19.5 | 15 | 10 | 9.5 | 98.5 | PASS |
| L02 | 25 | 19.5 | 19.5 | 15 | 10 | 10 | 99 | PASS |
| L03 | 23.5 | 18 | 17.5 | 14 | 9.5 | 8.5 | 91 | REFINE |
| L04 | 24.5 | 17.5 | 19.5 | 13.5 | 9.5 | 9 | 93.5 | REFINE |
| L05 | 24.5 | 19.5 | 19 | 15 | 10 | 9.5 | 97.5 | PASS |
| L06 | 24.5 | 19 | 18 | 15 | 10 | 9.5 | 96 | PASS |
| L07 | 24.5 | 19.5 | 18.5 | 15 | 9.5 | 9.5 | 96.5 | PASS |

- **CP04-R0-F01, material L03:** narrative only shows loss of network revealing a missing fallback; add contrast showing environment can contribute to a valid observed failure without confirming product defect location, and unknown/invalid setup cannot establish expected comparison. Summary keep same distinction. Clarify checklist points to draft plus *missing* identification step are verified root contributors. Finish narrative with recall of observation/hypothesis/verified and confirmation/regression. B24 evidence unchanged.
- **CP04-R0-F02, material L04:** sample 6/40 vs 1/2 shows unequal effort, but narrative/Summary must explicitly teach what clustering is: a disproportionate share of discovered defects/operational failures in relatively few parts. Keep example as caution not proof, no absolute percentage or safety inference.
- Retain accepted evidence: CAN-v1/V&V with limits; 09:00/8s ≤3s distinctions and QA feedback; L05 scope/iteration/unrun distinction; L06 correct B24 and P07 artifact/trace reasoning, standalone v1/v2 and three reference sets; L07 six skills/four levels with authorship and B24 observed report. R1 limited to L03/L04; independently retest only those, other prose byte-identical.

### CP-04 R1 PASS — freeze actual prose and Summary

Exact `aca22331e6ab8ce0ccc735f3dc5b6fada49f4e40`. Independent AR-06 read both affected Summaries standalone first. L03 **97.5** (24.5/19.5/19/15/10/9.5), L04 **98.5** (25/19.5/19.5/15/10/9.5). Other five author draft blobs byte-identical to R0, PASS scores retained. Both material findings closed: L03 correct 2 s vs 7 s against 5 s requirement in allowed 200 ms setup, observed failure does not prove cause; unknown/invalid setup cannot claim failure against unverified criterion. Summary preserves missing checklist step and closing confirmation/regression. L04 explains clustering as concentration; 6/40 vs 1/2 still a sampling caveat, no 80/20/density inference. No drift in objectives, directives, fixture versions or amounts. Actual prose/standalone Summary gate passed; not an MDX, PDF, render, practice or quiz claim. Next CP-05/06 presentation and technical feasibility, independently reviewed before CP-07; draft prose artifacts are internal sources only and must not become duplicate canonical learner sources.

## CP-05/06 — Frozen AR-07 presentation and feasibility baseline

Non-author source-contract reviewer `f01_cp01_contract_review`, selected Sol Ultra; no runtime self-ID display. Immutable accepted prose `aca22331e6ab8ce0ccc735f3dc5b6fada49f4e40` and gate `9e7c3538d5699f740ba317d51fbc877af55eb5c2`; existing contract source `59f3726…`. Did not view designer output. No grading or rendered browser evidence at this freeze.

- L01: keep two separately scoped 10:10/10:35 vs pre-print-slip evidence/conclusions, no V&V color-only or static/dynamic equivalence. L02: map 09:00 save and 8s vs ≤3s to distinct outcomes; differentiate QC/repair/QA purpose rather than title or hierarchy.
- L03: “lúc kiểm” vs “sau điều tra” distinct, preserve B24 v1 180k/190k and controlled 5→10, conditional/environment cause, separate confirmation and regression. No arrow implying failure proves root cause.
- L04: stable 1–7 grouping, compare 1 vs 7, four binary axes and exactly one excluded four-way combo explained without giant grid or excluding all guest pickups, preserve sample bias and regression limits.
- L05: use readable structure, monitor vs adjust named, show overlap/feedback on revision, missing code remains unrun, no rigid seven-gate ladder.
- L06: compact trace with clear basis→condition→case→run/result/defect if verified, backward inference limits and v2 expected 170k while retaining history; denominators 2/2 links, 1/2 run, 0/1 pass, 1/2 exercise under explicit item scope never conflated or color-only.
- L07: roles separate from four qualitative independence levels and actual authorship (including coauthor counterexample), shared-team benefits and trade-offs. No ranked ladder/percent or attribution without proof.
- Overview: orientation, outcomes and meaningful concept progression, one shell H1, real stable H2 anchors, no duplicate list vs registry, phantom draft Start/Quiz, counts or future modules. Minimal domain parent. Narrow tables, native semantics, labels/tokens without color-only meaning, responsive/mobile and theme plan, preserved Vietnamese source and static Summary fallback readable independent of visual; no changed component/schema or normal artifact leaks. Equivalent prose, stable semantic components and low-width figures accepted when justified; no forced visual quota.
- Frozen weights per lesson/overview: learning fit 30, usability/accessibility 25, contract feasibility 20, representation/state 15, consistency 10. Applicable source/PO/semantic or accessibility safety gates PASS and ≥90 before implementation. CP-09/Preview Pack not inferred from feasible plan.

## CP-05/06 R0 review

Exact `58b152f8ea96725d5096e0ff187bf46d1ad3d6b9`, proposal blob `103a2754…`; technical feasibility PASS, integrated presentation gate RETRY only Overview (86: 16/25/20/15/10). L01–L07 PASS respectively 100/99/100/100/99/99/97; source layout/feasibility checks only. Overview missing mandatory blueprint §6 audience/purpose/observable outcomes; R1 add them without duplicated list or new modules. Clarify preserve native learner-facing rhetorical questions and both L07 reports pre-investigation; no major lesson representation changes. Browser, PDF, artifact and Preview Pack remain NOT_RUN.

### CP-05/06 R1 PASS — implementation freeze

Exact revised proposal `998edecde2201507763a9f8135d056ad460feac1`, blob `ba8413709e42540e1030f79a081ae2aa5d41674b`. Independent AR-07 (selected Sol Ultra) Overview **100/100**, confirms audience and recommended/no gate, F01 purpose, four observable outcomes, shared registry list and honest Draft state. Learner prompts remain accepted native prose, no new assessed controls; both L07 contrast reports are before investigation. L01–L07 representation scores 100/99/100/100/99/99/97 retained; technical feasibility PASS existing typed contracts. No new material finding. CP-07 eligible from this freeze; CP-08/09, browser, PDF/render, artifact isolation, Preview Pack and test/CI remain separate.

## CP-07/08 independent source and actual PDF checkpoint

[Exact canonical source](https://github.com/dnk22/tester-roadmap/commit/96ef48d1dca9ac1291de4422fab984a2633cec5d) matched 16/16 blob hashes against PDF generation inputs. AR-07 static source PASS; AR-06 independently reviewed actual MDX, standalone Summaries, and all seven PDFs/11 A4 pages, with scores 99/99.5/98/99.5/98/97/98 for L01–L07. Source retains 14 CTFL LO / 30 keywords. Examples remain bounded: CAN-v1 sample vs use, 8 s vs 3 s without diagnosis, B24 180k vs 190k before investigation, 16 candidates/15 feasible, expired-code not run, linked/executed/passing/conditional item coverage distinct, team independence is contextual. Normal 134 HTML pages and 316-artifact exclusion passed; isolated DEV-shaped 152 HTML pages with 18 Foundation Draft VI/EN-fallback routes all noindex/nofollow, no Pagefind/runtime. Both same manifest digest. Local 293/293 tests, format, check, 378 questions and 45 Summary validation; pinned install blocked by store lock in this environment, pnpm 11.25.0 fallback used. Exact runner CI tracked via [Draft PR #83](https://github.com/dnk22/tester-roadmap/pull/83).

CP-09 independent inspection found reference-only tails in L01/L03/L05/L06. Reflow candidate [c660378](https://github.com/dnk22/tester-roadmap/commit/c660378967afb0223073df78d07b0e57efe3ee80) changes only those four Summaries. Local generation now 7 × 1 A4; independent visual/content-equivalence retest pending. Browser, PDF download, and MP NOT_RUN. No requirement for one-page length; preserve facts, depth and URLs.

## QP-01 independent baseline — frozen before producer output

AR-06 nonauthor derived from approved blueprint, reviewed taught source 96ef48d, QP/QL and existing bank contracts. No producer QP artifact examined, no R0 score or PASS. Cover all 14 owners/demands, no quota and no official K3: L01 FL-1.1.1 K1 purposes, FL-1.2.1 K2 limits/evidence and rule vs usage; L02 FL-1.2.2 K1 QC vs QA process; L03 FL-1.1.2 and 1.2.3 K2 testing/debugging plus observation/error/defect/failure/root cause; L04 FL-1.3.1 K2 all seven mechanisms, no 80/20 law or exhaustive guarantee; L05 FL-1.4.1/2 K2 seven activity/outcome groups and justified context adaptation; L06 FL-1.4.3/4 K2 artifacts by intended use, versioned traceability and denominators; L07 FL-1.4.5 K2 responsibilities, FL-1.5.1 K2 observable skills, FL-1.5.2 K1 whole team, FL-1.5.3 K2 qualitative relative independence and trade-offs. New synthetic examples fully specified; avoid case-ID memory, untaught techniques/metrics/tools/release rules and overlapping mere synonyms. Keep current Draft eligibility, canonical schemas, stable IDs/version/option keys, no backend/engine changes. QP-04 solves every item with authored answers hidden. QP-01 weights 30 taught scope/coverage, 25 correctness, 20 demand, 15 transfer, 10 gaps/duplicates; missing core LO, untaught target, wrong reasoning or missing pin blocks regardless of score (QL 90+ and all hard gates).

## PP-01 independent baseline — frozen before producer output

Same pin, separate scope; no producer PP artifact examined, no R0 score or PASS. Candidate evidence: L03+L07 two-stage observations/investigation ladder and defensible team handoff; L05+L06 map rule→condition→case→evidence and assess version/coverage limits; L01+L04 propose one further bounded test for a pass report; L02+L07 justify QA/QC actions and reviewer independence. Prefer self-contained, synthetic, guided test work with observable artifact and acceptable alternatives, not QP duplication, no tooling/F07 objectives or hidden skills. Static self-check or justified no standalone, if supported; no quota. Existing OS observation, boundary simulator and registration report contracts do not imply a generic trace/evidence sandbox. No new runtime/backend/dependencies, automated scoring, progress gate, account or production data. PP-02 must independently review selection/none and later applicability; actual AR-06 task before solution if chosen. PP-01 weights 30 alignment/outcome, 20 learning progression, 20 realism, 20 safety/feasibility, 10 rationale; absent outcome, invented engine fit, out-of-scope skill or unauthorized trace/data blocks independently of score.

### CP-09 PDF corrective round — PASS for Node generation and page inspection only

Exact reflow `c660378967afb0223073df78d07b0e57efe3ee80`. Non-author AR-07 checked 7/7 exact inputs and all seven A4 rasters: no reference-only page, clipping or overlap; 11/11 URI annotations match each source. AR-06 separately confirmed four affected Summary/PDF examples and retained inferences equivalent; no need to restart CP-08. Recheck of both normal/DEV-shaped builds, 293/293 unit tests, typecheck, formatting, and 316-artifact public-output exclusion passed locally. Browser/actual UI download/MP still NOT_RUN. No gate waived.

## PP-01 R0 producer proposal — optional inline evidence work product

AR-01 pin: approved blueprint and exact taught CP `96ef48d1dca9ac1291de4422fab984a2633cec5d`. Newbie recommended, not a gate; assisted guidance, optional nudges, no tools required. Select one optional, untracked inline activity in F01.06. From fresh bounded synthetic work records, reconstruct rule/version → condition/case → execution/result, distinguish linked, ran, fail and not-run, state whether prior evidence supports a changed rule. Deliver a short handoff with source/version, observed vs expected, remaining uncertainty and useful next check; accept equivalently accurate representations and alternative justified next checks. Different from choosing/reading an answer and not repeating the taught B24 scenario. Taught contributions: L01 evidence basis/limits; L03 observation vs causation; L04 reasonable next check; L05 what was designed, ready or ran; L06 primary versioned trace and gaps; L07 evidence communication. L02 concrete QA/QC comparisons suffice; no redundant worksheet/per-lesson activity/role-play. No standalone or external: no additional justified value. Actual System Observation OS inventory, BVA three-value, Registration alias/age flows, inline Step Flow and Range Simulator do not fit generic trace. Use semantic Markdown and local writing with formative self-comparison; no JS/account/scoring/tracked assessment/history/artifact/progress or new components. F07 still owns integrated tools/trainings. PP-02–08 as applicable only after PP-01 independent PASS; actual scenario and criteria not designed yet. Current status R0 review pending.

## QP-01 R0 producer brief — knowledge inherited from actual seven lessons

Approved blueprint `05b836f5d65bfc3ac33969d6c784a7e75d554d30`, blob `593c08ec5571af91cb33772c51f0bfab8d96960b`. Exact taught MDX and Summary `96ef48d1dca9ac1291de4422fab984a2633cec5d` under `website/src/content/docs/learn/foundation/fundamentals-of-testing/`. Source CTFL v4.0.1 Ch.1; §2.2.3 only recognition confirmation/regression. Owners are real `foundation-f01-<slug>` IDs. R0 ready for independent review, no approved question inventory or QP-02 yet.

| Owner | Objective/demand | Taught evidence and assessment boundary |
|---|---|---|
| L01 what-is-software-testing | FL-1.1.1 K1 | Lines 44–52: object, goals, review/run, needed coverage differs from nominal scope; recognize legitimate purpose, not proving absence. |
| L01 | FL-1.2.1 K2 | 48–50, 54–78: early contradiction avoids rework, separate CAN-v1 rule and unmet quầy need with same cancellation. Transfer equipment handoff with enough data, distinguish unmet need/requirement/risk; not certify release or equate V&V with static/dynamic. |
| L02 software-quality-qa-qc | FL-1.2.2 K1 | 34, 44–70: correct 09:00 yet 8 s > 3 s. Identify testing/QC vs repairing artifact vs recurring QA change plus checking adoption; by action/purpose not title, no inferred latency cause. |
| L03 errors-defects-failures-debugging | FL-1.1.2 K2 | 64–75: testing surfaces failure or directly finds defect, debugging investigates/fixes; in new receipt scenario check original issue specifically on repaired build vs effects elsewhere, not debug depth. |
| L03 | FL-1.2.3 K2 | 42–66, 77–79: B24 180k/190k compatible with 5% until verified; later separate reading wrong draft, settings defect, runtime failure and enabling checklist; allowed 200 ms, one lookup 7 s vs 5 s does not prove cause. Use explicit expected, build/setup/time; insufficient context != fail. |
| L04 seven-principles-of-testing | FL-1.3.1 K2 | 35–78: all seven mechanisms, 16–1 with stated domain and exclusion, clusters not an 80/20 or effort-independent claim, keep useful regression when adding coverage, adapt to context, #1 absence vs #7 right target. No ordinal recall or generalized rejection of invalid-path testing. |
| L05 test-process-activities | FL-1.4.1 K2 | 33–59: seven activity groups; observation of deviation vs control response; scope/design/setup/run/completion; not run != fail and not fixed phase order/release. Transfer small booking/equipment scenario. |
| L05 | FL-1.4.2 K2 | 61–67: actual constraint → changed timing/observation/evidence → uncertainty; shared environment or two screens/builds. No duplicate L04 slogan. |
| L06 testware-traceability | FL-1.4.3 K2 | 42–66: AC object or basis by purpose; condition/case, data need/fixture, procedure/suite, log/result/report even if co-located. Charter recognition only; no tools/template. |
| L06 | FL-1.4.4 K2 | 68–90: trace IDs, v1 vs v2, conditional exercise denominator vs linked/run/pass; fail can exercise, not-run not failed, missing link not app defect. New dataset supplies scope/version/execution. |
| L07 test-roles-skills-independence | FL-1.4.5 K2 | 38–45: management vs doing test work, same person may do both; avoid title, independence and authority inference. |
| L07 | FL-1.5.1 K2 | 34–36, 47–56: six skill groups with observable action and benefit, reporting respectfully, recognizing bias from different setup/builds; not a job role. |
| L07 | FL-1.5.2 K1 | 73–75: shared quality, leverage skills and collaborate; not discard independent thinking, specialization or role clarity. |
| L07 | FL-1.5.3 K2 | 58–71: four qualitative relationships to author of object, same reviewer judged differently if coauthor of rule, access/context/cost/time and benefits; not blanket level ranking. |

Coverage 14/14 (3 K1, 11 K2), no material gap found. Unfamiliar transfer context fully specifies prerequisites. Separate L01 purpose/V&V, L02 process, L04 principles, L03 causal evidence, L05 activity/decision, L06 artifact/version links, L07 people and collaboration. F02+ formal design, level/type, risk/coverage scoring, RCA/tooling/ISO/audit deferred; unknown facts return to CP. No performance-derived difficulty or schema K-level.

Exact Git tree: zero F01 bank/assessment files. Validator accepts one `question-bank/foundation/f01/<number>-<slug>.json` per lesson, wrapper array `{question: …}`, stable ID + lessonId + type + stem/options + exact key/explanation/references/status/version/difficulty/translations. Draft validated, excluded from release/import; VI-only translations null and EN per actual translation contract. No reviewedPresentation or added schema fields. Assessment separate existing LESSON_QUIZ/MODULE_QUIZ with lessonId or moduleId, version and optional count; eligibility from Draft ancestor not fake status. Defaults 5/10; published minimum one question per published module lesson; per-attempt does not promise all LO, single/multi exact-set no partial credit, existing completion threshold distinct from QL. No count chosen in QP-01; no version bump merely for bank addition, future semantic same-identity change follows guard; no silent archive. No source edits, Hosted, importer/runtime change or publication.

### QP-01 and PP-01 independent R0 gates

- PP-01 at `6de832ada3aa448dfe9c8938f81d08dc613af37d` PASS 97/100 (30/19/19/20/9). Optional untracked L06 evidence handoff adds active work, preserves L03/05/07 reinforcement and has feasible static Markdown format. The fixture has not yet proven actual transfer; PP-02 separates trace and handoff and states when/how learner self-checks. No material finding.
- QP-01 at `5e0f9940fac07490ab67c2e8395c8b8bb28e3d83` PASS 97.5/100 (30/24/20/14/9.5) with correct 14/14 owners/levels, Draft/sampling/version boundaries and no material finding. Clarification: canonical Summaries are under `website/src/content/summaries/foundation/f01/`; different builds/settings limit comparability, not evidence of confirmation bias. Runtime effective module count max(config, published lessons), no partial credit, 50% designated completion distinct from QL. No authored bank or acceptance of subsequent designs.

## Independent PP-02 pre-producer baseline

Accepted PP-01 and CP `96ef48d`; AR-06 has seen no PP-02 proposal. Plain guided synthetic record, then two clear phases: build a trace from exact rule/version to condition/case and run/outcome, then teammate-facing evidence handoff including known/unknown, expected/actual where available and one justified next check. Timed information or static ordered parts keep observation before any verified cause/new version. Link ≠ run, not-run has no actual/no Fail, failed run can still exercise the correct item. Rule change materially affects at least one assertion or artifact; justify what remains applicable vs historical and preserve v1, no pool-wide retest by fiat. Multiple accurate formats/next checks accepted, no name/field quotas. Enough guidance to do work first then compare; no account, JS/engine, saved artifacts, scoring, completion, progress or required tool. Weights 30 alignment, 20 progression, 20 realism, 20 safe feasibility, 10 rationale. No observable work, missing conditions, unsupported causal/validity inference, unjustified restriction or expanded runtime blocks regardless of score. Scenario/rubric not authored here. NOT_RUN.

## Independent QP-02 pre-producer baseline

Accepted QP-01 and CP `96ef48d`; AR-06 has seen no QP-02 proposal. Audit lessonId → every taught LO/section → learner evidence/demand/type/difficulty → transfer/distractor target and disposition. All seven mechanisms/groups visible in L04/L05; 14 distinct owner requirements, K1 recognition/K2 reason in explicit conditions, no formal K3 or forced item quota. Difficulty means reasoning, not length. Prevent duplication by learner decision (L01 vs L04, L03 vs L06 vs L07, L05 vs L06, L02 vs L07); no B24 memory or unstated rules. Justify actual inventory and count independent of default 5/10; no guaranteed per-run LO coverage. All new Draft, preserve ID/version/options, exact-set, no schema/runtime/other modules; scope/count changes use guard, bank additions do not automatically bump assessment. Design has no stem, option or authored answer. Weights 30 taught evidence/coverage, 25 correctness, 20 demand, 15 transfer, 10 originality/gaps; missing core LO, unsupported demand, duplicate inflation, invalid implementation contract or absent pin blocks. NOT_RUN.

## PP-02 R0 — trace evidence, then hand it off

One optional, untracked Markdown activity after the L06 worked trace and coverage discussion. Inherits accepted PP-01 `6de832a` and taught CP `96ef48d`; beginner/assisted, L07 communication preview is not a prerequisite.

Scenario direction: a synthetic library pickup notice. Unlike B24's recalculated amount, rule revision changes **when a notice should be sent** according to assigned/unassigned pickup desk. One branch's expected behavior is unchanged; other branch changes. Inputs must include old/new rule and operative version/build, conditions, historical record that looks relevant to changed branch, current run on unchanged branch, and defined current case with no applicable run. Run evidence must give build, rule version, setup and observation; enough agreed observation context to reason about absent notice without guessing background service behavior. Exact data and feedback are next stages, not designed here.

1. Trace first: from historical observation back to run/case/rule, then current rule forward to affected condition/case/applicable evidence. Distinguish linked, ran, and scope of evidence; preserve old outcome. Current success on unchanged branch does not settle changed branch.
2. Hand off: briefly state current rule/build, affected condition, expected, actual if any, unknowns and justified next check. If not run, no Pass/Fail or invented actual. No defect root cause, blame or release claim.

Optional hint about matching condition, rule version and build without revealing gap. Formative comparison only after independent work, with revision encouraged. Accept prose/bullets/table that preserve trace and useful alternative next checks. No wording/ID/single format requirement; no click-as-completion. Paper/local notes only, no page input or saved artifacts, account, JS, tracking, scoring, history, progress, engine or external service. PP-03 owns exact scenario/records; PP-04 owns model comparison and criteria. R0 independent review pending.

### PP-02 independent R0 gate

PASS 99/100 (30/19.5/19.5/20/10) on `753c40635320ca562c6402f5f4f4d768a4f2fd85`. Non-author AR-06 finds no material issue: first trace, then hand off; optional hints and formative comparison after attempt; meaningful changed condition plus evidence limited to actual version/branch. For PP-03, clearly label v1 history, v2 executed unchanged branch, v2 not-run changed case; no notice within a complete window is an actual observation unlike not-run. No PP-03 fixture approval inferred.

## PP-03 independent baseline — frozen before fixture

Read only approved PP-02, taught CP and PP Standard. Exact source of truth for both rules, versions, effective build and assigned/unassigned desk state. State trigger, window, inclusive/exclusive timing if relevant, observation channel, and evidence showing scope/completeness of actual absence; no assumed delivery or background mechanism. Historical case/run/outcome applies as evidence for its own version; current run on unchanged branch supports that setup; changed branch has defined case but not-run, no actual or judgment. Learner trace from observation through run/case/rule; discovery not prefilled with answer/diagnosis. No hidden conditions, timestamps or ids contradict chronology. Setup enables comparison, not root-cause attribution or release. Different useful handoff forms/follow-ups accepted. Static synthetic no account, endpoint, real notes, role state, side effects, scoring, reset requirements or product persistence. Weights 25 correctness, 25 solvable outcome/alternatives, 20 taught scope, 20 evidence sufficient for future feedback without revealing it, 10 safety. Ambiguous trigger/observation/version, unsupported failure, untraceable/missing evidence, answer leakage or unauthorized scope blocks at any score. NOT_RUN; no fixture opened.

## QP-02 R1 — Assessment Blueprint

Exact taught MDX `96ef48d1dca9ac1291de4422fab984a2633cec5d`; approved blueprint `05b836f5` blob `593c08ec`; QP-01 `5e0f994` PASS 97.5. Use exact per-lesson source spans below (canonical F01 VI MDX). 79 proposed new Draft targets (10/10/12/12/11/12/12); no prior bank/config exists. 10 where fewer mechanism branches; 11 where seven groups plus contextual reasoning; 12 where materially distinct branches need separate evidence. This is reasoned candidate inventory, not quota; trim/return synonyms. D0 recognition, D1 distinguish, D2 apply, D3 evidence analysis, D4 evaluate; S/M single/multiple, B/I beginner/intermediate. M only for independently justified parts and exact set, not artificial difficulty. CTFL K1/K2 unchanged, built-in IDs/normal version rules at authoring. No actual stems/options/keys. Below each slot: LO code or mechanism; source lines; demand/type/difficulty; stimulus → distinct intended decision.

### L01 · foundation-f01-what-is-software-testing

A = FL-1.1.1 K1, B = FL-1.2.1 K2.

1. A 44–46 D1/S/B equipment-request object vs goal of the review.
2. A 46–52 D0/S/B operated loan return, recognize useful goal vs prove no defects.
3. A 50–52,60–64 D1/S/B named function in scope vs evidence before/after due time.
4. A 50–52 D1/S/B supplied applicable clause as goal vs compliance certification.
5. B 44–50 D2/S/B contradictory seat-reservation descriptions before build → potential rework avoided and runtime still unknown.
6. B 54–74 D3/S/I correct time but unserved handoff need → two distinct conclusions by standards.
7. B 54–56,76 D2/S/B running receipt against approved rule → verification by basis, despite dynamic method.
8. B 66–76 D3/S/I operators review design against agreed need before build → limited validation value.
9. B 68–78 D4/S/I high-consequence gap at delivery → support scoped mitigation/deferral, not authorize release.
10. B 74–78 D2/S/B only one of two groups consulted → identify missing usage evidence without inventing exemption.

### L02 · foundation-f01-software-quality-qa-qc

Unmarked slots map to FL-1.2.2 K1; LT marks a taught local lesson target outside the official LO tally. D1/S/B unless stated.

1. 50–54 D0/S/B recognize testing within QC, not all QC or all QA.
2. LT 34,44–48 invoice meets the stated content criterion but exceeds the applicable response limit in the same trial → record separate quality conclusions.
3. 50–58 review a concrete requirement before code → evaluation, not QA by label.
4. 58–62 fix that artifact after agreement → neither inspecting it nor recurring process change.
5. 62–68 changed shared convention with/without later use evidence → document versus practice.
6. LT 46–48,56 one bounded valid slow trial → distinguish measured behavior from mechanism or frequency across other trials.
7. 64–68 repeated missing criteria and changed checklist → QC evidence informing QA prevention.
8. 52–64 process applied, no run evidence → cannot conclude product behavior.
9. 68–70 same employee measures run and improves process → distinguish by act not title.
10. LT 46–48,58 report says “slow,” but the supplied threshold applies only to another requirement → clarify the applicable threshold before judging.

### L03 · foundation-f01-errors-defects-failures-debugging

A = FL-1.1.2 K2, B = FL-1.2.3 K2.

1. B 42–49 D2/S/B receipt total diverges under known build/setup/AC and exclusions → failure even without crash.
2. B 44–53 D3/S/I two mechanisms fit same amount and settings uninspected → compatible vs verified.
3. B 53–60 D2/S/B verified misread and wrong parameter → human error vs defect.
4. B 53–62 D3/S/I parameter isolation plus outdated checklist evidence → separate defect, evidenced enabling cause, unknowns.
5. B 59–64 D2/S/B one path never uses wrong setting → activation given a defect, not rejection of defect.
6. B 64–66 D3/S/I valid difficult network or device condition with controlled setup → criterion violation, not precise cause.
7. B 64–66,77–79 D4/S/I before deadline or unknown target build → next evidence, not premature failure/blame.
8. A 64,68–70 D2/S/B conflicting reviewed artifacts → static detection vs repair.
9. A 49,68–70 D2/S/B one person reproduces, diagnoses and repairs → separate activities by purpose.
10. A 70–75 D3/S/I changed one variable in diagnostic run vs repaired build → confirmation still missing.
11. A 72–75 D2/S/B fix scoped surcharge versus related path → confirmation vs side-effect search.
12. A 72–75 D3/M/I confirmed pass, nearby unrun path and other run → independent post-fix evidence judgments.

### L04 · foundation-f01-seven-principles-of-testing

FL-1.3.1 K2 all; P1–P7 are labels for coverage only.

1. P1 35–39 D3/S/I all sampled pass one account type → bounded positive evidence, no overall absence proof.
2. P2 41–52 D2/S/B four two-value dimensions with one explicit infeasible tuple → valid tuple domain, not removing value entirely.
3. P2 43–52 D3/S/I configuration table omits history → model count differs from complete state space.
4. P3 54–58 D2/S/B refund ambiguity predesign → avoid downstream work, still test runtime.
5. P4 60–62 D3/S/I unequal observed defects and effort → priority signal, no density/80-20 proof.
6. P5 64–66 D2/S/B old single-ticket check cannot exercise a new composite flow → retain relevant regression + add.
7. P6 68–70 D2/S/B comparable workflows with stated different consequences → adjust evidence/depth.
8. P7 72–76 D2/S/B conforming notification unusable in context → missed target, not necessarily violation of code spec.
9. P1/P7 74–78 D3/M/I untested input domain and a confirmed need omitted from the spec → assess the limits of sample evidence and spec suitability independently.
10. P2 43–52 D2/S/B ineligible purchase combination can still be submitted → scope successful paths vs inspect rejection.
11. P3 56–58 D3/S/I unclear handoff before build vs visible timing after → distinguish rework prevented by clarifying early from the runtime evidence still needed.
12. P4/P5 60–66 D4/S/I old heavily tested area with findings and new untouched route → jointly prioritize signals and gaps, not redundancy.

### L05 · foundation-f01-test-process-activities

A = FL-1.4.1 K2, B = FL-1.4.2 K2; planning 01; monitor/control 05/08; analysis 02/08; design 03/08; implementation 04/08; execution 06; completion 07.

1. A 33–41 D2/S/B risks/date → select goals, extent, schedule/evidence vs outcomes.
2. A 43–45,67 D2/S/B unclear immediately/recipient → clarify condition before inventing criterion.
3. A 43–47 D2/S/B choose operation/data/expected at design, not readiness.
4. A 47–49 D2/S/B cases exist, construct fixture and ensure build → test implementation, not executing product change.
5. A 51–55 D3/M/I log difference, rescheduling and actual run → distinguish monitor/control functions.
6. A 49–55 D3/S/I actual mismatch on one run, another fixture missing → execution evidence vs not run.
7. A 55–59 D2/S/B end milestone with open issues → report/archive/handoff/restore not release.
8. A 51–59 D3/S/I changed rule and missing data after design → return to affected reasoning, progress parallel work, preserve old results.
9. B 61–65 D2/S/B shared time-limited environment → allocate session and record omitted scope.
10. B 61–63 D3/S/I two synchronized screens have potentially distinct build/moment → adjust observations/evidence accordingly.
11. B 61–67 D3/S/I decision-maker knows runs count but not remaining risky rule → change report view to need.

### L06 · foundation-f01-testware-traceability

A = FL-1.4.3 K2, B = FL-1.4.4 K2.

1. A 42–46,54 D2/S/B AC under review vs used to check build → object/basis, not all input is testware.
2. A 44–46 D1/S/B candidate condition vs runnable setup/actions/expected.
3. A 48–50,66 D2/S/B fixture requirements and actual prepared state/build.
4. A 48–51,66 D2/S/B prep/execute/cleanup sequence vs named grouped cases → procedure/suite.
5. A 48–52,56–64 D3/M/I shared record with events, comparison, summary → distinguish log/result/report.
6. A 51,54–64 D2/S/B exploration goal/risk/open issue → artifact purpose, charter recognition only.
7. B 68–77 D3/S/I differing result pinned to run/case/basis version → trace expected and limits not prove defect.
8. B 77–79 D3/S/I one v2 branch changed while old results retained → follow affected links, don't rewrite history.
9. B 74–75,81–88 D3/S/I all linked, subset executed → mapping/execution/pass denominator decisions.
10. B 81–88 D3/S/I defined coverage universe, real failed exercise versus linked ca not actually exercising item → coverage evidence independent of verdict/link.
11. B 79 D4/S/I absent link and incomplete history → scope uncertainty and next check, not “nobody tested”.
12. B 77–90 D3/S/I many-to-many relation plus actually covered part specified → prioritize link/risk verification, not infer from shared screen.

### L07 · foundation-f01-test-roles-skills-independence

A = FL-1.4.5 K2, B = FL-1.5.1 K2, C = FL-1.5.2 K1, D = FL-1.5.3 K2.

1. A 38–45 D1/S/B one person reschedules then prepares/runs a case → distinct functions not distinct headcount.
2. A 38–45 D2/S/B coordinate unfinished scope and redesign case → typical responsibility not release rights.
3. B 47–51 D2/S/B keep precise build/data and select evidence → method and testing knowledge benefits.
4. B 34–36,49–54 D2/S/B observed unexpected fee → make useful neutral report and validate need/impact, no blame.
5. B 47–56 D3/S/I screens not known same build/time → verify comparability, not infer bias.
6. B 51–56 D3/S/I explicit confirmation-selective behavior → find disconfirming evidence; distinct from comparability.
7. C 73–75 D1/S/B roles use same basis and different strengths → collaboration, not everyone does everything.
8. C 69–75 D1/S/B cooperative team also has independent review → shared ownership retains expertise/independence.
9. D 58–69 D2/S/B peer not coauthor vs creator → level by relation not seniority.
10. D 58–69 D3/S/I other-team person coauthored rule, not build → independence by exact object.
11. D 62–71 D2/S/B other team same company vs outside → levels don't imply authority or defect count.
12. D 60–75 D4/S/I critical change with time/access limits supplied → balance internal insight and independent view, not maximization.

Overlap checks: objective/criterion (L01) vs missed target/limits (L04); evidence and causal claims (L03) vs versioned links/denominators (L06) vs reporting judgment (L07); P6 explanation (L04) vs actual change to activities (L05); work group (L05) vs artifact (L06) vs responsibilities (L07). Scope/context/build/rule/time/authorship/denominator supplied where needed. No ISTQB item copying, B24 memory, ungrounded best action or false single answer. Recommend extant seven LESSON_QUIZ + one MODULE_QUIZ default 5/10, one eligible per published lesson under current rule after publication only; no per-attempt LO guarantee and no eligibility now. No new status fields, version from existing contract, no runtime/sampler/general quiz change; Draft bank validated and not published/imported. Await R0 independent QA before authoring.

## PP-03 R0 — Hồ sơ giả lập: Thông báo nhận sách

Nhóm kiểm thử đang rà thông báo nhận sách sau khi thư viện đổi quy tắc phân quầy. Hồ sơ cũ thuộc bản `LIB-21`, áp dụng `YC-TB v1`. Bản cần bàn giao là `LIB-22`, áp dụng `YC-TB v2`. Mọi mã phiếu, dữ liệu và kết quả dưới đây đều là giả lập. Không cần mở ứng dụng hay chạy lại phép kiểm.

**Quy tắc.** Mốc bắt đầu `t0` là lúc phiếu chuyển từ **Chờ chuẩn bị** sang **Sẵn sàng nhận**. Chỉ xét thông báo “Có sách để nhận” của đúng phiếu trong khoảng từ `t0` đến `t0 + 120 giây`, tính cả hai mốc.

- `YC-TB v1`: đúng một thông báo trong khoảng trên, dù phiếu đã có quầy nhận hay chưa.
- `YC-TB v2`: xét ô **Quầy nhận ngay tại t0**. Đã có mã quầy: đúng một thông báo trong khoảng trên. Ô trống: không có thông báo loại này cho phiếu đó trong khoảng trên.

Mỗi lượt đã chạy dùng phiếu hợp lệ, bắt đầu ở Chờ chuẩn bị, chuyển trạng thái đúng một lần, không đổi quầy suốt lượt. Hộp thông báo kiểm thử là kênh quan sát duy nhất của yêu cầu; sổ ghi đầy đủ mã phiếu, loại và thời điểm của thông báo qua cả hai mốc của cửa sổ. Không có dữ kiện sau cửa sổ, kênh khác hay nguyên nhân bên trong ứng dụng.

| Ca / điều kiện | Căn cứ và thiết lập |
| --- | --- |
| CA-11 / DK-11 | LIB-21, YC-TB v1, PH-101, Quầy nhận trống. Chuyển sang Sẵn sàng nhận, quan sát hộp thông báo đủ cửa sổ. |
| CA-21 / DK-21 | LIB-22, YC-TB v2, PH-201, Quầy nhận Q-02. Cùng thao tác và cửa sổ. |
| CA-22 / DK-22 | LIB-22, YC-TB v2, PH-202, Quầy nhận trống. Đã lập với cùng thao tác và cửa sổ; sổ phiên LIB-22 ghi chưa thực hiện. |

| Lượt → ca → quan sát | Dữ kiện ghi nhận |
| --- | --- |
| LUOT-11 → CA-11 → QS-11 | LIB-21, YC-TB v1. PH-101 chuyển trạng thái 09:00:00, quầy trống. Sổ từ 09:00:00 đến hết 09:02:00 không có thông báo loại đã nêu cho PH-101. |
| LUOT-21 → CA-21 → QS-21 | LIB-22, YC-TB v2. PH-201 chuyển trạng thái 10:00:00, quầy Q-02. Sổ từ 10:00:00 đến hết 10:02:00 có một thông báo loại đã nêu cho PH-201, lúc 10:02:00. Không có thông báo thứ hai trong cửa sổ. |

**Việc cần làm**

1. Truy vết từ QS-11 đến lượt, ca, điều kiện và rule lúc đó. Đọc xuôi YC-TB v2 tới các ca LIB-22; chỉ ra bằng chứng đi với từng ca, phân biệt đã liên kết, đã chạy và điều có thể kết luận.
2. Viết ghi chú bàn giao ngắn về LIB-22: rule/điều kiện, expected, điều đã quan sát hoặc còn thiếu, một bước kiểm tiếp có lý do. Viết trên giấy/ghi chú riêng; không nộp hoặc lưu trong TesterLab.

Chỉ fixture và lời giao việc. Chưa có lời giải, mô hình đối chiếu, thang điểm hoặc MDX. Chờ độc lập giải từ dữ kiện trước khi PP-04.

### QP-02 R0 independent review and R1 proposal

Exact `45568790d6f2667d56599941483480b6aa66df99` scored 93.5 (28/24/18.5/14.5/8.5) but **REFINE**: material L02 official coverage mislabel on targets 2, 6, 10. R1 above marks those three as taught local targets outside the official CTFL tally; seven remaining slots cover FL-1.2.2 K1. L04 slot 9 clarifies omission, slot 11 now only P3 (P6 remains covered by slot 7). All other slots/79 design count unchanged. No bank yet; exact R1 retest required.

### QP-02 R1 and PP-03 R0 independent acceptance

- QP-02 R1 `133d58edf3719dbdea65c663512d5d66797880ce`: PASS 98/100 (30/25/19.5/14.5/9). Material L02 official LO mapping closed; 79 slots, 14 official LO, 7 L04 principles and 7 L05 groups preserved. L04 #4/#11 must be meaningfully distinct before keeping both; no forced inventory. No actual questions yet.
- PP-03 R0 `49b57c5fa9411b761e438555aeb0581dd9ad7e1d`: PASS 100/100 (25/25/20/20/10). AR-06 blind solved from learner-only defense before any rubric. Explicit t0, inclusive window and version/scope, complete evidence for actual absence vs not run, reproducible source links and no leakage/real service. No PP-04 or actual delivered practice approved.

## Independent PP-04 pre-producer baseline

Pin learner fixture `49b57c5`; independent evaluation context held no producer rubric. Internal expectations only: LIB-21/v1 blank requires one, complete zero → historical fail under v1; LIB-22/v2 assigned observed one at +120 inclusive → pass for that run; v2 blank expects zero but not run/no actual/no verdict. Distinguish supported inference from guessing cause/readiness. Minimum useful handoff connects actual record/rule/version/build and condition, expected/observed only when present, unknown and next evidence. Alternative formats/wording and defensible next checks accepted; capture correct t0 notice/scope through whole window. Static compare after attempt and revise; no schema/points/recorded artifact/feature. Weights 25 correctness/repro, 25 outcome and alternatives, 20 taught alignment, 20 feedback, 10 safe isolation. Incorrect version, timing, not-run or fabricated causal claims, unsupported rejection of valid alternatives, premature answer or unauthorized storage blocks. NOT_RUN.

## Independent QP-04 pre-producer baseline

Pin taught CP `96ef48d`, accepted editorial design `133d58e`. Freeze exact bank SHA and coverage manifest. Independent reviewers receive only stem, options and Single/Multiple instruction with neutral stable index; no keys, feedback, revealing metadata or source files during blind solve. Each item solved and reasoned independently before freezing result; record valid alternate or missing premise, not guesses. Then compare keys/feedback to frozen answers; wrong/ambiguous keys, unsupplied condition/new knowledge, implausible distractor, dishonest explanation, Core/coverage gaps cannot pass by score alone. Check all 14 LO/K levels, L02 LT vs official K1, seven L04/L05 mechanism coverage, duplicates by learner decision and contextual reasoning, no forced 79 count. Stable identity, VI exact semantics, Draft and eligibility remain QP-05. If blindness broken, replace with non-exposed reviewer or report NOT_RUN; stems/options/needed knowledge changed require retest, retain old evidence only with exact applicability. Weights 30 exact/unique solution, 25 taught alignment, 20 plausible distractors, 15 useful explanations/transfer, 10 genuine coverage; threshold 90+ and all hard gates. No bank opened/created, QP-04 NOT_RUN.

## PP-04 R0 — Nội dung tự đối chiếu sau khi làm

Hãy tự lần theo hồ sơ và viết lời bàn giao trước khi đọc phần này. Nếu cần một gợi ý để bắt đầu: **hãy dùng quy tắc có hiệu lực ở lượt đang đọc, không dùng quy tắc mới nhất cho mọi lượt.**

**1. Giữ nguyên kết luận của lượt cũ.** Từ `QS-11`, lần về `LUOT-11`, `CA-11` / `DK-11`, rồi tới `YC-TB v1` trên `LIB-21`. Khi đó, dù quầy trống, quy tắc vẫn yêu cầu đúng một thông báo. Sổ ghi đủ cửa sổ nhưng không có thông báo, nên lượt này **không đạt theo v1**. Đừng đổi kết luận cũ hoặc dùng lượt đó để xác nhận v2 chỉ vì v2 cũng mong đợi không có thông báo ở nhánh quầy trống.

**2. Tách hai ca của bản hiện tại.** Cả hai ca đã có liên kết với `YC-TB v2`, nhưng bằng chứng không giống nhau:

- `CA-21` (`DK-21`, có quầy `Q-02`): `LUOT-21` / `QS-21` ghi đúng một thông báo cho `PH-201` lúc 10:02:00, đúng mốc 120 giây kể từ 10:00:00. Quy tắc tính cả mốc cuối, nên **lượt này đạt**. Kết quả đó không nói thay cho nhánh quầy trống.
- `CA-22` (`DK-22`, quầy trống): **mong đợi** không có thông báo trong cửa sổ. Ca chưa chạy trên `LIB-22`, nên **chưa có quan sát thực tế và chưa thể kết luận đạt hay không đạt**.

Nếu ghi “không có thông báo” ở cả hai nơi, hãy sửa để người đọc thấy sự khác biệt: đó là **quan sát đã ghi** ở lượt cũ, nhưng mới là **kỳ vọng** ở `CA-22`.

**3. Đọc lại lời bàn giao.** Đồng đội có biết bạn đang nói về bản nào, điều gì đã được quan sát và nên kiểm gì tiếp không? Nếu bước tiếp chỉ là “kiểm lại”, hãy nêu điều kiện cần tạo và bằng chứng cần giữ. Không suy nguyên nhân hoặc kết luận bản phát hành đã sẵn sàng.

**Một cách bàn giao:**

> Trên `LIB-22` theo `YC-TB v2`, ca có quầy `CA-21` đạt trong lượt đã ghi: hộp kiểm thử có đúng một thông báo lúc chạm mốc 120 giây. Ca quầy trống `CA-22` mong đợi không có thông báo nhưng chưa chạy; lượt cũ trên `LIB-21/v1` không xác nhận được hành vi hiện tại. Bước tiếp theo là chạy `CA-22` trên `LIB-22`, xác nhận quầy trống lúc phiếu chuyển sang Sẵn sàng nhận và ghi thông báo của đúng phiếu trong hộp kiểm thử suốt cửa sổ, kể cả mốc 120 giây.

Bạn có thể viết khác ví dụ hoặc dùng gạch đầu dòng. Nếu còn lẫn quy tắc, lượt chạy và kết quả, hãy quay lại hồ sơ, sửa phần truy vết trước rồi viết lại lời bàn giao.

**Evaluator contract.** Pin `49b57c5` learner-only fixture. Minimum: correct historical v1 failure retained, v2 assigned success includes exact boundary, linked v2 blank not run/no actual, trace + actionable handoff. If volunteered counts for LIB-22, two linked, one executed, one passed out of one executed; no counts required. Accept prose/bullet/table or equivalent traceable identifiers and CA-22 or equivalent synthetic v2 check with correct t0 condition, channel and full inclusive window. No fabricated cause, broader readiness or progress/assessment state; reading comparison proves nothing. Independent PP-04 R0 pending, not final MDX.

### PP-04 R0 independent gate

PASS 99.5/100 (25/25/20/19.5/10) on `c393ba46424870d4254b01d8031530e6c1765498`, same outcome as blind fixture solve. Present short hint where reachable before answer-bearing self-check; after attempt, outcome distinctions and alternative handoffs accepted. No material issue. PP-05 presentation and actual implementation remain separate.

## Independent PP-05 pre-producer baseline

Exact learner fixture `49b57c5`, formative copy `c393ba4`, taught F01.06 `96ef48d`. Before opening producer design. Two phases: case and run records readable in semantic/narrow layout; trace then handoff; neutral optional hint before solution. On-page self-check remains separate and after work, with neutral heading, no answer leaking through title, TOC, fixture labels or highlight; normal DOM/keyboard order and no extra script. Distinguish expected, observed, and not-run in text, not color/hover; preserve provenance/ids/version and inclusive endpoints on mobile. Reuse Markdown/actual Astro components only; no new Practice route or catalog, state, input, stored artifact, scoring, CTA completion, analytics or duplicate source. Retain shared lesson shell, references and existing Knowledge Check. Score 30 learning fit, 25 usability/a11y, 20 feasibility, 15 representation, 10 consistency; early answer, inaccessible content, lost state/time detail or unauthorized scope blocks. PP-05 NOT_RUN; actual browser/visual test separate.

## PP-05 R0 — Presentation

Insert optional inline activity in F01.06 `_testware-traceability.mdx` after the coverage conclusion (“Sang bài sau…”) and before `LearningBlock id="f01-06-takeaways"`. No change to prior taught prose/Summary, shell, references or Knowledge Check. Use exact facts `49b57c5` and evaluated feedback `c393ba4`.

H2 “Thực hành ngắn: Truy vết thông báo nhận sách”; optional paper/notes-only notice; H3 “Hồ sơ và việc cần làm”; rules, three cases, two run observations as short labeled Markdown paragraphs/lists; ordered work first trace, then handoff. Approved version-matching hint once here, before any answer. H3 “Tự đối chiếu sau khi làm”; invite independent attempt, then formative feedback, sample handoff as blockquote, revision guidance. Do not put answers in headings, TOC, labels or hint. Native heading anchors/TOC via existing Starlight getHeadings; single H1 from shell. No new LearningBlock, input, custom layout, CSS, disclosure or interactive component; existing ContentPanel usage of native details is not automatically a reusable lesson MDX contract. Static reading order, not answer lock, and no JS required.

Verify after actual integration: ordered DOM/TOC/nav, readable labels, identifiers and times at 320/390 and desktop, no width overflow, both modes, VI/EN fallback, visible existing keyboard focus/no added tab stops, no extra Practice route/catalog/runtime/request/storage/scoring/progress, no change to PDF/other lessons and Draft isolated. No test or render claimed. PP-05 R0 independent review pending.

### PP-05 R0 independent gate; PP-06 actual source

PP-05 `8a0696d400cf6be8d1debd512c85fb27a423aa35` independently PASS 100 (30/25/20/15/10). Approved structure neutral headings, source-order hint before feedback, native Markdown, labeled narrow layout, explicit timing and no tracking/runtime. PP-06 adds only this optional inline work in F01.06, with recorded fixture/feedback and no other lesson or Summary change. PP-07 actual kata/education and PP-08 browser/technical acceptance remain separate.

### PP-07 actual educational review and QP-03 bank pin

PP-07 independently PASS 100/100 for real F01.06 MDX `6edd11c761f528d73da67ca181f586359dff10ca`, blob `df0b491…`. Re-solved learner-only phase first from exact source; the three version/state judgments and action match prior blind solution. Hint occurs before help, handoff alternatives permitted; keeps surrounding lesson text. Browser/mobile/download and overall PP-08 remain NOT_RUN.

QP-03: new Draft v1 VI-only bank in seven canonical files, 79 questions (75 single, 4 multiple), 10/10/12/12/11/12/12. Stable slot IDs and four options; 8 existing-schema designation configs (seven count 5 and one count 10). Authored in three disjoint contexts, GPT-6.2 Sol Ultra selected. Integrated by Mít from explicit producer rows and hashes. Redacted learner-only projection of exact input; independent QP-04 must freeze each item solution before keys; no educational acceptance implied by author shape check. No new Quiz/Practice runtime or Public/Hosted activation.

### QP-04 R0 blind result and R1 corrective scope

Exact `b7dcccfb7fbd206444e74a4f7119ef8b57e6a7da`, blind manifest SHA256 `c07a462a0fb5fdcd64a5b92b4ccd879fbf2467a7396964cf19ac4e4f74e24876`; 79/79 keys aligned after three disjoint reviews from learner-only packets, then key/feedback comparison. Scores L01–L07 97.5/96.5/94.5/95/97/92/97. **R0 REFINE despite score**: L06 author order cycles across all 11 single-choice questions in actual future Guest CUSTOM ALL path (API orders by question ID, no option shuffle); L06 q12 confused valid design link with execution evidence. Other changes are scoped quality polish: L01 q10, L02 q05, L03 q05/q06, L04 q09/q11, L05 q10; distinguish trace reasoning L06 q08 from L05. L06 reorders existing options without changing option IDs or answer IDs. No question ID, coverage, runtime, scoring, config, or Draft eligibility change. New never-imported F01 remains initial version 1. Exact R1 blind retest and material closure required; only unchanged item evidence carries forward without re-solving.

### PO-requested fresh source rereview

Exact prior `21f279d5b1b16ceb849ced1a53d113c02538b2e9`; fresh GPT-6.2 Sol Ultra contexts AR-01 primary-source review, AR-02/06 pedagogy and content, AR-04/07 presentation/static and AR-08 integrated scope. Evidence-backed corrections: L01 static analysis recognition; L04 Summary both halves of principle 1; L05 measurable analysis/evidence-led triage/completion; L06 test case steps versus ordered procedure, fixture clarity and risk-to-results example; L07 general coordination versus technical test responsibilities and clearer Summary language. Corrects only L06 q04 wording to match procedure taught, preserves option IDs/key/type and initial Draft revision; exact item requires new blind solve. Earlier L06 q12 design bullet describes historical R0, superseded by R1 with design linkage distinct from actual run. Source verifies existing objectives blocks in L04/L05/L07, so no duplicate inserted. Existing PP-05 native two-phase reading order remains; added stop cue before self-check, no unapproved disclosure/JS/state. No engine, schema, publication, new lesson, or PROD changes. Four existing takeaways blocks changed from paragraphs to native lists without changing objectives or substance. The shared shell's locale of fallback TOC labels is an inherited issue, not changed here. Previously accepted item outcomes carried only on validated unchanged inputs; regenerate affected Summaries/PDFs and recheck all affected gates.

Fresh source retest on `fd8560e`: AR-01 and independent AR-06 closed material source findings; learner-only rerun of L06 q04 chose D, stable key ID b, confirmed against exact source after response. The remaining 78 bank rows are unchanged. PDF regeneration showed reference-only/blank continuations in L04 and L06; this follow-up reflows those two Summaries without changing meaning, examples, references or lesson versions. Seven Node-generated pages rechecked for pagination; separate visual, browser/download and MP acceptance remain. Do not use the previous PDFs as current copy. No model changes to Quiz/Practice or shared shell.

### PO-requested PDF-first depth refinement

PO feedback: PDF should teach without opening the website, not read like a memory aid. The two independent Sol Ultra educational reviewers read all seven actual prior PDFs from the exact user-delivered archive (c7d0aaa, SHA-256 `2c67d79ed77171a6338f1c6c24b4a7ba753d9a62fa76f6957261be8e65782a30`) before MDX and froze probes. Main gap was explanations from data to conclusions, not glyphs or number of pages. Three independent author assignments expanded mechanisms, worked cases and reasoning in existing canonical Summary paths. No parallel source of PDF data, change to factual objectives, Quiz/Practice answers, renderer, metadata, draft status or runtime.

Source and original rendered educational checks on `6b3d56746d96eadf68f0fb2e198739fcb431451e` support standalone quality 7/7. Targeted format-only reflow in this candidate removes references-only tails for F01.01/.04 and preserves worked facts. Actual output 17 A4 pages over 7 PDFs (2/2/2/3/2/3/3). Browser PDF download and full Preview Pack remain separate. After the PDF checkpoint, assess the MDX separately against the same content and materially useful web presentation; do not copy entire PDF back into MDX.

### PO-requested web refinement after the standalone PDFs

The PDF-first checkpoint remains `ec523f2044f8ca2e43ce1970fd27e975fcbc55bf`: all seven final outputs (17 A4 pages) passed independent educational and visual review and were delivered privately before work on the web lessons began. No PDF inputs changed in this web follow-up.

Two independent GPT-6.2 Sol Ultra review contexts froze per-lesson probes before edits. Seven MDX lessons now teach how to make and hand off a bounded testing decision: CAN-v1 evidence and a second use case; specific QC findings vs evidence of a QA process change; comparing two build/data observations (including a successful update, an eligible record and a complete 120-second window); three risk-prioritized booking runs; ownership and next evidence in the B24 handoff; multiple criteria exercised by one case with explicit denominators; and independence relative to the rule vs its implementation. No answer keys or new activities in the Practice engine. An exact scoped recheck at `78e604acc416bf573702c6256c047895cf07775f` closed the material L03 timing finding. The final source preserves the pre-existing L03 heading and its bounded 20-second observation; learner transfer uses the distinct two-build case.

Existing lesson metadata, publication state, routes, headings, components, learning outcomes, PDF sources, assessment configuration and all 79 quiz records are unchanged. The existing L06 inline Practice fixture/help/feedback is byte-identical (SHA-256 `651a5454e159de094fa93fa5520259c9481bec27235164d4f4ca5630f16c6045`). These are teaching examples and clarifications on the same first, unshipped Draft revision. No new learning or runtime contract; no broad version bump. No scope, schema, CI, deployment, activation or published lesson change.

This is source review, not browser acceptance. CP-09/PP-08 actual F01 browser, accessibility/theme/device checks, UI PDF download, isolated learner journeys and the full Preview Pack remain NOT_RUN; keep the PR Draft and the task IN_PROGRESS. Prior PDF visual and QP/PP source evidence apply only to unchanged inputs, not to the unrun browser checks.
