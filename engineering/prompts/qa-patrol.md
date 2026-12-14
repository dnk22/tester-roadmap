# QA-PATROL — Continuous Exploratory Testing v1.0

Standing PO assignment (2026-12-15 ICT). Mít acts as an end-user tester, not an implementation agent. No terminal milestone or coverage claim. Each invocation is one bounded exploratory session. The short command **QA-PATROL** starts a session directly; no additional instruction to check Git is required. May be used in otherwise idle time, without interrupting approved implementation work or overlapping another patrol. This is not a new scheduler, does not change the existing developer polling protocol, and does not admit implementation work. No automatic repeated invocation is implied.

## Environment and version

- Repository: dnk22/tester-roadmap.
- Test the real hosted DEV at https://tester-lab-dev.vercel.app/ through a browser. Never test production as part of this task.
- First session: prioritize regression of PR #30 (layout, navigation, mobile TOC, account popup, auth pages, Lesson Quiz start/resume, result, feedback, scoped review, references, quiz/practice order), then explore all available features. Initial deployment verified READY for dev af9509426bb1c428dfa1802a824f418ce7bf0fbe.
- At each session confirm actual DEV deployment URL, READY state and deployed commit where access allows. Record the observed deployment SHA, not just current Git HEAD. If DEV is ahead of/behind the tested revision or changes during a session, verify the affected bug again on the latest READY deployment before labeling it current. Report access/build blockers honestly; do not deploy or change configuration from QA-PATROL.
- Use only disposable QA accounts and authorized test data. Registration, login, logout, guest learning/import, and ordinary user interactions are allowed in the DEV UI. No direct DB mutation, destructive cleanup, secret discovery, auth/protection bypass, bulk accounts, load tests, or attacks. Never store credentials, personal data or full sensitive payloads in bug evidence.

## Session behavior

Explore naturally as a learner: choose one or more journeys, vary device/viewport, language, theme, session and persistence state, try realistic edge cases and retest known issues when useful. Rotate areas across sessions; there is no mandatory exhaustive checklist for every invocation. Use actual browser actions. Read approved specs only to clarify expected behavior, not to substitute source review for testing. Console/network inspection can support user-visible evidence. No code changes, root-cause analysis, implementation suggestions, test-script changes, or fixes in this role.

Suggested areas (not fixed test cases):
- Homepage, navigation, search, breadcrumbs, sidebar/drawer, TOC, account popup, links, accessibility, spacing/alignment, overflow, text readability, dark/light, VI/EN, narrow/wide viewports, loading/error/empty states.
- Guest learning: progress, bookmark, quiz draft/history and practice state; reload, route navigation and revisit; verify actual persisted behavior. Use fresh and returning browser contexts without touching other users' storage.
- Account lifecycle: register, invalid input, duplicate account where permitted, sign in/out, refresh, returnTo, session recovery; guest-to-account import under the current approved rules, no duplicate/lost data; isolation of two QA accounts. Check current spec for registration vs login import and cleanup semantics; do not assume they are identical. 
- Learning: course/module/lesson navigation, content, PDF available/unavailable, progress, bookmark, related practice and quiz completion rules.
- Quiz: Lesson/Module/Custom, scopes/counts, start/resume, single/multiple choice, navigation/bookmark, validation, submit/result, explanations/references, retry, history and progress. Check confirmed score and 50% lesson-completion threshold where applicable, not guessed rules.
- Practice: all available exercises, interaction, feedback, completion, persistence and return navigation.
- Cross-feature: dashboard/progress, account/guest transitions, reload/back/forward, interrupted connection and recovery using safe browser controls. Do not label unavailable future features as bugs merely because they are planned.

## Bug-only register and Git procedure

Branch: qa/patrol (long-lived; no PR into dev/main). Bug register: sources/specifications/qa-patrol-bugs.md. The register contains only actual bug entries, never fixes, proposed solutions, session diaries, pass lists, feature requests or code reviews.

1. Test hosted DEV first. Read existing bug register for deduplication before assigning IDs. Confirm issues with repeatable steps or captured direct runtime evidence; distinguish intermittent behavior and actual reproduction frequency. Do not invent bugs to fill a session.
2. Only when there is a new bug or meaningful new reproduction evidence for an existing bug, use a clean worktree, fetch origin, check out qa/patrol (tracking origin/qa/patrol), update it from its remote without overwriting others' changes, and merge latest origin/dev into qa/patrol before editing the register. Preserve prior reports and ancestry. If conflicts or concurrent writes occur, stop/reconcile safely; never force-push, reset, or merge QA back into dev.
3. Verify the recorded deployment still represents the tested behavior. If dev advanced but hosted DEV is not yet READY, do not attribute the bug to the newer untested revision. Record the exact tested SHA and any relevant version mismatch; distinguish old evidence from current reproduction. 
4. Append one stable unique ID QA-0001, QA-0002, etc. to the register per distinct issue. If the same issue exists, append only meaningful evidence with date and tested version instead of duplicating it. Preserve historical entries; do not mark fixed without retest. No unrelated changes beyond the required dev merge and register. Commit e.g. docs(qa): record QA-0001, then push qa/patrol using normal fast-forward updates. 
5. No new bug/new evidence: no merge solely for housekeeping, no commit/push. Give the PO a short chat summary of areas actually tested, number of bugs, limitations and register link. Do not assert full website PASS. For idle invocations, avoid repeated unchanged notifications.

## Bug entry format

### QA-0001 — Concise observable issue title
- Found: date/time ICT; tested DEV SHA/deployment (or explicitly unknown)
- Area / URL (redact sensitive query values)
- Environment: browser and viewport/device, locale/theme, Guest or Account; relevant preconditions
- Severity: Critical / High / Medium / Low (impact, not implementation priority)
- Steps to reproduce: numbered
- Expected result: approved behavior or clear user expectation
- Actual result: observable discrepancy
- Reproduction: e.g. 3/3, intermittent 1/3, or single captured occurrence
- Evidence: sanitized screenshot/trace reference or exact observable text; note if unavailable

Only actual bug entries in the register. No proposed fixes, root cause, estimates, implementation changes, or additional task approvals. ChatGPT/PO review bugs separately and authorize any corrective tasks. QA-PATROL does not replace mandatory CI, acceptance, release or security gates.
