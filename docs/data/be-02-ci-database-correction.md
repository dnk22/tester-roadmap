# BE-02-CI — Database CI Correction v1.0

- Status: APPROVED by PO on 2026-12-12 (approved assignment to Mít following final BE-02 review).
- Owner: Mít. Branch: `fix/be-02-database-ci` from current origin/dev; reuse an existing matching branch/PR if present.
- Dependency: BE-02 INTEGRATED via PR #5, merge `4248186852de29fa9a3fb693bc9789a416eea774`.
- This is a CI-only QA follow-up. BE-02 v1.2 and its five approved appendices remain binding; do not reopen BE-02.

## Problem and scope

[PR Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/48937587446) failed on port 54322 collision before pgTAP. [Post-merge dev Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/48937635944) applied 11 migrations in a disposable stack but executed only 83 assertions: tests 001 (line 254) and 009 (line 53) could not SET ROLE testerlab_writer. Earlier 96/96 tests used a disposable fixture admin for test execution only, not application migration execution.

1. Reproduce or inspect the exact failing jobs and establish the actual causes of both failures. Check for existing matching work before claim.
2. Fix disposable runner setup/cleanup or port isolation as needed. Ensure the job cannot target hosted DEV/PROD.
3. Correct pgTAP runner/fixture setup so intended role-switch tests execute under appropriately scoped test-only authority. Preserve all production ACL, RLS, ownership, no-SET/no-INHERIT and negative security assertions. If privileged test setup is necessary, separate it from application migration execution and explicitly verify the unmodified deployed role invariants before and after test execution. Do not mask the failure, skip assertions or grant permanent membership to application roles. If a safe CI-only fix is not feasible, stop and report alternatives for architect review.
4. Limit changes to Database CI workflow, disposable test harness/fixtures, pgTAP test setup and relevant documentation. No website runtime, business contract, dependency or schema changes without separate approval.

## Acceptance

- Fresh disposable stack, all 11 exact approved migration files applied in timestamp order; application migration execution must not rely on superuser elevation or widened permissions compared with approved managed-role contract. Demonstrate actual execution role and privileges; test fixture administration is separate.
- Full pgTAP suite: all original 96 assertions executed and passed, including existing role/ACL, RLS, anonymous, owner isolation and deleted-user checks. Additional targeted assertions allowed; no removal, weakened expectation or skipped security test.
- Database Advisors run successfully at existing threshold; document actual findings. Verify final role memberships/ACL invariants and no temporary test authority remains beyond disposable environment.
- Resolve port collision or demonstrate reliable runner isolation/cleanup; no shared or hosted database access, no secret logging.
- Website CI and Vercel PR Preview green if required by existing workflow; no change to frontend configuration or activation gate. Provide reproducible commands, job URLs, SHA, exact results, scope and remaining limitations.
- Open one PR into dev, record IN_REVIEW, and obtain independent architecture review and explicit PO merge approval. After authorized merge, verify Database CI on dev and record evidence in Implementation Status; retain BE-02 as INTEGRATED throughout.

## Hard boundaries

No edits to any of the 11 applied migration files, no hosted reset/push/repair, no hosted schema/role/permission changes, no PROD/main changes. No stable DEV activation, BE-02.10 implementation, or CONTENT-ARCH implementation. No weakening the existing CI gate. No direct implementation push to dev. Follow AGENTS.md and the existing scheduled execution protocol.
