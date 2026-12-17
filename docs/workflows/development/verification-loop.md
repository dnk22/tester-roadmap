# LE-01 — Evidence-based Verification Loop

<!-- docs-graph -->
```json
{
  "id": "VERIFICATION-LOOP",
  "kind": "standard",
  "authority": [
    "DEV-WORKFLOW",
    "MA-PROTOCOL",
    "ES-RULES"
  ],
  "related": [
    "DOC-GRAPH"
  ]
}
```
<!-- /docs-graph -->

PO approved 2026-12-17 ICT. Applies to admitted work at next safe checkpoint, not retroactive rework. No new task, worker, scheduler, approval, model, CI waiver or hosted authority.

## VL-R01–10

| Rule | Requirement |
| --- | --- |
| VL-R01 | Define goal, approved scope/revision, acceptance criteria, actual input, output, affected resources, gates and evidence before executing. |
| VL-R02 | Execute a bounded change, verify actual result against the contract, classify feedback and fix only within scope. |
| VL-R03 | PASS requires observed evidence at exact input/output/candidate, appropriate environment and verifier; NOT_RUN, unknown, stale and pending are not PASS. |
| VL-R04 | Freeze valid outputs; reverify affected nodes and all required exact-candidate gates; never restart unrelated work solely because HEAD changed. |
| VL-R05 | Independent non-author gates remain mandatory where required; author self-check cannot substitute. |
| VL-R06 | Retry only with a changed hypothesis, corrective diff, recovered prerequisite or verified transient resolution. No repeated identical failures. |
| VL-R07 | Before repeating, compare failure signature, attempted correction and objective progress. Two consecutive attempts with equivalent failure and no new evidence trigger stall review; stop that path unless a materially different safe approach is justified. |
| VL-R08 | Bound effort by existing time/model/cost/capability and scope. Pause at safe checkpoint; escalate material decisions, unavailable mandatory capabilities or unresolved blockers once per distinct condition. |
| VL-R09 | Reconcile ambiguous remote writes, claims, apply/merge/deploy results before retry; never blindly repeat a mutation. |
| VL-R10 | Persist only meaningful evidence and next action in existing task record/branch; terminal status and approval follow ES rules and actual authority. |

## Loop contract

1. **Prepare:** resolve HE-04 context, admitted objective, exact approved inputs, affected tests and independent gates. Select the smallest meaningful checkpoint; record what success means.
2. **Execute:** make scoped changes, preserve shared contracts and isolated writers. Record candidate and meaningful output.
3. **Verify:** run applicable checks, inspect actual results, compare expected/observed, include commands, exit/result, environment and candidate. Check evidence provenance and independent review.
4. **Classify:** PASS = all applicable local checkpoint gates proved; RETRY = bounded failure with justified next experiment; WAIT = external CI/PO/worker or scheduled dependency with no actionable change; BLOCKED = missing required authority/capability or exhausted safe path. These are checkpoint decisions, not new lifecycle statuses.
5. **Feedback/fix:** distinguish implementation defect, test defect, requirement gap, environmental failure, external wait. Do not change tests to conceal defects or expand scope. Check affected downstream outputs; preserve unaffected evidence.
6. **Exit/resume:** if checkpoint PASS, move only to eligible next work. At parent handoff keep IN_REVIEW until actual acceptance/integration gates. For WAIT, record trigger/next action once and reconcile on existing intake, not busy-loop. BLOCKED follows current lifecycle and PO rules. No arbitrary retry quota for distinct useful progress; no infinite retry or repeated notification.

## Evidence and stall handling

Use existing ES task record, branch checkpoint or compact review evidence. For a meaningful failed attempt record checkpoint, input/output revision, command/observation, failure signature (normalized error + failing gate + relevant input), hypothesis, actual change and next action. When unchanged, do not create extra commits/logs. A successful retry records new evidence, not deletion of old failure evidence. Timebox within existing authorization; stop early if no feasible progress or unsafe operation. Do not infer model/tool capability or claim exact tokens if runtime does not expose them.

On candidate change, assess semantic/contract/test/runtime impact explicitly. A prior PASS can be retained only if its input/output and applicability still hold; record reason. New required exact-candidate CI/review remains required even for documentation-only changes. QA-PATROL uses its own observation and Retest First rules; LE-01 does not allow patrol to fix product code or repeatedly probe real users. Publication uses its existing guarded dry-run/apply/verify and ambiguous-write rules.
