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
