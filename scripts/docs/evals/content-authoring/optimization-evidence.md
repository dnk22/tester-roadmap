# PR148 optimization evidence

Static comparison: baseline `d8360cdaf937c26270d04e77593b786a2de7ab13` (previous PR148 head), candidate `c868824a5bc1e8466393be54e29df3c3970722bd`. Graph resolver, whitespace-delimited words, exact required and fully expanded conditional closure. Excludes task evidence, actual source, tools, bootstrap outside graph, and runtime tokens. Fully expanded is a stress test (not an assertion all conditions apply). No route was removed; no prior fully expanded document ID was lost on any route. Small growth due to explicit applicability and telemetry guidance is intentional.

| Route | Required before | Required after | All conditional before | All conditional after |
|---|---:|---:|---:|---:|
| CP/CP-01/AR-01 | 14825 | 15011 | 34471 | 34687 |
| CP/CP-02/AR-01 | 14825 | 15011 | 34471 | 34687 |
| CP/CP-03/AR-02 | 12671 | 12857 | 32317 | 32533 |
| CP/CP-04/AR-03 | 13682 | 13868 | 33328 | 33544 |
| CP/CP-05/AR-04 | 17371 | 13607 | 34271 | 34487 |
| CP/CP-06/AR-04 | 17371 | 13607 | 34271 | 34487 |
| CP/CP-07/AR-05 | 19970 | 12990 | 36870 | 37086 |
| CP/CP-08/AR-06 | 15192 | 15378 | 31797 | 32013 |
| CP/CP-09/AR-07 | 17962 | 18148 | 31821 | 32037 |
| CP/FINAL/AR-08 | 21903 | 21351 | 34003 | 34390 |
| CP/CP-06/AR-05 | 18016 | 12036 | 34916 | 35132 |
| CP/CP-07/AR-03 | 19364 | 19550 | 36264 | 36480 |
| CP/CP-02/AR-06 | 15922 | 16108 | 32527 | 32743 |
| CP/CP-03/AR-06 | 16979 | 17165 | 33584 | 33800 |
| CP/CP-04/AR-06 | 17979 | 18165 | 34584 | 34800 |
| CP/CP-05/AR-06 | 19920 | 20106 | 33779 | 33995 |
| CP/CP-06/AR-06 | 19920 | 20106 | 33779 | 33995 |
| CP/CP-06/AR-07 | 19379 | 19565 | 33238 | 33454 |
| CP/CP-07/AR-07 | 19379 | 19565 | 33238 | 33454 |
| CP/PARENT/MIT | 13139 | 13424 | 25239 | 25524 |
| QP/QP-01/AR-01 | 8559 | 8490 | 34000 | 34216 |
| QP/QP-02/AR-02 | 8552 | 8483 | 33993 | 34209 |
| QP/QP-01/AR-06 | 11789 | 11720 | 34189 | 34405 |
| QP/QP-02/AR-06 | 11789 | 11720 | 34189 | 34405 |
| QP/QP-03/AR-03 | 8975 | 8906 | 34416 | 34632 |
| QP/QP-04/AR-06 | 11820 | 11751 | 34220 | 34436 |
| QP/QP-05/AR-07 | 11339 | 11270 | 33739 | 33955 |
| QP/QP-06/AR-08 | 17520 | 17652 | 35415 | 35802 |
| QP/PARENT/MIT | 10400 | 10430 | 28295 | 28580 |
| PP/PP-01/AR-01 | 9662 | 9690 | 40782 | 41095 |
| PP/PP-02/AR-02 | 9525 | 9553 | 40645 | 40958 |
| PP/PP-03/AR-02 | 9502 | 9530 | 40622 | 40935 |
| PP/PP-03/AR-03 | 9513 | 9541 | 40633 | 40946 |
| PP/PP-04/AR-02 | 9763 | 9791 | 40883 | 41196 |
| PP/PP-04/AR-03 | 9774 | 9802 | 40894 | 41207 |
| PP/PP-05/AR-04 | 14049 | 7946 | 41858 | 42171 |
| PP/PP-05/AR-05 | 14042 | 7939 | 41851 | 42164 |
| PP/PP-06/AR-05 | 14902 | 8370 | 42711 | 43024 |
| PP/PP-07/AR-06 | 12338 | 12366 | 40417 | 40730 |
| PP/PP-08/AR-07 | 15667 | 15695 | 40435 | 40748 |
| PP/FINAL/AR-08 | 17797 | 18026 | 41371 | 41855 |
| PP/PP-04/AR-05 | 9728 | 9756 | 40848 | 41161 |
| PP/PP-01/AR-06 | 12770 | 12798 | 40849 | 41162 |
| PP/PP-02/AR-06 | 12640 | 12668 | 40719 | 41032 |
| PP/PP-03/AR-06 | 12617 | 12645 | 40696 | 41009 |
| PP/PP-04/AR-06 | 12878 | 12906 | 40957 | 41270 |
| PP/PP-04/AR-07 | 9318 | 9423 | 37397 | 37787 |
| PP/PP-05/AR-06 | 12596 | 12624 | 40675 | 40988 |
| PP/PP-05/AR-07 | 9601 | 9706 | 37115 | 37505 |
| PP/PARENT/MIT | 11478 | 11605 | 35052 | 35434 |

