---
name: testerlab-pr-review
description: Review GitHub PRs and commits for spec compliance, defects, regressions, scope and exact CI evidence.
---

# testerlab-pr-review

Read latest dev, implementation-status.md, AGENTS and approved immutable specs. Fetch PR head/base/diff/file list and related source. Do not mutate or merge unless authorized.
- Check admission, task ownership, scope, contracts and surrounding consumers, not only diff. Use relevant UI/data/browser skills.
- Separate current-spec defects from proposed design changes; prioritize severity and user impact. Inspect failure tests and scope regressions.
- Verify exact-head CI, actual browser evidence and limitations. Mergeable is not approved. Distinguish reported checks from independent execution.
- Report P0–P3 findings, file:line/symbol, trigger, expected/actual, impact, recommendation and acceptance criterion; state blockers and merge verdict. PASS WITH CONDITIONS only when permitted.
Follow MA rules and one writer per resource. No duplicate task/PR or self-approval.
