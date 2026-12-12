# Mít — Scheduled execution protocol v1.0

Repository: https://github.com/dnk22/tester-roadmap
Integration: dev. Production: main.
Cadence: use the existing 30-minute scheduled check; do not create a second schedule.

## Each check

1. Fetch origin/dev safely; never reset a dirty working tree or abandon an active feature branch. Read current AGENTS.md, engineering/development-workflow.md, engineering/coding-conventions.md and engineering/implementation-status.md from origin/dev. Review the current task's approved spec and revision, not a stale cached prompt.
2. Reconcile active records with remote branches, existing PRs (including closed/merged ones), checkpoint commits and CI evidence. An unrelated dev SHA change is not new work. If implementation is already merged, reconcile status with evidence instead of coding again. Handle squash merges by checking PR merge result and actual integrated diff, not commit ancestry alone.
3. If an active IN_PROGRESS task exists, resume its recorded branch and missing substeps. If a previous invocation is still running, do not start an overlapping worker. If IN_REVIEW, check that same PR; resolve scoped review/CI issues only when necessary. If BLOCKED, wait for a recorded decision/resolution; do not re-ask or retry every 30 minutes. Missing or contradictory state/evidence is a blocker, not permission to create another branch.
4. Select at most one new task at a time, only APPROVED with exact approved revision and all dependencies INTEGRATED/RELEASED. Follow approved roadmap order. DRAFT, INTEGRATED and RELEASED tasks are never eligible. If no eligible or actionable task exists, finish silently; no code changes, commits, tests, builds, PRs, or recurring idle reports.
5. Before code, claim ID + revision in Implementation Status on dev with owner, branch, base SHA and IN_PROGRESS. Use an expected-head/fast-forward write; on conflict re-fetch and re-evaluate. Use one deterministic branch per task, reuse any existing matching branch/PR, never force-push or steal another agent's claim. If the claim was interrupted before branch creation, verify no other worker is active and resume the same claim, not a new task. For uncertain ownership, report the blocker once. Do not claim extra tasks while one is active unless the PO has approved independent parallel work.
6. Implement only approved scope. Commit meaningful checkpoints, including completed substeps and next action, to the recorded branch before interruption. Run actual validations and open/update one PR into dev; record IN_REVIEW and PR link. Do not self-approve specs, alter scope, invent evidence, or weaken checks.
7. Ask PO for architecture, new dependency/service, business/schema/API changes outside spec, major UX, security/privacy, costs or scope changes. Record BLOCKED with options, recommendation and question; notify once per distinct blocker. Proceed on independent approved work only when safe and authorized. Do not repeat an unanswered question on every poll.
8. Merge dev PR only when green checks, required review and explicit PO merge authority are satisfied (standing delegation if explicitly granted). An APPROVED task is not itself merge permission. Set INTEGRATED only after verified merge/integration; RELEASED only after verified main release. Keep original task ID and evidence. Production release is always PO-controlled.
9. Record milestone report (SHA, PR, CI, preview, actual results, limitations). Execution status updates on dev are a narrow metadata-only exception to feature PR rules: use a normal expected-head/fast-forward commit and change only your task's state/evidence, not scope or approval. No writes for unchanged polls. Never promote production or push application code directly to main/dev.

## Revision rule

Use task ID + explicit approved revision and immutable spec blob/commit reference, not merely dev HEAD or last-modified time, as the execution identity. A newer document without explicit approval is not executable. A changed approved revision on an active task requires a scope-impact check before continuing; preserve validated work. A change to completed functionality must be a new approved follow-up task (for example WEB-03-FIX-01), with its own acceptance criteria. Do not reset an INTEGRATED or RELEASED row.

## Notifications

Send a concise report only for meaningful milestones, review handoff, integration or a new blocker/decision. No routine "nothing changed" reports. This protocol is read from GitHub by the existing scheduler; it does not create or configure the scheduler itself.