Audit-only explicit-node plan AR-08 + EXECUTION-AUDIT + ASSIGNMENT + KG: 11,478 required words before applicable skill and exact task/gate evidence. Not interchangeable with combined product/final review. No new assignment, no gate deletion.

## Rule preservation / routing

| Former obligation | Current location and applicability |
|---|---|
| AR-04 pedagogical copy, explanation, learning relations | CP/PP route condition; exact authored/changed semantic content restores author guide and applicable design/summary standards. Presentation/technical contracts still mandatory. |
| AR-05 approved content implementation | CP/PP mechanical parity route; semantic judgment, authoring or changed design restores authoring/design/knowledge-summary documents. All technical, render and component checks remain. |
| AR-08 independent gate and product review | CP FINAL, QP-06, PP FINAL retain governing standards, QL and L2. Explicit audit-only lookup retains ER and underlying gate evidence; combined review loads full route. |
| HE-04 and DG-R08 | Context-loading plus route-level conditional metadata, resolver and capability projection; stable required order with task evidence last where available. |
| Historical amendments in authoring standards | Current binding rules remain; dates/chronology reference immutable earlier Git history. |
| ER-01–06 and assignment rights | Execution Audit / Assignment Contract remain; recoverable evidence rather than mandatory per-return Git push; no changed gate or rights. |
| HE-06 | Optional runtime receipt observations with sources; absent data UNKNOWN. No new required task artifact. |
| Editorial prose, language and independent QA | Existing definitive ED-L01/03 errors remain; added heuristics shadow-only; LANG and semantic review unchanged. |
| OPT-03 | Existing CP fresh-context probe already optional when isolation unverified; QP/PP mandatory checks unchanged. |

## Diagnostic skill eval

Same 20 calibration prompts (10 positives, 10 negatives), two separately dispatched reviewer instances, baseline/candidate policy bundles (selected four policy documents; not full role context). Both 10 TP, 10 TN, 0 FP, 0 FN. Category matches and parent-inspected rationales only. No independent runtime isolation, model/effort/token proof, live visual/PDF rerender, or production gate PASS. C13/C14 reserved holdout not run. See `reviewer-evidence.json` for outputs and packet hashes. F05.01 cases adapted from [pilot record](https://github.com/dnk22/tester-roadmap/blob/764a320b66b6c6affc4b856a1f56f718e9164cc6/execution/tasks/active/F05-DEVELOPMENT.md#L75).

## Editorial corpus

Initial [Website CI audit](https://github.com/dnk22/tester-roadmap/actions/runs/52761219223): 68 authored lessons parsed, 244 findings (47 existing ED-L04; 197 shadow). See `calibration-initial.json` for each ordinal and model excerpt classification. The model-labelled estimates are triage, not human-validated precision; uncertain observations excluded. The new rules remain shadow-only. Thresholds adjusted for tables and glosses, recognized repeated accessibility cues, neutral inline code boundary placeholders. No lessons changed.

| Rule | Findings | Files | FP | Potential actionable | Uncertain | FP among classified |
|---|---:|---:|---:|---:|---:|---:|
| ED-L05 | 76 | 39 | 0 | 11 | 65 | 0% |
| ED-L06 | 2 | 2 | 0 | 0 | 2 | UNKNOWN |
| ED-L07 | 14 | 13 | 4 | 3 | 7 | 57% |
| ED-L08 | 38 | 13 | 8 | 0 | 30 | 100% |
| ED-L09 | 59 | 22 | 59 | 0 | 0 | 100% |
| ED-L10 | 8 | 4 | 4 | 0 | 4 | 100% |

The remaining shadow codes had zero findings, which supplies no precision estimate. Do not activate on this evidence. Follow-up: observe F05 actual lint-to-review detection, claims/merge elapsed time, avoidable process commits, and independently supported actual usage/caching when accessible. Do not estimate token count from words. Existing pilot evaluation is diagnostic, not retrospective re-admission. Neither Database CI nor PR147 changed.

### Recalibration after threshold and AST refinements

[Website Regression](https://github.com/dnk22/tester-roadmap/actions/runs/52764612792/job/163314176034) passed on synthetic merge `b32ec44e3e439c8791264127b9c0fff3a8e68c0d`, 68 authored lessons. No product content edited. Existing ED-L04 unchanged (47). Shadow findings 197 → 103 (-47.7%); lower prevalence is not proof of improved precision. New inline-code placeholders can add visible prose boundary signals (ED-L05 +2); all added heuristics remain opt-in.

| Code | Before findings / files | After findings / files |
|---|---:|---:|
| ED-L04 | 47 / 12 | 47 / 12 |
| ED-L05 | 76 / 39 | 78 / 39 |
| ED-L06 | 2 / 2 | 2 / 2 |
| ED-L07 | 14 / 13 | 13 / 12 |
| ED-L08 | 38 / 13 | 6 / 5 |
| ED-L09 | 59 / 22 | 0 / 0 |
| ED-L10 | 8 / 4 | 4 / 3 |

The temporary whole-corpus CI test is removed from the final patch. Keep the standalone `lesson:lint --audit` command for deliberate sampling. No recurring scan introduced.
