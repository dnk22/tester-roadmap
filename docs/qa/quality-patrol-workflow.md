# QA-PATROL v2.0 — Workflow QA-01–07

<!-- docs-graph -->
```json
{
  "id": "QA-WORKFLOW",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

PO-approved standing patrol, not a product implementation task. Mít sole parent owner and register writer. One bounded session at each approved slot, or manual QA-PATROL without overlap. Use current origin/dev and actual Hosted DEV READY revision.

| ID | Stage | Output |
| --- | --- | --- |
| QA-01 | Change & Coverage Analysis | Actual deployed SHA, changes since last relevant coverage, register gaps, blockers, eligible/pending AWAITING_RETEST targets and linked acceptance |
| QA-02 | Screen Selection | Retest First selection and budget, then bounded Feature → Screen → User Flow scope for remaining time |
| QA-03 | Agent Assignment | Actual available AR instances, isolated browser contexts/authorized identities, evidence, budget, assignment IDs |
| QA-04 | Exploration & Improvement | Actual deployed retests first; after eligible retests dispositioned, actual user journeys and open discovery of BUG/CR; lightweight research/readonly diagnosis only as needed for observed product behavior |
| QA-05 | Verification & Triage | Actual retest PASS/FAIL/pending, VERIFIED/CLOSED or REOPENED as authorized; confirmed observations or NEEDS_VERIFICATION, deduplication, severity/priority, user benefit/trade-offs/acceptance criteria as applicable |
| QA-06 | Coverage & Findings Update | Accurate cumulative coverage, preserved historical IDs/evidence, one expected-head Git update by Mít when records change |
| QA-07 | Session Report | Start/end reports, actual coverage/results/limitations, next coverage gap, record links |

Stages may overlap within bounded assignments, but QA-R34 retest selection/execution precedes new exploration; parallel retest assignments are allowed under existing isolation and capacity. No mandatory agent per stage; no required exhaustive checklist. Essential smoke can overlap the selected journey; do not repeat already-proven equivalent checks merely for smoke. Use [operation](daily-operation-standard.md) and [coverage](coverage-tracking-standard.md) to stop within budget. New observations outside assigned emphasis are welcome; further investigation must remain within safe scope/capacity. Escalate competence gaps per KG. No independent child Git writes, fix implementation, new task authorization or deployment. All runtime observations must be tied to actual tested revision, not current dev HEAD.

Apply [QA-R34 — Retest First](coverage-tracking-standard.md) for eligible deployed retests before changed-area checks or new exploration. Retest does not grant CD authority.
