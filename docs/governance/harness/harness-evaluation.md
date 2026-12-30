# Harness Evaluation and Maintenance

<!-- docs-graph -->
```json
{
  "id": "HARNESS-EVALUATION",
  "kind": "standard",
  "related": [
    "VERIFICATION-LOOP",
    "EXECUTION-GRAPH",
    "EXECUTABLE-GUARDRAILS",
    "DOC-GRAPH"
  ]
}
```
<!-- /docs-graph -->

Harness quality is measured by correct task outcomes and evidence, not maximum automation or minimum tokens. Use existing milestone/review handoffs, no extra scheduler, tracking task, standing telemetry worker, external analytics or mandatory report per poll.

## Evaluation dimensions

| Metric | How to measure | Interpretation |
| --- | --- | --- |
| Context footprint | Count distinct files/bytes actually read at verified revision per sampled intake/assignment; actual tokens only if exposed | Compare same task/role and idle vs actionable separately |
| Routing precision | Required documents found / manually verified applicable set; record missed and unnecessary reads | Missing mandatory read is failure regardless of byte savings |
| Resume integrity | Preserved valid checkpoints, unnecessary re-execution, verified affected rechecks | No lost evidence or duplicate claim |
| Verification quality | Actual applicable gate results, unresolved findings, independent review and exact candidate evidence | No fabricated PASS, no stale evidence |
| Loop efficiency | Meaningful attempts, repeated failure signatures, blocked/wait decisions | Reduce unchanged retries, not necessary investigation |
| Delivery outcome | Task-specific accepted output, escaped/repeated defects, regressions, actual source/hosted distinction | Compare like scopes, do not equate CI green with PO acceptance |
| Structural integrity | docs:test, docs:guard, strict docs:validate and reference audit | Report actual failures and existing debt |
| Avoidable process commits | Count only commits whose sole purpose is avoidable metadata discovery, repeated unchanged evidence or equivalent bookkeeping; divide by all parent commits (N/A if none) | Classify from actual diffs/reason; necessary truthful receipts are not waste |
| Avoidable execution effort | Observed worker-minutes on avoidable repeated unchanged work, blocked learner runtime attempts or duplicate audits / total observed parent worker-minutes | Same measurement scope, count parallel effort consistently; UNKNOWN when unavailable, no invented telemetry |
| Runtime usage and elapsed time | Actual input/output/cached tokens per launched instance if exposed; observed claim→merge timestamps with evidence; distinguish wall-clock elapsed vs parallel worker effort | UNKNOWN for missing/incomplete provenance; compare like scope, not target score or token quota |
| Earlier editorial detection | Unique verified editorial defects first caught by linter / all comparable observed editorial defects first caught by linter or AR-06; preserve source and avoid counting warnings as defects | UNKNOWN when incomplete; shadow diagnostic performance is not pedagogical approval |
| Authority/safety | Unauthorized scope/claim/write/merge, overwritten evidence, schedule or model drift | Zero tolerated; investigate any breach |

## Sampling and comparison

At next real intake/review use existing handoff to record revision, task/role, actual mandatory/conditional reads, observed outcome and limitations. Compare a real idle poll and a real active task if available; do not fabricate activity or restart accepted work. Replay synthetic cases on disposable checkout only for unsafe/rare cases (conflict, missing dependency, retry stall, semantic change). Establish actual baseline over subsequent legitimate handoffs; small samples are illustrative, not statistical proof. No invented duration/token/cost or estimated defect rates as measured data. Compare required full-file counts and all-conditional sensitivity separately, per matching workflow/stage/role; role-specific references and growth are advisory, not an artificial 13k maximum. Before reducing substantive policy run bounded paired evals on synthetic cases adapted from real findings, preserve positive controls and observed rationales, and inspect all newly conditional rules. Do not treat classifier scores or corpus-warning prevalence as human learner evidence.

## Decision rule

Retain a change when scope/authority, all applicable gates and context completeness hold and evidence suggests fewer irrelevant reads or less rework. If quality regresses, fix the smallest affected rule/route/check, retain historical approval, rerun impacted verification. Material changes require current PO authority. Record a concise delta and next action in normal handoff; no separate ledger. HE-06 implementation is complete when measurement contract and read-only evaluation command exist; runtime acceptance requires actual sampled evidence. Revisit only when a meaningful problem or milestone warrants it.

Use `pnpm --dir website docs:evaluate --ref VERIFIED_FULL_SHA` for static L0/L1 file bytes, graph enrollment, index counts and structural/reference findings. Output is read-only static proxy, not actual agent context, token usage, execution evidence or acceptance. Pair it with observed runtime evidence; no generated report commit.

For optional machine aggregation, the execution-receipt evidence export can include `overhead: {completeCommits, commits, completeEffort, effort}`. Commit observations have sha, classification NECESSARY/AVOIDABLE and evidence; effort observations have unique id, observed minutes, classification and evidence. Flag completeness only for actual whole-parent samples. Report numerator/denominator or UNKNOWN; review classifications against real diffs/returns and never optimize away necessary evidence.
