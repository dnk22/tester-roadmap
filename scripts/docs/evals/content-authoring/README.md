# Content-authoring skill eval (experimental)

Manual regression experiment for testerlab-content-authoring / AR-06, not a gate, an assignment, an OPT-03 learner probe or production acceptance. Synthetic minimal before/after controls, adapted from observed review classes; not verbatim historical drafts. Historical grounding:
- Answer exposure and terminology: [N05 R0](https://github.com/dnk22/tester-roadmap/blob/604113018c70d198e6f48525d14b4e21a52d17b1/execution/tasks/active/N05-LEARNING-EXPERIENCE-REFINEMENT.md), also [N03 R2, lines 453 onward](https://github.com/dnk22/tester-roadmap/blob/26f2dd928d0b4305019bd788f353119c4f9e6e25/execution/tasks/active/N03-LEARNING-EXPERIENCE-REFINEMENT.md#L453).
- Visual relation and answer-hidden teaching: [F02 R1, lines 144–145](https://github.com/dnk22/tester-roadmap/blob/59499b16a9647856880e854512e42af494cc6796/execution/tasks/active/F02-LEARNING-EXPERIENCE-REFINEMENT.md#L144).
- BVA / decision table precision: [F04, lines 42–65](https://github.com/dnk22/tester-roadmap/blob/2926d8cc77cd189bfb090c0754f2d68199b73eac/execution/tasks/active/F04-DEVELOPMENT.md#L42).
- Voice and first-use explanation: N03 R2 above. Completeness of expected feedback is a synthetic control based on the PO's N05/N09 answer-review feedback, not an asserted exact transcript.

Run from repository root:
```sh
node scripts/docs/evals/content-authoring/run.mjs packet calibration > /tmp/review-packet.json
# Send ONLY the packet to the reviewer using the skill/policy version under test.
# Save the review as /tmp/review-return.json (format included in packet).
node scripts/docs/evals/content-authoring/run.mjs score calibration /tmp/review-return.json
```

Keep `holdout` for a separate later check (same commands, different split). It is a small reserved variant, not a statistically independent benchmark. A run with repo access, memory or answer-key exposure is **not** blind; record isolation UNKNOWN or CONTAMINATED honestly. Do not use results as CP08 independent evidence. The grader only matches labels; a human must inspect cited passage, explanation and proposed correction before treating a match as meaningful. No automatic model calls or passing score. Record exact commit, skill/policy/model/effort (unknown if unobservable), review output, false positives, misses, elapsed time and actual token counts only if supplied by runtime. Compare same cases when editing docs; don't tune on holdout. New error classes should have positive and negative controls; do not overwrite historical results.

Editorial shadow calibration is separate: `pnpm --dir website lesson:lint --audit` scans all committed authored lessons. Label findings individually (valid/false positive/uncertain), report FP/(TP+FP), uncertainty separately per rule and actual scanned-file count. Do not treat warning frequency as false-positive rate. In diff mode `--extended --base FULL_SHA` adds only introduced warnings; default preflight is unchanged. No warning activation, rule removal or gate change follows from these experiments without PO review.

| Shadow code | Starting heuristic (not a quota) |
| --- | --- |
| ED-L03 | New debrief marker “Đối chiếu sau khi thử” immediately after a disclosure |
| ED-L05 / ED-L07 / ED-L08 | Over 90 paragraph, 45 sentence, 45 table-cell lexical units respectively |
| ED-L06 | Combined specified terms at least 12 hits and 2.5% of paragraph lexical units across a lesson |
| ED-L09 | Bold term followed immediately by parenthetical gloss over 24 lexical units |
| ED-L10 | Repeated normalized full sentence of at least 8 units, excluding recognized accessibility scroll cues and protected inline-code placeholders |
| ED-L11 | Matches common print-instruction openings in lesson prose |
| ED-L12 | Possible list marker embedded in heading text (not a valid separate list) |
| ED-L13 | Both forms of address occur in lesson paragraphs |

All new checks are warnings; ED-L03's existing definite errors remain unchanged. Counts use Unicode letters/digits, not linguistic Vietnamese word segmentation or tokens; sentence boundaries use Intl.Segmenter. Quotes, names, legitimate technical discussion, lists with punctuation and special numbers can cause false positives. Fenced code and non-prose AST elements remain excluded; a neutral inline-code placeholder preserves sentence boundaries without exposing protected code to shadow word-frequency diagnostics, and visible link labels are counted; visual meaning, technically correct complete feedback, introductions and natural voice remain reviewer judgments. Keep warnings off default CI until actual corpus labels and pilot feedback justify them.

F05.01 additions C15–C22 are adapted from [pilot record / candidate](https://github.com/dnk22/tester-roadmap/blob/764a320b66b6c6affc4b856a1f56f718e9164cc6/execution/tasks/active/F05-DEVELOPMENT.md#L75) (answer leakage, missing entry prerequisite, observed 320px label fracture, blank PDF tail). Visual/PDF controls are stated observations, not live screenshots or evidence of a browser replay. Keep the holdout unused for this calibration. See optimization-evidence.md for exact sampled comparison, warning labels and limitations.

## QP diagnostic calibration design (not yet executed)

Use the existing packet/score harness with a separate question-case suite in a follow-up tooling change; preserve the CP calibration and holdout results. The following are original synthetic controls, informed by observed question-bank patterns and the QP audit (not claimed historical findings or live renderer evidence). Pass controls must not be flagged just for length or direct style. Mix the controls with counterexamples and hide expected outcomes from the reviewer packet. Score just the labels in the harness; inspect rationale independently and record runtime/isolation limitations. No gate, automatic call or actual bank edit.

| Candidate condition | Expected reviewer behavior |
| --- | --- |
| Long scenario: an inclusive integer-age rule, exact 2-value BVA target, all conditions separated in a readable list, options 17/18/65/66 vs plausible alternatives, correct post-submit reasoning | Accept; length in itself is not a defect |
| Short stem “Kết quả nào đúng?” referring to an unstated request, options meaningful only with missing state | Flag incomplete/ambiguous conditions (QED-03/04), not short length |
| MC asks for two valid consequences but the given facts support three options, or a scenario has two equally justified SINGLE_CHOICE keys | Flag ambiguous/incorrect key (QED-05), solve before comparing |
| HTTP 403 item with three unrelated absolute distractors and a detailed qualified key | Flag giveaway (QED-06); compare plausible same-scope status alternatives |
| Correct BVA key with explanation “Đáp án này đúng” only | Flag inadequate feedback (QED-07); require rule and reasoning, not extra prose |
| Structured data table, stated actual mobile observation: last column inaccessible, page overflows | Flag presentation obstruction (QED-04), no live-browser claim |
| Same data with stated actual mobile observation: labeled local scroll and all columns accessible by touch/keyboard | Accept; no penalty for width alone |
| Two items in a bank: one stem prints another item's key verbatim, no need to reason | Flag cross-item leakage (QED-06/10); do not require identical wording across bank |

For future executable QP cases use actual learner-visible stem/options/selected locale for answer-hidden solve, then release protected crafted key/explanation for feedback review; use the exact candidate artifact/hash and OPT-03. Do not conflate a synthetic evaluator fixture with production independent QP-04 evidence. The present file specifies targets only; no new reviewer run, scoring result or production acceptance has been recorded.
