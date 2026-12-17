# CD — Change authorization CD-L1/L2/L3

<!-- docs-graph -->
```json
{
  "id": "CD-CHANGE-AUTHORIZATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

PO standing approval 2026-12-17 ICT; only bounded idle CD with CD-R26 completion exception, not other feature tasks or QA-PATROL. Priority measures urgency; risk measures actual change impact. Classify solution/diff and combined blast radius, not issue title or LOC; recheck before code, review and merge. Uncertain risk escalates; no silent downgrade/splitting. Stop affected work and obtain correct authority if higher risk discovered.

| Level | Admission | Integration |
| --- | --- | --- |
| CD-L1 Autonomous Correction | Standing authority: localized low-risk correction in approved spec, clear evidence/acceptance | Mít may merge scoped PR to dev after actual independent QA/review, exact applicable CI, protection, no blockers and idle gate or narrow CD-R26 safe-transition exception; no separate per-finding PO approval |
| CD-L2 Reviewed Correction | Standing authority: bounded broader UI/UX/state/consumer impact, unchanged approved contracts | Implement and open PR; IN_REVIEW until explicit PO or authorized Architect approval of exact reviewed candidate; no autonomous merge |
| CD-L3 Approval Required | Read-only analysis/options/risks; explicit PO concrete scope/spec/acceptance before code | Only specifically approved merge authority; default stop IN_REVIEW |

L1 examples: local label/translation, approved spacing/icon/color, local overflow, loading indicator or focus fix, if bounded and no contract change. L2: shared UI/font loading, feature-level error/skeleton/layout/recovery, draft restore within unchanged persistence contract and no material data/security risk. L3: business rules/grading/progress, schema/API/RPC, authentication/security/privacy, major UX/new feature/product direction, architecture, dependency/service/cost, publication/migration/workflow change, material data risk or approved-standard exception. A security/data-loss fix is not L1 simply because small. No hosted mutation, direct DB write, deploy/settings change, PROD, CI-policy change or gate waiver under standing authority; L3 still needs any separate operational permissions.

Record pinned policy and rationale. L1/L2 is PO delegation, not self-approval. No auto-admission with insufficient evidence, conflicting PO disposition, active affected owner or unmet dependencies. No genuine independent QA/review → no L1 self-merge; hand off for actual independent review, not waived gate. No retroactive validation waiver.

Apply [CD-R26 — Ready-to-Merge Completion](corrective-operation-standard.md#cd-r26--ready-to-merge-completion) and the canonical Feature First operation standard; the exception does not expand admission or risk/merge authority.
