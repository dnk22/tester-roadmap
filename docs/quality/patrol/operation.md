# Patrol operation and cadence

<!-- docs-graph -->
```json
{
  "id": "QA-DAILY-OPERATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Standing QA-PATROL runtime schedule policy: 00:00, 06:00, 12:00, 18:00 Asia/Ho_Chi_Minh (ICT), every six hours, four slots/day. Equivalent cron 0 0,6,12,18 * * * in that timezone (UTC 0 5,11,17,23 * * * if scheduler only supports UTC). Keep manual QA-PATROL command (latest dev, Quality Patrol router and the actual deployed revision). Do not create duplicate scheduler, second team or Dot. Existing 30-minute development intake unchanged. Git is policy, not proof the runtime schedule has changed; verify actual existing schedule modification and report unavailable runtime/configuration, do not invent activation. Corrective Development uses existing 30-minute development intake only; no separate corrective schedule.

Session target 15–20 minutes; maximum 30 minutes wall-clock if actual runtime exposes/enforces elapsed-time controls (daily target 60–80 minutes, maximum nominal 120 minutes if all four run). Parallel children share same parent wall-clock budget, not unlimited compute; no fixed agent count, use actual capacity and isolation. Reserve final ~5 minutes for evidence verification, safe register update and report; stop launching new work at reserve boundary. If actual timer/deadline unavailable, use conservative bounded scope (one feature/one or few screens, limited observations/attempts, one bounded delegation wave; no solo fallback); report timer limitation, never claim enforced wall-clock cap. No unbounded retries, exhaustive checklist, catch-up backlog, queued missed runs or overlapping patrol/implementation. Skip when active parent/worker or isolation unavailable and no safe checkpoint; preserve active task, no idle notification for skipped slot. No automatic interruption. If child cannot stop safely, no next patrol until resolved; record actual limits.

Apply [MA-03 Quality First](../../governance/agent-orchestration.md#ma-03--model-selection-and-resource-budget) to every actual parent/child execution, including the scheduler default. Preserve the session timebox by limiting optional exploration, not by downgrading reasoning or weakening Retest First/evidence. Start report only after actual execution is confirmed: session ID/time, actual deployment/target, eligible retest queue and intended remaining screen/coverage, actual model/reasoning effort/delegation or UNKNOWN, fallback reason if applicable. A failed preflight/launch is not a started session; if no authorized capable fallback exists, report a concrete blocker/NOT_RUN, not browser results or coverage. End: actual tested scope and contexts, new Bug/CR counts, retest PASS/FAIL/pending IDs and reasons, updated evidence, blockers/NOT_RUN, duration if observed, remaining coverage and record links; zero findings valid. At 00:00 may additionally summarize previous day's recorded sessions without claiming full-day coverage. No separate daily schedule/log required.

Read latest origin/dev entry/specs and current qa/patrol registers, pin actual deployed SHA. Only Mít updates operational branch, ordinary expected-head/fast-forward or safe merge origin/dev into qa/patrol to reconcile, preserve history and no QA→dev/main merge. If no actual session/coverage/new evidence, no housekeeping write. If actual session covers a screen, write cumulative coverage even with no findings; update findings only for new or meaningful evidence/status. No product or test code changes, admin/deployment or PROD actions, new paid tools, automatic fixes or CD authorization by QA-PATROL itself.

Identify bounded delegated assignments with the actual patrol session ID, standing authority and pinned inputs per the [Assignment Contract](../../governance/assignment-contract.md). Do not create an admitted development task or infer correction authority from the session. Retain the existing Mít-only QA register handoff.
